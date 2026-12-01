/**
 * tests/telegramApi.test.js
 * Escenarios de aceptacion de la spec 021 (integracion con la API externa de Telegram):
 * HU-146 estado en vivo con cache, HU-147 fallos de la API externa (502/503/504),
 * HU-148 timeout configurable y reintento ante 429.
 * Las pruebas usan un transporte simulado; la prueba en vivo es `npm run telegram:probar`.
 */

const { api, db, tokenDe } = require('./ayudantes');
const telegram = require('../src/utils/telegram');
const CacheTTL = require('../src/utils/CacheTTL');

const { ErrorTelegram, ClienteTelegram } = telegram;

let admin;
let empleado;
let llamadas = 0;
let comportamiento = null; // funcion que lanza, o null para responder bien

async function transporte(metodo) {
  llamadas += 1;
  if (comportamiento) comportamiento();
  if (metodo === 'getMe') return { id: 8000000001, is_bot: true, first_name: 'Ibiza Night Club', username: 'IbizaNightClubBot' };
  return { message_id: llamadas };
}

const estado = (q = '') => admin.get(`/api/v1/telegram/estado${q}`);

beforeAll(async () => {
  admin = api(await tokenDe('admin@discoteca.local'));
  empleado = api(await tokenDe('empleado@discoteca.local'));
  telegram.usarTransporte(transporte);
});

beforeEach(() => {
  comportamiento = null;
});

afterAll(async () => {
  telegram.usarTransporte(null);
  await db.cerrar();
});

describe('HU-146 Consultar en vivo el estado del bot, con cache (FR-001, FR-002)', () => {
  test('HU-146 esc.1: la primera consulta va a Telegram; la siguiente sale de la cache', async () => {
    const primera = await estado('?fresco=true');
    expect(primera.status).toBe(200);
    expect(primera.body.datos).toMatchObject({ bot: { id: 8000000001, usuario: '@IbizaNightClubBot', esBot: true }, enlace: 'https://t.me/IbizaNightClubBot' });
    expect(primera.body.meta.cache).toMatchObject({ enCache: false, edadSegundos: 0 });
    expect(primera.body.meta.cache.ttlSegundos).toBeGreaterThan(0);
    const antes = llamadas;
    const segunda = await estado();
    expect(segunda.body.meta.cache.enCache).toBe(true);
    expect(llamadas).toBe(antes); // no se llamo a la API externa
  });

  test('HU-146 esc.2: ?fresco=true salta la cache', async () => {
    const antes = llamadas;
    const res = await estado('?fresco=true');
    expect(res.body.meta.cache.enCache).toBe(false);
    expect(llamadas).toBe(antes + 1);
  });

  test('HU-146: solo el Administrador (notificaciones.metricas) consulta el estado', async () => {
    expect((await empleado.get('/api/v1/telegram/estado')).status).toBe(403);
    expect((await api(null).get('/api/v1/telegram/estado')).status).toBe(401);
  });

  test('la cache vence despues de su TTL y solo guarda respuestas exitosas', async () => {
    const cache = new CacheTTL({ ttlMs: 30 });
    let calculos = 0;
    const calcular = async () => ++calculos;
    expect((await cache.obtener('k', calcular)).enCache).toBe(false);
    expect((await cache.obtener('k', calcular)).enCache).toBe(true);
    await new Promise((r) => setTimeout(r, 40));
    expect((await cache.obtener('k', calcular)).valor).toBe(2);
    await expect(cache.obtener('x', async () => { throw new Error('falla'); })).rejects.toThrow('falla');
    expect(cache.leer('x')).toBeUndefined();
    expect(cache.estadisticas()).toMatchObject({ aciertos: 1, fallos: 3 }); // k, k (vencida) y x
  });
});

describe('HU-147 Responder 502 / 503 / 504 cuando falla la API externa (FR-003)', () => {
  test('HU-147 esc.1: Telegram responde con error (5xx) -> 502 con el sobre de error', async () => {
    comportamiento = () => {
      throw new ErrorTelegram(500, 'Internal Server Error');
    };
    const res = await estado('?fresco=true');
    expect(res.status).toBe(502);
    expect(res.body).toEqual({ ok: false, error: { codigo: 'API_EXTERNA_ERROR', mensaje: 'La API de Telegram respondio con un error', detalles: [{ campo: 'telegram', mensaje: 'Internal Server Error' }] } });
  });

  test('HU-147 esc.2: respuesta invalida (no JSON) -> 502', async () => {
    comportamiento = () => {
      throw new ErrorTelegram(ErrorTelegram.RESPUESTA_INVALIDA, 'Respuesta invalida de Telegram (HTTP 200)');
    };
    expect((await estado('?fresco=true')).status).toBe(502);
  });

  test('HU-147 esc.3: Telegram inalcanzable o token rechazado -> 503', async () => {
    comportamiento = () => {
      throw new ErrorTelegram(ErrorTelegram.RED, 'No se pudo conectar con Telegram: ENOTFOUND');
    };
    const red = await estado('?fresco=true');
    expect(red.status).toBe(503);
    expect(red.body.error.codigo).toBe('API_EXTERNA_NO_DISPONIBLE');
    comportamiento = () => {
      throw new ErrorTelegram(401, 'Unauthorized');
    };
    expect((await estado('?fresco=true')).status).toBe(503);
  });

  test('HU-147 esc.4: bot sin configurar (sin TELEGRAM_BOT_TOKEN) -> 503', async () => {
    telegram.usarTransporte(null);
    const res = await estado();
    telegram.usarTransporte(transporte);
    expect(res.status).toBe(503);
    expect(res.body.error.mensaje).toMatch(/no esta configurado/);
  });

  test('HU-147 esc.5: Telegram no responde a tiempo -> 504', async () => {
    comportamiento = () => {
      throw new ErrorTelegram(ErrorTelegram.TIEMPO_AGOTADO, 'Telegram no respondio en 10000 ms');
    };
    const res = await estado('?fresco=true');
    expect(res.status).toBe(504);
    expect(res.body.error.codigo).toBe('API_EXTERNA_TIEMPO_AGOTADO');
  });

  test('HU-147: despues de un fallo la cache sigue sirviendo la ultima respuesta buena', async () => {
    await estado('?fresco=true');
    comportamiento = () => {
      throw new ErrorTelegram(500, 'caida');
    };
    const res = await estado();
    expect(res.status).toBe(200);
    expect(res.body.meta.cache.enCache).toBe(true);
  });

  test('aError traduce cualquier fallo a un AppError con el codigo HTTP correcto', () => {
    expect(ClienteTelegram.aError(new ErrorTelegram(400, 'Bad Request')).estadoHttp).toBe(502);
    expect(ClienteTelegram.aError(new ErrorTelegram(429, 'Too Many Requests')).estadoHttp).toBe(502);
    expect(ClienteTelegram.aError(new ErrorTelegram(404, 'Not Found')).estadoHttp).toBe(503);
    expect(ClienteTelegram.aError(new ErrorTelegram(ErrorTelegram.SIN_CONFIGURAR, 'x')).estadoHttp).toBe(503);
    expect(ClienteTelegram.aError(new ErrorTelegram(ErrorTelegram.TIEMPO_AGOTADO, 'x')).estadoHttp).toBe(504);
    expect(ClienteTelegram.aError(new Error('raro')).estadoHttp).toBe(502);
  });
});

describe('HU-148 Timeout configurable y reintento ante el limite de la API (FR-004, FR-005)', () => {
  test('HU-148 esc.1: 429 con retry_after -> espera y reintenta, sin error para quien llama', async () => {
    let veces = 0;
    comportamiento = () => {
      veces += 1;
      if (veces <= 2) throw new ErrorTelegram(429, 'Too Many Requests: retry after 0', 0);
    };
    const res = await estado('?fresco=true');
    expect(res.status).toBe(200);
    expect(veces).toBe(3);
  });

  test('HU-148 esc.2: si el 429 persiste tras los reintentos -> 502', async () => {
    comportamiento = () => {
      throw new ErrorTelegram(429, 'Too Many Requests: retry after 0', 0);
    };
    expect((await estado('?fresco=true')).status).toBe(502);
  });

  test('HU-148 esc.3: un timeout de la red real (fetch abortado) se convierte en 504', async () => {
    const real = new ClienteTelegram();
    real.usarTransporte(null);
    const original = global.fetch;
    global.fetch = async () => {
      const e = new Error('The operation was aborted due to timeout');
      e.name = 'TimeoutError';
      throw e;
    };
    // Cliente con token falso solo para ejercitar el transporte real (no sale a la red: fetch esta simulado).
    Object.defineProperty(real, 'configurado', { get: () => true });
    try {
      await expect(real.llamar('getMe')).rejects.toMatchObject({ codigo: ErrorTelegram.TIEMPO_AGOTADO });
      global.fetch = async () => {
        throw Object.assign(new TypeError('fetch failed'), { cause: { code: 'ECONNREFUSED' } });
      };
      await expect(real.llamar('getMe')).rejects.toMatchObject({ codigo: ErrorTelegram.RED });
      global.fetch = async () => ({ status: 502, json: async () => { throw new SyntaxError('no es JSON'); } });
      await expect(real.llamar('getMe')).rejects.toMatchObject({ codigo: ErrorTelegram.RESPUESTA_INVALIDA });
    } finally {
      global.fetch = original;
    }
  });
});
