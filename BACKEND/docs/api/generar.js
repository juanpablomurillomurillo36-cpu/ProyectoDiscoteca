/**
 * docs/api/generar.js  (npm run docs:api)
 * ---------------------------------------------------------------------
 * Genera, a partir de casos.js y de la lista REAL de rutas de Express:
 *   docs/postman/discoteca.postman_collection.json   (una carpeta por spec)
 *   docs/postman/local.postman_environment.json
 *   docs/api/openapi.json                            (Swagger UI en /api/v1/docs)
 * Falla (exit 1) si algun endpoint no tiene caso de exito y de error, o si un
 * caso apunta a una ruta que no existe: la documentacion no puede desactualizarse.
 */

const fs = require('node:fs');
const path = require('node:path');
const { listarRutas } = require('./rutas');
const carpetas = require('./casos');

const RAIZ = path.resolve(__dirname, '..');
const BASE = '/api/v1';
const DIAS = [1, 2, 5, 30, 40, 41, 57, 58, 60, 70, 71, 80, 81, 90, 91, 100, 101];

const claveDe = (metodo, plantilla) => `${metodo} ${plantilla === '/' ? BASE : `${BASE}${plantilla}`}`;
const variableToken = (t) => `token${t.charAt(0).toUpperCase()}${t.slice(1)}`;

// ---------------------------------------------------------------- cobertura

function verificarCobertura(rutas) {
  const reales = new Set(rutas.map((r) => r.clave));
  const cobertura = new Map(rutas.map((r) => [r.clave, { exito: 0, error: 0 }]));
  const huerfanos = [];
  for (const carpeta of carpetas) {
    for (const c of carpeta.casos) {
      const clave = claveDe(c.metodo, c.plantilla);
      if (!reales.has(clave)) {
        // Casos de error a rutas o metodos inexistentes (404) se cuentan para la plantilla padre.
        if (c.esperado === 404 && reales.has(claveDe('GET', c.plantilla))) {
          cobertura.get(claveDe('GET', c.plantilla)).error += 1;
          continue;
        }
        huerfanos.push(`${carpeta.carpeta}: ${clave}`);
        continue;
      }
      cobertura.get(clave)[c.esperado < 400 ? 'exito' : 'error'] += 1;
    }
  }
  const sinExito = [...cobertura].filter(([, v]) => v.exito === 0).map(([k]) => k);
  const sinError = [...cobertura].filter(([, v]) => v.error === 0).map(([k]) => k);
  return { cobertura, huerfanos, sinExito, sinError };
}

// ---------------------------------------------------------------- Postman

const prePeticionColeccion = `// Fechas relativas a hoy (America/Bogota) y sufijo unico por corrida: los datos no caducan.
const dosDigitos = (n) => String(n).padStart(2, '0');
const iso = (d) => d.getFullYear() + '-' + dosDigitos(d.getMonth() + 1) + '-' + dosDigitos(d.getDate());
const enDias = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
pm.collectionVariables.set('hoy', enDias(0));
pm.collectionVariables.set('diaMenos1', enDias(-1));
${JSON.stringify(DIAS)}.forEach((n) => pm.collectionVariables.set('dia' + n, enDias(n)));
if (!pm.collectionVariables.get('sufijo')) pm.collectionVariables.set('sufijo', String(Date.now()).slice(-6));
pm.collectionVariables.set('sufijoLetras', pm.collectionVariables.get('sufijo').replace(/\\d/g, (d) => 'abcdefghij'[d]));`;

function scriptPrueba(c) {
  const exito = c.esperado < 400;
  const lineas = [
    `pm.test('HTTP ${c.esperado}', () => pm.response.to.have.status(${c.esperado}));`,
    `pm.test('Responde en menos de 3 s', () => pm.expect(pm.response.responseTime).to.be.below(3000));`
  ];
  if (c.esperado !== 204) {
    lineas.push(`const cuerpo = pm.response.json();`);
    lineas.push(`pm.test('Sobre con ok = ${exito}', () => pm.expect(cuerpo.ok).to.eql(${exito}));`);
    if (exito) lineas.push(`pm.test('Sobre de exito: mensaje y datos', () => { pm.expect(cuerpo).to.have.property('mensaje'); pm.expect(cuerpo).to.have.property('datos'); });`);
    else lineas.push(`pm.test('Sobre de error: error.codigo y error.mensaje', () => { pm.expect(cuerpo.error.codigo).to.be.a('string'); pm.expect(cuerpo.error.mensaje).to.be.a('string'); });`);
    for (const [variable, ruta] of Object.entries(c.guardar ?? {})) {
      lineas.push(`if (cuerpo.ok) pm.collectionVariables.set('${variable}', ${ruta.split('.').reduce((s, p) => `${s}?.['${p}']`, 'cuerpo')});`);
    }
  }
  if (c.pruebaExtra) lineas.push(c.pruebaExtra);
  return lineas;
}

function peticion(c) {
  const ruta = c.ruta ?? c.plantilla.replace(/:(\w+)/g, '{{$1}}');
  const [camino, consulta] = ruta.split('?');
  const cabeceras = [{ key: 'Accept', value: 'application/json' }];
  if (c.cuerpo !== undefined) cabeceras.push({ key: 'Content-Type', value: 'application/json' });
  const token = c.token === undefined ? 'admin' : c.token;
  const tipo = c.esperado < 400 ? 'EXITO' : 'ERROR';
  return {
    name: `[${tipo} ${c.esperado}] ${c.metodo} ${c.plantilla}${c.nombre ? ` - ${c.nombre}` : ''}`,
    event: [{ listen: 'test', script: { type: 'text/javascript', exec: scriptPrueba(c) } }],
    request: {
      method: c.metodo,
      header: cabeceras,
      ...(token ? { auth: { type: 'bearer', bearer: [{ key: 'token', value: `{{${variableToken(token)}}}`, type: 'string' }] } } : { auth: { type: 'noauth' } }),
      ...(c.cuerpo !== undefined ? { body: { mode: 'raw', raw: JSON.stringify(c.cuerpo, null, 2).replace(/"(\{\{\w+\}\})"/g, (m, v) => (/^\{\{id|^\{\{qr/.test(v) && !/token/i.test(v) ? v : m)), options: { raw: { language: 'json' } } } } : {}),
      url: {
        raw: `{{baseUrl}}${camino}${consulta ? `?${consulta}` : ''}`,
        host: ['{{baseUrl}}'],
        path: camino.split('/').filter(Boolean),
        ...(consulta ? { query: consulta.split('&').map((p) => { const [key, ...v] = p.split('='); return { key, value: v.join('=') }; }) } : {})
      },
      description: `Spec ${c.spec}. Rol: ${token ?? 'publico'}. Resultado esperado: HTTP ${c.esperado}.`
    }
  };
}

function coleccion() {
  return {
    info: {
      name: 'Discoteca API (Ibiza Night Club) - specs 001 a 021',
      description:
        'Una carpeta por spec del SDD. Cada endpoint tiene al menos un caso de EXITO y uno de ERROR con aserciones sobre el codigo HTTP y el sobre {ok, mensaje, datos, meta} / {ok:false, error:{codigo, mensaje, detalles}}.\n\n' +
        'Orden: ejecute la coleccion completa (Run) despues de `npm run db:reset:test` y con el servidor apuntando a esa BD; o con Newman: `npm run test:api` (lo hace todo).\n' +
        'Variables que siembra Newman: tokenRecuperacion (HU-17) y tokenBaja (HU-132), que en produccion llegan por correo.',
      schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json'
    },
    event: [{ listen: 'prerequest', script: { type: 'text/javascript', exec: prePeticionColeccion.split('\n') } }],
    variable: [{ key: 'baseUrl', value: 'http://localhost:3000/api/v1' }],
    item: carpetas.map((carpeta) => ({
      name: carpeta.carpeta,
      description: `${carpeta.descripcion ?? ''} Spec: specs/${carpeta.spec}/spec.md`.trim(),
      item: carpeta.casos.map((c) => peticion({ ...c, spec: carpeta.spec }))
    }))
  };
}

function entorno() {
  return {
    name: 'Discoteca local',
    values: [
      { key: 'baseUrl', value: 'http://localhost:3000/api/v1', enabled: true },
      { key: 'tokenRecuperacion', value: '', enabled: true },
      { key: 'tokenBaja', value: '', enabled: true }
    ],
    _postman_variable_scope: 'environment'
  };
}

// ---------------------------------------------------------------- OpenAPI

const ESQUEMAS = {
  SobreExito: {
    type: 'object',
    required: ['ok', 'mensaje', 'datos'],
    properties: {
      ok: { type: 'boolean', example: true },
      mensaje: { type: 'string' },
      datos: { description: 'Recurso o lista (equivale a "data")' },
      meta: { type: 'object', description: 'Paginacion { total, pagina, limite, totalPaginas, devueltos } u otros metadatos (p. ej. cache de la API externa)' }
    }
  },
  SobreError: {
    type: 'object',
    required: ['ok', 'error'],
    properties: {
      ok: { type: 'boolean', example: false },
      error: {
        type: 'object',
        required: ['codigo', 'mensaje'],
        properties: {
          codigo: { type: 'string', enum: ['SOLICITUD_INCORRECTA', 'VALIDACION', 'NO_AUTENTICADO', 'ACCESO_DENEGADO', 'NO_ENCONTRADO', 'DUPLICADO', 'REGLA_NEGOCIO', 'LLAVE_FORANEA', 'BASE_DATOS', 'RUTA_NO_ENCONTRADA', 'INTERNO', 'API_EXTERNA_ERROR', 'API_EXTERNA_NO_DISPONIBLE', 'API_EXTERNA_TIEMPO_AGOTADO'] },
          mensaje: { type: 'string' },
          detalles: { type: 'array', items: { type: 'object', properties: { campo: { type: 'string' }, mensaje: { type: 'string' } } } }
        }
      }
    }
  }
};

const DESCRIPCION_CODIGO = {
  200: 'OK', 201: 'Creado', 204: 'Sin contenido', 400: 'Peticion mal formada', 401: 'Sin token o token invalido', 403: 'Sin permiso', 404: 'No encontrado',
  409: 'Conflicto (duplicado o regla de negocio)', 422: 'Validacion de campos', 500: 'Error interno', 502: 'La API externa respondio con error', 503: 'API externa no disponible', 504: 'La API externa no respondio a tiempo'
};

function openapi(rutas) {
  const casosPorClave = new Map();
  const reales = new Set(rutas.map((r) => r.clave));
  for (const carpeta of carpetas) for (const c of carpeta.casos) {
    let clave = claveDe(c.metodo, c.plantilla);
    // Igual que la cobertura: un 404 por metodo no soportado se documenta en el GET de esa ruta.
    if (!reales.has(clave) && c.esperado === 404) clave = claveDe('GET', c.plantilla);
    if (!casosPorClave.has(clave)) casosPorClave.set(clave, []);
    casosPorClave.get(clave).push({ ...c, carpeta: carpeta.carpeta });
  }
  const paths = {};
  for (const r of rutas) {
    const casos = casosPorClave.get(r.clave) ?? [];
    const exito = casos.find((c) => c.esperado < 400);
    const camino = r.ruta.replace(/:(\w+)/g, '{$1}');
    const parametros = [...r.ruta.matchAll(/:(\w+)/g)].map((m) => ({ name: m[1], in: 'path', required: true, schema: { type: m[1] === 'token' ? 'string' : 'integer' } }));
    const codigos = [...new Set(casos.map((c) => c.esperado))].sort();
    const respuestas = Object.fromEntries(
      codigos.map((codigo) => [
        String(codigo),
        codigo === 204 ? { description: DESCRIPCION_CODIGO[codigo] } : { description: `${DESCRIPCION_CODIGO[codigo] ?? ''}${casos.find((c) => c.esperado === codigo)?.nombre ? `: ${casos.find((c) => c.esperado === codigo).nombre}` : ''}`, content: { 'application/json': { schema: { $ref: `#/components/schemas/${codigo < 400 ? 'SobreExito' : 'SobreError'}` } } } }
      ])
    );
    const publico = exito && exito.token === null;
    paths[camino] ??= {};
    paths[camino][r.metodo.toLowerCase()] = {
      tags: [casos[0]?.carpeta ?? 'Sin carpeta'],
      summary: `${r.metodo} ${r.ruta}`,
      ...(parametros.length ? { parameters: parametros } : {}),
      ...(exito?.cuerpo !== undefined ? { requestBody: { required: true, content: { 'application/json': { example: exito.cuerpo } } } } : {}),
      ...(publico ? { security: [] } : {}),
      responses: respuestas
    };
  }
  return {
    openapi: '3.0.3',
    info: {
      title: 'Discoteca API (Ibiza Night Club)',
      version: '1.1.0',
      description: 'API REST del sistema de gestion de la discoteca (specs 001-021, SDD con spec-kit). Sobre: {ok, mensaje, datos, meta} / {ok:false, error}. Generado por docs/api/generar.js desde las rutas reales de Express.'
    },
    servers: [{ url: 'http://localhost:3000' }],
    security: [{ bearerAuth: [] }],
    tags: carpetas.map((c) => ({ name: c.carpeta, description: `specs/${c.spec}` })),
    components: { securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } }, schemas: ESQUEMAS },
    paths
  };
}

// ---------------------------------------------------------------- main

function generar() {
  const rutas = listarRutas();
  const { huerfanos, sinExito, sinError } = verificarCobertura(rutas);
  if (huerfanos.length || sinExito.length || sinError.length) {
    if (huerfanos.length) console.error(`Casos que apuntan a rutas inexistentes:\n  ${huerfanos.join('\n  ')}`);
    if (sinExito.length) console.error(`Endpoints SIN caso de exito:\n  ${sinExito.join('\n  ')}`);
    if (sinError.length) console.error(`Endpoints SIN caso de error:\n  ${sinError.join('\n  ')}`);
    process.exitCode = 1;
    return null;
  }
  fs.mkdirSync(path.join(RAIZ, 'postman'), { recursive: true });
  fs.writeFileSync(path.join(RAIZ, 'postman', 'discoteca.postman_collection.json'), `${JSON.stringify(coleccion(), null, 2)}\n`);
  fs.writeFileSync(path.join(RAIZ, 'postman', 'local.postman_environment.json'), `${JSON.stringify(entorno(), null, 2)}\n`);
  fs.writeFileSync(path.join(RAIZ, 'api', 'openapi.json'), `${JSON.stringify(openapi(rutas), null, 2)}\n`);
  const total = carpetas.reduce((s, c) => s + c.casos.length, 0);
  console.log(`OK: ${rutas.length} endpoints, todos con exito y error; ${total} peticiones en ${carpetas.length} carpetas.`);
  return { rutas: rutas.length, peticiones: total, carpetas: carpetas.length };
}

if (require.main === module) {
  process.env.NODE_ENV ??= 'test';
  require('dotenv').config({ path: path.resolve(RAIZ, '..', '.env'), quiet: true });
  generar();
  process.exit(process.exitCode ?? 0);
}

module.exports = { generar };
