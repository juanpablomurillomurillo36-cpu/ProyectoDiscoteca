/**
 * Molécula barra de progreso: el <progress> ya trae max="100" en el HTML;
 * aquí solo se asigna value (en porcentaje) y su texto alterno.
 */
export function pintarProgreso(barra, valor, maximo = 100) {
  const progreso = barra?.querySelector('progress');
  if (!progreso) return;
  const porcentaje = maximo > 0 ? Math.min(100, Math.max(0, ((Number(valor) || 0) / maximo) * 100)) : 0;
  progreso.value = porcentaje;
  progreso.textContent = `${Math.round(porcentaje)} %`;
}
