/** Molécula grupo de botones: deshabilita o habilita todos los botones del grupo a la vez. */
export function bloquearGrupo(grupo, bloqueado) {
  grupo?.querySelectorAll('button').forEach((boton) => {
    boton.disabled = bloqueado;
  });
}
