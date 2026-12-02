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

describe('HU-06 Registrar un permiso (FR-008, FR-009)', () => {
  test('HU-06 esc.1: registra puntos.canjear activo, con modulo y fecha de creacion', async () => {
    const res = await admin.post('/api/v1/permisos').send({ nombre: 'puntos.canjear', descripcion: 'Canjear puntos por beneficios' });

    expect(res.status).toBe(201);
    expect(res.body.mensaje).toBe('Permiso registrado correctamente');
    expect(res.body.datos).toMatchObject({ nombre: 'puntos.canjear', modulo: 'puntos', estado: 'activo' });
    expect(res.body.datos.fechaCreacion).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    idPuntos = res.body.datos.id;

    const registro = await db.obtenerUno("SELECT accion FROM bitacora WHERE entidad = 'permiso' AND id_entidad = ?", [idPuntos]);
    expect(registro.accion).toBe('crear');
  });

  test('HU-06 esc.2: nombre ya registrado -> 409 (sin distinguir mayusculas)', async () => {
    const res = await admin.post('/api/v1/permisos').send({ nombre: 'Puntos.Canjear' });
    expect(res.status).toBe(409);
    expect(res.body.error.mensaje).toBe('Ya existe un permiso con ese nombre');
  });

  test.each(['puntoscanjear', 'puntos canjear', 'puntos.', '.canjear', 'puntos.canjear.todo'])(
    'HU-06: formato modulo.accion invalido "%s" -> 422',
    async (nombre) => {
      const res = await admin.post('/api/v1/permisos').send({ nombre });
      expect(res.status).toBe(422);
    }
  );

  test('HU-06 FR-009: filtra por modulo y por texto, paginado', async () => {
    const porModulo = await admin.get('/api/v1/permisos?modulo=roles');
    expect(porModulo.status).toBe(200);
    expect(porModulo.body.meta.total).toBe(5);
    expect(porModulo.body.datos.every((p) => p.modulo === 'roles')).toBe(true);

    const porTexto = await admin.get('/api/v1/permisos?q=canjear');
    expect(porTexto.body.datos.map((p) => p.nombre)).toEqual(['puntos.canjear']);

    const pagina = await admin.get('/api/v1/permisos?limit=5');
    expect(pagina.body.datos).toHaveLength(5);
  });

  test('HU-06 FR-009: lista de modulos para agrupar', async () => {
    const res = await admin.get('/api/v1/permisos/modulos');
    expect(res.status).toBe(200);
    expect(res.body.datos).toContainEqual({ modulo: 'puntos', total: 1, activos: 1 });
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
    expect(correo.asunto).toContain('puntos.canjear');

    const matriz = await admin.get(`/api/v1/roles/${await idRol('Supervisor')}/permisos`);
    expect(matriz.body.datos.modulos.map((m) => m.modulo)).not.toContain('puntos');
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
