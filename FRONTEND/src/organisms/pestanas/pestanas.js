/**
 * Organismo pestañas: al elegir una pestaña marca aria-selected y muestra su panel
 * (hidden). Flechas izquierda/derecha mueven el foco entre pestañas.
 * @param {HTMLElement} raiz [data-pestanas]
 * @param {(idPanel:string) => void} [alCambiar] p. ej. cargar los datos del panel la primera vez
 */
export function conectarPestanas(raiz, alCambiar) {
  const pestanas = [...raiz.querySelectorAll(':scope > [role="tablist"] > [role="tab"]')];
  const elegir = (pestana) => {
    pestanas.forEach((otra) => {
      const activa = otra === pestana;
      otra.setAttribute('aria-selected', String(activa));
      document.getElementById(otra.getAttribute('aria-controls')).hidden = !activa;
    });
    alCambiar?.(pestana.getAttribute('aria-controls'));
  };
  pestanas.forEach((pestana, i) => {
    pestana.addEventListener('click', () => elegir(pestana));
    pestana.addEventListener('keydown', (evento) => {
      const paso = { ArrowRight: 1, ArrowLeft: -1 }[evento.key];
      if (!paso) return;
      const siguiente = pestanas[(i + paso + pestanas.length) % pestanas.length];
      siguiente.focus();
      elegir(siguiente);
    });
  });
  const inicial = pestanas.find((p) => p.getAttribute('aria-selected') === 'true') ?? pestanas[0];
  if (inicial) elegir(inicial);
  return { elegir: (idPanel) => elegir(pestanas.find((p) => p.getAttribute('aria-controls') === idPanel)) };
}
