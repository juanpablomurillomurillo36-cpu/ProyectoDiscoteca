/**
 * utils/ubicaciones.js
 * ---------------------------------------------------------------------
 * Departamentos y municipios de Colombia (2026-12-05) segun la DIVIPOLA del DANE
 * (src/data/divipola.json): 32 departamentos y Bogota D.C., con sus municipios,
 * distritos, areas no municipalizadas e islas. El perfil del cliente solo acepta
 * lugares de esta lista.
 */

const datos = require('../data/divipola.json');

const porNombre = (a, b) => a.nombre.localeCompare(b.nombre, 'es');

const DEPARTAMENTOS = datos.departamentos
  .map((d) => ({ codigo: d.codigo, nombre: d.nombre, municipios: [...d.municipios].sort(porNombre) }))
  .sort(porNombre);

const MUNICIPIOS = new Map();
for (const departamento of DEPARTAMENTOS) {
  for (const municipio of departamento.municipios) {
    MUNICIPIOS.set(municipio.codigo, { ...municipio, departamento: { codigo: departamento.codigo, nombre: departamento.nombre } });
  }
}

/** [{ codigo, nombre, totalMunicipios }] ordenados por nombre. */
function departamentos() {
  return DEPARTAMENTOS.map((d) => ({ codigo: d.codigo, nombre: d.nombre, totalMunicipios: d.municipios.length }));
}

/** Municipios de un departamento ({ codigo, nombre, tipo }) o null si el codigo no existe. */
function municipiosDe(codigoDepartamento) {
  return DEPARTAMENTOS.find((d) => d.codigo === String(codigoDepartamento))?.municipios ?? null;
}

/** { codigo, nombre, tipo, departamento: { codigo, nombre } } o null. */
function municipio(codigo) {
  return MUNICIPIOS.get(String(codigo)) ?? null;
}

module.exports = { departamentos, municipiosDe, municipio, FUENTE: datos.fuente };
