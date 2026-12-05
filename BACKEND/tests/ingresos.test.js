/**
 * tests/ingresos.test.js
 * Escenarios de aceptacion de la spec 009: HU-55 a HU-61 (RN-15, RN-16, RNF-SAF-01/02).
 */

const { api, db, tokenDe } = require('./ayudantes');
const { Ingreso } = require('../src/models/Ingreso');

let admin;
let empleado;

const TOKEN_VALENTINA = 'a1b2c3d4e5f60718293a4b5c6d7e8f90'; // cliente 1
const TOKEN_LUCAS_VIP = 'd4e5f60718293a4b5c6d7e8f90a1b2c3'; // cliente 4, Platino (prioritario)
const TOKEN_DANIELA_INACTIVA = 'e5f60718293a4b5c6d7e8f90a1b2c3d4'; // cliente 5 inactivo

async function ocupacionActual() {
  return (await empleado.get('/api/v1/ingresos/ocupacion')).body.datos.ocupacion;
}

async function ultimoIntento() {
  return db.obtenerUno('SELECT * FROM intentos_fallidos ORDER BY id_intento DESC LIMIT 1');
}

beforeAll(async () => {
  admin = api(await tokenDe('admin@discoteca.local'));
  empleado = api(await tokenDe('empleado@discoteca.local'));
});

afterAll(() => db.cerrar());

describe('HU-58 Registrar el ingreso con codigo QR (FR-006..FR-009, RN-15)', () => {
  test('HU-58 esc.1: QR activo de cliente activo y mayor -> «Permitido», queda registrado y la ocupacion sube en uno', async () => {
    const antes = await ocupacionActual();
    const res = await empleado.post('/api/v1/ingresos').set('User-Agent', 'Mozilla/5.0 (Linux; Android 14) Mobile').send({ token: TOKEN_VALENTINA, puerta: 'Principal' });
    expect(res.status).toBe(201);
    expect(res.body.mensaje).toBe('Permitido');
    expect(res.body.datos).toMatchObject({ resultado: 'permitido', duplicado: false, vip: { esVip: false, prioritario: false } });
    expect(res.body.datos.ingreso).toMatchObject({ tipo: 'entrada', metodo: 'qr', puerta: 'Principal', noche: Ingreso.nocheDe(), tipoDispositivo: 'movil' });
    expect(res.body.datos.ingreso.idUsuario).toEqual(expect.any(Number));
    expect(res.body.datos.ocupacion.ocupacion).toBe(antes + 1);
  });

  test('Caso limite: doble lectura del mismo QR en 10 s -> se ignora y se muestra el resultado anterior', async () => {
    const antes = await ocupacionActual();
    const res = await empleado.post('/api/v1/ingresos').send({ token: TOKEN_VALENTINA });
    expect(res.status).toBe(200);
    expect(res.body.datos.duplicado).toBe(true);
    expect(await ocupacionActual()).toBe(antes);
  });

  test('HU-58 esc.2 / FR-008: VIP con acceso prioritario -> ingreso prioritario', async () => {
    const res = await empleado.post('/api/v1/ingresos').send({ token: TOKEN_LUCAS_VIP, puerta: 'VIP' });
    expect(res.status).toBe(201);
    expect(res.body.datos.vip).toMatchObject({ esVip: true, nivel: { nombre: 'Platino' }, prioritario: true });
    expect(res.body.datos.ingreso.prioritario).toBe(true);
  });

  test('HU-58 esc.3: QR invalido, QR inactivo, cliente inactivo o ya adentro -> «Denegado» con motivo e intento registrado', async () => {
    const invalido = await empleado.post('/api/v1/ingresos').send({ token: 'ffffffffffffffffffffffffffffffff' });
    expect(invalido.status).toBe(409);
    expect(invalido.body.error.mensaje).toBe('Denegado: Código QR no válido');
    expect(await ultimoIntento()).toMatchObject({ motivo: 'qr_invalido', token_leido: 'ffffffffffffffffffffffffffffffff', id_cliente: null });

    const inactivo = await empleado.post('/api/v1/ingresos').send({ token: TOKEN_DANIELA_INACTIVA });
    expect(inactivo.body.error.detalles).toEqual([{ campo: 'motivo', mensaje: 'cliente_inactivo' }]);
    expect((await ultimoIntento()).id_cliente).toBe(5);

    // Ya adentro (fuera de la ventana de doble lectura no aplica para salida/entrada intermedia: se fuerza con id).
    await db.ejecutar("UPDATE ingresos SET hora = SUBTIME(hora, '00:01:00') WHERE id_cliente = 1 AND noche_operacion = ?", [Ingreso.nocheDe()]);
    const adentro = await empleado.post('/api/v1/ingresos').send({ token: TOKEN_VALENTINA });
    expect(adentro.status).toBe(409);
    expect(adentro.body.error.mensaje).toBe('Denegado: El cliente ya está adentro esta noche');
  });

  test('HU-56 esc.2 / RN-16: al generar un QR nuevo el anterior queda inactivo y deja de permitir el ingreso', async () => {
    const nuevo = await empleado.post('/api/v1/clientes/3/qr');
    expect(nuevo.status).toBe(201);
    const viejo = await empleado.post('/api/v1/ingresos').send({ token: 'c3d4e5f60718293a4b5c6d7e8f90a1b2' });
    expect(viejo.body.error.detalles).toEqual([{ campo: 'motivo', mensaje: 'qr_inactivo' }]);
    const conNuevo = await empleado.post('/api/v1/ingresos').send({ token: nuevo.body.datos.token });
    expect(conNuevo.status).toBe(201);
  });

  test('RNF-SAF-01: menor de edad (o sin fecha de nacimiento) -> denegado', async () => {
    await db.ejecutar('UPDATE clientes SET fecha_nacimiento = NULL WHERE id_cliente = 8');
    const res = await empleado.post('/api/v1/ingresos').send({ idCliente: 8 });
    expect(res.body.error.detalles).toEqual([{ campo: 'motivo', mensaje: 'menor_edad' }]);
    await db.ejecutar("UPDATE clientes SET fecha_nacimiento = '1992-08-08' WHERE id_cliente = 8");
  });

  test('HU-58 esc.4 / FR-009: registro manual por id con las mismas validaciones', async () => {
    const res = await empleado.post('/api/v1/ingresos').send({ idCliente: 8, puerta: 'Lateral' });
    expect(res.status).toBe(201);
    expect(res.body.datos.ingreso.metodo).toBe('manual');
    expect((await empleado.post('/api/v1/ingresos').send({})).status).toBe(400);
    expect((await empleado.post('/api/v1/ingresos').send({ puerta: 'X' })).status).toBe(422);
  });

  test('Caso limite: una entrada sin salida de una noche anterior no bloquea la noche nueva', async () => {
    // Semilla: el cliente 2 tiene una entrada de hace 2 noches sin salida.
    const res = await empleado.post('/api/v1/ingresos').send({ idCliente: 2 });
    expect(res.status).toBe(201);
  });

  test('HU-58 esc.3 / RNF-SAF-02: con la ocupacion igual al aforo se deniega (SC-002)', async () => {
    const ocupacion = await ocupacionActual();
    await admin.put('/api/v1/configuracion/aforo').send({ aforoMaximo: ocupacion, umbralAlerta: 90 });
    const res = await empleado.post('/api/v1/ingresos').send({ idCliente: 6 });
    expect(res.status).toBe(409);
    expect(res.body.error.detalles).toEqual([{ campo: 'motivo', mensaje: 'aforo_completo' }]);
    expect(await ocupacionActual()).toBe(ocupacion);
    await admin.put('/api/v1/configuracion/aforo').send({ aforoMaximo: 300, umbralAlerta: 90 });
  });
});

describe('HU-61 Configurar el aforo y registrar salidas (FR-012, FR-013)', () => {
  test('HU-61 esc.1: con aforo 400 y alerta 90 %, al llegar al umbral se muestra la alerta', async () => {
    if ((await ocupacionActual()) === 0) await empleado.post('/api/v1/ingresos').send({ idCliente: 7 });
    const ocupacion = await ocupacionActual();
    // Aforo igual a la ocupacion actual: queda al 100 %, sobre el umbral del 90 %.
    const aforo = ocupacion;
    const conf = await admin.put('/api/v1/configuracion/aforo').send({ aforoMaximo: aforo, umbralAlerta: 90 });
    expect(conf.body.datos).toMatchObject({ aforoMaximo: aforo, umbralAlerta: 90 });
    const res = await empleado.get('/api/v1/ingresos/ocupacion');
    expect(res.body.datos).toMatchObject({ alerta: true, aforoMaximo: aforo });
    expect(res.body.datos.mensajeAlerta).toMatch(/^Alerta: la ocupacion llego al/);

    await admin.put('/api/v1/configuracion/aforo').send({ aforoMaximo: 300, umbralAlerta: 90 });
    expect((await empleado.get('/api/v1/ingresos/ocupacion')).body.datos.alerta).toBe(ocupacion >= 270);
  });

  test('FR-012: solo el Administrador configura; valores invalidos -> 422', async () => {
    expect((await empleado.put('/api/v1/configuracion/aforo').send({ aforoMaximo: 10 })).status).toBe(403);
    expect((await admin.put('/api/v1/configuracion/aforo').send({ aforoMaximo: 0, umbralAlerta: 120 })).status).toBe(422);
  });

  test('HU-61 esc.2: salida por QR baja la ocupacion en uno; sin entrada abierta -> 409', async () => {
    const antes = await ocupacionActual();
    const res = await empleado.post('/api/v1/ingresos/salidas').send({ token: TOKEN_LUCAS_VIP });
    expect(res.status).toBe(201);
    expect(res.body.datos.ocupacion.ocupacion).toBe(antes - 1);
    const otra = await empleado.post('/api/v1/ingresos/salidas').send({ token: TOKEN_LUCAS_VIP });
    expect(otra.status).toBe(409);
    expect(otra.body.error.mensaje).toBe('El cliente no tiene una entrada abierta esta noche');

    // Despues de salir puede volver a entrar.
    expect((await empleado.post('/api/v1/ingresos').send({ token: TOKEN_LUCAS_VIP })).status).toBe(201);
  });
});

describe('HU-55 Registrar un cliente en la entrada (FR-001, FR-002)', () => {
  test('HU-55 esc.1 (2026-12-05): registra a la persona SIN crear cliente ni cuenta y le da la entrada', async () => {
    const res = await empleado.post('/api/v1/ingresos/registro-rapido').send({
      primerNombre: 'Sebastian',
      primerApellido: 'Ruiz',
      numeroDocumento: '1001555777',
      fechaNacimiento: '2001-02-02',
      aceptaDatos: true
    });
    expect(res.status).toBe(201);
    expect(res.body.datos.existente).toBe(false);
    expect(res.body.datos).toMatchObject({ resultado: 'permitido', persona: { nombreCompleto: 'Sebastian Ruiz', sinCuenta: true } });
    expect(res.body.datos.ingreso).toMatchObject({ idCliente: null, idPersona: res.body.datos.persona.id, tipo: 'entrada' });
    expect(await db.obtenerUno("SELECT id_cliente FROM clientes WHERE documento = '1001555777'")).toBeNull();

    // Ya esta adentro: otra entrada se niega; la salida se registra con idPersona.
    const otra = await empleado.post('/api/v1/ingresos/registro-rapido').send({ numeroDocumento: '1001555777' });
    expect(otra.status).toBe(409);
    const salida = await empleado.post('/api/v1/ingresos/salidas').send({ idPersona: res.body.datos.persona.id });
    expect(salida.status).toBe(201);
  });

  test('2026-12-05: al registrarse como cliente con el mismo documento, sus ingresos pasan a su cuenta', async () => {
    const res = await empleado.post('/api/v1/clientes').send({
      primerNombre: 'Sebastian', primerApellido: 'Ruiz', tipoDocumento: 'CC', numeroDocumento: '1001555777', fechaNacimiento: '2001-02-02',
      telefono: '3001234567', correo: 'sebastian.ruiz@correo.local', idCategoria: 1, aceptaDatos: true
    });
    expect(res.status).toBe(201);
    expect(res.body.datos.ingresosVinculados).toBe(2);
    const fila = await db.obtenerUno('SELECT COUNT(*) AS n FROM ingresos WHERE id_cliente = ?', [res.body.datos.id]);
    expect(Number(fila.n)).toBe(2);
  });

  test('HU-55 esc.2: documento ya registrado -> muestra el cliente existente', async () => {
    const res = await empleado.post('/api/v1/ingresos/registro-rapido').send({ numeroDocumento: '1037111222', primerNombre: 'X', primerApellido: 'Y' });
    expect(res.status).toBe(200);
    expect(res.body.mensaje).toBe('El documento ya esta registrado: se muestra el cliente existente');
    expect(res.body.datos).toMatchObject({ existente: true, cliente: { id: 1 } });
  });

  test('HU-55 esc.3: datos incompletos o menor de edad -> error', async () => {
    const menor = new Date();
    menor.setFullYear(menor.getFullYear() - 16);
    const res = await empleado.post('/api/v1/ingresos/registro-rapido').send({
      primerNombre: 'Nino',
      numeroDocumento: '1100999888',
      fechaNacimiento: menor.toLocaleDateString('en-CA'),
      aceptaDatos: true
    });
    expect(res.status).toBe(422);
    expect(res.body.error.detalles.map((d) => d.campo).sort()).toEqual(['fechaNacimiento', 'primerApellido']);
  });
});

describe('HU-56 Generar y gestionar codigos QR (FR-003, FR-004)', () => {
  test('HU-56 esc.1: QR de 128 bits sin datos personales', async () => {
    const res = await empleado.get('/api/v1/qr?cliente=1');
    const activo = res.body.datos.find((q) => q.estado === 'activo');
    expect(activo.token).toMatch(/^[a-f0-9]{32}$/); // 16 bytes = 128 bits (RNF-PRI-03)
    expect(activo.cliente.numeroDocumento).toBe('******1222');
  });

  test('HU-56 esc.3: lista con cliente, fecha de generacion y estado; desactivar', async () => {
    const res = await empleado.get('/api/v1/qr?estado=inactivo');
    expect(res.body.datos.every((q) => q.estado === 'inactivo' && q.generadoEn && q.cliente)).toBe(true);

    const qr = (await empleado.post('/api/v1/clientes/2/qr')).body.datos;
    const des = await empleado.patch(`/api/v1/qr/${qr.id}/estado`).send({ estado: 'inactivo' });
    expect(des.body.datos.estado).toBe('inactivo');
    expect((await empleado.patch(`/api/v1/qr/${qr.id}/estado`).send({ estado: 'activo' })).status).toBe(409);
  });
});

describe('HU-57 Consultar un cliente por su codigo QR (FR-005)', () => {
  test('HU-57 esc.1: datos del cliente sin registrar ingreso', async () => {
    const antes = await ocupacionActual();
    const res = await empleado.get(`/api/v1/qr/${TOKEN_LUCAS_VIP}/cliente`);
    expect(res.status).toBe(200);
    expect(res.body.datos.cliente).toMatchObject({ nombreCompleto: 'Lucas Fernandez', numeroDocumento: '****8776', esVip: true, estado: 'activo', mayorDeEdad: true });
    expect(res.body.datos.cliente.edad).toBeGreaterThanOrEqual(18);
    expect(await ocupacionActual()).toBe(antes);
  });

  test('HU-57 esc.2: QR inexistente -> «Código QR no válido»', async () => {
    const res = await empleado.get('/api/v1/qr/00000000000000000000000000000000/cliente');
    expect(res.status).toBe(404);
    expect(res.body.error.mensaje).toBe('Código QR no válido');
  });
});

describe('HU-59 Consultar el registro de ingresos (FR-010)', () => {
  test('HU-59 esc.1-2: por rango de fechas y por cliente con puerta y prioridad', async () => {
    const noche = Ingreso.nocheDe();
    const res = await empleado.get(`/api/v1/ingresos?desde=${noche}&hasta=${noche}`);
    expect(res.status).toBe(200);
    expect(res.body.meta.total).toBeGreaterThanOrEqual(5);
    expect(res.body.datos[0]).toEqual(expect.objectContaining({ fechaHora: expect.any(String), puerta: expect.any(String), prioritario: expect.any(Boolean), cliente: expect.any(Object) }));

    const porCliente = await empleado.get('/api/v1/ingresos?q=fernandez');
    expect(porCliente.body.datos.every((i) => i.idCliente === 4)).toBe(true);
  });
});

describe('HU-60 Generar el reporte de afluencia (FR-011)', () => {
  test('HU-60 esc.1: total, clientes unicos, por noche, por hora e intentos fallidos por motivo', async () => {
    const res = await empleado.get('/api/v1/reportes/ingresos');
    const d = res.body.datos;
    expect(d.totalIngresos).toBe(d.ingresos.length);
    expect(d.clientesUnicos).toBeLessThanOrEqual(d.totalIngresos);
    expect(d.porNoche.reduce((s, n) => s + n.ingresos, 0)).toBe(d.totalIngresos);
    expect(d.porHora.reduce((s, h) => s + h.ingresos, 0)).toBe(d.totalIngresos);
    expect(d.intentosFallidosPorMotivo.map((m) => m.motivo)).toEqual(expect.arrayContaining(['qr_invalido', 'qr_inactivo', 'cliente_inactivo', 'ya_adentro', 'aforo_completo', 'menor_edad']));
  });
});
