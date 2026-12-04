/** Molécula tarjeta de dato: resalta la tarjeta cuando el indicador está en alerta. */
export function marcarAlerta(tarjeta, enAlerta) {
  tarjeta?.classList.toggle('molecula-tarjeta-dato--alerta', Boolean(enAlerta));
}
