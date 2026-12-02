/**
 * tests/roles.test.js
 * Escenarios de aceptacion de la spec 001 para roles:
 * HU-01, HU-03, HU-04, HU-09, HU-02, HU-05, HU-07.
 */

const { api, db, tokenDe, idsPermisos, idRol } = require('./ayudantes');

let admin;
let idMesero;

beforeAll(async () => {
  admin = api(await tokenDe('admin@discoteca.local'));
});

afterAll(() => db.cerrar());

async function ultimaBitacora(idEntidad) {
  const fila = await db.obtenerUno(
    "SELECT * FROM bitacora WHERE entidad = 'rol' AND id_entidad = ? ORDER BY id_bitacora DESC LIMIT 1",
    [idEntidad]
  );
  return fila;
}

describe('HU-01 Registrar un rol (FR-001, FR-013, RN-03)', () => {
  test('HU-01 esc.1: registra Mesero activo, con fecha de creacion y sus permisos', async () => {
    const permisos = await idsPermisos('pedidos.crear', 'pedidos.ver');
    const res = await admin.post('/api/v1/roles').send({ nombre: '  Mesero ', descripcion: 'Atiende las mesas', permisos });

    expect(res.status).toBe(201);
    expect(res.body.ok).toBe(true);
    expect(res.body.mensaje).toBe('Rol registrado correctamente');
    expect(res.headers.location).toBe(`/api/v1/roles/${res.body.datos.id}`);
    expect(res.body.datos).toMatchObject({ nombre: 'Mesero', estado: 'activo', esBase: false, totalPermisos: 2 });
    expect(res.body.datos.fechaCreacion).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/);
    expect(res.body.datos.permisos.map((p) => p.nombre).sort()).toEqual(['pedidos.crear', 'pedidos.ver']);
    idMesero = res.body.datos.id;

    const registro = await ultimaBitacora(idMesero);
    expect(registro).toMatchObject({ accion: 'crear', modulo: 'roles' });
    expect(registro.id_usuario).not.toBeNull();
  });

  test('HU-01 esc.2: nombre existente sin importar mayusculas -> 409', async () => {
    const permisos = await idsPermisos('pedidos.ver');
    const res = await admin.post('/api/v1/roles').send({ nombre: 'MESERO', permisos });
    expect(res.status).toBe(409);
    expect(res.body.error.mensaje).toBe('Ya existe un rol con ese nombre');
  });

  test('HU-01 esc.3: sin permisos -> 422 indicando que necesita al menos uno', async () => {
    const res = await admin.post('/api/v1/roles').send({ nombre: 'Bartender', permisos: [] });
    expect(res.status).toBe(422);
    expect(res.body.error.detalles).toContainEqual({ campo: 'permisos', mensaje: 'El rol necesita al menos un permiso' });

    const sinCampo = await admin.post('/api/v1/roles').send({ nombre: 'Bartender' });
    expect(sinCampo.status).toBe(422);
  });

  test('HU-01 validaciones: nombre 3-40, permisos repetidos, inexistentes o inactivos -> 422', async () => {
    const [idPedidos] = await idsPermisos('pedidos.ver');
    const [idInactivo] = await idsPermisos('reportes.ver');

    const corto = await admin.post('/api/v1/roles').send({ nombre: 'DJ', permisos: [idPedidos] });
    expect(corto.status).toBe(422);
    expect(corto.body.error.detalles[0].campo).toBe('nombre');

    const largo = await admin.post('/api/v1/roles').send({ nombre: 'x'.repeat(41), permisos: [idPedidos] });
    expect(largo.status).toBe(422);

    const repetidos = await admin.post('/api/v1/roles').send({ nombre: 'Bartender', permisos: [idPedidos, idPedidos] });
    expect(repetidos.status).toBe(422);

    const inexistente = await admin.post('/api/v1/roles').send({ nombre: 'Bartender', permisos: [99999] });
    expect(inexistente.status).toBe(422);
    expect(inexistente.body.error.detalles[0].mensaje).toBe('El permiso 99999 no existe.');

    const inactivo = await admin.post('/api/v1/roles').send({ nombre: 'Bartender', permisos: [idInactivo] });
    expect(inactivo.status).toBe(422);

    expect(await idRol('Bartender')).toBeNull(); // nada quedo a medias (transaccion)
  });

  test('HU-01: cuerpo vacio -> 400', async () => {
    const res = await admin.post('/api/v1/roles').send({});
    expect(res.status).toBe(400);
  });
});

describe('HU-03 Actualizar un rol (FR-003, FR-004)', () => {
  test('HU-03 esc.1: agrega ventas.crear al Mesero -> «Rol actualizado correctamente»', async () => {
    const permisos = await idsPermisos('pedidos.crear', 'pedidos.ver', 'ventas.crear');
    const res = await admin.put(`/api/v1/roles/${idMesero}`).send({ descripcion: 'Atiende mesas y cobra', permisos });

    expect(res.status).toBe(200);
    expect(res.body.mensaje).toBe('Rol actualizado correctamente');
    expect(res.body.datos.totalPermisos).toBe(3);
    expect(res.body.datos.descripcion).toBe('Atiende mesas y cobra');
    expect(res.body.datos.fechaActualizacion).not.toBeNull();

    const registro = await ultimaBitacora(idMesero);
    expect(registro.accion).toBe('actualizar');
    expect(registro.valor_nuevo.agregados.map((p) => p.nombre)).toEqual(['ventas.crear']);
    expect(registro.valor_anterior.descripcion).toBe('Atiende las mesas');
  });

  test('HU-03 esc.2: nombre de otro rol existente -> 409', async () => {
    const res = await admin.put(`/api/v1/roles/${idMesero}`).send({ nombre: 'supervisor' });
    expect(res.status).toBe(409);
  });

  test('HU-03: conservar su propio nombre no es duplicado; dejarlo sin permisos -> 422', async () => {
    const mismo = await admin.put(`/api/v1/roles/${idMesero}`).send({ nombre: 'Mesero' });
    expect(mismo.status).toBe(200);

    const sinPermisos = await admin.put(`/api/v1/roles/${idMesero}`).send({ permisos: [] });
    expect(sinPermisos.status).toBe(422);
  });

  test('HU-03: campos no admitidos -> 422; rol inexistente -> 404', async () => {
    const extra = await admin.put(`/api/v1/roles/${idMesero}`).send({ estado: 'inactivo' });
    expect(extra.status).toBe(422);

    const noExiste = await admin.put('/api/v1/roles/99999').send({ nombre: 'Fantasma' });
    expect(noExiste.status).toBe(404);
  });
});

describe('HU-04 Cambiar el estado de un rol (FR-005, FR-006, RN-04)', () => {
  test('HU-04 esc.1: inactiva un rol sin usuarios activos y lo reactiva', async () => {
    const res = await admin.patch(`/api/v1/roles/${idMesero}/estado`).send({ estado: 'inactivo' });
    expect(res.status).toBe(200);
    expect(res.body.datos.estado).toBe('inactivo');
    expect(res.body.mensaje).toBe('Estado del rol actualizado a inactivo');

    const otraVez = await admin.patch(`/api/v1/roles/${idMesero}/estado`).send({ estado: 'inactivo' });
    expect(otraVez.status).toBe(409);

    const reactivar = await admin.patch(`/api/v1/roles/${idMesero}/estado`).send({ estado: 'activo' });
    expect(reactivar.status).toBe(200);
    expect(reactivar.body.datos.estado).toBe('activo');
  });

  test('HU-04 esc.2: un rol base no se inactiva -> 409', async () => {
    const res = await admin.patch(`/api/v1/roles/${await idRol('Cliente')}/estado`).send({ estado: 'inactivo' });
    expect(res.status).toBe(409);
    expect(res.body.error.mensaje).toMatch(/roles base/);
  });

  test('HU-04 esc.2: un rol con usuarios activos no se inactiva -> 409', async () => {
    const res = await admin.patch(`/api/v1/roles/${await idRol('Personal de ingreso')}/estado`).send({ estado: 'inactivo' });
    expect(res.status).toBe(409);
    expect(res.body.error.mensaje).toBe('No se puede inactivar el rol porque tiene 1 usuario(s) activo(s).');
  });

  test('HU-04: estado invalido -> 422', async () => {
    const res = await admin.patch(`/api/v1/roles/${idMesero}/estado`).send({ estado: 'borrado' });
    expect(res.status).toBe(422);
  });
});

describe('HU-09 Asociar permisos a un rol (FR-013, FR-014, RN-03)', () => {
  let idIngreso;

  beforeAll(async () => {
    idIngreso = await idRol('Personal de ingreso');
  });

  test('HU-09 esc.1: asocia ingresos.registrar e ingresos.ver; persiste y queda auditado', async () => {
    const permisos = await idsPermisos('clientes.ver', 'ingresos.registrar', 'ingresos.ver');
    const res = await admin.put(`/api/v1/roles/${idIngreso}/permisos`).send({ permisos });

    expect(res.status).toBe(200);
    expect(res.body.mensaje).toBe('Permisos del rol actualizados correctamente');
    expect(res.body.datos.agregados.map((p) => p.nombre).sort()).toEqual(['ingresos.registrar', 'ingresos.ver']);
    expect(res.body.datos.retirados).toEqual([]);

    const ingresos = res.body.datos.modulos.find((m) => m.modulo === 'ingresos');
    // El modulo puede tener otros permisos (p. ej. ingresos.reporte de la spec 009).
    const asociados = ingresos.permisos.filter((p) => ['ingresos.registrar', 'ingresos.ver'].includes(p.nombre));
    expect(asociados).toHaveLength(2);
    expect(asociados.every((p) => p.asignado)).toBe(true);

    const registro = await ultimaBitacora(idIngreso);
    expect(registro.accion).toBe('asignar_permisos');
    expect(registro.id_usuario).not.toBeNull();
    expect(registro.fecha_hora).toBeInstanceOf(Date);
    expect(registro.valor_nuevo.agregados).toHaveLength(2);
  });

  test('HU-09 esc.2: dejar el rol sin permisos -> 422', async () => {
    const res = await admin.put(`/api/v1/roles/${idIngreso}/permisos`).send({ permisos: [] });
    expect(res.status).toBe(422);
    expect(res.body.error.detalles[0].mensaje).toBe('El rol necesita al menos un permiso');
  });

  test('HU-09 esc.3: asociar de nuevo un permiso ya asociado no lo duplica', async () => {
    const permisos = await idsPermisos('clientes.ver', 'ingresos.registrar', 'ingresos.ver');
    const res = await admin.put(`/api/v1/roles/${idIngreso}/permisos`).send({ permisos });
    expect(res.status).toBe(200);
    expect(res.body.datos.agregados).toEqual([]);

    const fila = await db.obtenerUno('SELECT COUNT(*) AS n FROM rol_permiso WHERE roles_id_rol = ?', [idIngreso]);
    expect(Number(fila.n)).toBe(3);
  });

  test('HU-09: retirar un permiso queda en "retirados"; ids repetidos -> 422', async () => {
    const permisos = await idsPermisos('ingresos.registrar', 'ingresos.ver');
    const res = await admin.put(`/api/v1/roles/${idIngreso}/permisos`).send({ permisos });
    expect(res.body.datos.retirados.map((p) => p.nombre)).toEqual(['clientes.ver']);

    const repetidos = await admin.put(`/api/v1/roles/${idIngreso}/permisos`).send({ permisos: [permisos[0], permisos[0]] });
    expect(repetidos.status).toBe(422);
  });
});

describe('HU-02 Consultar un rol (FR-002)', () => {
  test.each(['mese', 'MESE'])('HU-02 esc.1: buscar "%s" encuentra el rol Mesero', async (texto) => {
    const res = await admin.get(`/api/v1/roles?q=${texto}`);
    expect(res.status).toBe(200);
    expect(res.body.datos.map((r) => r.nombre)).toEqual(['Mesero']);
    expect(res.body.datos[0]).toHaveProperty('fechaActualizacion');
  });

  test('HU-02 esc.2: nombre inexistente -> «No se encontró el rol»', async () => {
    const res = await admin.get('/api/v1/roles?q=zzzz');
    expect(res.status).toBe(200);
    expect(res.body.datos).toEqual([]);
    expect(res.body.mensaje).toBe('No se encontró el rol');
  });

  test('HU-02: detalle con descripcion, estado, fechas y permisos', async () => {
    const res = await admin.get(`/api/v1/roles/${idMesero}`);
    expect(res.status).toBe(200);
    expect(res.body.datos).toMatchObject({ nombre: 'Mesero', estado: 'activo' });
    expect(res.body.datos.permisos).toHaveLength(3);
  });

  test('HU-02: id inexistente -> 404; id no numerico -> 400', async () => {
    expect((await admin.get('/api/v1/roles/99999')).status).toBe(404);
    expect((await admin.get('/api/v1/roles/abc')).status).toBe(400);
  });
});

describe('HU-05 Listar roles (FR-007)', () => {
  test('HU-05 esc.1: nombre, numero de permisos, numero de usuarios y estado, paginados', async () => {
    const res = await admin.get('/api/v1/roles');
    expect(res.status).toBe(200);
    expect(res.body.meta).toMatchObject({ pagina: 1, limite: 10 });
    expect(res.body.meta.total).toBeGreaterThanOrEqual(6);

    const administrador = res.body.datos.find((r) => r.nombre === 'Administrador');
    expect(administrador).toMatchObject({ estado: 'activo', totalUsuarios: 2, esBase: true });
    expect(administrador.totalPermisos).toBeGreaterThan(0);
    expect(administrador).not.toHaveProperty('permisos');
  });

  test('HU-05: limit y page', async () => {
    const res = await admin.get('/api/v1/roles?limit=2&page=2');
    expect(res.body.datos).toHaveLength(2);
    expect(res.body.meta).toMatchObject({ pagina: 2, limite: 2, hayPaginaAnterior: true });
  });

  test('HU-05: ordenable por nombre y estado; sort invalido -> 422', async () => {
    const desc = await admin.get('/api/v1/roles?sort=-nombre');
    const nombres = desc.body.datos.map((r) => r.nombre);
    expect(nombres).toEqual([...nombres].sort((a, b) => b.localeCompare(a, 'es')));

    expect((await admin.get('/api/v1/roles?sort=estado')).status).toBe(200);
    expect((await admin.get('/api/v1/roles?sort=fecha')).status).toBe(422);
  });
});

describe('HU-07 Consultar los permisos de cada rol (FR-010)', () => {
  test('HU-07 esc.1: matriz agrupada por modulo con los permisos marcados', async () => {
    const res = await admin.get(`/api/v1/roles/${idMesero}/permisos`);
    expect(res.status).toBe(200);
    expect(res.body.datos.rol.nombre).toBe('Mesero');

    const modulos = Object.fromEntries(res.body.datos.modulos.map((m) => [m.modulo, m.permisos]));
    // El modulo pedidos tiene mas permisos desde la spec 016; Mesero tiene asignados estos dos.
    const asignadosPedidos = modulos.pedidos.filter((p) => p.asignado).map((p) => p.nombre).sort();
    expect(asignadosPedidos).toEqual(['pedidos.crear', 'pedidos.ver']);
    expect(modulos.ventas.find((p) => p.nombre === 'ventas.crear').asignado).toBe(true);
    expect(modulos.ingresos.every((p) => p.asignado === false)).toBe(true);
    expect(modulos).not.toHaveProperty('reportes'); // reportes.ver esta inactivo
  });

  test('HU-07: rol inexistente -> 404', async () => {
    expect((await admin.get('/api/v1/roles/99999/permisos')).status).toBe(404);
  });
});
