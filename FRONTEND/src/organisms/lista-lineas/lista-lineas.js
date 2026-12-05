/**
 * Organismo líneas de detalle (compras, pedidos, ventas).
 * Clona el <template> del tbody por cada línea; nunca arma HTML. Lee las líneas
 * por [data-campo-linea] (con data-tipo entero|numero) y calcula subtotales y total.
 */
import { llenarOpciones } from '../../atoms/campo/campo.js';
import { formatear } from '../../atoms/dato/dato.js';
import { resolverIconos } from '../../atoms/icono/icono.js';

export class ListaLineas {
  #raiz;
  #cuerpo;
  #opciones = [];
  #config;

  /**
   * @param {HTMLElement} raiz [data-lineas-raiz]
   * @param {{ textoOpcion?:(p:object)=>string, precioDe?:(p:object)=>number|null, campoPrecio?:string, alCambiar?:(total:number)=>void }} config
   *   campoPrecio: data-campo-linea del precio editable (precioUnitario, costoUnitario); si la línea no lo tiene, se usa precioDe(producto).
   *   campoId: data-campo-linea del select del elemento (idProducto, idServicio). nombre: texto para "Agregue al menos un …".
   *   deshabilitado(p): la opción se muestra pero no se puede elegir (agotado).
   *   limiteDe(p): unidades máximas entre todas las líneas de ese elemento (null = sin límite);
   *   si se supera, la cantidad queda inválida (setCustomValidity) sin revelar el número.
   */
  constructor(raiz, config = {}) {
    this.#raiz = raiz;
    this.#cuerpo = raiz.querySelector('[data-lineas]');
    this.#config = { textoOpcion: (p) => p.nombre, precioDe: () => null, campoPrecio: 'precioUnitario', campoId: 'idProducto', nombre: 'producto', deshabilitado: undefined, limiteDe: () => null, ...config };
    raiz.querySelector('[data-agregar-linea]').addEventListener('click', () => this.agregar());
    this.#cuerpo.addEventListener('input', (evento) => this.#alEditar(evento));
    this.#cuerpo.addEventListener('change', (evento) => this.#alEditar(evento));
    this.#cuerpo.addEventListener('click', (evento) => {
      const boton = evento.target.closest('[data-quitar-linea]');
      if (!boton) return;
      boton.closest('tr').remove();
      this.#recalcular();
    });
  }

  /** Productos que se pueden elegir en cada línea. */
  fijarProductos(lista) {
    this.#opciones = lista ?? [];
    this.lineas().forEach((fila) => {
      const select = fila.querySelector(`[data-campo-linea="${this.#config.campoId}"]`);
      llenarOpciones(select, this.#opciones, { texto: this.#config.textoOpcion, seleccionado: select.value, deshabilitado: this.#config.deshabilitado });
    });
  }

  lineas() {
    return [...this.#cuerpo.querySelectorAll(':scope > tr')];
  }

  /** Agrega una línea (opcionalmente con valores iniciales). */
  agregar(valores = {}) {
    const copia = this.#cuerpo.querySelector(':scope > template').content.cloneNode(true);
    const fila = copia.querySelector('tr');
    const select = fila.querySelector(`[data-campo-linea="${this.#config.campoId}"]`);
    llenarOpciones(select, this.#opciones, { texto: this.#config.textoOpcion, seleccionado: valores[this.#config.campoId], deshabilitado: this.#config.deshabilitado });
    for (const [campo, valor] of Object.entries(valores)) {
      const control = fila.querySelector(`[data-campo-linea="${campo}"]`);
      if (control && valor !== undefined && valor !== null) control.value = String(valor);
    }
    resolverIconos(copia);
    this.#cuerpo.append(copia);
    this.#recalcular();
    return fila;
  }

  /** Quita todas las líneas. */
  vaciar() {
    this.lineas().forEach((fila) => fila.remove());
    this.#recalcular();
  }

  /** @returns {Array<object>} líneas con los tipos convertidos */
  leer() {
    return this.lineas().map((fila) => {
      const linea = {};
      fila.querySelectorAll('[data-campo-linea]').forEach((control) => {
        if (control.disabled) return;
        const tipo = control.dataset.tipo;
        const texto = control.value.trim();
        linea[control.dataset.campoLinea] = texto === '' ? null : tipo === 'entero' ? Number.parseInt(texto, 10) : tipo === 'numero' ? Number(texto) : texto;
      });
      return linea;
    });
  }

  /** Valida con la validación nativa; devuelve false y muestra el mensaje si algo falta. */
  validar({ minimo = 1 } = {}) {
    const error = this.#raiz.querySelector('[data-error-lineas]');
    const filas = this.lineas();
    let mensaje = '';
    if (filas.length < minimo) mensaje = `Agregue al menos un ${this.#config.nombre}.`;
    else {
      const invalido = filas.flatMap((f) => [...f.querySelectorAll('[data-campo-linea]')]).find((c) => !c.checkValidity());
      if (invalido) {
        mensaje = `Revise la línea ${filas.indexOf(invalido.closest('tr')) + 1}: ${invalido.validationMessage}`;
        invalido.focus();
      }
    }
    error.textContent = mensaje;
    error.hidden = mensaje === '';
    return mensaje === '';
  }

  total() {
    return this.leer().reduce((suma, l) => suma + (l.cantidad ?? 0) * (l[this.#config.campoPrecio] ?? this.#precioProducto(l[this.#config.campoId]) ?? 0), 0);
  }

  #precioProducto(id) {
    // Se compara como texto: admite ids numéricos y claves compuestas ("p5", "s3").
    const producto = this.#opciones.find((p) => String(p.id) === String(id));
    return producto ? this.#config.precioDe(producto) : null;
  }

  #alEditar(evento) {
    const control = evento.target.closest('[data-campo-linea]');
    if (!control) return;
    // Al elegir producto se propone su precio si el campo está vacío o era el anterior.
    if (control.dataset.campoLinea === this.#config.campoId && evento.type === 'change') {
      const precio = control.closest('tr').querySelector(`[data-campo-linea="${this.#config.campoPrecio}"]`);
      const sugerido = this.#precioProducto(control.value);
      if (precio && sugerido !== null && sugerido !== undefined) precio.value = String(sugerido);
    }
    this.#recalcular();
  }

  /** Suma las cantidades de cada elemento y marca inválidas las que pasan su límite. */
  #revisarLimites() {
    const suma = new Map();
    const filas = this.lineas().map((fila) => ({
      id: fila.querySelector(`[data-campo-linea="${this.#config.campoId}"]`).value,
      cantidad: fila.querySelector('[data-campo-linea="cantidad"]')
    }));
    filas.forEach(({ id, cantidad }) => suma.set(id, (suma.get(id) ?? 0) + Number(cantidad?.value || 0)));
    filas.forEach(({ id, cantidad }) => {
      if (!cantidad) return;
      const producto = this.#opciones.find((p) => String(p.id) === String(id));
      const limite = producto ? this.#config.limiteDe(producto) : null;
      const excede = limite !== null && limite !== undefined && suma.get(id) > limite;
      cantidad.setCustomValidity(!excede ? '' : limite <= 0 ? 'Este ítem no está disponible.' : 'No hay tantas unidades disponibles; reduzca la cantidad.');
    });
  }

  #recalcular() {
    this.lineas().forEach((fila) => {
      const cantidad = Number(fila.querySelector('[data-campo-linea="cantidad"]')?.value || 0);
      const precioCampo = fila.querySelector(`[data-campo-linea="${this.#config.campoPrecio}"]`);
      const precio = precioCampo ? Number(precioCampo.value || 0) : this.#precioProducto(fila.querySelector(`[data-campo-linea="${this.#config.campoId}"]`).value) ?? 0;
      fila.querySelector('[data-subtotal]').textContent = formatear(cantidad * precio, 'moneda');
    });
    this.#revisarLimites();
    const total = this.total();
    this.#raiz.querySelector('[data-total]').textContent = formatear(total, 'moneda');
    this.#config.alCambiar?.(total);
  }
}
