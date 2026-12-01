/**
 * tests/empleados.test.js
 * Escenarios de aceptacion de la spec 011: HU-67 a HU-75 (RN-18).
 */

const request = require('supertest');
const { app, api, db, tokenDe, idRol } = require('./ayudantes');

let admin;
let idBartender;
let idEmpleado;

const nuevo = (extra = {}) => ({
  primerNombre: 'Andrea',
  primerApellido: 'Mesa',
  tipoDocumento: 'CC',
  numeroDocumento: '1036777888',
  fechaNacimiento: '1995-09-09',
  telefono: '3159990000',
  correo: 'andrea.mesa@discoteca.local',
  idCategoria: 1,
  fechaIngreso: '2026-01-15',
  aceptaDatos: true,
  ...extra
});

beforeAll(async () => {
  admin = api(await tokenDe('admin@discoteca.local'));
});

afterAll(() => db.cerrar());

describe('HU-67 Registrar una categoria de empleado (FR-001)', () => {
  test('HU-67 esc.1: «Bartender» con descripcion y estado activo', async () => {
    const res = await admin.post('/api/v1/categorias-empleados').send({ nombre: 'Bartender', descripcion: 'Prepara cocteles', estado: 'activo' });
    expect(res.status).toBe(201);
    expect(res.body.mensaje).toBe('Categoria de empleado registrada correctamente');
    idBartender = res.body.datos.id;
  });

  test('HU-67 esc.2: nombre ya usado -> 409; solo el Administrador', async () => {
    expect((await admin.post('/api/v1/categorias-empleados').send({ nombre: 'dj' })).status).toBe(409);
    const empleado = api(await tokenDe('empleado@discoteca.local'));
    expect((await empleado.post('/api/v1/categorias-empleados').send({ nombre: 'Host' })).status).toBe(403);
  });
});

describe('HU-68 Consultar las categorias de empleado (FR-002)', () => {
  test('HU-68 esc.1: buscar «dj» -> nombre, descripcion, estado y numero de empleados; o mensaje', async () => {
    const res = await admin.get('/api/v1/categorias-empleados?q=dj');
    expect(res.body.datos[0]).toMatchObject({ nombre: 'DJ', estado: 'activo', totalEmpleados: 2 });
    expect((await admin.get('/api/v1/categorias-empleados?q=astronauta')).body.mensaje).toBe('No se encontraron categorias de empleado');
  });
});

describe('HU-69 Actualizar una categoria de empleado (FR-003)', () => {
  test('HU-69 esc.1 y 3: cambiar la descripcion; nombre repetido -> error', async () => {
    const res = await admin.put(`/api/v1/categorias-empleados/${idBartender}`).send({ descripcion: 'Barra principal y VIP' });
    expect(res.status).toBe(200);
    expect(res.body.mensaje).toBe('Categoria de empleado actualizada correctamente');
    expect((await admin.put(`/api/v1/categorias-empleados/${idBartender}`).send({ nombre: 'Mesero' })).status).toBe(409);
  });
});

describe('HU-70 Cambiar el estado de una categoria de empleado (FR-004)', () => {
  test('HU-70 esc.1: inactiva no se ofrece al registrar empleados', async () => {
    const res = await admin.patch(`/api/v1/categorias-empleados/${idBartender}/estado`).send({ estado: 'inactivo' });
    expect(res.body.datos.estado).toBe('inactivo');
    const emp = await admin.post('/api/v1/empleados').send(nuevo({ numeroDocumento: '1036777000', correo: null, idCategoria: idBartender }));
    expect(emp.status).toBe(422);
    expect(emp.body.error.mensaje).toBe('La categoria de empleado esta inactiva y no se le pueden asignar empleados');
    await admin.patch(`/api/v1/categorias-empleados/${idBartender}/estado`).send({ estado: 'activo' });
  });
});

describe('HU-71 Registrar un empleado (FR-005, FR-006)', () => {
  test('HU-71 esc.1: categoria DJ y fecha de ingreso -> activo con fecha de registro', async () => {
    const res = await admin.post('/api/v1/empleados').send(nuevo());
    expect(res.status).toBe(201);
    expect(res.body.mensaje).toBe('Empleado registrado correctamente');
    expect(res.body.datos).toMatchObject({ estado: 'activo', categoria: { id: 1, nombre: 'DJ' }, fechaIngreso: '2026-01-15', usuario: null });
    expect(res.body.datos.fechaCreacion).toMatch(/T/);
    idEmpleado = res.body.datos.id;
  });

  test('HU-71 esc.2: documento repetido -> 409; menor de edad o fecha invalida -> 422', async () => {
    expect((await admin.post('/api/v1/empleados').send(nuevo({ correo: 'otro@d.local' }))).status).toBe(409);
    const menor = new Date();
    menor.setFullYear(menor.getFullYear() - 17);
    const res = await admin.post('/api/v1/empleados').send(nuevo({ numeroDocumento: '1036777001', fechaNacimiento: menor.toLocaleDateString('en-CA') }));
    expect(res.body.error.detalles).toContainEqual({ campo: 'fechaNacimiento', mensaje: 'El empleado debe ser mayor de 18 años' });
    expect((await admin.post('/api/v1/empleados').send(nuevo({ numeroDocumento: '1036777002', fechaNacimiento: '1995-02-30' }))).status).toBe(422);
  });

  test('HU-71 esc.3 / FR-006: «Crear usuario» con un rol crea el usuario vinculado', async () => {
    const idEmpleadoRol = await idRol('Empleado');
    const res = await admin.post('/api/v1/empleados').send(
      nuevo({ numeroDocumento: '1036777003', correo: 'bar.tender@discoteca.local', idCategoria: idBartender, usuario: { nombreUsuario: 'bar.tender', contrasena: 'Barra2026*', idRol: idEmpleadoRol } })
    );
    expect(res.status).toBe(201);
    expect(res.body.datos.usuario).toMatchObject({ nombreUsuario: 'bar.tender' });
    const login = await request(app).post('/api/v1/auth/login').send({ usuario: 'bar.tender', contrasena: 'Barra2026*' });
    expect(login.status).toBe(200);

    const sinCorreo = await admin.post('/api/v1/empleados').send(nuevo({ numeroDocumento: '1036777004', correo: null, usuario: { nombreUsuario: 'x.y.z', contrasena: 'Barra2026*', idRol: idEmpleadoRol } }));
    expect(sinCorreo.body.error.detalles).toContainEqual({ campo: 'correo', mensaje: 'El empleado necesita un correo para crear su usuario' });
    const claveDebil = await admin.post('/api/v1/empleados').send(nuevo({ numeroDocumento: '1036777005', correo: 'x5@d.local', usuario: { nombreUsuario: 'xcinco', contrasena: 'debil', idRol: idEmpleadoRol } }));
    expect(claveDebil.body.error.detalles[0].campo).toBe('usuario.contrasena');
    // Nada se guardo del empleado fallido.
    expect(await db.obtenerUno("SELECT id_empleado FROM empleados WHERE documento = '1036777005'")).toBeNull();
  });
});

describe('HU-72 Consultar empleados (FR-007)', () => {
  test('HU-72 esc.1-2: por nombre, apellido, documento o id; filtros y orden; mensaje sin coincidencias', async () => {
    for (const q of ['andrea', 'mesa', '1036777888', String(idEmpleado)]) {
      const res = await admin.get(`/api/v1/empleados?q=${q}`);
      expect(res.body.datos.some((e) => e.id === idEmpleado)).toBe(true);
    }
    const djs = await admin.get('/api/v1/empleados?categoria=1&estado=activo&sort=apellido');
    expect(djs.body.datos.every((e) => e.categoria.id === 1 && e.estado === 'activo')).toBe(true);
    expect((await admin.get('/api/v1/empleados?q=nadie-asi')).body.mensaje).toBe('No se encontraron empleados');
  });
});

describe('HU-73 Actualizar un empleado (FR-008)', () => {
  test('HU-73 esc.1: telefono y categoria quedan en el historial (SC-001)', async () => {
    const res = await admin.put(`/api/v1/empleados/${idEmpleado}`).send({ telefono: '3150001111', idCategoria: 2 });
    expect(res.status).toBe(200);
    expect(res.body.datos.categoria.nombre).toBe('Mesero');
    expect(res.body.datos.historial[0]).toMatchObject({ accion: 'actualizar', valorAnterior: { telefono: '3159990000', idCategoria: 1 }, valorNuevo: { telefono: '3150001111', idCategoria: 2 } });
  });
});

describe('HU-74 Cambiar el estado de un empleado (FR-009, RN-18)', () => {
  test('HU-74 esc.1-2: inactivar lista los turnos futuros e inactiva su usuario', async () => {
    const vinculado = await db.obtenerUno("SELECT id_empleado, id_usuario FROM empleados WHERE documento = '1036777003'");
    await db.ejecutar(
      `INSERT INTO agenda_empleado (id_empleados, id_servicios, fecha, hora_inicio, hora_fin, estado) VALUES
       (?, 3, CURDATE() + INTERVAL 2 DAY, '21:00:00', '02:00:00', 'programada'),
       (?, 3, CURDATE() - INTERVAL 2 DAY, '21:00:00', '02:00:00', 'completada')`,
      [vinculado.id_empleado, vinculado.id_empleado]
    );
    const res = await admin.patch(`/api/v1/empleados/${vinculado.id_empleado}/estado`).send({ estado: 'inactivo' });
    expect(res.status).toBe(200);
    expect(res.body.datos.empleado.estado).toBe('inactivo');
    expect(res.body.datos.turnosAfectados).toHaveLength(1);
    expect(res.body.datos.aviso).toBe('El empleado tiene 1 turno(s) futuro(s) afectado(s): reasignelos o cancelelos.');
    expect((await db.obtenerUno('SELECT estado FROM usuarios WHERE id_usuario = ?', [vinculado.id_usuario])).estado).toBe('inactivo');

    // Reactivar y volver a inactivar cancelando los turnos (caso limite).
    await admin.patch(`/api/v1/empleados/${vinculado.id_empleado}/estado`).send({ estado: 'activo' });
    const cancelar = await admin.patch(`/api/v1/empleados/${vinculado.id_empleado}/estado`).send({ estado: 'inactivo', cancelarTurnos: true });
    expect(cancelar.body.datos.turnosAfectados[0].estado).toBe('cancelada');
    expect(await db.obtenerUno("SELECT COUNT(*) AS n FROM agenda_empleado WHERE id_empleados = ? AND estado = 'programada'", [vinculado.id_empleado])).toEqual({ n: 0 });
  });
});

describe('HU-75 Generar el reporte de empleados (FR-010)', () => {
  test('HU-75 esc.1: filtros de categoria y estado con totales por categoria', async () => {
    const res = await admin.get('/api/v1/reportes/empleados?estado=activo');
    expect(res.body.datos.empleados.every((e) => e.estado === 'activo')).toBe(true);
    expect(res.body.datos.totalesPorCategoria.reduce((s, g) => s + g.total, 0)).toBe(res.body.datos.total);
  });
});
