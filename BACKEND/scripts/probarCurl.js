/**
 * scripts/probarCurl.js  (npm run test:curl)
 * ---------------------------------------------------------------------
 * Prueba los 251 endpoints de la API con curl, usando los mismos casos de
 * docs/api/casos.js que la coleccion Postman (exito y error de cada endpoint):
 *   1. recrea la BD de pruebas (DB_NAME_TEST) con schema y semilla;
 *   2. siembra lo que en produccion llega por correo (tokenRecuperacion y tokenBaja);
 *   3. levanta la API en un puerto libre con Telegram simulado;
 *   4. ejecuta cada caso con el comando `curl` real, en orden, guardando los ids
 *      que devuelven los POST para usarlos en las peticiones siguientes;
 *   5. escribe docs/curl/comandos-curl.sh (cada comando curl ejecutado, para
 *      repetirlo a mano) y docs/curl/reporte-curl.txt (resultado de cada uno).
 *
 * Opciones:
 *   --listar    solo escribe los comandos curl, sin base de datos ni servidor
 *               (los ids que salen de un POST quedan como {{variable}}).
 * Sale con codigo 1 si algun caso no responde el codigo HTTP esperado.
 */

const { execFile } = require('node:child_process');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const SOLO_LISTAR = process.argv.includes('--listar');
if (!SOLO_LISTAR) require('../tests/setupEnv');

const carpetas = require('../docs/api/casos');

const SALIDA = path.resolve(__dirname, '..', 'docs', 'curl');
// Misma regla que docs/api/generar.js: 'admin' -> tokenAdmin, 'salida' -> tokenSalida, etc.
const variableToken = (rol) => `token${rol.charAt(0).toUpperCase()}${rol.slice(1)}`;

// ---------- variables (igual que el pre-request de la coleccion Postman) ----------
function variablesIniciales() {
  const dos = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
  const enDias = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
  const v = { hoy: enDias(0), diaMenos1: enDias(-1) };
  [1, 2, 5, 30, 40, 41, 57, 58, 60, 70, 71, 80, 81, 90, 91, 100, 101].forEach((n) => { v[`dia${n}`] = enDias(n); });
  v.sufijo = String(Date.now()).slice(-6);
  v.sufijoLetras = v.sufijo.replace(/\d/g, (d) => 'abcdefghij'[d]);
  return v;
}

/** Reemplaza {{variable}}; las que aun no existen se dejan tal cual. */
const sustituir = (texto, vars) => texto.replace(/\{\{(\w+)\}\}/g, (m, k) => (vars[k] !== undefined ? String(vars[k]) : m));

/** Cuerpo JSON: "{{idX}}" se envia como numero (misma regla que docs/api/generar.js). */
function armarCuerpo(cuerpo, vars) {
  let json = JSON.stringify(cuerpo);
  json = json.replace(/"\{\{(\w+)\}\}"/g, (m, k) => {
    const esId = /^id|^qr/.test(k) && !/token/i.test(k);
    if (!esId) return m;
    return vars[k] !== undefined ? JSON.stringify(vars[k]) : `{{${k}}}`;
  });
  return sustituir(json, vars);
}

function armarPeticion(caso, vars, baseUrl) {
  const ruta = caso.ruta ?? caso.plantilla.replace(/:(\w+)/g, '{{$1}}');
  const url = `${baseUrl}${sustituir(ruta, vars)}`;
  const rol = caso.token === undefined ? 'admin' : caso.token;
  const args = ['-sS', '--max-time', '15', '-X', caso.metodo, url, '-H', 'Accept: application/json'];
  const tokenVar = rol ? variableToken(rol) : null;
  if (tokenVar) args.push('-H', `Authorization: Bearer ${vars[tokenVar] ?? `{{${tokenVar}}}`}`);
  let cuerpo;
  if (caso.cuerpo !== undefined) {
    cuerpo = armarCuerpo(caso.cuerpo, vars);
    args.push('-H', 'Content-Type: application/json', '--data-raw', cuerpo);
  }
  return { url, rol, cuerpo, args };
}

/** Linea para el .sh: comillas simples seguras para bash / Git Bash. */
const comillas = (s) => (/^[\w\-./:=?&%,@]+$/.test(s) ? s : `'${String(s).replace(/'/g, `'\\''`)}'`);
const lineaCurl = (args) => ['curl', ...args.map(comillas)].join(' ');

function ejecutarCurl(args) {
  return new Promise((resolver) => {
    // Async: la API corre en este mismo proceso y debe poder responder mientras curl espera.
    execFile('curl', [...args, '-w', '\n%{http_code}'], { maxBuffer: 20 * 1024 * 1024, windowsHide: true }, (error, stdout, stderr) => {
      if (error && !stdout) return resolver({ codigo: 0, cuerpo: null, error: (stderr || error.message).trim() });
      const fin = stdout.lastIndexOf('\n');
      const codigo = Number(stdout.slice(fin + 1));
      let cuerpo = null;
      try { cuerpo = JSON.parse(stdout.slice(0, fin)); } catch { cuerpo = null; }
      resolver({ codigo, cuerpo });
    });
  });
}

const leer = (objeto, ruta) => ruta.split('.').reduce((o, p) => (o == null ? undefined : o[p]), objeto);

async function prepararEntorno() {
  const { reiniciarBaseDatos } = require('./db');
  await reiniciarBaseDatos(process.env.DB_NAME_TEST);
  const db = require('../src/config/database');
  const telegram = require('../src/utils/telegram');
  const suscripcionService = require('../src/services/suscripcionCliente.service');
  const { crearAplicacion } = require('../src/config/app');

  telegram.usarTransporte((metodo) => (metodo === 'getMe'
    ? { id: 8000000001, is_bot: true, first_name: 'Ibiza Night Club', username: 'IbizaNightClubBot' }
    : { message_id: Math.floor(Math.random() * 1e6) }));

  const tokenRecuperacion = crypto.randomBytes(32).toString('hex');
  await db.ejecutar(
    "INSERT INTO tokens_recuperacion (id_usuario, token_hash, expira_en, usado, fecha_creacion) SELECT id_usuario, ?, NOW() + INTERVAL 30 MINUTE, 0, NOW() FROM usuarios WHERE nombre_usuario = 'admin2'",
    [crypto.createHash('sha256').update(tokenRecuperacion).digest('hex')]
  );
  const tokenBaja = suscripcionService.tokenBaja(7, 'evento');

  const servidor = crearAplicacion().listen(0);
  await new Promise((r) => servidor.once('listening', r));
  const cerrar = async () => {
    servidor.close();
    telegram.usarTransporte(null);
    await db.cerrar().catch(() => {});
  };
  return { puerto: servidor.address().port, extras: { tokenRecuperacion, tokenBaja }, cerrar };
}

async function principal() {
  fs.mkdirSync(SALIDA, { recursive: true });
  const vars = variablesIniciales();
  let baseUrl = 'http://localhost:3000/api/v1';
  let entorno = null;

  if (!SOLO_LISTAR) {
    entorno = await prepararEntorno();
    baseUrl = `http://localhost:${entorno.puerto}/api/v1`;
    Object.assign(vars, entorno.extras);
    console.log(`API de prueba en ${baseUrl} (BD ${process.env.DB_NAME}, Telegram simulado)\n`);
  }

  const sh = ['#!/usr/bin/env bash', '# Generado por scripts/probarCurl.js. Cada comando es un caso de docs/api/casos.js.', `# Base: ${baseUrl}`, ''];
  const reporte = [];
  const endpoints = new Map(); // "METODO plantilla" -> { exito, error }
  let total = 0;
  let fallas = 0;

  for (const carpeta of carpetas) {
    console.log(`\n== ${carpeta.carpeta}`);
    sh.push('', `# ===== ${carpeta.carpeta} =====`);
    reporte.push('', `== ${carpeta.carpeta}`);

    for (const caso of carpeta.casos) {
      total += 1;
      const peticion = armarPeticion(caso, vars, baseUrl);
      const titulo = `${caso.metodo} ${caso.plantilla}${caso.nombre ? ` - ${caso.nombre}` : ''}`;
      sh.push(`# [esperado ${caso.esperado}] ${titulo} (token: ${peticion.rol ?? 'ninguno'})`, lineaCurl(peticion.args));
      if (SOLO_LISTAR) continue;

      const r = await ejecutarCurl(peticion.args);
      const exito = caso.esperado >= 200 && caso.esperado < 300;
      const sobreOk = r.cuerpo && (exito ? r.cuerpo.ok === true : r.cuerpo.ok === false);
      const paso = r.codigo === caso.esperado && (sobreOk || caso.esperado === 204);
      if (!paso) fallas += 1;

      if (paso && exito) {
        for (const [variable, ruta] of Object.entries(caso.guardar ?? {})) {
          const valor = leer(r.cuerpo, ruta);
          if (valor !== undefined && valor !== null) vars[variable] = valor;
        }
      }
      const clave = `${caso.metodo} ${caso.plantilla}`;
      const cuenta = endpoints.get(clave) ?? { exito: 0, error: 0 };
      if (paso) cuenta[exito ? 'exito' : 'error'] += 1;
      endpoints.set(clave, cuenta);

      const marca = paso ? 'OK  ' : 'FALLA';
      const linea = `${marca} ${r.codigo || '---'} (esperado ${caso.esperado})  ${caso.metodo} ${peticion.url.replace(baseUrl, '')}${caso.nombre ? `  · ${caso.nombre}` : ''}`;
      console.log(`  ${paso ? '\x1b[32m' : '\x1b[31m'}${linea}\x1b[0m`);
      reporte.push(linea);
      if (!paso) {
        const detalle = r.error ?? JSON.stringify(r.cuerpo?.error ?? r.cuerpo)?.slice(0, 300);
        console.log(`        ${detalle}`);
        reporte.push(`        ${detalle}`);
      }
    }
  }

  fs.writeFileSync(path.join(SALIDA, 'comandos-curl.sh'), `${sh.join('\n')}\n`);

  if (SOLO_LISTAR) {
    console.log(`Escrito docs/curl/comandos-curl.sh con ${total} comandos curl (sin ejecutar).`);
    return 0;
  }

  // Los 251 endpoints reales salen del OpenAPI generado desde Express.
  const reales = [];
  for (const operaciones of Object.values(require('../docs/api/openapi.json').paths)) {
    for (const op of Object.values(operaciones)) if (op && op.summary) reales.push(op.summary.replace(' /api/v1/', ' /').replace(/ \/api\/v1$/, ' /'));
  }
  const conExito = reales.filter((k) => (endpoints.get(k)?.exito ?? 0) > 0).length;
  const sinExito = reales.filter((k) => !((endpoints.get(k)?.exito ?? 0) > 0));
  const resumen = [
    '',
    `Peticiones curl: ${total} · correctas: ${total - fallas} · fallas: ${fallas}`,
    `Endpoints de la API: ${reales.length} · con su caso de exito correcto: ${conExito}`,
    ...(sinExito.length ? ['Endpoints sin un exito correcto:', ...sinExito.map((k) => `  ${k}`)] : [])
  ];
  reporte.push(...resumen);
  fs.writeFileSync(path.join(SALIDA, 'reporte-curl.txt'), `${reporte.join('\n')}\n`);
  console.log(resumen.join('\n'));
  console.log('\nComandos: docs/curl/comandos-curl.sh · Reporte: docs/curl/reporte-curl.txt');

  await entorno.cerrar();
  return fallas === 0 ? 0 : 1;
}

principal()
  .then((codigo) => process.exit(codigo))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });