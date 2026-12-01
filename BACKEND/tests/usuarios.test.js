/**
 * tests/usuarios.test.js
 * Escenarios de aceptacion de la spec 002: HU-10 a HU-14 (RN-05, FR-005).
 */

const { api, db, tokenDe, idRol } = require('./ayudantes');

const CLAVE = 'Noche2026*';
let admin;
let idEmpleado;
let idCreado;

function datosUsuario(sufijo, extra = {}) {
  return {
    nombreUsuario: `mesero.${sufijo}`,
    primerNombre: 'Mateo',
    primerApellido: 'Gil',
    correo: `mesero.${sufijo}@discoteca.local`,
    contrasena: CLAVE,
    idRol: idEmpleado,
    ...extra
  };
}

beforeAll(async () => {
  admin = api(await tokenDe('admin@discoteca.local'));
  idEmpleado = await idRol('Empleado');
});

afterAll(() => db.cerrar());

describe('HU-10 Registrar un usuario (FR-001, RN-05, RNF-SEG-02)', () => {
  test('HU-10 esc.1: datos validos -> 201, sin contrasena en la respuesta y con hash bcrypt', async () => {
    const res = await admin.post('/api/v1/usuarios').send(datosUsuario('uno', { correo: 'MESERO.UNO@discoteca.local' }));
    expect(res.status).toBe(201);
    expect(res.body.mensaje).toBe('Usuario registrado correctamente');
    expect(res.body.datos).toMatchObject({
      nombreUsuario: 'mesero.uno',
      correo: 'mesero.uno@discoteca.local',
      nombreCompleto: 'Mateo Gil',
      estado: 'activo',
      rol: { id: idEmpleado, nombre: 'Empleado' }
    });
    expect(res.body.datos).not.toHaveProperty('contrasena');
    expect(res.body.datos).not.toHaveProperty('contrasenaHash');
    idCreado = res.body.datos.id;

    const fila = await db.obtenerUno('SELECT contrasena_hash FROM usuarios WHERE id_usuario = ?', [idCreado]);
    expect(fila.contrasena_hash).toMatch(/^\$2[aby]\$10\$/);
  });

  test('HU-10 esc.2: nombre de usuario o correo ya registrado -> 409 indicando el campo', async () => {
    const porNombre = await admin.post('/api/v1/usuarios').send(datosUsuario('dos', { nombreUsuario: 'MESERO.UNO' }));
    expect(porNombre.status).toBe(409);
    expect(porNombre.body.error.mensaje).toBe('Ya existe un usuario con ese nombre de usuario');

    const porCorreo = await admin.post('/api/v1/usuarios').send(datosUsuario('dos', { correo: 'mesero.uno@discoteca.local' }));
    expect(porCorreo.status).toBe(409);
    expect(porCorreo.body.error.mensaje).toBe('Ya existe un usuario con ese correo');
  });

  test('HU-10 esc.3: contrasena sin caracter especial -> 422 con la politica', async () => {
    const res = await admin.post('/api/v1/usuarios').send(datosUsuario('tres', { contrasena: 'Noche2026' }));
    expect(res.status).toBe(422);
    expect(res.body.error.detalles).toContainEqual({
      campo: 'contrasena',
      mensaje: 'La contrasena debe tener minimo 8 caracteres, con al menos una mayuscula, una minuscula, un numero y un caracter especial'
    });
  });

  test('HU-10 validaciones: nombre de usuario 4-30 con caracteres permitidos, correo valido, rol activo', async () => {
    const corto = await admin.post('/api/v1/usuarios').send(datosUsuario('x', { nombreUsuario: 'abc' }));
    expect(corto.status).toBe(422);
    const raro = await admin.post('/api/v1/usuarios').send(datosUsuario('x', { nombreUsuario: 'con espacio' }));
    expect(raro.status).toBe(422);
    const correo = await admin.post('/api/v1/usuarios').send(datosUsuario('x', { correo: 'no-es-correo' }));
    expect(correo.body.error.detalles[0].campo).toBe('correo');
    const rol = await admin.post('/api/v1/usuarios').send(datosUsuario('x', { idRol: 9999 }));
    expect(rol.status).toBe(422);
    expect(rol.body.error.detalles[0]).toMatchObject({ campo: 'idRol' });
  });

  test('HU-10: sin permiso usuarios.crear -> 403', async () => {
    const empleado = api(await tokenDe('empleado@discoteca.local'));
    const res = await empleado.post('/api/v1/usuarios').send(datosUsuario('cuatro'));
    expect(res.status).toBe(403);
  });
});

describe('HU-11 Consultar usuarios (FR-002)', () => {
  test('HU-11 esc.1: busca por nombre de usuario, correo o id, paginado', async () => {
    const porNombre = await admin.get('/api/v1/usuarios?q=mesero.uno');
    expect(porNombre.status).toBe(200);
    expect(porNombre.body.datos.map((u) => u.id)).toEqual([idCreado]);

    const porCorreo = await admin.get('/api/v1/usuarios?q=portero@discoteca');
    expect(porCorreo.body.datos[0].nombreUsuario).toBe('portero');

    const porId = await admin.get(`/api/v1/usuarios?q=${idCreado}`);
    expect(porId.body.datos.some((u) => u.id === idCreado)).toBe(true);

    const pagina = await admin.get('/api/v1/usuarios?limit=2&page=1');
    expect(pagina.body.datos).toHaveLength(2);
    expect(pagina.body.meta).toMatchObject({ pagina: 1, limite: 2, hayPaginaSiguiente: true });
  });

  test('HU-11: filtro por rol y estado; sin coincidencias -> mensaje', async () => {
    const res = await admin.get(`/api/v1/usuarios?rol=${idEmpleado}&estado=activo`);
    expect(res.body.datos.every((u) => u.rol.id === idEmpleado && u.estado === 'activo')).toBe(true);

    const nada = await admin.get('/api/v1/usuarios?q=zzzz-no-existe');
    expect(nada.body.mensaje).toBe('No se encontraron usuarios');
    expect(nada.body.meta.total).toBe(0);
  });

  test('HU-11 esc.2: detalle con fechas y sin contrasena; inexistente -> 404', async () => {
    const res = await admin.get(`/api/v1/usuarios/${idCreado}`);
    expect(res.status).toBe(200);
    expect(res.body.datos.fechaCreacion).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(res.body.datos).toHaveProperty('fechaActualizacion', null);
    expect(JSON.stringify(res.body)).not.toMatch(/contrasena/i);

    const no = await admin.get('/api/v1/usuarios/99999');
    expect(no.status).toBe(404);
  });
});

describe('HU-12 Actualizar un usuario (FR-003, RN-05)', () => {
  test('HU-12 esc.1: cambia correo y rol -> 200 con fecha de actualizacion', async () => {
    const idSupervisor = await idRol('Supervisor');
    const res = await admin.put(`/api/v1/usuarios/${idCreado}`).send({ correo: 'mateo.gil@discoteca.local', idRol: idSupervisor });
    expect(res.status).toBe(200);
    expect(res.body.mensaje).toBe('Usuario actualizado correctamente');
    expect(res.body.datos).toMatchObject({ correo: 'mateo.gil@discoteca.local', rol: { id: idSupervisor } });
    expect(res.body.datos.fechaActualizacion).toMatch(/^\d{4}-\d{2}-\d{2}T/);

    const registro = await db.obtenerUno(
      "SELECT * FROM bitacora WHERE entidad = 'usuario' AND id_entidad = ? AND accion = 'actualizar' ORDER BY id_bitacora DESC LIMIT 1",
      [idCreado]
    );
    expect(registro.valor_anterior.correo).toBe('mesero.uno@discoteca.local');
    expect(registro.valor_nuevo.correo).toBe('mateo.gil@discoteca.local');
  });

  test('HU-12 esc.2: el nombre de usuario no es modificable -> 422', async () => {
    const res = await admin.put(`/api/v1/usuarios/${idCreado}`).send({ nombreUsuario: 'otro.nombre' });
    expect(res.status).toBe(422);
    expect(res.body.error.mensaje).toBe('El nombre de usuario no se puede modificar');
  });

  test('HU-12: correo de otro usuario -> 409; sin campos -> 422', async () => {
    const dup = await admin.put(`/api/v1/usuarios/${idCreado}`).send({ correo: 'admin@discoteca.local' });
    expect(dup.status).toBe(409);
    const vacio = await admin.put(`/api/v1/usuarios/${idCreado}`).send({ desconocido: 1 });
    expect(vacio.status).toBe(422);
  });
});

describe('HU-13 Cambiar el estado de usuarios (FR-004, FR-005, RN-05)', () => {
  test('HU-13 esc.1: un usuario inactivo pierde el acceso y el cambio queda en su historial', async () => {
    const tokenCreado = await tokenDe('mateo.gil@discoteca.local');
    expect((await api(tokenCreado).get('/api/v1/roles')).status).toBe(200); // Supervisor tiene roles.ver

    const res = await admin.patch(`/api/v1/usuarios/${idCreado}/estado`).send({ estado: 'inactivo' });
    expect(res.status).toBe(200);
    expect(res.body.datos.estado).toBe('inactivo');

    expect((await api(tokenCreado).get('/api/v1/roles')).status).toBe(401);

    const historial = await admin.get(`/api/v1/usuarios/${idCreado}/historial`);
    expect(historial.body.datos[0]).toMatchObject({ accion: 'cambiar_estado', valorNuevo: { estado: 'inactivo' } });

    const mismo = await admin.patch(`/api/v1/usuarios/${idCreado}/estado`).send({ estado: 'inactivo' });
    expect(mismo.status).toBe(409);
  });

  test('HU-13 esc.2: cinco usuarios a la vez, resultado por usuario; el propio Administrador se excluye', async () => {
    const ids = [];
    for (let i = 1; i <= 5; i += 1) {
      const res = await admin.post('/api/v1/usuarios').send(datosUsuario(`lote${i}`));
      ids.push(res.body.datos.id);
    }
    const yo = await db.obtenerUno("SELECT id_usuario FROM usuarios WHERE email = 'admin@discoteca.local'");

    const res = await admin.patch('/api/v1/usuarios/estado').send({ ids: [...ids, yo.id_usuario], estado: 'inactivo' });
    expect(res.status).toBe(200);
    expect(res.body.datos).toMatchObject({ total: 6, exitosos: 5 });
    expect(res.body.datos.resultados.find((r) => r.id === yo.id_usuario)).toMatchObject({
      ok: false,
      mensaje: 'No puede cambiar su propio estado en un cambio masivo'
    });

    const filas = await db.ejecutar(`SELECT estado FROM usuarios WHERE id_usuario IN (${ids.join(',')})`);
    expect(filas.every((f) => f.estado === 'inactivo')).toBe(true);

    const invalido = await admin.patch('/api/v1/usuarios/estado').send({ ids: [], estado: 'inactivo' });
    expect(invalido.status).toBe(422);
  });

  test('FR-005: no se inactiva ni se cambia de rol al unico Administrador activo -> 409', async () => {
    const admin2 = await db.obtenerUno("SELECT id_usuario FROM usuarios WHERE email = 'admin2@discoteca.local'");
    const yo = await db.obtenerUno("SELECT id_usuario FROM usuarios WHERE email = 'admin@discoteca.local'");

    expect((await admin.patch(`/api/v1/usuarios/${admin2.id_usuario}/estado`).send({ estado: 'inactivo' })).status).toBe(200);

    const res = await admin.patch(`/api/v1/usuarios/${yo.id_usuario}/estado`).send({ estado: 'inactivo' });
    expect(res.status).toBe(409);
    expect(res.body.error.mensaje).toBe('No se puede inactivar ni cambiar de rol al unico Administrador activo');

    const rol = await admin.put(`/api/v1/usuarios/${yo.id_usuario}`).send({ idRol: idEmpleado });
    expect(rol.status).toBe(409);

    expect((await admin.patch(`/api/v1/usuarios/${admin2.id_usuario}/estado`).send({ estado: 'activo' })).status).toBe(200);
  });
});

describe('HU-14 Generar el reporte de usuarios (FR-006)', () => {
  test('HU-14 esc.1: filtros de rol y estado con totales por rol (json)', async () => {
    const res = await admin.get(`/api/v1/reportes/usuarios?rol=${idEmpleado}&estado=inactivo`);
    expect(res.status).toBe(200);
    const { total, totalesPorRol, usuarios } = res.body.datos;
    expect(total).toBeGreaterThanOrEqual(5);
    expect(usuarios.filter((u) => u.nombreUsuario.startsWith('mesero.lote'))).toHaveLength(5);
    expect(totalesPorRol).toEqual([{ idRol: idEmpleado, rol: 'Empleado', total, activos: 0, inactivos: total }]);
    expect(Object.keys(res.body.datos.usuarios[0]).sort()).toEqual(['correo', 'estado', 'fechaCreacion', 'id', 'nombreUsuario', 'rol']);

    const todos = await admin.get('/api/v1/reportes/usuarios');
    expect(todos.body.datos.totalesPorRol.length).toBeGreaterThanOrEqual(4);
  });

  test('HU-14: formato distinto de json o rango invertido -> 422', async () => {
    expect((await admin.get('/api/v1/reportes/usuarios?formato=pdf')).status).toBe(422);
    expect((await admin.get('/api/v1/reportes/usuarios?desde=2026-12-01&hasta=2026-01-01')).status).toBe(422);
  });
});
