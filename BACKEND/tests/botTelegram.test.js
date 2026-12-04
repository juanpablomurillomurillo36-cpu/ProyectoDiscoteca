/**
 * tests/botTelegram.test.js
 * Escenarios de aceptacion de la spec 022 (administracion del bot de Telegram):
 * HU-149 perfil, HU-150 comandos, HU-151 vinculos, HU-152 long polling,
 * HU-153 mensaje de prueba y HU-154 historial de envios.
 * Transporte simulado: nunca se llama a Telegram.
 */

const { api, db, tokenDe } = require('./ayudantes');
const telegram = require('../src/utils/telegram');
const vinculoService = require('../src/services/vinculoTelegram.service');

const { ErrorTelegram } = telegram;

let admin;
let empleado;
let llamadas = [];
let falla = null; // (metodo) => lanza o no
const perfilBot = { name: 'Ibiza Night Club', description: 'Bot oficial', short_description: 'Notificaciones', commands: [{ command: 'ayuda', description: 'Ver los comandos' }] };

async function transporte(metodo, parametros) {
  llamadas.push({ metodo, parametros });
  if (falla) falla(metodo);
  switch (metodo) {
    case 'getMe':
      return { id: 8000000001, is_bot: true, first_name: 'Ibiza Night Club', username: 'IbizaNightClubBot' };
    case 'getMyName':
      return { name: perfilBot.name };
    case 'getMyDescription':
      return { description: perfilBot.description };
    case 'getMyShortDescription':
      return { short_description: perfilBot.short_description };
    case 'getMyCommands':
      return perfilBot.commands;
    case 'setMyName':
      perfilBot.name = parametros.name;
      return true;
    case 'setMyDescription':
      perfilBot.description = parametros.description;
      return true;
    case 'setMyShortDescription':
      perfilBot.short_description = parametros.short_description;
      return true;
    case 'setMyCommands':
      perfilBot.commands = parametros.commands;
      return true;
    case 'deleteMyCommands':
      perfilBot.commands = [];
      return true;
    case 'getUpdates':
      // Simula la espera del long polling para no ocupar el bucle de eventos.
      await new Promise((r) => setTimeout(r, 20));
      return [];
    default:
      return { message_id: 900 + llamadas.length };
  }
}

const metodos = () => llamadas.map((l) => l.metodo);

beforeAll(async () => {
  admin = api(await tokenDe('admin@discoteca.local'));
  empleado = api(await tokenDe('empleado@discoteca.local'));
  telegram.usarTransporte(transporte);
});

beforeEach(() => {
  llamadas = [];
  falla = null;
});

afterAll(async () => {
  vinculoService.detenerPolling();
  telegram.usarTransporte(null);
  await new Promise((r) => setTimeout(r, 50));
  await db.cerrar();
});

describe('HU-149 Consultar y editar el perfil del bot (FR-001, FR-002)', () => {
  test('HU-149 esc.1: el perfil se consulta en vivo con getMyName, getMyDescription, getMyShortDescription y getMyCommands', async () => {
    const res = await admin.get('/api/v1/telegram/bot');
    expect(res.status).toBe(200);
    expect(res.body.datos).toMatchObject({
      bot: { usuario: '@IbizaNightClubBot' },
      nombre: 'Ibiza Night Club',
      descripcion: 'Bot oficial',
      descripcionCorta: 'Notificaciones',
      comandos: [{ comando: 'ayuda', descripcion: 'Ver los comandos' }]
    });
    expect(metodos()).toEqual(expect.arrayContaining(['getMe', 'getMyName', 'getMyDescription', 'getMyShortDescription', 'getMyCommands']));
  });

  test('HU-149 esc.2: solo se envian a Telegram los campos recibidos', async () => {
    const res = await admin.put('/api/v1/telegram/bot').send({ descripcionCorta: 'Reservas y eventos' });
    expect(res.status).toBe(200);
    expect(res.body.datos.descripcionCorta).toBe('Reservas y eventos');
    expect(metodos()).toContain('setMyShortDescription');
    expect(metodos()).not.toContain('setMyName');
  });

  test('HU-149 esc.3: un nombre de mas de 64 caracteres o un cuerpo sin campos -> 422', async () => {
    const largo = await admin.put('/api/v1/telegram/bot').send({ nombre: 'x'.repeat(65) });
    expect(largo.status).toBe(422);
    expect(largo.body.error.detalles[0].campo).toBe('nombre');
    expect((await admin.put('/api/v1/telegram/bot').send({ otro: 1 })).status).toBe(422);
    expect(metodos()).not.toContain('setMyName');
  });

  test('HU-149: sin el permiso telegram.administrar -> 403; sin token -> 401', async () => {
    expect((await empleado.get('/api/v1/telegram/bot')).status).toBe(403);
    expect((await api(null).get('/api/v1/telegram/bot')).status).toBe(401);
  });

  test('FR-003: si Telegram no responde a tiempo -> 504 API_EXTERNA_TIEMPO_AGOTADO', async () => {
    falla = () => {
      throw new ErrorTelegram(ErrorTelegram.TIEMPO_AGOTADO, 'Telegram no respondio');
    };
    const res = await admin.get('/api/v1/telegram/bot');
    expect(res.status).toBe(504);
    expect(res.body.error.codigo).toBe('API_EXTERNA_TIEMPO_AGOTADO');
  });
});

describe('HU-150 Definir los comandos del bot (FR-003)', () => {
  test('HU-150 esc.1: reemplaza la lista con setMyCommands (acepta la barra inicial)', async () => {
    const res = await admin.put('/api/v1/telegram/bot/comandos').send({ comandos: [{ comando: '/start', descripcion: 'Iniciar' }, { comando: 'baja', descripcion: 'Darme de baja' }] });
    expect(res.status).toBe(200);
    expect(res.body.datos.comandos).toEqual([{ comando: 'start', descripcion: 'Iniciar' }, { comando: 'baja', descripcion: 'Darme de baja' }]);
  });

  test('HU-150 esc.2: una lista vacia borra el menu con deleteMyCommands', async () => {
    const res = await admin.put('/api/v1/telegram/bot/comandos').send({ comandos: [] });
    expect(res.status).toBe(200);
    expect(metodos()).toContain('deleteMyCommands');
    expect(res.body.datos.comandos).toEqual([]);
  });

  test('HU-150 esc.3: comando con mayusculas o espacios, repetido o sin descripcion -> 422 con el detalle por campo', async () => {
    const res = await admin.put('/api/v1/telegram/bot/comandos').send({ comandos: [{ comando: 'Con Espacio', descripcion: '' }, { comando: 'ayuda', descripcion: 'a' }, { comando: 'ayuda', descripcion: 'b' }] });
    expect(res.status).toBe(422);
    const campos = res.body.error.detalles.map((d) => d.campo);
    expect(campos).toEqual(expect.arrayContaining(['comandos[0].comando', 'comandos[0].descripcion', 'comandos[2].comando']));
  });
});

describe('HU-151 Administrar los vinculos de todos los titulares (FR-004, FR-005)', () => {
  test('HU-151 esc.1: lista los vinculos con su titular y el chat enmascarado; filtra por estado', async () => {
    const res = await admin.get('/api/v1/telegram/vinculos?estado=activo');
    expect(res.status).toBe(200);
    expect(res.body.meta).toMatchObject({ pagina: 1 });
    expect(res.body.datos.length).toBeGreaterThan(0);
    for (const v of res.body.datos) {
      expect(v.estado).toBe('activo');
      expect(v.titular).toEqual(expect.objectContaining({ tipo: expect.any(String), nombre: expect.any(String) }));
      expect(v.chat).toMatch(/^\*\*\*\d{4}$/);
    }
  });

  test('HU-151: filtro de estado invalido -> 422', async () => {
    expect((await admin.get('/api/v1/telegram/vinculos?estado=borrado')).status).toBe(422);
  });

  test('HU-151 esc.2: el Administrador desactiva un vinculo; repetirlo -> 409; reactivar -> 422', async () => {
    const lista = await admin.get('/api/v1/telegram/vinculos?estado=activo&tipoTitular=usuario&q=valentina');
    const id = lista.body.datos[0].id;
    const res = await admin.patch(`/api/v1/telegram/vinculos/${id}/estado`).send({ estado: 'inactivo', motivo: 'Cambio de telefono' });
    expect(res.status).toBe(200);
    expect(res.body.datos).toMatchObject({ id, estado: 'inactivo', motivo: 'Cambio de telefono', vinculado: false });
    expect((await admin.patch(`/api/v1/telegram/vinculos/${id}/estado`).send({ estado: 'inactivo' })).status).toBe(409);
    expect((await admin.patch(`/api/v1/telegram/vinculos/${id}/estado`).send({ estado: 'activo' })).status).toBe(422);
    expect((await admin.patch('/api/v1/telegram/vinculos/999999/estado').send({ estado: 'inactivo' })).status).toBe(404);
  });
});

describe('HU-152 Activar o detener la recepcion de mensajes (FR-006)', () => {
  test('HU-152 esc.1 y 2: el polling se detiene y se activa; el perfil informa el estado', async () => {
    const detener = await admin.patch('/api/v1/telegram/bot/polling').send({ activo: false });
    expect(detener.status).toBe(200);
    expect(detener.body.datos.activo).toBe(false);
    const activar = await admin.patch('/api/v1/telegram/bot/polling').send({ activo: true });
    expect(activar.status).toBe(200);
    expect(activar.body.datos.activo).toBe(true);
    expect((await admin.get('/api/v1/telegram/bot')).body.datos.polling.activo).toBe(true);
    vinculoService.detenerPolling();
  });

  test('HU-152 esc.3: activo no booleano -> 422', async () => {
    expect((await admin.patch('/api/v1/telegram/bot/polling').send({ activo: 'si' })).status).toBe(422);
  });
});

describe('HU-153 Enviar un mensaje de prueba y HU-154 historial de envios (FR-007, FR-008)', () => {
  let idActivo;

  beforeAll(async () => {
    const lista = await admin.get('/api/v1/telegram/vinculos?estado=activo');
    idActivo = lista.body.datos[0].id;
  });

  test('HU-153 esc.1: entrega el mensaje y lo registra como envio de tipo prueba', async () => {
    const res = await admin.post('/api/v1/telegram/bot/mensajes').send({ idVinculo: idActivo, texto: 'Hola desde el panel' });
    expect(res.status).toBe(201);
    expect(res.body.datos.envio).toMatchObject({ tipo: 'prueba', canal: 'telegram', estado: 'enviado' });
    const envio = llamadas.find((l) => l.metodo === 'sendMessage');
    expect(envio.parametros.text).toContain('Hola desde el panel');
    const historial = await admin.get('/api/v1/telegram/envios?tipo=prueba');
    expect(historial.status).toBe(200);
    expect(historial.body.datos[0]).toMatchObject({ tipo: 'prueba', canal: 'telegram', estado: 'enviado' });
    expect(historial.body.datos[0].destino).toMatch(/^chat \*\*\*\d{4}$/);
  });

  test('HU-153 esc.2: si el titular bloqueo el bot -> 409 y el vinculo queda inactivo', async () => {
    falla = (metodo) => {
      if (metodo === 'sendMessage') throw new ErrorTelegram(403, 'Forbidden: bot was blocked by the user');
    };
    const res = await admin.post('/api/v1/telegram/bot/mensajes').send({ idVinculo: idActivo, texto: 'Hola' });
    expect(res.status).toBe(409);
    const vinculos = await admin.get('/api/v1/telegram/vinculos');
    expect(vinculos.body.datos.find((v) => v.id === idActivo).estado).toBe('inactivo');
    const fallidos = await admin.get('/api/v1/telegram/envios?estado=fallido&tipo=prueba');
    expect(fallidos.body.datos[0].motivo).toBe('El usuario bloqueo el bot');
  });

  test('HU-153 esc.3: vinculo inexistente -> 404; texto vacio -> 422', async () => {
    expect((await admin.post('/api/v1/telegram/bot/mensajes').send({ idVinculo: 999999, texto: 'Hola' })).status).toBe(404);
    expect((await admin.post('/api/v1/telegram/bot/mensajes').send({ idVinculo: idActivo, texto: '' })).status).toBe(422);
  });

  test('HU-154: el historial filtra por canal y rechaza un canal invalido -> 422', async () => {
    const correo = await admin.get('/api/v1/telegram/envios?canal=correo');
    expect(correo.status).toBe(200);
    for (const e of correo.body.datos) expect(e.canal).toBe('correo');
    expect((await admin.get('/api/v1/telegram/envios?canal=fax')).status).toBe(422);
    expect((await empleado.get('/api/v1/telegram/envios')).status).toBe(403);
  });
});
