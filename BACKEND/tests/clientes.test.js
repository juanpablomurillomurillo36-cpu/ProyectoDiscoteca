/**
 * tests/clientes.test.js
 * Escenarios de aceptacion de la spec 007: HU-38 a HU-48 (RN-02, RN-12, RN-13).
 */

const request = require('supertest');
const { app, api, db, tokenDe } = require('./ayudantes');
const notificador = require('../src/utils/notificador');

let empleado;
let idCorporativo;
let idCliente;

/** Fecha de nacimiento de alguien que cumple "anios" hoy, +/- dias. */
function nacimiento(anios, dias = 0) {
  const d = new Date();
  d.setFullYear(d.getFullYear() - anios);
  d.setDate(d.getDate() + dias);
  return d.toLocaleDateString('en-CA');
}

const clienteValido = (extra = {}) => ({
  primerNombre: 'Juliana',
  primerApellido: 'Correa',
  tipoDocumento: 'CC',
  numeroDocumento: '1037999001',
  fechaNacimiento: '1996-03-10',
  telefono: '3108887766',
  correo: 'juliana.correa@correo.local',
  direccion: 'Cl 36 Sur # 41-10',
  codigoMunicipio: '05266',
  idCategoria: idCorporativo,
  aceptaDatos: true,
  ...extra
});

beforeAll(async () => {
  empleado = api(await tokenDe('empleado@discoteca.local'));
});

afterEach(() => jest.restoreAllMocks());
afterAll(() => db.cerrar());

describe('HU-38 Registrar una categoria de clientes (FR-001)', () => {
  test('HU-38 esc.1: «Corporativo» queda activa con fecha y hora de creacion', async () => {
    const res = await empleado.post('/api/v1/categorias-clientes').send({ nombre: 'Corporativo', descripcion: 'Empresas aliadas' });
    expect(res.status).toBe(201);
    expect(res.body.mensaje).toBe('Categoria de clientes registrada correctamente');
    expect(res.body.datos).toMatchObject({ nombre: 'Corporativo', estado: 'activo', totalClientes: 0 });
    expect(res.body.datos.fechaCreacion).toMatch(/T\d{2}:\d{2}:\d{2}$/);
    idCorporativo = res.body.datos.id;
  });

  test('HU-38 esc.2: nombre repetido -> 409', async () => {
    const res = await empleado.post('/api/v1/categorias-clientes').send({ nombre: 'corporativo' });
    expect(res.status).toBe(409);
    expect(res.body.error.mensaje).toBe('Ya existe una categoria de clientes con ese nombre');
  });
});

describe('HU-39 Consultar las categorias de clientes (FR-002)', () => {
  test('HU-39 esc.1: nombre, descripcion, numero de clientes, estado y fecha; ordenable', async () => {
    const res = await empleado.get('/api/v1/categorias-clientes?sort=-nombre&limit=100');
    expect(res.status).toBe(200);
    const nombres = res.body.datos.map((c) => c.nombre);
    expect(nombres).toEqual([...nombres].sort((a, b) => b.localeCompare(a)));
    expect(res.body.datos.find((c) => c.nombre === 'Frecuente').totalClientes).toBeGreaterThanOrEqual(1);
  });

  test('HU-39 esc.2: busqueda por parte del nombre o mensaje si no hay', async () => {
    expect((await empleado.get('/api/v1/categorias-clientes?q=corpo')).body.datos.map((c) => c.id)).toEqual([idCorporativo]);
    const nada = await empleado.get('/api/v1/categorias-clientes?q=zzz');
    expect(nada.body.mensaje).toBe('No se encontraron categorias de clientes');
  });
});

describe('HU-40 Actualizar una categoria de clientes (FR-003)', () => {
  test('HU-40 esc.1: cambiar la descripcion deja fecha de actualizacion', async () => {
    const res = await empleado.put(`/api/v1/categorias-clientes/${idCorporativo}`).send({ descripcion: 'Empresas con convenio' });
    expect(res.status).toBe(200);
    expect(res.body.datos.fechaActualizacion).not.toBeNull();
  });

  test('HU-40 esc.2: nombre de otra categoria -> 409', async () => {
    expect((await empleado.put(`/api/v1/categorias-clientes/${idCorporativo}`).send({ nombre: 'General' })).status).toBe(409);
  });
});

describe('HU-41 Cambiar el estado de una categoria (FR-004, RN-12)', () => {
  test('HU-41 esc.1-2: inactiva ya no se ofrece al registrar clientes; reactivada vuelve a estar disponible', async () => {
    const id = (await empleado.post('/api/v1/categorias-clientes').send({ nombre: 'Pasajera' })).body.datos.id;
    const inactiva = await empleado.patch(`/api/v1/categorias-clientes/${id}/estado`).send({ estado: 'inactivo' });
    expect(inactiva.body.datos.estado).toBe('inactivo');

    const res = await empleado.post('/api/v1/clientes').send(clienteValido({ numeroDocumento: '1037999099', correo: 'categoria.inactiva@correo.local', idCategoria: id }));
    expect(res.status).toBe(422);
    expect(res.body.error.mensaje).toBe('La categoria esta inactiva y no se le pueden asignar clientes');

    expect((await empleado.patch(`/api/v1/categorias-clientes/${id}/estado`).send({ estado: 'activo' })).body.datos.estado).toBe('activo');
    expect((await empleado.delete(`/api/v1/categorias-clientes/${id}`)).status).toBe(204);
  });
});

describe('HU-42 Registrar un cliente (FR-005..FR-007, RN-02, RN-12)', () => {
  test('HU-42 esc.1: mayor de edad con autorizacion -> activo y con QR', async () => {
    const res = await empleado.post('/api/v1/clientes').send(clienteValido());
    expect(res.status).toBe(201);
    expect(res.body.mensaje).toBe('Cliente registrado correctamente');
    expect(res.body.datos).toMatchObject({ estado: 'activo', nombreCompleto: 'Juliana Correa', esVip: false, aceptaDatos: true, aceptaPromociones: false });
    expect(res.body.datos.qr.token).toMatch(/^[a-f0-9]{32}$/);
    // 2026-12-05: lugar real de la DIVIPOLA
    expect(res.body.datos).toMatchObject({ ciudad: 'Envigado', departamento: 'Antioquia', codigoMunicipio: '05266' });
    idCliente = res.body.datos.id;
  });

  test('2026-12-05: crear un cliente crea su cuenta (rol Cliente) y le envia usuario y contrasena', async () => {
    const espia = jest.spyOn(notificador, 'enviar').mockResolvedValue(true);
    const res = await empleado.post('/api/v1/clientes').send(clienteValido({ numeroDocumento: '1037999055', correo: 'cuenta.nueva@correo.local' }));
    expect(res.status).toBe(201);
    expect(res.body.datos.tieneCuenta).toBe(true);
    expect(res.body.datos.cuenta).toMatchObject({ usuario: 'cuenta.nueva', correoEnviadoA: 'cuenta.nueva@correo.local' });
    const correo = espia.mock.calls.find(([c]) => c.para.includes('cuenta.nueva@correo.local'))[0];
    const contrasena = correo.texto.match(/Contrasena temporal: (\S+)/)[1];
    expect(correo.texto).toContain('Usuario: cuenta.nueva');

    const login = await request(app).post('/api/v1/auth/login').send({ usuario: 'cuenta.nueva', contrasena });
    expect(login.status).toBe(200);
    expect(login.body.datos.usuario.rol.nombre).toBe('Cliente');
  });

  test('2026-12-05: ciudad escrita a mano, municipio inexistente o sin telefono -> 422', async () => {
    const escrita = await empleado.post('/api/v1/clientes').send(clienteValido({ numeroDocumento: '1037999056', correo: 'c1@correo.local', codigoMunicipio: undefined, ciudad: ';hasgdjkh' }));
    expect(escrita.status).toBe(422);
    expect(escrita.body.error.detalles.map((d) => d.campo)).toContain('ciudad');

    const inexistente = await empleado.post('/api/v1/clientes').send(clienteValido({ numeroDocumento: '1037999057', correo: 'c2@correo.local', codigoMunicipio: '99999' }));
    expect(inexistente.status).toBe(422);

    const sinTelefono = await empleado.post('/api/v1/clientes').send(clienteValido({ numeroDocumento: '1037999058', correo: 'c3@correo.local', telefono: null }));
    expect(sinTelefono.status).toBe(422);
    expect(sinTelefono.body.error.detalles.map((d) => d.campo)).toContain('telefono');
  });

  test('HU-42 esc.2 / RN-02: menor de 18 -> rechazado; quien cumple 18 hoy se admite', async () => {
    const menor = await empleado.post('/api/v1/clientes').send(clienteValido({ numeroDocumento: '1100000001', correo: 'menor.18@correo.local', fechaNacimiento: nacimiento(18, 1) }));
    expect(menor.status).toBe(422);
    expect(menor.body.error.detalles).toContainEqual({ campo: 'fechaNacimiento', mensaje: 'Solo se registran personas mayores de 18 años' });

    const cumpleHoy = await empleado.post('/api/v1/clientes').send(clienteValido({ numeroDocumento: '1100000002', correo: 'cumple.hoy@correo.local', fechaNacimiento: nacimiento(18) }));
    expect(cumpleHoy.status).toBe(201);
  });

  test('HU-42 esc.3: documento repetido -> 409; correo invalido -> 422; sin autorizacion de datos -> 422', async () => {
    expect((await empleado.post('/api/v1/clientes').send(clienteValido({ correo: 'otra@correo.local' }))).body.error.mensaje).toBe(
      'Ya existe un cliente con ese numero de documento'
    );
    const correo = await empleado.post('/api/v1/clientes').send(clienteValido({ numeroDocumento: '1100000003', correo: 'malo' }));
    expect(correo.body.error.detalles[0].campo).toBe('correo');
    const sinDatos = await empleado.post('/api/v1/clientes').send(clienteValido({ numeroDocumento: '1100000004', correo: null, aceptaDatos: false }));
    expect(sinDatos.body.error.detalles).toContainEqual({ campo: 'aceptaDatos', mensaje: 'Debe aceptar el tratamiento de datos personales (Ley 1581 de 2012)' });
  });
});

describe('HU-43 Consultar clientes (FR-008)', () => {
  test('HU-43 esc.1: por nombre, documento, id o correo, con categoria, VIP y estado', async () => {
    for (const q of ['juliana correa', '1037999001', 'juliana.correa@', String(idCliente)]) {
      const res = await empleado.get(`/api/v1/clientes?q=${encodeURIComponent(q)}`);
      expect(res.body.datos.some((c) => c.id === idCliente)).toBe(true);
    }
    const res = await empleado.get(`/api/v1/clientes?categoria=${idCorporativo}&vip=false&estado=activo`);
    expect(res.body.datos[0]).toMatchObject({ categoria: { id: idCorporativo, nombre: 'Corporativo' }, esVip: false, estado: 'activo' });
  });

  test('HU-43 esc.2: detalle con QR, ultimos ingresos, saldo de puntos e historial', async () => {
    const res = await empleado.get('/api/v1/clientes/1');
    // 120 en la semilla; desde la 019 el cliente suma puntos por sus ingresos (ingresos.test), por eso se compara con la BD.
    const { s } = await db.obtenerUno('SELECT COALESCE(puntos_acumulados, 0) AS s FROM clientes WHERE id_cliente = 1');
    expect(res.body.datos).toMatchObject({ saldoPuntos: Number(s), qr: { estado: 'activo' } });
    expect(Number(s)).toBeGreaterThanOrEqual(120);
    expect(Array.isArray(res.body.datos.ultimosIngresos)).toBe(true);
    expect(Array.isArray(res.body.datos.historial)).toBe(true);
  });

  test('HU-43 esc.3: sin coincidencias -> mensaje', async () => {
    expect((await empleado.get('/api/v1/clientes?q=nadie-asi')).body.mensaje).toBe('No se encontraron clientes');
  });
});

describe('HU-44 Actualizar un cliente (FR-009)', () => {
  test('HU-44 esc.1: telefono y correo validos quedan en el historial', async () => {
    const res = await empleado.put(`/api/v1/clientes/${idCliente}`).send({ telefono: '3112223344', correo: 'juli.correa@correo.local' });
    expect(res.status).toBe(200);
    const detalle = await empleado.get(`/api/v1/clientes/${idCliente}`);
    expect(detalle.body.datos.historial[0]).toMatchObject({
      accion: 'actualizar',
      valorAnterior: { telefono: '3108887766', correo: 'juliana.correa@correo.local' },
      valorNuevo: { telefono: '3112223344', correo: 'juli.correa@correo.local' }
    });
  });

  test('HU-44 esc.2: telefono con formato incorrecto -> 422', async () => {
    const res = await empleado.put(`/api/v1/clientes/${idCliente}`).send({ telefono: '12-34' });
    expect(res.status).toBe(422);
    expect(res.body.error.detalles[0].campo).toBe('telefono');
  });
});

describe('HU-45 Cambiar el estado de un cliente (FR-010, RN-13)', () => {
  test('HU-45 esc.1: inactivo queda registrado; DELETE inactiva', async () => {
    const res = await empleado.patch(`/api/v1/clientes/${idCliente}/estado`).send({ estado: 'inactivo' });
    expect(res.body.datos.estado).toBe('inactivo');
    expect((await empleado.patch(`/api/v1/clientes/${idCliente}/estado`).send({ estado: 'inactivo' })).status).toBe(409);
    await empleado.patch(`/api/v1/clientes/${idCliente}/estado`).send({ estado: 'activo' });
    expect((await empleado.delete(`/api/v1/clientes/${idCliente}`)).status).toBe(204);
    expect((await empleado.get(`/api/v1/clientes/${idCliente}`)).body.datos.estado).toBe('inactivo');
  });
});

describe('HU-46 Generar el reporte de clientes (FR-011)', () => {
  test('HU-46 esc.1: filtros de estado y categoria con totales por categoria', async () => {
    const res = await empleado.get('/api/v1/reportes/clientes?estado=activo');
    expect(res.status).toBe(200);
    expect(res.body.datos.clientes.every((c) => c.estado === 'activo')).toBe(true);
    const suma = res.body.datos.totalesPorCategoria.reduce((s, g) => s + g.total, 0);
    expect(suma).toBe(res.body.datos.total);
  });
});

describe('HU-47 Registrarme como cliente (FR-012, FR-013)', () => {
  const registro = (extra = {}) => ({
    primerNombre: 'Tomas',
    primerApellido: 'Velez',
    numeroDocumento: '1037888777',
    fechaNacimiento: '2000-07-07',
    correo: 'tomas.velez@correo.local',
    telefono: '3014445566',
    contrasena: 'Fiesta2026*',
    aceptaDatos: true,
    ...extra
  });

  test('HU-47 esc.1-2: crea la cuenta de Cliente, envia bienvenida, devuelve QR y suscribe a promociones si lo marca', async () => {
    const espia = jest.spyOn(notificador, 'enviar').mockResolvedValue(true);
    const res = await request(app).post('/api/v1/auth/registro').send(registro({ aceptaPromociones: true }));
    expect(res.status).toBe(201);
    expect(res.body.datos.cliente).toMatchObject({ tieneCuenta: true, aceptaPromociones: true, categoria: { nombre: 'General' } });
    expect(res.body.datos.qr.token).toMatch(/^[a-f0-9]{32}$/);
    expect(res.body.datos.vinculada).toBe(false);
    expect(espia).toHaveBeenCalledWith(expect.objectContaining({ para: ['tomas.velez@correo.local'], asunto: 'Bienvenido a la discoteca' }));

    const login = await request(app).post('/api/v1/auth/login').send({ usuario: 'tomas.velez@correo.local', contrasena: 'Fiesta2026*' });
    expect(login.body.datos.pantallaInicial).toBe('portal-cliente');

    const sinMarcar = await request(app).post('/api/v1/auth/registro').send(registro({ numeroDocumento: '1037888778', correo: 'otro.velez@correo.local' }));
    expect(sinMarcar.body.datos.cliente.aceptaPromociones).toBe(false);
  });

  test('HU-47 esc.3 / FR-013: documento registrado en la puerta sin cuenta -> se vincula a esa ficha', async () => {
    const res = await request(app).post('/api/v1/auth/registro').send(registro({ numeroDocumento: '1036222333', correo: 'santiago.g@correo.local' }));
    expect(res.status).toBe(201);
    expect(res.body.datos.vinculada).toBe(true);
    expect(res.body.datos.cliente.id).toBe(2);
    expect(res.body.datos.cliente.correo).toBe('santiago.g@correo.local');

    const otraVez = await request(app).post('/api/v1/auth/registro').send(registro({ numeroDocumento: '1036222333', correo: 'otro2@correo.local' }));
    expect(otraVez.status).toBe(409);
  });

  test('HU-47: menor de edad o contrasena debil -> 422', async () => {
    const res = await request(app)
      .post('/api/v1/auth/registro')
      .send(registro({ numeroDocumento: '1100000010', correo: 'menor@correo.local', fechaNacimiento: nacimiento(17), contrasena: 'debil' }));
    expect(res.status).toBe(422);
    expect(res.body.error.detalles.map((d) => d.campo).sort()).toEqual(['contrasena', 'fechaNacimiento']);
  });
});

describe('HU-48 Actualizar mi perfil (FR-014, FR-015)', () => {
  let cliente;

  beforeAll(async () => {
    cliente = api(await tokenDe('cliente@discoteca.local'));
  });

  test('HU-48 esc.1: cambio direccion y telefono -> «Perfil actualizado»', async () => {
    const res = await cliente.put('/api/v1/clientes/me').send({ direccion: 'Cra 48 # 30 Sur-5', telefono: '3157778899' });
    expect(res.status).toBe(200);
    expect(res.body.mensaje).toBe('Perfil actualizado');
    expect(res.body.datos.direccion).toBe('Cra 48 # 30 Sur-5');
    expect((await cliente.get('/api/v1/clientes/me')).body.datos.id).toBe(1);
  });

  test('HU-48 esc.2: Mi QR devuelve el codigo vigente', async () => {
    const res = await cliente.get('/api/v1/clientes/me/qr');
    expect(res.status).toBe(200);
    expect(res.body.datos.qr).toMatchObject({ estado: 'activo', contenido: expect.stringMatching(/^[a-f0-9]{32}$/) });
  });

  test('HU-48 esc.3: no se cambia documento ni fecha de nacimiento', async () => {
    const res = await cliente.put('/api/v1/clientes/me').send({ fechaNacimiento: '2001-01-01' });
    expect(res.status).toBe(422);
    expect(res.body.error.mensaje).toBe('El campo "fechaNacimiento" no se puede modificar desde el perfil.');
  });

  test('RNF-PRI-02: un Cliente no lista a otros clientes', async () => {
    expect((await cliente.get('/api/v1/clientes')).status).toBe(403);
  });
});
