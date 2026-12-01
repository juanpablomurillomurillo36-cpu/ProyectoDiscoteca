/**
 * tests/acceso.test.js
 * Escenarios de aceptacion de la spec 003: HU-15 a HU-19 (RN-06).
 */

const { app, api, db, tokenDe } = require('./ayudantes');
const request = require('supertest');
const notificador = require('../src/utils/notificador');

const CLAVE = 'Discoteca2026*';
const login = (usuario, contrasena = CLAVE, ua = 'Mozilla/5.0 (Windows NT 10.0)') =>
  request(app).post('/api/v1/auth/login').set('User-Agent', ua).send({ usuario, contrasena });

afterEach(() => jest.restoreAllMocks());
afterAll(() => db.cerrar());

/** Toma el token del texto del correo de recuperacion. */
async function pedirEnlace(usuario) {
  const espia = jest.spyOn(notificador, 'enviar').mockResolvedValue(true);
  const res = await request(app).post('/api/v1/auth/recuperar').send({ usuario });
  const correo = espia.mock.calls.find(([c]) => /token=/.test(c.texto));
  espia.mockRestore();
  return { res, token: correo ? correo[0].texto.match(/token=([a-f0-9]+)/)[1] : null };
}

describe('HU-15 Iniciar sesion (FR-001..FR-004, RN-06)', () => {
  test('HU-15 esc.1: credenciales correctas (correo o usuario) -> token y pantalla del rol', async () => {
    const res = await login('admin@discoteca.local');
    expect(res.status).toBe(200);
    expect(res.body.mensaje).toBe('Inicio de sesion exitoso');
    expect(res.body.datos).toMatchObject({ tipo: 'Bearer', expiraEn: '8h', pantallaInicial: 'tablero' });
    expect(res.body.datos.usuario).toMatchObject({ email: 'admin@discoteca.local', rol: { nombre: 'Administrador' } });
    expect(JSON.stringify(res.body)).not.toMatch(/contrasena/i);

    const conToken = await api(res.body.datos.token).get('/api/v1/roles');
    expect(conToken.status).toBe(200);

    const porUsuario = await login('PORTERO', CLAVE, 'Mozilla/5.0 (Linux; Android 14) Mobile');
    expect(porUsuario.body.datos.pantallaInicial).toBe('ingreso');
    const cliente = await login('cliente');
    expect(cliente.body.datos.pantallaInicial).toBe('portal-cliente');
  });

  test('HU-15 esc.2: credenciales incorrectas -> mensaje generico sin indicar cual fallo', async () => {
    const malaClave = await login('empleado', 'Otra2026*');
    const noExiste = await login('nadie.aqui', 'Otra2026*');
    for (const res of [malaClave, noExiste]) {
      expect(res.status).toBe(401);
      expect(res.body.error.mensaje).toBe('Usuario o contraseña incorrectos');
    }
    await db.ejecutar("UPDATE usuarios SET intentos_fallidos = 0 WHERE nombre_usuario = 'empleado'");
  });

  test('HU-15 esc.3 / RN-06: tres intentos fallidos bloquean 15 minutos, aun con la clave correcta', async () => {
    for (let i = 0; i < 3; i += 1) {
      expect((await login('supervisor', 'Mala2026*')).status).toBe(401);
    }
    const bloqueado = await login('supervisor');
    expect(bloqueado.status).toBe(409);
    expect(bloqueado.body.error.mensaje).toMatch(/^La cuenta esta bloqueada por 15 minutos/);

    const fila = await db.obtenerUno("SELECT bloqueado_hasta FROM usuarios WHERE nombre_usuario = 'supervisor'");
    const minutos = (new Date(fila.bloqueado_hasta) - Date.now()) / 60000;
    expect(minutos).toBeGreaterThan(14);
    expect(minutos).toBeLessThanOrEqual(15);

    // Vencido el bloqueo vuelve a entrar y el contador se reinicia.
    await db.ejecutar("UPDATE usuarios SET bloqueado_hasta = NOW() - INTERVAL 1 MINUTE WHERE nombre_usuario = 'supervisor'");
    expect((await login('supervisor')).status).toBe(200);
  });

  test('RN-06: un acierto reinicia el conteo de fallos consecutivos', async () => {
    await login('admin2', 'Mala2026*');
    await login('admin2', 'Mala2026*');
    expect((await login('admin2')).status).toBe(200);
    await login('admin2', 'Mala2026*');
    expect((await login('admin2')).status).toBe(200);
  });

  test('FR-001 / SC-001: cuenta inactiva -> rechazada', async () => {
    await db.ejecutar(
      `INSERT INTO usuarios (id_rol, nombre_usuario, primer_nombre, primer_apellido, email, contrasena_hash, estado, fecha_creacion)
       SELECT 2, 'inactivo.uno', 'Ines', 'Rua', 'inactivo.uno@discoteca.local', contrasena_hash, 'inactivo', NOW()
       FROM usuarios WHERE nombre_usuario = 'admin'`
    );
    const res = await login('inactivo.uno');
    expect(res.status).toBe(403);
    expect(res.body.datos).toBeUndefined();
  });

  test('HU-15 esc.4 / FR-004: la respuesta nunca incluye la contrasena (recordar usuario es del frontend)', async () => {
    const res = await login('admin');
    expect(JSON.stringify(res.body)).not.toContain(CLAVE);
  });

  test('FR-003: cada intento queda registrado con usuario, resultado y dispositivo', async () => {
    const filas = await db.ejecutar(
      "SELECT resultado, tipo_dispositivo, id_usuario FROM accesos WHERE usuario_ingresado = 'PORTERO' AND tipo_accion = 'login'"
    );
    expect(filas).toContainEqual(expect.objectContaining({ resultado: 'exitoso', tipo_dispositivo: 'movil' }));
    const desconocido = await db.obtenerUno("SELECT id_usuario, resultado FROM accesos WHERE usuario_ingresado = 'nadie.aqui'");
    expect(desconocido).toEqual({ id_usuario: null, resultado: 'fallido' });
  });

  test('HU-15: cuerpo incompleto -> 422', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({ usuario: 'admin' });
    expect(res.status).toBe(422);
  });
});

describe('HU-16 Recuperar la contrasena (FR-005)', () => {
  test('HU-16 esc.1: correo registrado -> enlace de un solo uso que vence en 30 minutos', async () => {
    const { res, token } = await pedirEnlace('empleado@discoteca.local');
    expect(res.status).toBe(200);
    expect(res.body.mensaje).toBe('Si la cuenta existe, enviaremos a su correo un enlace para restablecer la contraseña.');
    expect(token).toMatch(/^[a-f0-9]{64}$/);

    const fila = await db.obtenerUno(
      "SELECT t.token_hash, t.expira_en, t.fecha_creacion FROM tokens_recuperacion t JOIN usuarios u USING (id_usuario) WHERE u.nombre_usuario = 'empleado' AND t.usado = 0"
    );
    expect(fila.token_hash).not.toBe(token); // se guarda solo el hash
    expect((new Date(fila.expira_en) - new Date(fila.fecha_creacion)) / 60000).toBe(30);
  });

  test('HU-16 esc.2: correo con formato invalido -> 422', async () => {
    const res = await request(app).post('/api/v1/auth/recuperar').send({ usuario: 'correo@malo' });
    expect(res.status).toBe(422);
    expect(res.body.error.detalles[0].campo).toBe('usuario');
  });

  test('HU-16 esc.3: correo no registrado -> mismo mensaje generico y no se envia correo', async () => {
    const { res, token } = await pedirEnlace('no.existe@discoteca.local');
    expect(res.status).toBe(200);
    expect(res.body.mensaje).toBe('Si la cuenta existe, enviaremos a su correo un enlace para restablecer la contraseña.');
    expect(token).toBeNull();
  });
});

describe('HU-17 Restablecer la contrasena (FR-006, FR-007, RN-06)', () => {
  test('HU-17 esc.1: enlace vigente + politica + confirmacion -> «Contraseña actualizada» y correo de aviso', async () => {
    const { token } = await pedirEnlace('cliente');
    const espia = jest.spyOn(notificador, 'enviar').mockResolvedValue(true);

    const res = await request(app)
      .post('/api/v1/auth/restablecer')
      .send({ token, contrasena: 'NuevaClave2026!', confirmacion: 'NuevaClave2026!' });
    expect(res.status).toBe(200);
    expect(res.body.mensaje).toBe('Contraseña actualizada');
    expect(espia).toHaveBeenCalledWith(expect.objectContaining({ para: ['cliente@discoteca.local'], asunto: 'Su contraseña fue cambiada' }));

    expect((await login('cliente', 'NuevaClave2026!')).status).toBe(200);
    expect((await login('cliente')).status).toBe(401);

    // HU-17 esc.2 / caso limite: el mismo enlace ya fue usado
    const otraVez = await request(app)
      .post('/api/v1/auth/restablecer')
      .send({ token, contrasena: 'OtraClave2026!', confirmacion: 'OtraClave2026!' });
    expect(otraVez.status).toBe(409);
    expect(otraVez.body.error.mensaje).toBe('El enlace expiró o ya fue usado');
  });

  test('HU-17 esc.2: enlace vencido -> «El enlace expiró o ya fue usado»', async () => {
    const { token } = await pedirEnlace('portero');
    await db.ejecutar('UPDATE tokens_recuperacion SET expira_en = NOW() - INTERVAL 1 MINUTE WHERE usado = 0');
    const res = await request(app).post('/api/v1/auth/restablecer').send({ token, contrasena: 'Clave2026!!', confirmacion: 'Clave2026!!' });
    expect(res.status).toBe(409);
    expect(res.body.error.mensaje).toBe('El enlace expiró o ya fue usado');
  });

  test('HU-17: politica incumplida o confirmacion distinta -> 422', async () => {
    const debil = await request(app).post('/api/v1/auth/restablecer').send({ token: 'x', contrasena: 'corta', confirmacion: 'corta' });
    expect(debil.status).toBe(422);
    const distinta = await request(app)
      .post('/api/v1/auth/restablecer')
      .send({ token: 'x', contrasena: 'Clave2026!!', confirmacion: 'Clave2026!?' });
    expect(distinta.body.error.detalles).toContainEqual({ campo: 'confirmacion', mensaje: 'La confirmacion no coincide con la contraseña' });
  });
});

describe('HU-18 Cerrar sesion (FR-008)', () => {
  test('HU-18 esc.1-2: el token se invalida en el servidor y ya no abre pantallas internas', async () => {
    const { body } = await login('admin');
    const sesion = api(body.datos.token);
    expect((await sesion.get('/api/v1/auth/sesion')).status).toBe(200);

    const salir = await sesion.post('/api/v1/auth/logout');
    expect(salir.status).toBe(200);
    expect(salir.body.mensaje).toBe('Sesion cerrada correctamente');

    const despues = await sesion.get('/api/v1/roles');
    expect(despues.status).toBe(401);
    expect(despues.body.error.mensaje).toBe('La sesion fue cerrada. Inicie sesion de nuevo.');

    // Otra sesion del mismo usuario sigue activa.
    expect((await api(await tokenDe('admin@discoteca.local')).get('/api/v1/roles')).status).toBe(200);
  });

  test('HU-18: logout sin token -> 401', async () => {
    expect((await request(app).post('/api/v1/auth/logout')).status).toBe(401);
  });
});

describe('HU-19 Consultar la bitacora de accesos (FR-009)', () => {
  test('HU-19 esc.1: por rango de fechas, filtrable por usuario y resultado', async () => {
    const admin = api(await tokenDe('admin@discoteca.local'));
    const hoy = new Date().toLocaleDateString('en-CA');

    const res = await admin.get(`/api/v1/auth/accesos?desde=${hoy}&hasta=${hoy}&usuario=supervisor&exitoso=false`);
    expect(res.status).toBe(200);
    expect(res.body.meta.total).toBeGreaterThanOrEqual(4);
    expect(res.body.datos.every((a) => a.exitoso === false)).toBe(true);
    expect(res.body.datos[0]).toEqual(
      expect.objectContaining({ fechaHora: expect.any(String), usuarioIngresado: 'supervisor', tipoDispositivo: 'escritorio' })
    );

    const malo = await admin.get('/api/v1/auth/accesos?exitoso=quizas');
    expect(malo.status).toBe(422);
  });

  test('HU-19: sin permiso accesos.ver -> 403', async () => {
    const empleado = api(await tokenDe('empleado@discoteca.local'));
    expect((await empleado.get('/api/v1/auth/accesos')).status).toBe(403);
  });
});
