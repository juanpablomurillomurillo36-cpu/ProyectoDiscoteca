/**
 * Organismo tabla de datos.
 * ---------------------------------------------------------------------
 * pintarFilas(contenedor, lista): clona el <template> del contenedor por cada
 *   registro y rellena sus nodos con el átomo dato (sin innerHTML ni createElement).
 * TablaDatos: une filtros (formulario), estados de carga, paginador y acciones
 *   por fila. La consulta la hace la página con un service; aquí no hay fetch.
 */
import { CONFIG } from '../../config.js';
import { rellenar } from '../../atoms/dato/dato.js';
import { resolverIconos } from '../../atoms/icono/icono.js';
import { mostrarEstado, alReintentar } from '../../molecules/estado-carga/estado-carga.js';
import { pintarPaginador, alCambiarPagina } from '../../molecules/paginador/paginador.js';
import { alEscribir } from '../../molecules/buscador/buscador.js';
import { leerFormulario } from '../formulario/formulario.js';

/**
 * @param {HTMLElement} contenedor elemento con [data-lista] y un <template> hijo
 * @param {Array<object>} lista registros
 * @param {(nodo:HTMLElement, registro:object, indice:number) => void} [alPintar]
 */
export function pintarFilas(contenedor, lista, alPintar) {
  const plantilla = contenedor.querySelector(':scope > template');
  [...contenedor.children].forEach((hijo) => {
    if (hijo !== plantilla) hijo.remove();
  });
  (lista ?? []).forEach((registro, indice) => {
    const copia = plantilla.content.cloneNode(true);
    const nodos = [...copia.children];
    nodos.forEach((nodo) => {
      rellenar(nodo, registro);
      alPintar?.(nodo, registro, indice);
    });
    resolverIconos(copia);
    contenedor.append(copia);
  });
}

export class TablaDatos {
  #raiz;
  #opciones;
  #pagina = 1;
  #registros = [];
  #filtrosFijos = {};

  /**
   * @param {HTMLElement} raiz .organismo-tabla
   * @param {{ cargar: (query:object) => Promise<{datos:any, meta:object|null}>,
   *           alPintar?: Function, extraer?: (datos:any) => Array, limite?: number,
   *           paginar?: boolean, mensajeVacio?: string, alCargar?: Function }} opciones
   */
  constructor(raiz, opciones) {
    this.#raiz = raiz;
    this.#opciones = { limite: CONFIG.LIMITE_PAGINA, paginar: true, ...opciones };
    const filtros = this.filtros;
    if (filtros) {
      filtros.addEventListener('submit', (evento) => {
        evento.preventDefault();
        this.recargar({ reiniciar: true });
      });
      filtros.addEventListener('change', (evento) => {
        if (evento.target.type !== 'search') this.recargar({ reiniciar: true });
      });
      filtros.querySelectorAll('input[type="search"]').forEach((campo) => alEscribir(campo, () => this.recargar({ reiniciar: true })));
    }
    alCambiarPagina(this.paginador, (paso) => {
      this.#pagina = Math.max(1, this.#pagina + paso);
      this.recargar();
    });
    alReintentar(this.estado, () => this.recargar());
  }

  get filtros() {
    return this.#raiz.querySelector('[data-filtros]');
  }

  get lista() {
    return this.#raiz.querySelector('[data-lista]');
  }

  get estado() {
    return this.#raiz.querySelector('.molecula-estado');
  }

  get paginador() {
    return this.#raiz.querySelector('.molecula-paginador');
  }

  get tabla() {
    return this.#raiz.querySelector('.organismo-tabla__desplazable') ?? this.lista;
  }

  /** Registros pintados actualmente. */
  get registros() {
    return this.#registros;
  }

  registro(id) {
    return this.#registros.find((r) => String(r.id) === String(id));
  }

  /** Filtros que no están en el formulario (p. ej. ?idCliente de la URL). */
  fijarFiltros(filtros) {
    this.#filtrosFijos = filtros;
  }

  async recargar({ reiniciar = false } = {}) {
    if (reiniciar) this.#pagina = 1;
    const { cargar, extraer, alPintar, limite, paginar, mensajeVacio, alCargar } = this.#opciones;
    const query = { ...this.#filtrosFijos, ...(this.filtros ? leerFormulario(this.filtros) : {}) };
    if (paginar) Object.assign(query, { page: this.#pagina, limit: limite });
    mostrarEstado(this.estado, 'cargando');
    this.tabla.hidden = true;
    try {
      const respuesta = await cargar(query);
      this.#registros = extraer ? extraer(respuesta.datos) : respuesta.datos ?? [];
      pintarFilas(this.lista, this.#registros, alPintar);
      const vacia = this.#registros.length === 0;
      this.tabla.hidden = vacia;
      mostrarEstado(this.estado, vacia ? 'vacio' : 'listo', mensajeVacio);
      pintarPaginador(this.paginador, paginar ? respuesta.meta : null);
      alCargar?.(respuesta);
      return respuesta;
    } catch (error) {
      this.#registros = [];
      pintarPaginador(this.paginador, null);
      mostrarEstado(this.estado, 'error', error.mensajeUsuario ?? error.message);
      return null;
    }
  }

  /**
   * Acciones por fila: botones <button data-accion="x"> dentro de la tabla.
   * El id del registro viaja en boton.value (lo pone el átomo dato).
   * @param {Record<string, (registro:object, boton:HTMLButtonElement) => void>} manejadores
   */
  alAccion(manejadores) {
    this.lista.addEventListener('click', (evento) => {
      const boton = evento.target.closest('button[data-accion]');
      if (!boton || !manejadores[boton.dataset.accion]) return;
      manejadores[boton.dataset.accion](this.registro(boton.value) ?? { id: boton.value }, boton);
    });
  }
}
