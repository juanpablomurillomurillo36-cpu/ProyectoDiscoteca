/**
 * tests/autorizacion.test.js
 * Seguridad transversal de la spec 001: RNF-SEG-04, FR-004, FR-006 y el
 * caso limite "se inactiva un rol mientras sus usuarios tienen sesion".
 * Tambien cubre la base: /salud, 404 y JSON mal formado.
 */

const request = require('supertest');
const jwt = require('jsonwebtoken');
const { app, api, db, tokenDe, idsPermisos } = require('./ayudantes');

let admin;

beforeAll(async () => {
  admin = api(await tokenDe('admin@discoteca.local'));
});

afterAll(() => db.cerrar());

describe('Base de la API', () => {
  test('GET /api/v1/salud responde 200 con la BD conectada', async () => {
    const res = await request(app).get('/api/v1/salud');
    expect(res.status).toBe(200);
    expect(res.body.datos.baseDatos).toBe('conectada');
  });

  test('ruta inexistente -> 404 con el sobre de error', async () => {
    const res = await request(app).get('/api/v1/no-existe');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ ok: false, error: expect.objectContaining({ codigo: 'RUTA_NO_ENCONTRADA' }) });
  });

  test('JSON mal formado -> 400', async () => {
    const res = await admin.post('/api/v1/roles').set('Content-Type', 'application/json').send('{"nombre":');
    expect(res.status).toBe(400);
  });
});

describe('RNF-SEG-04 Autenticacion y permisos', () => {
  test('sin token -> 401', async () => {
    const res = await request(app).get('/api/v1/roles');
    expect(res.status).toBe(401);
    expect(res.body.error.codigo).toBe('NO_AUTENTICADO');
  });

  test('token con firma invalida o expirado -> 401', async () => {
    const falso = jwt.sign({ sub: '1' }, 'otro-secreto');
    expect((await api(falso).get('/api/v1/roles')).status).toBe(401);

    const vencido = jwt.sign({ sub: '1' }, process.env.JWT_SECRET, { expiresIn: -10 });
    expect((await api(vencido).get('/api/v1/roles')).status).toBe(401);
  });

  test('rol sin el permiso -> 403 «Acceso denegado»', async () => {
    const cliente = api(await tokenDe('cliente@discoteca.local'));
    const res = await cliente.get('/api/v1/roles');
    expect(res.status).toBe(403);
    expect(res.body.error.mensaje).toBe('Acceso denegado');
  });

  test('el Supervisor puede ver roles pero no crearlos', async () => {
    const supervisor = api(await tokenDe('supervisor@discoteca.local'));
    expect((await supervisor.get('/api/v1/roles')).status).toBe(200);
    expect((await supervisor.post('/api/v1/roles').send({ nombre: 'Intruso', permisos: [1] })).status).toBe(403);
  });
});

describe('FR-004 / FR-006 Los cambios aplican desde la siguiente peticion', () => {
  let idCajero;
  let cajero;

  beforeAll(async () => {
    const [ventasVer] = await idsPermisos('ventas.ver');
    const creado = await admin.post('/api/v1/roles').send({ nombre: 'Cajero', permisos: [ventasVer] });
    idCajero = creado.body.datos.id;

    // El registro de usuarios es la spec 002; aqui se inserta directo en la BD.
    const resultado = await db.ejecutar(
      `INSERT INTO usuarios (id_rol, nombre_usuario, primer_nombre, primer_apellido, email, contrasena_hash, estado, fecha_creacion)
       VALUES (?, 'cajero', 'Mateo', 'Henao', 'cajero@discoteca.local', 'x', 'activo', NOW())`,
      [idCajero]
    );
    cajero = api(await tokenDe('cajero@discoteca.local'));
    expect(resultado.insertId).toBeGreaterThan(0);
  });

  test('FR-004: al agregar roles.ver al rol, el MISMO token obtiene acceso', async () => {
    expect((await cajero.get('/api/v1/roles')).status).toBe(403);

    const permisos = await idsPermisos('ventas.ver', 'roles.ver');
    expect((await admin.put(`/api/v1/roles/${idCajero}/permisos`).send({ permisos })).status).toBe(200);

    expect((await cajero.get('/api/v1/roles')).status).toBe(200);
  });

  test('FR-006 caso limite: rol inactivado con sesion abierta -> la siguiente peticion responde 403', async () => {
    // Via API no se puede (RN-04: el rol tiene un usuario activo); se fuerza en BD para probar el middleware.
    await db.ejecutar("UPDATE roles SET estado = 'inactivo' WHERE id_rol = ?", [idCajero]);
    const res = await cajero.get('/api/v1/roles');
    expect(res.status).toBe(403);
    expect(res.body.error.mensaje).toBe('Acceso denegado');
    await db.ejecutar("UPDATE roles SET estado = 'activo' WHERE id_rol = ?", [idCajero]);
  });

  test('usuario inactivo -> 401', async () => {
    await db.ejecutar("UPDATE usuarios SET estado = 'inactivo' WHERE email = 'cajero@discoteca.local'");
    expect((await cajero.get('/api/v1/roles')).status).toBe(401);
  });
});
