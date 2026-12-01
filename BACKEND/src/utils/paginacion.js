/**
 * utils/paginacion.js
 * ---------------------------------------------------------------------
 * Lee ?page y ?limit (constitucion: page desde 1, limit por defecto 10,
 * maximo 100). Valores invalidos vuelven a su valor por defecto.
 */

const formato = require('./formato');
const { LIMITES } = require('./constants');

function leerPaginacion(query = {}) {
  const paginaSolicitada = formato.aEnteroONulo(query.page) ?? LIMITES.PAGINA_DEFECTO;
  const limiteSolicitado = formato.aEnteroONulo(query.limit) ?? LIMITES.LIMITE_DEFECTO;

  const pagina = Math.max(1, paginaSolicitada);
  const limite = Math.min(Math.max(1, limiteSolicitado), LIMITES.LIMITE_MAXIMO);
  const desplazamiento = (pagina - 1) * limite;

  return { pagina, limite, desplazamiento };
}

/**
 * Clausula LIMIT/OFFSET. Se interpola (no usa "?") porque mysql2.execute
 * rechaza parametros en LIMIT en MySQL 8; es seguro porque ambos valores
 * ya son enteros validados por leerPaginacion.
 */
function clausulaLimite({ limite, desplazamiento }) {
  return `LIMIT ${Number(limite)} OFFSET ${Number(desplazamiento)}`;
}

module.exports = { leerPaginacion, clausulaLimite };
