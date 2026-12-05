/**
 * controllers/ubicacion.controller.js
 * ---------------------------------------------------------------------
 * Departamentos y municipios de Colombia (utils/ubicaciones.js).
 */

const ubicaciones = require('../utils/ubicaciones');
const respuesta = require('../utils/respuesta');
const AppError = require('../utils/AppError');

class UbicacionController {
  /** GET /ubicaciones/departamentos */
  departamentos = (req, res, next) => {
    try {
      const lista = ubicaciones.departamentos();
      return respuesta.exito(res, { mensaje: 'Departamentos de Colombia (DIVIPOLA).', datos: lista, meta: { total: lista.length, fuente: ubicaciones.FUENTE } });
    } catch (error) {
      return next(error);
    }
  };

  /** GET /ubicaciones/departamentos/:codigo/municipios */
  municipios = (req, res, next) => {
    try {
      const lista = ubicaciones.municipiosDe(req.params.codigo);
      if (lista === null) throw AppError.noEncontrado(`No existe un departamento con codigo ${req.params.codigo}.`);
      return respuesta.exito(res, { mensaje: 'Municipios del departamento.', datos: lista, meta: { total: lista.length } });
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new UbicacionController();
