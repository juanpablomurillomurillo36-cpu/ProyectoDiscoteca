/**
 * tests/permisos.test.js
 * Escenarios de aceptacion de la spec 001 para permisos: HU-06, HU-08.
 */

const { api, db, tokenDe, idsPermisos, idRol } = require('./ayudantes');
const notificador = require('../src/utils/notificador');

let admin;
let idPuntos;

beforeAll(async () => {
  admin = api(await tokenDe('admin@discoteca.local'));
});

afterEach(() => jest.restoreAllMocks());

afterAll(() => db.cerrar());

describe('HU-06 Registrar un permiso = paquete de acciones (FR-008, FR-009; 2026-12-05)', () => {
  test('HU-06 esc.1: registra "Canje de puntos" activo con las acciones elegidas', async () => {
    const acciones = await idsPermisos('programa_puntos.consultar', 'productos.ver');
    const res = await admin.post('/api/v1/permisos').send({ nombre: 'Canje de puntos', descripcion: 'Consultar puntos y productos', acciones });

    expect(res.status).toBe(201);
    expect(res.body.mensaje).toBe('Permiso registrado correctamente');
    expect(res.body.datos).toMatchObject({ nombre: 'Canje de puntos', modulo: 'personalizados', tipo: 'paquete', estado: 'activo' });
    expect(res.body.datos.acciones.map((a) => a.nombre).sort()).toEqual(['productos.ver', 'programa_puntos.consultar']);
    expect(res.body.datos.fechaCreacion).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    idPuntos = res.body.datos.id;

    const registro = await db.obtenerUno("SELECT accion FROM bitacora WHERE entidad = 'permiso' AND id_entidad = ?", [idPuntos]);
    expect(registro.accion).toBe('crear');
  });

  test('HU-06 esc.2: nombre ya registrado -> 409 (sin distinguir mayusculas)', async () => {
    const res = await admin.post('/api/v1/permisos').send({ nombre: 'CANJE DE PUNTOS', acciones: await idsPermisos('programa_puntos.consultar') });
    expect(res.status).toBe(409);
    expect(res.body.error.mensaje).toBe('Ya existe un permiso con ese nombre');
  });

  test('HU-06: sin acciones, nombre corto o acciones que no existen o son paquetes -> 422', async () => {
    const sinAcciones = await admin.post('/api/v1/permisos').send({ nombre: 'Vacio' });
    expect(sinAcciones.status).toBe(422);
    expect(sinAcciones.body.error.detalles.map((d) => d.campo)).toContain('acciones');

    const corto = await admin.post('/api/v1/permisos').send({ nombre: 'ab', acciones: await idsPermisos('programa_puntos.consultar') });
    expect(corto.status).toBe(422);

    const inexistente = await admin.post('/api/v1/permisos').send({ nombre: 'Fantasma', acciones: [99999] });
    expect(inexistente.status).toBe(422);

    const anidado = await admin.post('/api/v1/permisos').send({ nombre: 'Paquete de paquetes', acciones: [idPuntos] });
    expect(anidado.status).toBe(422);
  });

  test('HU-06: el rol con el paquete puede hacer sus acciones y nada mas', async () => {
    const idSupervisor = await idRol('Supervisor');
    const originales = await idsPermisos('roles.ver', 'permisos.ver', 'pedidos.ver', 'ventas.ver');
    const supervisor = api(await tokenDe('supervisor@discoteca.local'));
    expect((await supervisor.get('/api/v1/productos')).status).toBe(403);

    await admin.put(`/api/v1/roles/${idSupervisor}/permisos`).send({ permisos: [...originales, idPuntos] });
    expect((await supervisor.get('/api/v1/productos')).status).toBe(200);
    expect((await supervisor.post('/api/v1/productos').send({})).status).toBe(403);
    const sesion = await supervisor.get('/api/v1/auth/sesion');
    expect(sesion.body.datos.permisos).toEqual(expect.arrayContaining(['productos.ver', 'programa_puntos.consultar']));

    // Paquete inactivo: deja de conceder (se retira del rol antes, RN-03).
    await admin.put(`/api/v1/roles/${idSupervisor}/permisos`).send({ permisos: originales });
    expect((await supervisor.get('/api/v1/productos')).status).toBe(403);
  });

  test('PUT /permisos/:id cambia las acciones de un paquete; una accion del sistema no se edita', async () => {
    const acciones = await idsPermisos('programa_puntos.consultar');
    const res = await admin.put(`/api/v1/permisos/${idPuntos}`).send({ acciones });
    expect(res.status).toBe(200);
    expect(res.body.datos.acciones.map((a) => a.nombre)).toEqual(['programa_puntos.consultar']);

    const [idVer] = await idsPermisos('pedidos.ver');
    const accion = await admin.put(`/api/v1/permisos/${idVer}`).send({ descripcion: 'otra' });
    expect(accion.status).toBe(409);
  });

  test('HU-06 FR-009: filtra por modulo, tipo y texto, paginado', async () => {
    const porModulo = await admin.get('/api/v1/permisos?modulo=roles');
    expect(porModulo.status).toBe(200);
    expect(porModulo.body.meta.total).toBe(5);
    expect(porModulo.body.datos.every((p) => p.modulo === 'roles')).toBe(true);

    const porTexto = await admin.get('/api/v1/permisos?q=canje de');
    expect(porTexto.body.datos.map((p) => p.nombre)).toEqual(['Canje de puntos']);

    const paquetes = await admin.get('/api/v1/permisos?tipo=paquete');
    expect(paquetes.body.datos.every((p) => p.tipo === 'paquete')).toBe(true);

    const pagina = await admin.get('/api/v1/permisos?limit=5');
    expect(pagina.body.datos).toHaveLength(5);
  });

  test('HU-06 FR-009: lista de modulos para agrupar', async () => {
    const res = await admin.get('/api/v1/permisos/modulos');
    expect(res.status).toBe(200);
    expect(res.body.datos).toContainEqual({ modulo: 'personalizados', total: 3, activos: 3 });
  });
});

describe('HU-08 Cambiar el estado de un permiso (FR-011, FR-012, RN-03)', () => {
  test('HU-08 esc.1: inactiva un permiso sin roles, deja de ofrecerse y se notifica a los demas administradores', async () => {
    const espia = jest.spyOn(notificador, 'enviar').mockResolvedValue(true);

    const res = await admin.patch(`/api/v1/permisos/${idPuntos}/estado`).send({ estado: 'inactivo' });
    expect(res.status).toBe(200);
    expect(res.body.datos.estado).toBe('inactivo');

    expect(espia).toHaveBeenCalledTimes(1);
    const correo = espia.mock.calls[0][0];
    expect(correo.para).toEqual(['admin2@discoteca.local']); // no a quien lo inactivo
    expect(correo.asunto).toContain('Canje de puntos');

    const matriz = await admin.get(`/api/v1/roles/${await idRol('Supervisor')}/permisos`);
    expect(matriz.body.datos.modulos.flatMap((m) => m.permisos.map((p) => p.id))).not.toContain(idPuntos);
  });

  test('HU-08 esc.2: un permiso asociado a un rol no se inactiva -> 409', async () => {
    const [idPedidosVer] = await idsPermisos('pedidos.ver');
    const res = await admin.patch(`/api/v1/permisos/${idPedidosVer}/estado`).send({ estado: 'inactivo' });
    expect(res.status).toBe(409);
    expect(res.body.error.mensaje).toMatch(/asociado a \d+ rol/);
  });

  test('HU-08: reactivar no notifica; mismo estado -> 409', async () => {
    const espia = jest.spyOn(notificador, 'enviar');
    const res = await admin.patch(`/api/v1/permisos/${idPuntos}/estado`).send({ estado: 'activo' });
    expect(res.status).toBe(200);
    expect(espia).not.toHaveBeenCalled();

    const otraVez = await admin.patch(`/api/v1/permisos/${idPuntos}/estado`).send({ estado: 'activo' });
    expect(otraVez.status).toBe(409);
  });

  test('HU-08 FR-011: un usuario que no es Administrador no puede, aunque tenga el permiso -> 403', async () => {
    const idSupervisor = await idRol('Supervisor');
    const originales = await idsPermisos('roles.ver', 'permisos.ver', 'pedidos.ver', 'ventas.ver');
    const [idCambiar] = await idsPermisos('permisos.cambiar_estado');
    await admin.put(`/api/v1/roles/${idSupervisor}/permisos`).send({ permisos: [...originales, idCambiar] });

    const supervisor = api(await tokenDe('supervisor@discoteca.local'));
    const res = await supervisor.patch(`/api/v1/permisos/${idPuntos}/estado`).send({ estado: 'inactivo' });
    expect(res.status).toBe(403);
    expect(res.body.error.mensaje).toBe('Solo el Administrador puede cambiar el estado de los permisos.');

    await admin.put(`/api/v1/roles/${idSupervisor}/permisos`).send({ permisos: originales });
  });

  test('HU-08: permiso inexistente -> 404', async () => {
    const res = await admin.patch('/api/v1/permisos/99999/estado').send({ estado: 'inactivo' });
    expect(res.status).toBe(404);
  });
});
