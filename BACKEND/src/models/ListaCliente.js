/**
 * models/ListaCliente.js
 * ---------------------------------------------------------------------
 * Miembro (cliente) de una lista de destinatarios (spec 018).
 * Tabla `lista_cliente`, llave (id_lista, id_cliente).
 */

const fechas = require('../utils/fechas');

class ListaCliente {
  #idLista;
  #idCliente;
  #fechaAgregado;

  constructor({ idLista, idCliente, fechaAgregado = new Date() }) {
    this.#idLista = Number(idLista);
    this.#idCliente = Number(idCliente);
    this.#fechaAgregado = fechaAgregado;
  }

  get idLista() {
    return this.#idLista;
  }

  get idCliente() {
    return this.#idCliente;
  }

  static desdeFila(fila) {
    if (!fila) return null;
    return new ListaCliente({ idLista: fila.id_lista, idCliente: fila.id_cliente, fechaAgregado: fila.fecha_agregado });
  }

  aFilaBaseDatos() {
    return { id_lista: this.#idLista, id_cliente: this.#idCliente, fecha_agregado: fechas.aFechaHoraMySQL(this.#fechaAgregado) };
  }
}

module.exports = { ListaCliente };
