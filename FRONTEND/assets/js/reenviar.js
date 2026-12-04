/**
 * Reenvío de los enlaces que llegan por correo (APP_URL/restablecer.html y APP_URL/baja) a la
 * página real del frontend, conservando ?token=…. El destino viene en data-destino del <script>.
 */
(() => {
  const destino = document.currentScript?.dataset.destino;
  if (destino) location.replace(new URL(destino, location.href).pathname + location.search);
})();
