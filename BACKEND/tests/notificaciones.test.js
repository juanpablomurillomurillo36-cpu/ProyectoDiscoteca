/**
 * tests/notificaciones.test.js
 * Escenarios de aceptacion de la spec 018 (Telegram con respaldo por correo):
 * HU-132b, HU-126 a HU-132, FR-013 (transversal), RN-36..RN-38b.
 * Nunca se llama a Telegram: se inyecta un transporte simulado de la Bot API.
 */

const { api, app, db, tokenDe } = require('./ayudantes');
const request = require('supertest');
const telegram = require('../src/utils/telegram');
const notificador = require('../src/utils/notificador');
const telegramService = require('../src/services/vinculoTelegram.service');
const campanaService = require('../src/services/campana.service');
const configCumpleanosService = require('../src/services/configCumpleanos.service');
const suscripcionService = require('../src/services/suscripcionCliente.service');

const { ErrorTelegram } = telegram;

let admin;
let empleado;
let cliente;
let llamadas = [];
const fallos = new Map(); // chat_id -> funcion que lanza
let actualizacion = 1000;
let idMostrador; // cliente sin cuenta propio (clientes.test le crea cuenta al cliente 2 semilla)
const CORREO_MOSTRADOR = 'mostrador.telegram@correo.local';

/** Transporte simulado: registra la llamada y responde como la Bot API. */
async function transporteFalso(metodo, parametros) {
  llamadas.push({ metodo, ...parametros });
  const falla = fallos.get(String(parametros.chat_id));
  if (falla) falla();
  if (metodo === 'getUpdates') return [];
  if (metodo === 'answerCallbackQuery') return true;
  return { message_id: 9000 + llamadas.length };
}

const enviadosA = (chatId) => llamadas.filter((l) => ['sendMessage', 'sendPhoto'].includes(l.metodo) && String(l.chat_id) === String(chatId));
const textoDe = (l) => l.text ?? l.caption;
const codigoDe = (enlace) => new URL(enlace).searchParams.get('start');

function iniciar(chatId, codigo, username = 'usuario_prueba') {
  actualizacion += 1;
  return telegramService.procesarActualizacion({ update_id: actualizacion, message: { message_id: 1, chat: { id: chatId, type: 'private' }, from: { id: chatId, username }, text: `/start ${codigo}` } });
}

/** 'AAAA-MM-DDTHH:mm' local a n dias. */
function fechaHora(dias, hora = '16:00') {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  return `${d.toLocaleDateString('en-CA')}T${hora}`;
}

async function nuevaLista(nombre, miembros, tipoNotificacion = 'promocion') {
  const res = await empleado.post('/api/v1/listas').send({ nombre, tipoNotificacion, miembros });
  return res.body.datos.id;
}

beforeAll(async () => {
  admin = api(await tokenDe('admin@discoteca.local'));
  empleado = api(await tokenDe('empleado@discoteca.local'));
  cliente = api(await tokenDe('cliente@discoteca.local'));
  telegram.usarTransporte(transporteFalso);
  const r = await db.ejecutar(
    `INSERT INTO clientes (id_categoria_cliente, tipo_documento, documento, primer_nombre, primer_apellido, fecha_nacimiento, email, es_vip, acepta_datos, acepta_promociones, estado, puntos_acumulados, fecha_creacion)
     VALUES (1, 'CC', '1077000001', 'Mostrador', 'Telegram', '1990-06-15', ?, 0, 1, 1, 'activo', 0, NOW())`,
    [CORREO_MOSTRADOR]
  );
  idMostrador = r.insertId;
});

beforeEach(() => {
  llamadas = [];
  fallos.clear();
});

afterEach(() => jest.restoreAllMocks());

afterAll(async () => {
  telegram.usarTransporte(null);
  await db.cerrar();
});

describe('HU-132b Vincular mi Telegram (FR-000, FR-014)', () => {
  let enlace;

  test('HU-132b esc.1: enlace t.me/<bot>?start=<codigo> de un solo uso que vence en 30 minutos', async () => {
    const res = await empleado.post('/api/v1/telegram/vinculos');
    expect(res.status).toBe(201);
    expect(res.body.datos.enlace).toMatch(/^https:\/\/t\.me\/\w+\?start=[0-9a-f]{32}$/);
    expect(res.body.datos.minutosVigencia).toBe(30);
    const minutos = (new Date(res.body.datos.expiraEn) - Date.now()) / 60000;
    expect(minutos).toBeGreaterThan(28);
    expect(minutos).toBeLessThanOrEqual(30.1);
    expect(JSON.stringify(res.body)).not.toMatch(/bot\d+:/); // RNF-SEG-08: nunca el token
    enlace = res.body.datos.enlace;
  });

  test('HU-132b esc.2: /start <codigo> -> el bot confirma y el perfil muestra Telegram vinculado', async () => {
    expect(await iniciar(200000001, codigoDe(enlace), 'camilo_z')).toBe('vinculado');
    expect(textoDe(enviadosA(200000001)[0])).toMatch(/quedó vinculada/);
    const me = await empleado.get('/api/v1/telegram/vinculos/me');
    expect(me.body.datos).toMatchObject({ vinculado: true, usuarioTelegram: 'camilo_z', chat: '***0001', estado: 'activo', botConfigurado: true });
  });

  test('HU-132b esc.3: codigo usado, inexistente o vencido -> el bot dice que no es valido y no vincula', async () => {
    expect(await iniciar(200000099, codigoDe(enlace))).toBe('codigo_invalido');
    expect(textoDe(enviadosA(200000099)[0])).toMatch(/no es válido/);
    expect(await iniciar(200000099, 'f'.repeat(32))).toBe('codigo_invalido');
    const otro = (await admin.post('/api/v1/telegram/vinculos')).body.datos.enlace;
    await db.ejecutar('UPDATE codigos_vinculacion SET expira_en = NOW() - INTERVAL 1 MINUTE WHERE tipo_titular = ? AND id_titular = 1 AND usado = 0', ['usuario']);
    expect(await iniciar(200000099, codigoDe(otro))).toBe('codigo_invalido');
    const admin1 = await admin.get('/api/v1/telegram/vinculos/me');
    expect(admin1.body.datos.chat).toBe('***0003'); // sigue el vinculo semilla
  });

  test('HU-132b: /start sin codigo, /ayuda y mensajes de grupo', async () => {
    expect(await telegramService.procesarActualizacion({ update_id: 1, message: { chat: { id: 300, type: 'private' }, text: '/start' } })).toBe('bienvenida');
    expect(await telegramService.procesarActualizacion({ update_id: 2, message: { chat: { id: 300, type: 'private' }, text: '/ayuda' } })).toBe('ayuda');
    expect(textoDe(enviadosA(300)[1])).toMatch(/\/baja/);
    expect(await telegramService.procesarActualizacion({ update_id: 3, message: { chat: { id: -5, type: 'group' }, text: '/baja' } })).toBe('ignorada');
  });

  test('HU-132b esc.4: desvincular -> los avisos vuelven a llegar por correo', async () => {
    const res = await empleado.delete('/api/v1/telegram/vinculos/me');
    expect(res.status).toBe(200);
    expect(res.body.datos).toMatchObject({ vinculado: false, motivo: 'Desvinculado por el titular' });
    const correo = jest.spyOn(notificador, 'enviarCorreo');
    await notificador.enviar({ para: ['empleado@discoteca.local'], asunto: 'Aviso', texto: 'Prueba' });
    expect(enviadosA(200000001)).toHaveLength(0);
    expect(correo).toHaveBeenCalledWith(expect.objectContaining({ para: ['empleado@discoteca.local'] }));
    expect((await empleado.delete('/api/v1/telegram/vinculos/me')).status).toBe(404);
  });

  test('HU-132b esc.4 / RN-37: bloquear el bot (my_chat_member kicked) desactiva el vinculo', async () => {
    const e = (await empleado.post('/api/v1/telegram/vinculos')).body.datos.enlace;
    await iniciar(200000002, codigoDe(e));
    expect(await telegramService.procesarActualizacion({ update_id: 9, my_chat_member: { chat: { id: 200000002 }, new_chat_member: { status: 'kicked' } } })).toBe('bloqueado');
    const me = await empleado.get('/api/v1/telegram/vinculos/me');
    expect(me.body.datos).toMatchObject({ vinculado: false, motivo: 'El usuario bloqueo el bot' });
  });

  test('HU-132b: el personal genera el enlace de un cliente sin cuenta; sin bot configurado -> 503', async () => {
    const res = await empleado.post(`/api/v1/telegram/clientes/${idMostrador}/vinculos`);
    expect(res.status).toBe(201);
    expect(await iniciar(200000003, codigoDe(res.body.datos.enlace))).toBe('vinculado');
    const [v] = await db.ejecutar("SELECT tipo_titular, id_titular FROM vinculos_telegram WHERE chat_id = 200000003 AND estado = 'activo'");
    expect(v).toEqual({ tipo_titular: 'cliente', id_titular: idMostrador });
    expect((await cliente.post(`/api/v1/telegram/clientes/${idMostrador}/vinculos`)).status).toBe(403);
    telegram.usarTransporte(null);
    const sinBot = await cliente.post('/api/v1/telegram/vinculos');
    telegram.usarTransporte(transporteFalso);
    expect(sinBot.status).toBe(503); // spec 021: API externa no disponible
    expect(sinBot.body.error.codigo).toBe('API_EXTERNA_NO_DISPONIBLE');
  });
});

describe('FR-013 / RN-38b Canal transversal: Telegram, si no correo, si no omitido', () => {
  test('un aviso del sistema al correo de un usuario vinculado sale por Telegram y queda registrado', async () => {
    const correo = jest.spyOn(notificador, 'enviarCorreo');
    expect(await notificador.enviar({ para: ['cliente@discoteca.local'], asunto: 'Reserva confirmada', texto: 'Su reserva <R-1> quedo confirmada' })).toBe(true);
    const [m] = enviadosA(100000001);
    expect(m).toMatchObject({ metodo: 'sendMessage', parse_mode: 'HTML' });
    expect(m.text).toBe('<b>Reserva confirmada</b>\n\nSu reserva &lt;R-1&gt; quedo confirmada');
    expect(correo).not.toHaveBeenCalled();
    const [envio] = await db.ejecutar("SELECT canal, estado, tipo FROM envios WHERE asunto = 'Reserva confirmada' ORDER BY id_envio DESC LIMIT 1");
    expect(envio).toEqual({ canal: 'telegram', estado: 'enviado', tipo: 'sistema' });
  });

  test('el cliente sin cuenta vinculado desde el mostrador tambien recibe por Telegram', async () => {
    await notificador.enviar({ para: [CORREO_MOSTRADOR], asunto: 'Hola', texto: 'Prueba' });
    expect(enviadosA(200000003)).toHaveLength(1);
  });

  test('SC-003: Telegram 403 -> vinculo inactivo, ese aviso sale por correo y los siguientes tambien', async () => {
    fallos.set('200000003', () => {
      throw new ErrorTelegram(403, 'Forbidden: bot was blocked by the user');
    });
    expect(await notificador.enviar({ para: [CORREO_MOSTRADOR], asunto: 'Bloqueo 1', texto: 'x' })).toBe(true);
    const [f] = await db.ejecutar("SELECT canal, estado, motivo FROM envios WHERE asunto = 'Bloqueo 1'");
    expect(f).toEqual({ canal: 'correo', estado: 'enviado', motivo: 'El usuario bloqueo el bot' });
    const [v] = await db.ejecutar("SELECT estado FROM vinculos_telegram WHERE chat_id = '200000003'");
    expect(v.estado).toBe('inactivo');
    const correo = jest.spyOn(notificador, 'enviarCorreo');
    await notificador.enviar({ para: [CORREO_MOSTRADOR], asunto: 'Bloqueo 2', texto: 'x' });
    expect(correo).toHaveBeenCalledWith(expect.objectContaining({ para: [CORREO_MOSTRADOR] }));
  });

  test('caso limite 429: espera retry_after y reintenta sin perder el mensaje', async () => {
    let veces = 0;
    fallos.set('100000001', () => {
      veces += 1;
      if (veces === 1) throw new ErrorTelegram(429, 'Too Many Requests: retry after 0', 0);
    });
    expect(await notificador.enviar({ para: ['cliente@discoteca.local'], asunto: 'Reintento', texto: 'x' })).toBe(true);
    expect(enviadosA(100000001)).toHaveLength(2);
  });

  test('otro error de Telegram -> respaldo por correo con el motivo', async () => {
    fallos.set('100000001', () => {
      throw new ErrorTelegram(400, 'Bad Request: chat not found');
    });
    const r = await notificador.entregar({ chatId: 100000001, email: 'cliente@discoteca.local', titulo: 'T', cuerpo: 'C' });
    expect(r).toMatchObject({ canal: 'correo', estado: 'enviado' });
    expect(r.motivo).toMatch(/chat not found/);
    expect(await notificador.entregar({ chatId: null, email: null, titulo: 'T', cuerpo: 'C' })).toMatchObject({ estado: 'omitido', motivo: 'Sin Telegram vinculado ni correo' });
  });
});

describe('HU-131 Gestionar listas de destinatarios (FR-010, FR-011)', () => {
  let idLista;

  test('HU-131 esc.1: criterios categoria Frecuente y ciudad Envigado -> miembros, elegibles y con Telegram', async () => {
    const res = await empleado.post('/api/v1/listas').send({ nombre: 'Frecuentes Envigado', tipoNotificacion: 'promocion', criterios: { categoria: 2, ciudad: 'Envigado' } });
    expect(res.status).toBe(201);
    idLista = res.body.datos.id;
    const ids = res.body.datos.miembros.map((m) => m.id);
    expect(ids).toEqual(expect.arrayContaining([1, 7]));
    expect(ids).not.toContain(8); // Sabaneta
    expect(res.body.datos.miembros.find((m) => m.id === 1)).toMatchObject({ telegram: true, elegible: true, manual: false });
    expect(res.body.datos.conteo.conTelegram).toBeGreaterThanOrEqual(1);
    expect(res.body.datos.conteo.elegibles).toBeLessThanOrEqual(res.body.datos.conteo.miembros);
  });

  test('HU-131 esc.2: agregar y quitar manualmente; importar (validando clientes) y exportar', async () => {
    const mas = await empleado.post(`/api/v1/listas/${idLista}/miembros`).send({ agregar: [4], quitar: [] });
    expect(mas.body.datos.miembros.find((m) => m.id === 4)).toMatchObject({ manual: true, elegible: false, motivo: 'Sin autorizacion para recibir promociones' });
    const imp = await empleado.post(`/api/v1/listas/${idLista}/importacion`).send({ documentos: ['1036222333', '0000000'], ids: [99999] });
    expect(imp.status).toBe(200);
    expect(imp.body.datos).toMatchObject({ agregados: 1, noEncontrados: [{ documento: '0000000' }, { id: 99999 }] });
    const exp = await empleado.get(`/api/v1/listas/${idLista}/exportacion`);
    expect(exp.body.datos.miembros.map((m) => m.id)).toEqual(expect.arrayContaining([1, 2, 4, 7]));
    expect(exp.body.datos.miembros[0]).toHaveProperty('telegram');
    const menos = await empleado.post(`/api/v1/listas/${idLista}/miembros`).send({ quitar: [4] });
    expect(menos.body.datos.miembros.map((m) => m.id)).not.toContain(4);
  });

  test('HU-131: validaciones, nombre duplicado, inexistentes y permisos', async () => {
    expect((await empleado.post('/api/v1/listas').send({ nombre: 'X', tipoNotificacion: 'sms', criterios: { edad: 20 } })).status).toBe(422);
    expect((await empleado.post('/api/v1/listas').send({ nombre: 'Frecuentes Envigado', tipoNotificacion: 'promocion' })).status).toBe(409);
    expect((await empleado.post('/api/v1/listas').send({ nombre: 'Con fantasmas', tipoNotificacion: 'promocion', miembros: [99999] })).status).toBe(422);
    expect((await empleado.get('/api/v1/listas/99999')).status).toBe(404);
    expect((await cliente.get('/api/v1/listas')).status).toBe(403);
    const listado = await empleado.get('/api/v1/listas?q=Envigado');
    expect(listado.body.datos[0]).toHaveProperty('conteo');
  });

  test('2026-12-05 listas automaticas: todos, genero, ciudad y mes; solo suscritos y no editables', async () => {
    const res = await empleado.get('/api/v1/listas?automatica=true&limit=100');
    expect(res.status).toBe(200);
    const nombres = res.body.datos.map((l) => l.nombre);
    expect(nombres).toEqual(expect.arrayContaining(['Todos los que aceptan notificaciones', 'Cumpleaños en enero', 'Cumpleaños en diciembre', 'Ciudad: Envigado (Antioquia)']));
    expect(res.body.datos.every((l) => l.automatica === true)).toBe(true);
    const todos = res.body.datos.find((l) => l.nombre === 'Todos los que aceptan notificaciones');
    const detalle = await empleado.get(`/api/v1/listas/${todos.id}`);
    expect(detalle.body.datos.miembros.length).toBeGreaterThan(0);
    expect(detalle.body.datos.miembros.every((m) => m.elegible)).toBe(true);
    expect(detalle.body.datos.miembros.map((m) => m.id)).not.toContain(4); // no acepta promociones
    const envigado = res.body.datos.find((l) => l.nombre === 'Ciudad: Envigado (Antioquia)');
    expect(envigado.criterios).toEqual({ codigoMunicipio: '05266' });
    expect((await empleado.put(`/api/v1/listas/${todos.id}`).send({ nombre: 'Otra' })).status).toBe(409);
    expect((await empleado.delete(`/api/v1/listas/${todos.id}`)).status).toBe(409);
    expect((await empleado.post(`/api/v1/listas/${todos.id}/miembros`).send({ agregar: [4] })).status).toBe(409);
    expect((await empleado.get(`/api/v1/listas/${todos.id}/exportacion`)).status).toBe(200);
    // Una segunda sincronizacion no duplica.
    const otra = await empleado.get('/api/v1/listas?automatica=true&limit=100');
    expect(otra.body.meta.total).toBe(res.body.meta.total);
    expect((await empleado.post('/api/v1/listas').send({ nombre: 'Mes malo', tipoNotificacion: 'general', criterios: { mesNacimiento: 13 } })).status).toBe(422);
    expect((await empleado.post('/api/v1/listas').send({ nombre: 'Ciudad mala', tipoNotificacion: 'general', criterios: { codigoMunicipio: '99999' } })).status).toBe(422);
  });
});

describe('HU-129 Gestionar plantillas de mensaje (FR-007, FR-008)', () => {
  let idPlantilla;

  test('HU-129 esc.1: con {{nombre}} y prueba a mi Telegram con el nombre reemplazado', async () => {
    const res = await admin.post('/api/v1/plantillas').send({ nombre: 'Jueves de salsa', tipo: 'promocion', titulo: '{{nombre}}, jueves de salsa', cuerpo: 'Hoy {{fecha}} clases gratis.' });
    expect(res.status).toBe(201);
    expect(res.body.datos.variables).toEqual(['nombre', 'fecha']);
    idPlantilla = res.body.datos.id;
    const prueba = await admin.post(`/api/v1/plantillas/${idPlantilla}/prueba`);
    expect(prueba.status).toBe(200);
    expect(prueba.body.mensaje).toBe('Mensaje de prueba enviado por telegram');
    expect(textoDe(enviadosA(100000003)[0])).toMatch(/^<b>\[PRUEBA\] Laura, jueves de salsa<\/b>/);
  });

  test('HU-129: variables no permitidas -> 422; nombre repetido -> 409; editar, duplicar', async () => {
    const mala = await admin.post('/api/v1/plantillas').send({ nombre: 'Mala', tipo: 'promocion', titulo: 'Hola {{apellido}}', cuerpo: 'Cuerpo valido' });
    expect(mala.status).toBe(422);
    expect(mala.body.error.detalles[0].mensaje).toMatch(/\{\{apellido\}\}/);
    expect((await admin.post('/api/v1/plantillas').send({ nombre: 'Jueves de salsa', tipo: 'promocion', titulo: 'Otro', cuerpo: 'Otro cuerpo' })).status).toBe(409);
    const editada = await admin.put(`/api/v1/plantillas/${idPlantilla}`).send({ cuerpo: 'Hoy clases gratis de salsa.' });
    expect(editada.body.datos.variables).toEqual(['nombre']);
    const copia = await admin.post(`/api/v1/plantillas/${idPlantilla}/duplicado`);
    expect(copia.status).toBe(201);
    expect(copia.body.datos.nombre).toBe('Jueves de salsa (copia)');
    expect((await admin.post(`/api/v1/plantillas/${idPlantilla}/duplicado`)).body.datos.nombre).toBe('Jueves de salsa (copia 2)');
  });

  test('HU-129 esc.2: usada en campanas programadas -> no se elimina (sugiere inactivar); libre -> se elimina', async () => {
    await empleado.post('/api/v1/campanas').send({ tipo: 'promocion', idPlantilla, programadaPara: fechaHora(30), idLista: 1 });
    const enUso = await admin.delete(`/api/v1/plantillas/${idPlantilla}`);
    expect(enUso.status).toBe(409);
    expect(enUso.body.error.mensaje).toMatch(/inactivela/);
    const inactiva = await admin.put(`/api/v1/plantillas/${idPlantilla}`).send({ estado: 'inactivo' });
    expect(inactiva.body.datos.estado).toBe('inactivo');
    const libre = await admin.post('/api/v1/plantillas').send({ nombre: 'Temporal', tipo: 'general', titulo: 'Temporal', cuerpo: 'Para borrar' });
    expect((await admin.delete(`/api/v1/plantillas/${libre.body.datos.id}`)).status).toBe(200);
    expect((await admin.get(`/api/v1/plantillas/${libre.body.datos.id}`)).status).toBe(404);
  });

  test('HU-129: solo el Administrador gestiona; el Empleado las consulta para sus campanas', async () => {
    expect((await empleado.post('/api/v1/plantillas').send({ nombre: 'E', tipo: 'promocion', titulo: 'Titulo', cuerpo: 'Cuerpo' })).status).toBe(403);
    const lista = await empleado.get('/api/v1/plantillas?tipo=promocion');
    expect(lista.status).toBe(200);
    expect(lista.body.datos.every((p) => p.tipo === 'promocion')).toBe(true);
  });
});

describe('HU-126 Programar una campana de promociones (FR-001..FR-003, RN-36, RN-37)', () => {
  let idCampana;
  let programada;

  test('HU-126 esc.1: titulo, mensaje, imagen, lista y viernes 4:00 p. m. semanal -> programada', async () => {
    await request(app).post(`/api/v1/suscripciones/baja?token=${suscripcionService.tokenBaja(6, 'promocion')}`); // Ricardo se da de baja
    const idLista = await nuevaLista('Campana HU-126', [1, 3, 6, 8]);
    const dias = (5 - new Date().getDay() + 7) % 7 || 7;
    programada = fechaHora(dias, '16:00');
    const res = await empleado.post('/api/v1/campanas').send({
      tipo: 'promocion',
      titulo: '{{nombre}}, viernes de cocteles',
      cuerpo: '2x1 en cocteles de 9 a 11 p. m.',
      imagenUrl: 'https://archivos.discoteca.local/campanas/viernes.jpg',
      idLista,
      programadaPara: programada,
      recurrencia: 'semanal'
    });
    expect(res.status).toBe(201);
    expect(res.body.mensaje).toBe('Campana programada correctamente');
    expect(res.body.datos).toMatchObject({ estado: 'programada', recurrencia: 'semanal', lista: { id: idLista, nombre: 'Campana HU-126' }, estadosSiguientes: ['pausada', 'cancelada'] });
    expect(res.body.datos.programadaPara.slice(0, 16)).toBe(programada);
    idCampana = res.body.datos.id;
  });

  test('HU-126 esc.1-4: al llegar la hora se envia; Telegram con boton de baja, correo de respaldo; bajas y sin autorizacion omitidos; sigue cada viernes', async () => {
    const correo = jest.spyOn(notificador, 'enviarCorreo');
    const antes = await campanaService.procesarPendientes(new Date(new Date(programada).getTime() - 60000));
    expect(antes.find((r) => r.idCampana === idCampana)).toBeUndefined(); // aun no es la hora
    const resultados = await campanaService.procesarPendientes(new Date(new Date(programada).getTime() + 60000));
    const r = resultados.find((x) => x.idCampana === idCampana);
    expect(r).toMatchObject({ destinatarios: 2, enviadosTelegram: 1, enviadosCorreo: 1, fallidos: 0, omitidos: 2 });

    // (procesarPendientes tambien envia la campana semilla que vence en 3 dias: se busca la foto de esta)
    const foto = enviadosA(100000001).find((l) => l.photo === 'https://archivos.discoteca.local/campanas/viernes.jpg');
    expect(foto).toMatchObject({ metodo: 'sendPhoto' });
    expect(foto.caption).toMatch(/^<b>Valentina, viernes de cocteles<\/b>/);
    expect(foto.reply_markup.inline_keyboard.flat()).toContainEqual({ text: 'Darme de baja', callback_data: 'baja:promocion' });
    expect(correo).toHaveBeenCalledWith(expect.objectContaining({ para: ['mariana.lopez@correo.local'], asunto: 'Mariana, viernes de cocteles', texto: expect.stringMatching(/\/baja\?token=/) }));
    expect(enviadosA(100000002)).toHaveLength(0);

    const detalle = await empleado.get(`/api/v1/campanas/${idCampana}`);
    expect(detalle.body.datos).toMatchObject({ estado: 'programada', enviosRealizados: 1, resumenEnvios: { enviadosTelegram: 1, enviadosCorreo: 1, fallidos: 0, omitidos: 2 } });
    const siguiente = new Date(detalle.body.datos.programadaPara);
    expect(Math.round((siguiente - new Date(programada)) / 86400000)).toBe(7);
    const motivos = detalle.body.datos.envios.filter((e) => e.estado === 'omitido').map((e) => e.motivo).sort();
    expect(motivos).toEqual(['Dado de baja', 'Sin autorizacion para recibir promociones']);
    expect(detalle.body.datos.envios.find((e) => e.canal === 'telegram').destino).toBe('chat ***0001');
  });

  test('caso limite: lista que quedo vacia por bajas -> enviada con 0 destinatarios y se informa', async () => {
    const idLista = await nuevaLista('Solo bajas', [8]);
    const c = await empleado.post('/api/v1/campanas').send({ tipo: 'promocion', titulo: 'Nadie', cuerpo: 'Nadie la recibe', idLista, programadaPara: fechaHora(2) });
    const res = await empleado.post(`/api/v1/campanas/${c.body.datos.id}/envio`);
    expect(res.status).toBe(200);
    expect(res.body.mensaje).toBe('La campana se envio a 0 destinatarios: la lista no tiene clientes que puedan recibirla');
    expect(res.body.datos).toMatchObject({ destinatarios: 0, omitidos: 1 });
    expect((await empleado.get(`/api/v1/campanas/${c.body.datos.id}`)).body.datos.estado).toBe('enviada');
    expect((await empleado.post(`/api/v1/campanas/${c.body.datos.id}/envio`)).status).toBe(409);
  });

  test('HU-126: pausar no envia; reanudar; cancelar es definitivo; editar solo programada o pausada', async () => {
    const c = await empleado.post('/api/v1/campanas').send({ tipo: 'promocion', titulo: 'Pausable', cuerpo: 'Mensaje pausable', idLista: 1, programadaPara: fechaHora(1) });
    const id = c.body.datos.id;
    expect((await empleado.patch(`/api/v1/campanas/${id}/estado`).send({ estado: 'pausada' })).body.datos.estado).toBe('pausada');
    const r = await campanaService.procesarPendientes(new Date(Date.now() + 3 * 86400000));
    expect(r.find((x) => x.idCampana === id)).toBeUndefined();
    const editada = await empleado.put(`/api/v1/campanas/${id}`).send({ titulo: 'Pausable editada', recurrencia: 'mensual' });
    expect(editada.body.datos).toMatchObject({ titulo: 'Pausable editada', recurrencia: 'mensual' });
    await empleado.patch(`/api/v1/campanas/${id}/estado`).send({ estado: 'cancelada' });
    const mal = await empleado.patch(`/api/v1/campanas/${id}/estado`).send({ estado: 'programada' });
    expect(mal.status).toBe(409);
    expect(mal.body.error.mensaje).toBe('Una campana cancelada no puede pasar a programada. Estados validos: ninguno.');
    expect((await empleado.put(`/api/v1/campanas/${id}`).send({ titulo: 'Otra vez' })).status).toBe(409);
  });

  test('HU-126: validaciones (sin contenido, fecha pasada, variable desconocida, URL) -> 422; plantilla de otro tipo -> 409', async () => {
    const vacia = await empleado.post('/api/v1/campanas').send({ tipo: 'promocion' });
    expect(vacia.status).toBe(422);
    expect(vacia.body.error.detalles.map((d) => d.campo)).toEqual(expect.arrayContaining(['titulo', 'cuerpo', 'programadaPara']));
    const pasada = await empleado.post('/api/v1/campanas').send({ tipo: 'promocion', titulo: 'Ayer', cuerpo: 'Era ayer', programadaPara: fechaHora(-1) });
    expect(pasada.body.error.detalles[0].mensaje).toBe('La fecha y hora de envio no puede estar en el pasado');
    expect((await empleado.post('/api/v1/campanas').send({ tipo: 'promocion', titulo: '{{x}}', cuerpo: 'Cuerpo', programadaPara: fechaHora(1) })).status).toBe(422);
    expect((await empleado.post('/api/v1/campanas').send({ tipo: 'promocion', titulo: 'URL', cuerpo: 'Cuerpo', imagenUrl: 'ftp://x', programadaPara: fechaHora(1) })).status).toBe(422);
    expect((await empleado.post('/api/v1/campanas').send({ tipo: 'promocion', idPlantilla: 2, programadaPara: fechaHora(1) })).status).toBe(409); // plantilla de cumpleanos
    expect((await cliente.get('/api/v1/campanas')).status).toBe(403);
  });
});

describe('HU-127 Notificar eventos especiales (FR-004)', () => {
  test('HU-127 esc.1: foto con nombre, fecha, hora e imagen del evento, boton de video y envio registrado', async () => {
    const idLista = await nuevaLista('Evento HU-127', [1], 'evento');
    const res = await admin.post('/api/v1/campanas').send({
      tipo: 'evento',
      idEvento: 1,
      titulo: 'Esta noche: {{evento}}',
      cuerpo: 'Te esperamos, {{nombre}}.',
      imagenUrl: 'https://archivos.discoteca.local/eventos/reggaeton.jpg',
      videoUrl: 'https://videos.discoteca.local/reggaeton.mp4',
      idLista,
      programadaPara: fechaHora(1)
    });
    expect(res.status).toBe(201);
    const envio = await admin.post(`/api/v1/campanas/${res.body.datos.id}/envio`);
    expect(envio.body.datos).toMatchObject({ destinatarios: 1, enviadosTelegram: 1 });
    const [foto] = enviadosA(100000001);
    const evento = (await admin.get('/api/v1/eventos/1')).body.datos;
    expect(foto.metodo).toBe('sendPhoto');
    expect(foto.caption).toMatch(/^<b>Esta noche: Noche Reggaeton<\/b>/);
    expect(foto.caption).toContain(`Noche Reggaeton · ${String(evento.inicio ?? evento.fecha).slice(0, 10)} · 21:00`);
    expect(foto.reply_markup.inline_keyboard.flat()).toEqual(
      expect.arrayContaining([{ text: 'Ver video', url: 'https://videos.discoteca.local/reggaeton.mp4' }, { text: 'Darme de baja', callback_data: 'baja:evento' }])
    );
  });

  test('HU-127: sin evento -> 422; evento cancelado o finalizado -> 409; el Empleado no notifica eventos -> 403', async () => {
    expect((await admin.post('/api/v1/campanas').send({ tipo: 'evento', titulo: 'Sin evento', cuerpo: 'Falta el evento', programadaPara: fechaHora(1) })).status).toBe(422);
    const [fin] = await db.ejecutar("SELECT id_evento FROM evento WHERE estado IN ('finalizado', 'cancelado') LIMIT 1");
    if (fin) expect((await admin.post('/api/v1/campanas').send({ tipo: 'evento', idEvento: fin.id_evento, titulo: 'Tarde', cuerpo: 'Ya paso', programadaPara: fechaHora(1) })).status).toBe(409);
    expect((await empleado.post('/api/v1/campanas').send({ tipo: 'evento', idEvento: 1, titulo: 'Sin permiso', cuerpo: 'El Empleado no puede', programadaPara: fechaHora(1) })).status).toBe(403);
  });
});

describe('HU-128 Felicitar a los clientes en su cumpleanos (FR-005, FR-006)', () => {
  let conCorreo;
  let sinCanal;

  beforeAll(async () => {
    const hoy = new Date();
    const md = `${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;
    const insertar = (doc, nombre, email, nacimiento) =>
      db.ejecutar(
        `INSERT INTO clientes (id_categoria_cliente, tipo_documento, documento, primer_nombre, primer_apellido, fecha_nacimiento, email, es_vip, acepta_datos, acepta_promociones, estado, puntos_acumulados, fecha_creacion)
         VALUES (1, 'CC', ?, ?, 'Cumple', ?, ?, 0, 1, 0, 'activo', 0, NOW())`,
        [doc, nombre, nacimiento, email]
      );
    conCorreo = (await insertar('1088000001', 'Sofia', 'sofia.cumple@correo.local', `1995-${md}`)).insertId;
    sinCanal = (await insertar('1088000002', 'Pedro', null, `1990-${md}`)).insertId;
  });

  test('HU-128: configuracion (hora, plantilla, cupon) consultable y editable', async () => {
    const res = await empleado.get('/api/v1/configuracion/cumpleanos');
    expect(res.body.datos).toMatchObject({ activo: true, hora: '10:00', idPlantilla: 2, cupon: 'CUMPLE15' });
    const mal = await empleado.put('/api/v1/configuracion/cumpleanos').send({ hora: '25:00', cupon: 'con espacios', idPlantilla: 1 });
    expect(mal.status).toBe(422);
    expect((await empleado.put('/api/v1/configuracion/cumpleanos').send({ idPlantilla: 1 })).status).toBe(409); // plantilla de promocion
    const ok = await empleado.put('/api/v1/configuracion/cumpleanos').send({ cupon: 'CUMPLE20', beneficio: '20 % de descuento' });
    expect(ok.body.datos).toMatchObject({ cupon: 'CUMPLE20', beneficio: '20 % de descuento', hora: '10:00' });
  });

  test('HU-128 esc.1 y 2: mensaje con nombre y cupon; sin Telegram ni correo -> omitido y registrado; una vez al ano', async () => {
    const correo = jest.spyOn(notificador, 'enviarCorreo');
    const res = await empleado.post('/api/v1/configuracion/cumpleanos/ejecucion');
    expect(res.status).toBe(200);
    expect(res.body.datos.cumpleaneros).toBeGreaterThanOrEqual(2);
    expect(res.body.datos).toHaveProperty('sinFechaNacimiento');
    expect(correo).toHaveBeenCalledWith(expect.objectContaining({ para: ['sofia.cumple@correo.local'], asunto: 'Feliz cumpleanos, Sofia!', texto: expect.stringContaining('CUMPLE20') }));
    const envios = await db.ejecutar("SELECT id_cliente, canal, estado, motivo FROM envios WHERE tipo = 'cumpleanos' AND id_cliente IN (?, ?) ORDER BY id_cliente", [conCorreo, sinCanal]);
    expect(envios).toEqual([
      { id_cliente: conCorreo, canal: 'correo', estado: 'enviado', motivo: null },
      { id_cliente: sinCanal, canal: null, estado: 'omitido', motivo: 'Sin Telegram vinculado ni correo' }
    ]);
    const otraVez = await empleado.post('/api/v1/configuracion/cumpleanos/ejecucion');
    const [n] = await db.ejecutar("SELECT COUNT(*) AS n FROM envios WHERE tipo = 'cumpleanos' AND id_cliente = ?", [conCorreo]);
    expect(Number(n.n)).toBe(1);
    expect(otraVez.body.datos.cumpleaneros).toBe(0);
  });

  test('HU-128: el proceso automatico espera la hora configurada y corre una vez al dia', async () => {
    const temprano = new Date();
    temprano.setHours(9, 0, 0, 0);
    expect(await configCumpleanosService.procesar(temprano)).toBeNull();
    const tarde = new Date();
    tarde.setHours(23, 0, 0, 0);
    expect(await configCumpleanosService.procesar(tarde)).toBeNull(); // ya corrio hoy (ejecucion manual)
  });

  test('caso limite: nacidos el 29 de febrero se felicitan el 28 en anos no bisiestos', async () => {
    const r = await db.ejecutar(
      `INSERT INTO clientes (id_categoria_cliente, tipo_documento, documento, primer_nombre, primer_apellido, fecha_nacimiento, email, es_vip, acepta_datos, acepta_promociones, estado, puntos_acumulados, fecha_creacion)
       VALUES (1, 'CC', '1088000003', 'Bisi', 'Esto', '2000-02-29', 'bisiesto@correo.local', 0, 1, 0, 'activo', 0, NOW())`
    );
    jest.spyOn(notificador, 'enviarCorreo');
    const resumen = await configCumpleanosService.procesar(new Date(2027, 1, 28, 11, 0), { forzar: true });
    expect(resumen.fecha).toBe('2027-02-28');
    expect(notificador.enviarCorreo).toHaveBeenCalledWith(expect.objectContaining({ para: ['bisiesto@correo.local'] }));
    await db.ejecutar('UPDATE config_cumpleanos SET ultimo_proceso = CURDATE() WHERE id_config = 1');
    expect(r.insertId).toBeGreaterThan(0);
  });
});

describe('HU-132 Darme de baja de las notificaciones (FR-003, FR-012, RNF-PRI-04)', () => {
  test('HU-132 esc.1: boton «Darme de baja» en Telegram -> el bot confirma y no recibo mas promociones', async () => {
    const accion = await telegramService.procesarActualizacion({ update_id: 50, callback_query: { id: 'cb-1', data: 'baja:promocion', from: { id: 100000001 }, message: { chat: { id: 100000001 } } } });
    expect(accion).toBe('baja');
    expect(llamadas.find((l) => l.metodo === 'answerCallbackQuery')).toMatchObject({ callback_query_id: 'cb-1', text: 'Baja registrada' });
    expect(textoDe(enviadosA(100000001)[0])).toMatch(/no recibirás más promociones/);
    const me = await cliente.get('/api/v1/clientes/me/suscripciones');
    expect(me.body.datos).toMatchObject({ promocion: false, evento: true, cumpleanos: true });
    const idLista = await nuevaLista('Tras la baja', [1]);
    const c = await empleado.post('/api/v1/campanas').send({ tipo: 'promocion', titulo: 'No debe llegar', cuerpo: 'SC-002', idLista, programadaPara: fechaHora(1) });
    const r = await empleado.post(`/api/v1/campanas/${c.body.datos.id}/envio`);
    expect(r.body.datos).toMatchObject({ destinatarios: 0, omitidos: 1 });
  });

  test('HU-132 esc.1: comando /baja; chat sin cliente -> se le indica', async () => {
    const mensaje = (chatId) => ({ update_id: 60, message: { chat: { id: chatId, type: 'private' }, text: '/baja' } });
    expect(await telegramService.procesarActualizacion(mensaje(100000001))).toBe('baja');
    expect(await telegramService.procesarActualizacion(mensaje(777))).toBe('sin_cliente');
    expect(textoDe(enviadosA(777)[0])).toMatch(/no está vinculado/);
  });

  test('HU-132 esc.2: enlace del correo, sin iniciar sesion -> confirmacion; token alterado -> 422', async () => {
    const token = suscripcionService.tokenBaja(7, 'evento');
    const res = await request(app).post(`/api/v1/suscripciones/baja?token=${token}`);
    expect(res.status).toBe(200);
    expect(res.body.datos).toEqual({ tipo: 'evento', suscrito: false });
    expect((await request(app).post(`/api/v1/suscripciones/baja?token=${token.slice(0, -2)}xx`)).status).toBe(422);
    expect((await request(app).post('/api/v1/suscripciones/baja')).status).toBe(422);
    expect(suscripcionService.enlaceBaja(7, 'evento')).toMatch(/\/baja\?token=/);
  });

  test('HU-132 esc.3: Mi perfil › Suscripciones guarda la preferencia (cumpleanos aparte)', async () => {
    const res = await cliente.put('/api/v1/clientes/me/suscripciones').send({ promocion: true, cumpleanos: false });
    expect(res.status).toBe(200);
    expect(res.body.datos).toMatchObject({ promocion: true, evento: true, cumpleanos: false, aceptaPromociones: true });
    expect((await cliente.put('/api/v1/clientes/me/suscripciones').send({ promocion: 'si' })).status).toBe(422);
    expect((await cliente.put('/api/v1/clientes/me/suscripciones').send({ otra: true })).status).toBe(422);
    await cliente.put('/api/v1/clientes/me/suscripciones').send({ cumpleanos: true });
    expect((await empleado.get('/api/v1/clientes/me/suscripciones')).status).toBe(403);
  });
});

describe('HU-130 Monitorear los envios (FR-009)', () => {
  test('HU-130 esc.1: por campana, enviados por Telegram y por correo, fallidos con motivo y omitidos', async () => {
    const res = await admin.get(`/api/v1/campanas/metricas?tipo=promocion&desde=${fechaHora(-30).slice(0, 10)}`);
    expect(res.status).toBe(200);
    expect(res.body.datos.telegramConfigurado).toBe(true);
    const semilla = res.body.datos.porCampana.find((c) => c.idCampana === 2);
    expect(semilla).toMatchObject({ titulo: 'Happy hour', enviadosTelegram: 1, enviadosCorreo: 1, fallidos: 1, omitidos: 1, motivosFallo: [{ motivo: 'El usuario bloqueo el bot', cantidad: 1 }] });
    const t = res.body.datos.totales;
    const suma = res.body.datos.porCampana.reduce((s, c) => s + c.enviadosTelegram, 0);
    expect(t.enviadosTelegram).toBe(suma);
  });

  test('HU-130: avisos del sistema agrupados aparte; sin bot -> aviso; filtros invalidos -> 422; solo Administrador', async () => {
    const sistema = await admin.get('/api/v1/campanas/metricas?tipo=sistema');
    expect(sistema.body.datos.porCampana[0]).toMatchObject({ idCampana: null, titulo: 'Envios sin campana (sistema)' });
    telegram.usarTransporte(null);
    const sinBot = await admin.get('/api/v1/campanas/metricas');
    telegram.usarTransporte(transporteFalso);
    expect(sinBot.body.datos).toMatchObject({ telegramConfigurado: false, aviso: expect.stringMatching(/no esta configurado/) });
    expect((await admin.get('/api/v1/campanas/metricas?tipo=sms')).status).toBe(422);
    expect((await admin.get('/api/v1/campanas/metricas?formato=pdf')).status).toBe(422);
    expect((await empleado.get('/api/v1/campanas/metricas')).status).toBe(403);
  });
});
