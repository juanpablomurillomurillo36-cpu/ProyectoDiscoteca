/**
 * Molécula buscador: avisa cuando la persona deja de escribir (espera 350 ms),
 * para no hacer una petición por cada tecla.
 * @param {HTMLInputElement} campo
 * @param {(valor:string) => void} alBuscar
 */
export function alEscribir(campo, alBuscar, espera = 350) {
  let temporizador;
  campo.addEventListener('input', () => {
    clearTimeout(temporizador);
    temporizador = setTimeout(() => alBuscar(campo.value.trim()), espera);
  });
}
