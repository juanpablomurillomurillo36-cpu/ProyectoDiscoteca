/**
 * utils/respuesta.js
 * ---------------------------------------------------------------------
 * Sobre uniforme de respuesta (constitucion, Principio II):
 *   exito: { ok: true,  mensaje, datos, meta? }
 *   error: { ok: false, error: { codigo, mensaje, detalles? } }
 */

const { HTTP } = require('./constants');

function exito(res, { estado = HTTP.OK, mensaje = '', datos = null, meta = null } = {}) {
  const cuerpo = { ok: true, mensaje, datos };
  if (meta !== null) {
    cuerpo.meta = meta;
  }
  return res.status(estado).json(cuerpo);
}

function creado(res, { mensaje = '', datos = null, meta = null } = {}) {
  return exito(res, { estado: HTTP.CREADO, mensaje, datos, meta });
}

function error(res, { estado = HTTP.ERROR_SERVIDOR, codigo = 'INTERNO', mensaje = '', detalles = [] } = {}) {
  const cuerpo = { ok: false, error: { codigo, mensaje } };
  if (Array.isArray(detalles) && detalles.length > 0) {
    cuerpo.error.detalles = detalles;
  }
  return res.status(estado).json(cuerpo);
}

function construirMeta({ total, pagina, limite, devueltos }) {
  const totalPaginas = limite > 0 ? Math.ceil(total / limite) : 0;
  return {
    total,
    pagina,
    limite,
    devueltos,
    totalPaginas,
    hayPaginaSiguiente: pagina < totalPaginas,
    hayPaginaAnterior: pagina > 1
  };
}

/** Listado paginado: { ok, mensaje, datos, meta }. */
function listado(res, { mensaje = '', datos = [], total = 0, pagina = 1, limite = 10 } = {}) {
  return exito(res, { mensaje, datos, meta: construirMeta({ total, pagina, limite, devueltos: datos.length }) });
}

module.exports = { exito, creado, error, construirMeta, listado };
