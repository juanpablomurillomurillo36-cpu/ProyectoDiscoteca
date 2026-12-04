/**
 * Átomo código QR: dibuja un QR (ISO/IEC 18004, modo byte, corrección M, versiones 1–10)
 * sobre un <canvas> YA maquetado en el HTML (con su width/height fijos).
 * No crea elementos ni usa librerías externas: solo pinta el lienzo y pone su aria-label.
 */
const NIVEL_M = 0; // bits de formato del nivel de corrección M
// [codewords de corrección por bloque, [bloques, datos por bloque], [bloques, datos por bloque]?]
const BLOQUES = [
  null,
  [10, [1, 16]],
  [16, [1, 28]],
  [26, [1, 44]],
  [18, [2, 32]],
  [24, [2, 43]],
  [16, [4, 27]],
  [18, [4, 31]],
  [22, [2, 38], [2, 39]],
  [22, [3, 36], [2, 37]],
  [26, [4, 43], [1, 44]]
];
const ALINEACION = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];

const bit = (valor, i) => ((valor >>> i) & 1) !== 0;

// ------------------------------------------------------------------ Reed-Solomon en GF(256)
function multiplicar(x, y) {
  let z = 0;
  for (let i = 7; i >= 0; i -= 1) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d);
    z ^= ((y >>> i) & 1) * x;
  }
  return z;
}
function divisor(grado) {
  const resultado = new Array(grado).fill(0);
  resultado[grado - 1] = 1;
  let raiz = 1;
  for (let i = 0; i < grado; i += 1) {
    for (let j = 0; j < resultado.length; j += 1) {
      resultado[j] = multiplicar(resultado[j], raiz);
      if (j + 1 < resultado.length) resultado[j] ^= resultado[j + 1];
    }
    raiz = multiplicar(raiz, 0x02);
  }
  return resultado;
}
function residuo(datos, div) {
  const resultado = div.map(() => 0);
  for (const b of datos) {
    const factor = b ^ resultado.shift();
    resultado.push(0);
    div.forEach((coef, i) => { resultado[i] ^= multiplicar(coef, factor); });
  }
  return resultado;
}

// ------------------------------------------------------------------ codewords
const capacidad = (v) => BLOQUES[v].slice(1).reduce((s, [n, d]) => s + n * d, 0);

function codewords(bytes) {
  const version = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].find((v) => 4 + (v < 10 ? 8 : 16) + bytes.length * 8 <= capacidad(v) * 8);
  if (!version) throw new Error('El texto es demasiado largo para el código QR.');
  const bits = [];
  const poner = (valor, n) => { for (let i = n - 1; i >= 0; i -= 1) bits.push((valor >>> i) & 1); };
  poner(0b0100, 4);
  poner(bytes.length, version < 10 ? 8 : 16);
  bytes.forEach((b) => poner(b, 8));
  const total = capacidad(version) * 8;
  poner(0, Math.min(4, total - bits.length));
  poner(0, (8 - (bits.length % 8)) % 8);
  const datos = [];
  for (let i = 0; i < bits.length; i += 8) datos.push(bits.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0));
  for (let relleno = 0xec; datos.length < capacidad(version); relleno ^= 0xec ^ 0x11) datos.push(relleno);

  // Bloques con su corrección y entrelazado.
  const [ec, ...grupos] = BLOQUES[version];
  const div = divisor(ec);
  const bloques = [];
  let k = 0;
  for (const [n, d] of grupos) {
    for (let i = 0; i < n; i += 1) {
      const parte = datos.slice(k, k + d);
      k += d;
      bloques.push({ datos: parte, ec: residuo(parte, div) });
    }
  }
  const salida = [];
  const mayor = Math.max(...bloques.map((b) => b.datos.length));
  for (let i = 0; i < mayor; i += 1) bloques.forEach((b) => i < b.datos.length && salida.push(b.datos[i]));
  for (let i = 0; i < ec; i += 1) bloques.forEach((b) => salida.push(b.ec[i]));
  return { version, salida };
}

// ------------------------------------------------------------------ matriz
function matriz(version, datos, mascara) {
  const tam = version * 4 + 17;
  const m = Array.from({ length: tam }, () => new Array(tam).fill(false));
  const funcion = Array.from({ length: tam }, () => new Array(tam).fill(false));
  const fijar = (x, y, oscuro) => { m[y][x] = oscuro; funcion[y][x] = true; };

  for (let i = 0; i < tam; i += 1) { fijar(6, i, i % 2 === 0); fijar(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [tam - 4, 3], [3, tam - 4]]) {
    for (let dy = -4; dy <= 4; dy += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const d = Math.max(Math.abs(dx), Math.abs(dy));
        const x = cx + dx;
        const y = cy + dy;
        if (x >= 0 && x < tam && y >= 0 && y < tam) fijar(x, y, d !== 2 && d !== 4);
      }
    }
  }
  const pos = ALINEACION[version];
  pos.forEach((a, i) => pos.forEach((b, j) => {
    if ((i === 0 && j === 0) || (i === 0 && j === pos.length - 1) || (i === pos.length - 1 && j === 0)) return;
    for (let dy = -2; dy <= 2; dy += 1) for (let dx = -2; dx <= 2; dx += 1) fijar(a + dx, b + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
  }));

  // Formato (nivel + máscara) y versión.
  const formato = (NIVEL_M << 3) | mascara;
  let r = formato;
  for (let i = 0; i < 10; i += 1) r = (r << 1) ^ ((r >>> 9) * 0x537);
  const f = ((formato << 10) | r) ^ 0x5412;
  for (let i = 0; i <= 5; i += 1) fijar(8, i, bit(f, i));
  fijar(8, 7, bit(f, 6));
  fijar(8, 8, bit(f, 7));
  fijar(7, 8, bit(f, 8));
  for (let i = 9; i < 15; i += 1) fijar(14 - i, 8, bit(f, i));
  for (let i = 0; i < 8; i += 1) fijar(tam - 1 - i, 8, bit(f, i));
  for (let i = 8; i < 15; i += 1) fijar(8, tam - 15 + i, bit(f, i));
  fijar(8, tam - 8, true);
  if (version >= 7) {
    let rv = version;
    for (let i = 0; i < 12; i += 1) rv = (rv << 1) ^ ((rv >>> 11) * 0x1f25);
    const v = (version << 12) | rv;
    for (let i = 0; i < 18; i += 1) {
      const a = tam - 11 + (i % 3);
      const b = Math.floor(i / 3);
      fijar(a, b, bit(v, i));
      fijar(b, a, bit(v, i));
    }
  }

  // Datos en zigzag desde la esquina inferior derecha.
  let i = 0;
  for (let derecha = tam - 1; derecha >= 1; derecha -= 2) {
    if (derecha === 6) derecha = 5;
    for (let vert = 0; vert < tam; vert += 1) {
      for (let j = 0; j < 2; j += 1) {
        const x = derecha - j;
        const y = ((derecha + 1) & 2) === 0 ? tam - 1 - vert : vert;
        if (!funcion[y][x] && i < datos.length * 8) {
          m[y][x] = bit(datos[i >>> 3], 7 - (i & 7));
          i += 1;
        }
      }
    }
  }

  const CONDICION = [
    (x, y) => (x + y) % 2 === 0,
    (x, y) => y % 2 === 0,
    (x) => x % 3 === 0,
    (x, y) => (x + y) % 3 === 0,
    (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
    (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
    (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
    (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0
  ][mascara];
  for (let y = 0; y < tam; y += 1) for (let x = 0; x < tam; x += 1) if (!funcion[y][x] && CONDICION(x, y)) m[y][x] = !m[y][x];
  return m;
}

/** Penalización simplificada (rachas, bloques 2×2 y balance de oscuros) para elegir la máscara. */
function penalizacion(m) {
  const tam = m.length;
  let p = 0;
  for (let k = 0; k < 2; k += 1) {
    for (let a = 0; a < tam; a += 1) {
      let racha = 1;
      for (let b = 1; b < tam; b += 1) {
        const actual = k ? m[b][a] : m[a][b];
        const previo = k ? m[b - 1][a] : m[a][b - 1];
        if (actual === previo) {
          racha += 1;
          if (racha === 5) p += 3;
          else if (racha > 5) p += 1;
        } else racha = 1;
      }
    }
  }
  for (let y = 0; y < tam - 1; y += 1) for (let x = 0; x < tam - 1; x += 1) if (m[y][x] === m[y][x + 1] && m[y][x] === m[y + 1][x] && m[y][x] === m[y + 1][x + 1]) p += 3;
  const oscuros = m.flat().filter(Boolean).length;
  p += Math.floor(Math.abs((oscuros * 20) / (tam * tam) - 10)) * 10;
  return p;
}

/** Matriz de módulos (true = oscuro) del texto. */
export function generarQr(texto) {
  const { version, salida } = codewords([...new TextEncoder().encode(String(texto))]);
  let mejor = null;
  for (let mascara = 0; mascara < 8; mascara += 1) {
    const m = matriz(version, salida, mascara);
    const p = penalizacion(m);
    if (!mejor || p < mejor.p) mejor = { m, p };
  }
  return mejor.m;
}

/**
 * Pinta el QR en un <canvas> ya maquetado (usa su width/height del HTML), con margen de 4 módulos.
 * @param {HTMLCanvasElement} lienzo
 * @param {string} texto contenido del QR (p. ej. el token del cliente)
 * @param {string} [etiqueta] texto alterno para lectores de pantalla
 */
export function pintarQr(lienzo, texto, etiqueta = 'Código QR') {
  const ctx = lienzo?.getContext('2d');
  if (!ctx) return;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, lienzo.width, lienzo.height);
  if (!texto) return;
  const m = generarQr(texto);
  const modulos = m.length + 8;
  const escala = Math.floor(Math.min(lienzo.width, lienzo.height) / modulos);
  const origen = Math.floor((lienzo.width - escala * m.length) / 2);
  ctx.fillStyle = '#000000';
  m.forEach((fila, y) => fila.forEach((oscuro, x) => oscuro && ctx.fillRect(origen + x * escala, origen + y * escala, escala, escala)));
  lienzo.setAttribute('aria-label', etiqueta);
}
