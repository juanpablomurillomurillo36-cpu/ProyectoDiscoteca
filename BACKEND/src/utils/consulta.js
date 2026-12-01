/**
 * utils/consulta.js
 * ---------------------------------------------------------------------
 * Piezas compartidas por los listados de todos los servicios:
 *
 *   const filtro = new FiltroSQL();
 *   filtro.agregar('c.estado = ?', 'activo');
 *   filtro.siHay(texto, '(c.nombre LIKE ? OR c.documento LIKE ?)', `%${texto}%`, `%${texto}%`);
 *   const pagina = await listarPaginado({ select, desde, filtro, orden, query: req.query });
 *
 * Las condiciones las escribe el servicio (nunca el cliente) y los valores
 * viajan siempre como parametros "?".
 */

const db = require('../config/database');
const { leerPaginacion, clausulaLimite } = require('./paginacion');

class FiltroSQL {
  #condiciones;
  #parametros;

  constructor() {
    this.#condiciones = [];
    this.#parametros = [];
  }

  /** Agrega una condicion con sus parametros. */
  agregar(condicion, ...parametros) {
    this.#condiciones.push(condicion);
    this.#parametros.push(...parametros);
    return this;
  }

  /** Agrega la condicion solo si "valor" viene (no null, undefined ni ''). */
  siHay(valor, condicion, ...parametros) {
    if (valor !== null && valor !== undefined && valor !== '') {
      this.agregar(condicion, ...(parametros.length > 0 ? parametros : [valor]));
    }
    return this;
  }

  get where() {
    return this.#condiciones.length > 0 ? `WHERE ${this.#condiciones.join(' AND ')}` : '';
  }

  get parametros() {
    return [...this.#parametros];
  }
}

/**
 * SELECT paginado + COUNT(*) con el mismo filtro.
 * @returns {Promise<{ filas: object[], total: number, pagina: number, limite: number }>}
 */
async function listarPaginado({ select, desde, filtro = new FiltroSQL(), orden, query = {}, agrupar = '' }) {
  const paginacion = leerPaginacion(query);
  const conteo = agrupar
    ? `SELECT COUNT(*) AS total FROM (SELECT 1 FROM ${desde} ${filtro.where} ${agrupar}) AS sub`
    : `SELECT COUNT(*) AS total FROM ${desde} ${filtro.where}`;
  const filaTotal = await db.obtenerUno(conteo, filtro.parametros);
  const filas = await db.ejecutar(
    `SELECT ${select} FROM ${desde} ${filtro.where} ${agrupar} ORDER BY ${orden} ${clausulaLimite(paginacion)}`,
    filtro.parametros
  );
  return { filas, total: Number(filaTotal?.total ?? 0), pagina: paginacion.pagina, limite: paginacion.limite };
}

/** "%texto%" para LIKE, escapando los comodines que envie el cliente. */
function patronLike(texto) {
  return `%${String(texto).replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
}

module.exports = { FiltroSQL, listarPaginado, patronLike };
