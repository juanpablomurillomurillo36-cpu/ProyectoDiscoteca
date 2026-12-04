# Pruebas de interfaz

Guion por pantalla con el caso de éxito y los casos de error, más la verificación responsive. Datos: backend con `npm run db:reset`; contraseña de los usuarios de prueba `Discoteca2026*` (`admin`, `cliente`, …).

## Verificación automática (2026-12-04)

Un navegador automatizado (Microsoft Edge vía Playwright) abrió **todas las pantallas** con el usuario indicado, a **1366 px** (escritorio) y **390 px** (celular), y verificó además 320, 768, 1024 y 1920 px, y comprobó:

- [x] Sin excepciones de JavaScript ni errores de consola de la aplicación.
- [x] Sin parciales sin cargar y con todos los íconos resueltos.
- [x] Sin bloques de error visibles con datos válidos.
- [x] Sin desplazamiento horizontal de la página en celular (las tablas anchas se desplazan dentro de su tarjeta).
- [x] Captura de página completa en [`capturas/escritorio/`](capturas/escritorio/) y [`capturas/celular/`](capturas/celular/).

Observación: «Servicios» registra en consola un `ERR_NAME_NOT_RESOLVED` porque un servicio de los datos de prueba tiene una `imagenUrl` de un dominio inexistente; la imagen se oculta y queda el respaldo.

Los **10 escenarios de error** transversales (401, 403, 404, 409, 422, sin red, validación del navegador…) están en [escenarios-error.md](escenarios-error.md), con captura de cada uno.

## Flujos probados de punta a punta

| Flujo | Qué se probó | Resultado |
|---|---|---|
| Acceso | Validaciones del registro, mayoría de edad, registro real e ingreso al portal, documento duplicado (409), recuperar contraseña, enlace de restablecer y de baja inválidos | Correcto |
| Notificaciones | Variable desconocida (422), fecha pasada, crear campaña, pausar/reanudar, enviar ahora, importar/exportar/agregar miembros de lista | Correcto |
| Puntos | Búsqueda por documento y QR, puntos insuficientes (409), canje con comprobante, regla duplicada (409), producto obligatorio | Correcto |
| Indicadores | Las seis pestañas con datos, rango inválido y mensaje sin datos | Correcto |
| Bot de Telegram | Solo lectura (perfil en vivo, comandos, vínculos, envíos); el bot es real y no se modificó | Correcto |

## Responsive

| Ancho | Qué revisar | Estado |
|---|---|---|
| 390 px (celular) | Sin desplazamiento horizontal; el menú lateral se abre con ☰ y se cierra con Escape ([captura](capturas/celular/_menu-abierto.jpg)); tablas con desplazamiento interno | ✔ automático |
| 320 px (celular pequeño) | Sin desplazamiento horizontal; logo compacto; insignias y comprobantes ajustados | ✔ automático |
| 768 px (tableta) | Sin desplazamiento horizontal ni errores en todas las pantallas (sin capturas) | ✔ automático |
| 1024 px (portátil pequeño) | Menú angosto; columnas laterales debajo | ✔ automático |
| 1366 px (escritorio) | Menú fijo, tarjetas en rejilla, tablas completas | ✔ automático |
| 1920 px (monitor grande) | Letra y ancho de contenido mayores, sin espacios vacíos excesivos | ✔ automático |

## Guion por pantalla

Columnas: **Caso** (éxito o error), **Pasos**, **Resultado esperado**. Usuario: el que abre la pantalla en la verificación automática.

### Acceso y cuenta

#### Iniciar sesión — `src/pages/acceso/login.html`

Acceso: Pública (sin sesión) · Usuario: `—` · Capturas: [escritorio](capturas/escritorio/acceso__login.jpg) · [celular](capturas/celular/acceso__login.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Ingresar con `admin` / `Discoteca2026*` (y con `cliente`). | El administrador llega al panel; el cliente a «Mi perfil». El token no aparece en el HTML ni en la consola. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `422`: campos vacíos. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |
| Error | Provocar `401`: credenciales. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |
| Error | Provocar `403`: usuario inactivo/bloqueado, 0 sin conexión. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Crear cuenta — `src/pages/acceso/registro.html`

Acceso: Pública (sin sesión) · Usuario: `—` · Capturas: [escritorio](capturas/escritorio/acceso__registro.jpg) · [celular](capturas/celular/acceso__registro.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Completar los datos de una persona mayor de edad, aceptar el tratamiento de datos y crear la cuenta. | Va al login con «Cuenta creada…» y puede ingresar con el correo elegido. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `422`: menor de edad, documento o correo inválidos, contraseña débil o sin autorización de datos. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |
| Error | Provocar `409`: documento o correo ya registrados. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Recuperar contraseña — `src/pages/acceso/recuperar.html`

Acceso: Pública (sin sesión) · Usuario: `—` · Capturas: [escritorio](capturas/escritorio/acceso__recuperar.jpg) · [celular](capturas/celular/acceso__recuperar.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Escribir un correo o usuario y enviar. | Mensaje neutro «Si la cuenta existe y está activa, enviamos un enlace…» (no revela si existe). |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |

#### Nueva contraseña — `src/pages/acceso/restablecer.html`

Acceso: Pública (sin sesión) · Usuario: `—` · Capturas: [escritorio](capturas/escritorio/acceso__restablecer.jpg) · [celular](capturas/celular/acceso__restablecer.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir el enlace del correo, escribir y confirmar la nueva contraseña. | Va al login con «Contraseña actualizada…». |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `422`: contraseña débil o que no coincide. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |
| Error | Provocar `400/422`: enlace vencido, usado o inválido. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Acceso denegado — `src/pages/acceso/acceso-denegado.html`

Acceso: Sesión iniciada · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/acceso__acceso-denegado.jpg) · [celular](capturas/celular/acceso__acceso-denegado.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Con `cliente`, abrir una pantalla administrativa. | Mensaje con la página intentada y botón «Ir al inicio» de su rol. |
| Error | Provocar `403`: se muestra cuando el rol no tiene el permiso de la página pedida. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Bitácora de accesos — `src/pages/acceso/bitacora.html`

Acceso: Sesión + permiso `accesos.ver` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/acceso__bitacora.jpg) · [celular](capturas/celular/acceso__bitacora.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir; buscar, filtrar y cambiar de página. | Tabla con datos de la API, conteo y paginación; mensaje de vacío si el filtro no encuentra nada. |
| Error | Apagar la API y recargar. | Bloque de error «No se pudo conectar…» con «Reintentar». |

#### Inicio — `src/pages/panel/inicio.html`

Acceso: Sesión iniciada · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/panel__inicio.jpg) · [celular](capturas/celular/panel__inicio.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Ingresar con `admin`. | Tarjetas de ocupación, reservas, alertas de stock y ventas; cada tarjeta solo si el rol tiene el permiso. |
| Error | Apagar la API y recargar. | Bloque de error «No se pudo conectar…» con «Reintentar». |

#### Mi cuenta — `src/pages/panel/mi-cuenta.html`

Acceso: Sesión iniciada · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/panel__mi-cuenta.jpg) · [celular](capturas/celular/panel__mi-cuenta.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir la pantalla. | Se pintan los datos de la API en tarjetas y bloques ya maquetados. |
| Error | Apagar la API y recargar. | Bloque de error «No se pudo conectar…» con «Reintentar». |

### Público

#### Ibiza Night Club — `src/pages/publico/inicio.html`

Acceso: Pública (sin sesión) · Usuario: `—` · Capturas: [escritorio](capturas/escritorio/publico__inicio.jpg) · [celular](capturas/celular/publico__inicio.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir la portada sin sesión. | Portada y cartelera de próximos eventos (GET /cartelera). |
| Error | Apagar la API y recargar. | Bloque de error «No se pudo conectar…» con «Reintentar». |

#### Darse de baja — `src/pages/publico/baja.html`

Acceso: Pública (sin sesión) · Usuario: `—` · Capturas: [escritorio](capturas/escritorio/publico__baja.jpg) · [celular](capturas/celular/publico__baja.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir el enlace «darse de baja» de un correo y confirmar. | Aviso de baja exitosa; el cliente deja de recibir ese tipo de mensaje. |
| Error | Provocar `422`: token inválido o vencido. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

### Roles y permisos

#### Permisos — `src/pages/roles/permisos.html`

Acceso: Sesión + permiso `permisos.ver` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/roles__permisos.jpg) · [celular](capturas/celular/roles__permisos.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir; buscar, filtrar y cambiar de página. «Nuevo …» abre el diálogo; guardar agrega la fila. | Tabla con datos de la API, conteo y paginación; mensaje de vacío si el filtro no encuentra nada. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `409`: si está asignado a un rol. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Permisos del rol — `src/pages/roles/rol-permisos.html`

Acceso: Sesión + permiso `roles.ver` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/roles__rol-permisos.jpg) · [celular](capturas/celular/roles__rol-permisos.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir desde el botón «Ver» del listado (`?id=`). | Datos del registro, historial y acciones permitidas según su estado. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |

#### Roles — `src/pages/roles/roles.html`

Acceso: Sesión + permiso `roles.ver` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/roles__roles.jpg) · [celular](capturas/celular/roles__roles.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir; buscar, filtrar y cambiar de página. «Nuevo …» abre el diálogo; guardar agrega la fila. | Tabla con datos de la API, conteo y paginación; mensaje de vacío si el filtro no encuentra nada. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `409`: nombre duplicado, rol base, usuarios activos. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |
| Error | Provocar `422`: se muestran junto al campo o en la notificación. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

### Usuarios

#### Reporte de usuarios — `src/pages/usuarios/reporte-usuarios.html`

Acceso: Sesión + permiso `usuarios.reporte` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/usuarios__reporte-usuarios.jpg) · [celular](capturas/celular/usuarios__reporte-usuarios.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Elegir un rango de fechas y pulsar «Consultar». | Totales y tabla del reporte con datos de la API; «sin resultados» si el rango no tiene datos. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |

#### Detalle de usuario — `src/pages/usuarios/usuario-detalle.html`

Acceso: Sesión + permiso `usuarios.ver` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/usuarios__usuario-detalle.jpg) · [celular](capturas/celular/usuarios__usuario-detalle.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir desde el botón «Ver» del listado (`?id=`). | Datos del registro, historial y acciones permitidas según su estado. |
| Error | Apagar la API y recargar. | Bloque de error «No se pudo conectar…» con «Reintentar». |

#### Usuarios — `src/pages/usuarios/usuarios.html`

Acceso: Sesión + permiso `usuarios.ver` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/usuarios__usuarios.jpg) · [celular](capturas/celular/usuarios__usuarios.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir; buscar, filtrar y cambiar de página. «Nuevo …» abre el diálogo; guardar agrega la fila. | Tabla con datos de la API, conteo y paginación; mensaje de vacío si el filtro no encuentra nada. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `409`: correo/usuario duplicado o único Administrador. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |
| Error | Provocar `422`: política de contraseña. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

### Proveedores

#### Detalle de proveedor — `src/pages/proveedores/proveedor-detalle.html`

Acceso: Sesión + permiso `proveedores.ver` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/proveedores__proveedor-detalle.jpg) · [celular](capturas/celular/proveedores__proveedor-detalle.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir desde el botón «Ver» del listado (`?id=`). | Datos del registro, historial y acciones permitidas según su estado. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |

#### Proveedores — `src/pages/proveedores/proveedores.html`

Acceso: Sesión + permiso `proveedores.ver` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/proveedores__proveedores.jpg) · [celular](capturas/celular/proveedores__proveedores.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir; buscar, filtrar y cambiar de página. «Nuevo …» abre el diálogo; guardar agrega la fila. | Tabla con datos de la API, conteo y paginación; mensaje de vacío si el filtro no encuentra nada. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `409`: documento duplicado o mismo estado. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Reporte de proveedores — `src/pages/proveedores/reporte-proveedores.html`

Acceso: Sesión + permiso `proveedores.reporte` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/proveedores__reporte-proveedores.jpg) · [celular](capturas/celular/proveedores__reporte-proveedores.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Elegir un rango de fechas y pulsar «Consultar». | Totales y tabla del reporte con datos de la API; «sin resultados» si el rango no tiene datos. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |

### Productos y existencias

#### Alertas de stock — `src/pages/productos/alertas-stock.html`

Acceso: Sesión + permiso `productos.ver` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/productos__alertas-stock.jpg) · [celular](capturas/celular/productos__alertas-stock.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir; buscar, filtrar y cambiar de página. | Tabla con datos de la API, conteo y paginación; mensaje de vacío si el filtro no encuentra nada. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `422`: por cada correo inválido en correos[i]. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Detalle de producto — `src/pages/productos/producto-detalle.html`

Acceso: Sesión + permiso `productos.ver` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/productos__producto-detalle.jpg) · [celular](capturas/celular/productos__producto-detalle.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir desde el botón «Ver» del listado (`?id=`). | Datos del registro, historial y acciones permitidas según su estado. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `409`: si ya tiene), ajustes de entrada/salida. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |
| Error | Provocar `409`: si queda negativa o supera el máximo), límites y kárdex. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Productos — `src/pages/productos/productos.html`

Acceso: Sesión + permiso `productos.ver` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/productos__productos.jpg) · [celular](capturas/celular/productos__productos.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir; buscar, filtrar y cambiar de página. «Nuevo …» abre el diálogo; guardar agrega la fila. | Tabla con datos de la API, conteo y paginación; mensaje de vacío si el filtro no encuentra nada. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `409`: código duplicado. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |
| Error | Provocar `422`: mínimo ≥ máximo. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Reporte de inventario — `src/pages/productos/reporte-inventario.html`

Acceso: Sesión + permiso `productos.reporte` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/productos__reporte-inventario.jpg) · [celular](capturas/celular/productos__reporte-inventario.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Elegir un rango de fechas y pulsar «Consultar». | Totales y tabla del reporte con datos de la API; «sin resultados» si el rango no tiene datos. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |

### Compras

#### Detalle de compra — `src/pages/compras/compra-detalle.html`

Acceso: Sesión + permiso `compras.ver` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/compras__compra-detalle.jpg) · [celular](capturas/celular/compras__compra-detalle.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir desde el botón «Ver» del listado (`?id=`). | Datos del registro, historial y acciones permitidas según su estado. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `409`: transición inválida. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Compra — `src/pages/compras/compra-formulario.html`

Acceso: Sesión iniciada · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/compras__compra-formulario.jpg) · [celular](capturas/celular/compras__compra-formulario.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Completar los campos obligatorios y las líneas; pulsar «Guardar». | Notificación de éxito y paso al detalle del registro creado. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `422`: sin productos, fecha futura, repetidos → productos[i].campo. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |
| Error | Provocar `409`: proveedor no activo o no editable. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Compras — `src/pages/compras/compras.html`

Acceso: Sesión + permiso `compras.ver` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/compras__compras.jpg) · [celular](capturas/celular/compras__compras.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir; buscar, filtrar y cambiar de página. | Tabla con datos de la API, conteo y paginación; mensaje de vacío si el filtro no encuentra nada. |
| Error | Apagar la API y recargar. | Bloque de error «No se pudo conectar…» con «Reintentar». |

#### Reporte de compras — `src/pages/compras/reporte-compras.html`

Acceso: Sesión + permiso `compras.reporte` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/compras__reporte-compras.jpg) · [celular](capturas/celular/compras__reporte-compras.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Elegir un rango de fechas y pulsar «Consultar». | Totales y tabla del reporte con datos de la API; «sin resultados» si el rango no tiene datos. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |

### Clientes

#### Categorías de clientes — `src/pages/clientes/categorias-clientes.html`

Acceso: Sesión + permiso `categorias_clientes.ver` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/clientes__categorias-clientes.jpg) · [celular](capturas/celular/clientes__categorias-clientes.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir; buscar, filtrar y cambiar de página. «Nuevo …» abre el diálogo; guardar agrega la fila. | Tabla con datos de la API, conteo y paginación; mensaje de vacío si el filtro no encuentra nada. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `409`: nombre duplicado o mismo estado. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Detalle de cliente — `src/pages/clientes/cliente-detalle.html`

Acceso: Sesión + permiso `clientes.ver` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/clientes__cliente-detalle.jpg) · [celular](capturas/celular/clientes__cliente-detalle.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir desde el botón «Ver» del listado (`?id=`). | Datos del registro, historial y acciones permitidas según su estado. |
| Error | Apagar la API y recargar. | Bloque de error «No se pudo conectar…» con «Reintentar». |

#### Clientes — `src/pages/clientes/clientes.html`

Acceso: Sesión + permiso `clientes.ver` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/clientes__clientes.jpg) · [celular](capturas/celular/clientes__clientes.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir; buscar, filtrar y cambiar de página. «Nuevo …» abre el diálogo; guardar agrega la fila. | Tabla con datos de la API, conteo y paginación; mensaje de vacío si el filtro no encuentra nada. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `422`: menor de edad / sin autorización. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |
| Error | Provocar `409`: documento o correo duplicado. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Reporte de clientes — `src/pages/clientes/reporte-clientes.html`

Acceso: Sesión + permiso `clientes.reporte` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/clientes__reporte-clientes.jpg) · [celular](capturas/celular/clientes__reporte-clientes.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Elegir un rango de fechas y pulsar «Consultar». | Totales y tabla del reporte con datos de la API; «sin resultados» si el rango no tiene datos. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |

### Clientes VIP

#### Detalle VIP — `src/pages/vip/cliente-vip-detalle.html`

Acceso: Sesión + permiso `clientes_vip.ver` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/vip__cliente-vip-detalle.jpg) · [celular](capturas/celular/vip__cliente-vip-detalle.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir desde el botón «Ver» del listado (`?id=`). | Datos del registro, historial y acciones permitidas según su estado. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |

#### Clientes VIP — `src/pages/vip/clientes-vip.html`

Acceso: Sesión + permiso `clientes_vip.ver` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/vip__clientes-vip.jpg) · [celular](capturas/celular/vip__clientes-vip.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir; buscar, filtrar y cambiar de página. «Nuevo …» abre el diálogo; guardar agrega la fila. | Tabla con datos de la API, conteo y paginación; mensaje de vacío si el filtro no encuentra nada. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `409`: ya es VIP o cliente inactivo. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |
| Error | Provocar `422`: fechas. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Niveles VIP — `src/pages/vip/niveles-vip.html`

Acceso: Sesión + permiso `clientes_vip.ver` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/vip__niveles-vip.jpg) · [celular](capturas/celular/vip__niveles-vip.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir; buscar, filtrar y cambiar de página. «Nuevo …» abre el diálogo; guardar agrega la fila. | Tabla con datos de la API, conteo y paginación; mensaje de vacío si el filtro no encuentra nada. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `409`: al inactivar un nivel con VIP activos. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Reporte VIP — `src/pages/vip/reporte-vip.html`

Acceso: Sesión + permiso `clientes_vip.reporte` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/vip__reporte-vip.jpg) · [celular](capturas/celular/vip__reporte-vip.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Elegir un rango de fechas y pulsar «Consultar». | Totales y tabla del reporte con datos de la API; «sin resultados» si el rango no tiene datos. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |

### Control de entradas

#### Aforo — `src/pages/entradas/aforo.html`

Acceso: Sesión + permiso `aforo.configurar` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/entradas__aforo.jpg) · [celular](capturas/celular/entradas__aforo.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Completar el formulario y enviarlo. | Aviso de éxito con la respuesta de la API. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |

#### Códigos QR — `src/pages/entradas/codigos-qr.html`

Acceso: Sesión + permiso `qr.gestionar` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/entradas__codigos-qr.jpg) · [celular](capturas/celular/entradas__codigos-qr.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir; buscar, filtrar y cambiar de página. | Tabla con datos de la API, conteo y paginación; mensaje de vacío si el filtro no encuentra nada. |
| Error | Provocar `409`: si ya está inactivo. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Control de ingreso — `src/pages/entradas/control-ingreso.html`

Acceso: Sesión + permiso `ingresos.registrar` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/entradas__control-ingreso.jpg) · [celular](capturas/celular/entradas__control-ingreso.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Completar el formulario y enviarlo. | Aviso de éxito con la respuesta de la API. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `404`: «Código QR no válido»), búsqueda por documento, entrada (POST /ingresos. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |
| Error | Provocar `409`: «Denegado: motivo»), salida y registro rápido. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Ingresos — `src/pages/entradas/ingresos.html`

Acceso: Sesión + permiso `ingresos.ver` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/entradas__ingresos.jpg) · [celular](capturas/celular/entradas__ingresos.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir; buscar, filtrar y cambiar de página. | Tabla con datos de la API, conteo y paginación; mensaje de vacío si el filtro no encuentra nada. |
| Error | Apagar la API y recargar. | Bloque de error «No se pudo conectar…» con «Reintentar». |

#### Reporte de afluencia — `src/pages/entradas/reporte-ingresos.html`

Acceso: Sesión + permiso `ingresos.reporte` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/entradas__reporte-ingresos.jpg) · [celular](capturas/celular/entradas__reporte-ingresos.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Elegir un rango de fechas y pulsar «Consultar». | Totales y tabla del reporte con datos de la API; «sin resultados» si el rango no tiene datos. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |

### Servicios

#### Reporte de servicios — `src/pages/servicios/reporte-servicios.html`

Acceso: Sesión + permiso `servicios.reporte` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/servicios__reporte-servicios.jpg) · [celular](capturas/celular/servicios__reporte-servicios.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Elegir un rango de fechas y pulsar «Consultar». | Totales y tabla del reporte con datos de la API; «sin resultados» si el rango no tiene datos. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |

#### Servicios — `src/pages/servicios/servicios.html`

Acceso: Sesión + permiso `servicios.ver` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/servicios__servicios.jpg) · [celular](capturas/celular/servicios__servicios.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir; buscar, filtrar y cambiar de página. «Nuevo …» abre el diálogo; guardar agrega la fila. | Tabla con datos de la API, conteo y paginación; mensaje de vacío si el filtro no encuentra nada. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |

### Empleados

#### Categorías de empleados — `src/pages/empleados/categorias-empleados.html`

Acceso: Sesión + permiso `categorias_empleados.ver` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/empleados__categorias-empleados.jpg) · [celular](capturas/celular/empleados__categorias-empleados.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir; buscar, filtrar y cambiar de página. «Nuevo …» abre el diálogo; guardar agrega la fila. | Tabla con datos de la API, conteo y paginación; mensaje de vacío si el filtro no encuentra nada. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `409`: nombre duplicado, mismo estado o con empleados activos. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Detalle de empleado — `src/pages/empleados/empleado-detalle.html`

Acceso: Sesión + permiso `empleados.ver` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/empleados__empleado-detalle.jpg) · [celular](capturas/celular/empleados__empleado-detalle.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir desde el botón «Ver» del listado (`?id=`). | Datos del registro, historial y acciones permitidas según su estado. |
| Error | Apagar la API y recargar. | Bloque de error «No se pudo conectar…» con «Reintentar». |

#### Empleados — `src/pages/empleados/empleados.html`

Acceso: Sesión + permiso `empleados.ver` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/empleados__empleados.jpg) · [celular](capturas/celular/empleados__empleados.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir; buscar, filtrar y cambiar de página. «Nuevo …» abre el diálogo; guardar agrega la fila. | Tabla con datos de la API, conteo y paginación; mensaje de vacío si el filtro no encuentra nada. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `422`: por campo. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |
| Error | Provocar `409`: documento/usuario duplicado, inactivación con aviso de turnos (y opción de cancelarlos. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Reporte de empleados — `src/pages/empleados/reporte-empleados.html`

Acceso: Sesión + permiso `empleados.reporte` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/empleados__reporte-empleados.jpg) · [celular](capturas/celular/empleados__reporte-empleados.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Elegir un rango de fechas y pulsar «Consultar». | Totales y tabla del reporte con datos de la API; «sin resultados» si el rango no tiene datos. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |

### Agenda de empleados

#### Agenda de empleados — `src/pages/agenda/agenda-empleados.html`

Acceso: Sesión + permiso `agenda_empleados.ver` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/agenda__agenda-empleados.jpg) · [celular](capturas/celular/agenda__agenda-empleados.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir; buscar, filtrar y cambiar de página. «Nuevo …» abre el diálogo; guardar agrega la fila. | Tabla con datos de la API, conteo y paginación; mensaje de vacío si el filtro no encuentra nada. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `409`: cruce de horario o actividad no pendiente. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |
| Error | Provocar `422`: fin ≤ inicio o más de 24 h. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Reporte de agenda — `src/pages/agenda/reporte-agenda-empleados.html`

Acceso: Sesión + permiso `agenda_empleados.reporte` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/agenda__reporte-agenda-empleados.jpg) · [celular](capturas/celular/agenda__reporte-agenda-empleados.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Elegir un rango de fechas y pulsar «Consultar». | Totales y tabla del reporte con datos de la API; «sin resultados» si el rango no tiene datos. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |

### Reservas

#### Espacios — `src/pages/reservas/espacios.html`

Acceso: Sesión + permiso `espacios.ver` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/reservas__espacios.jpg) · [celular](capturas/celular/reservas__espacios.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir; buscar, filtrar y cambiar de página. «Nuevo …» abre el diálogo; guardar agrega la fila. | Tabla con datos de la API, conteo y paginación; mensaje de vacío si el filtro no encuentra nada. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `409`: con la lista en error.detalles: se muestra y se pide una segunda confirmación ({ confirmar: true }. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Reporte de reservas — `src/pages/reservas/reporte-reservas.html`

Acceso: Sesión + permiso `reservas.reporte` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/reservas__reporte-reservas.jpg) · [celular](capturas/celular/reservas__reporte-reservas.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Elegir un rango de fechas y pulsar «Consultar». | Totales y tabla del reporte con datos de la API; «sin resultados» si el rango no tiene datos. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |

#### Detalle de reserva — `src/pages/reservas/reserva-detalle.html`

Acceso: Sesión + permiso `reservas.ver` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/reservas__reserva-detalle.jpg) · [celular](capturas/celular/reservas__reserva-detalle.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir desde el botón «Ver» del listado (`?id=`). | Datos del registro, historial y acciones permitidas según su estado. |
| Error | Apagar la API y recargar. | Bloque de error «No se pudo conectar…» con «Reintentar». |

#### Nueva reserva — `src/pages/reservas/reserva-formulario.html`

Acceso: Sesión iniciada · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/reservas__reserva-formulario.jpg) · [celular](capturas/celular/reservas__reserva-formulario.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Completar los campos obligatorios y las líneas; pulsar «Guardar». | Notificación de éxito y paso al detalle del registro creado. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `409`: ocupado/capacidad trae sugerencias en error.detalles. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |
| Error | Provocar `422`: hora pasada. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Reservas — `src/pages/reservas/reservas.html`

Acceso: Sesión + permiso `reservas.ver` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/reservas__reservas.jpg) · [celular](capturas/celular/reservas__reservas.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir; buscar, filtrar y cambiar de página. | Tabla con datos de la API, conteo y paginación; mensaje de vacío si el filtro no encuentra nada. |
| Error | Apagar la API y recargar. | Bloque de error «No se pudo conectar…» con «Reintentar». |

### Eventos

#### Detalle de evento — `src/pages/eventos/evento-detalle.html`

Acceso: Sesión + permiso `eventos.ver` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/eventos__evento-detalle.jpg) · [celular](capturas/celular/eventos__evento-detalle.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir desde el botón «Ver» del listado (`?id=`). | Datos del registro, historial y acciones permitidas según su estado. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `422`: formato o > 10 MB), asistentes y transiciones (cancelar exige motivo. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Eventos — `src/pages/eventos/eventos.html`

Acceso: Sesión + permiso `eventos.ver` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/eventos__eventos.jpg) · [celular](capturas/celular/eventos__eventos.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir; buscar, filtrar y cambiar de página. «Nuevo …» abre el diálogo; guardar agrega la fila. | Tabla con datos de la API, conteo y paginación; mensaje de vacío si el filtro no encuentra nada. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `422`: fin ≤ inicio, aforo, imagen o fiesta privada sin cliente. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |
| Error | Provocar `409`: cliente inactivo o evento no editable. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Ficha técnica — `src/pages/eventos/ficha-detalle.html`

Acceso: Sesión + permiso `fichas_tecnicas.ver` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/eventos__ficha-detalle.jpg) · [celular](capturas/celular/eventos__ficha-detalle.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir desde el botón «Ver» del listado (`?id=`). | Datos del registro, historial y acciones permitidas según su estado. |
| Error | Provocar `409`: con la lista de servicios pendientes al completar. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Fichas técnicas — `src/pages/eventos/fichas-tecnicas.html`

Acceso: Sesión + permiso `fichas_tecnicas.ver` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/eventos__fichas-tecnicas.jpg) · [celular](capturas/celular/eventos__fichas-tecnicas.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir; buscar, filtrar y cambiar de página. «Nuevo …» abre el diálogo; guardar agrega la fila. | Tabla con datos de la API, conteo y paginación; mensaje de vacío si el filtro no encuentra nada. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `409`: el evento ya tiene ficha / está cerrado / servicio inactivo. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |
| Error | Provocar `422`: franja, invitados o sin servicios (servicios[i].campo. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Reporte de eventos — `src/pages/eventos/reporte-eventos.html`

Acceso: Sesión + permiso `eventos.reporte|fichas_tecnicas.reporte` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/eventos__reporte-eventos.jpg) · [celular](capturas/celular/eventos__reporte-eventos.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Elegir un rango de fechas y pulsar «Consultar». | Totales y tabla del reporte con datos de la API; «sin resultados» si el rango no tiene datos. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |

#### Temáticas — `src/pages/eventos/tematicas.html`

Acceso: Sesión + permiso `fichas_tecnicas.ver` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/eventos__tematicas.jpg) · [celular](capturas/celular/eventos__tematicas.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir; buscar, filtrar y cambiar de página. «Nuevo …» abre el diálogo; guardar agrega la fila. | Tabla con datos de la API, conteo y paginación; mensaje de vacío si el filtro no encuentra nada. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `409`: nombre repetido. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

### Agenda de eventos

#### Actividad del evento — `src/pages/agenda-eventos/actividad-detalle.html`

Acceso: Sesión + permiso `agenda_eventos.ver` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/agenda-eventos__actividad-detalle.jpg) · [celular](capturas/celular/agenda-eventos__actividad-detalle.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir desde el botón «Ver» del listado (`?id=`). | Datos del registro, historial y acciones permitidas según su estado. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `409`: cruce o inactivo. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Agenda de eventos — `src/pages/agenda-eventos/agenda-eventos.html`

Acceso: Sesión + permiso `agenda_eventos.ver` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/agenda-eventos__agenda-eventos.jpg) · [celular](capturas/celular/agenda-eventos__agenda-eventos.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir; buscar, filtrar y cambiar de página. «Nuevo …» abre el diálogo; guardar agrega la fila. | Tabla con datos de la API, conteo y paginación; mensaje de vacío si el filtro no encuentra nada. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `409`: evento cancelado/finalizado, cruce de horario o actividad no editable. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |
| Error | Provocar `422`: fin ≤ inicio. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Recordatorios de eventos — `src/pages/agenda-eventos/recordatorios.html`

Acceso: Sesión + permiso `recordatorios.configurar` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/agenda-eventos__recordatorios.jpg) · [celular](capturas/celular/agenda-eventos__recordatorios.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Completar el formulario y enviarlo. | Aviso de éxito con la respuesta de la API. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |

#### Reporte de agenda de eventos — `src/pages/agenda-eventos/reporte-agenda-eventos.html`

Acceso: Sesión + permiso `agenda_eventos.reporte` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/agenda-eventos__reporte-agenda-eventos.jpg) · [celular](capturas/celular/agenda-eventos__reporte-agenda-eventos.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Elegir un rango de fechas y pulsar «Consultar». | Totales y tabla del reporte con datos de la API; «sin resultados» si el rango no tiene datos. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |

### Pedidos

#### Detalle de pedido — `src/pages/pedidos/pedido-detalle.html`

Acceso: Sesión + permiso `pedidos.ver` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/pedidos__pedido-detalle.jpg) · [celular](capturas/celular/pedidos__pedido-detalle.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir desde el botón «Ver» del listado (`?id=`). | Datos del registro, historial y acciones permitidas según su estado. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `409`: existencia al entregar. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |
| Error | Provocar `403`: cancelar en preparación sin ser Administrador), asociar cliente (id o QR. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |
| Error | Provocar `409`: inactivo o alcohol a menor. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Nuevo pedido — `src/pages/pedidos/pedido-formulario.html`

Acceso: Sesión iniciada · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/pedidos__pedido-formulario.jpg) · [celular](capturas/celular/pedidos__pedido-formulario.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Completar los campos obligatorios y las líneas; pulsar «Guardar». | Notificación de éxito y paso al detalle del registro creado. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `409`: sin existencia, ítem inactivo o alcohol a menor. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |
| Error | Provocar `422`: por campo (items[i].campo. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Pedidos — `src/pages/pedidos/pedidos.html`

Acceso: Sesión + permiso `pedidos.ver` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/pedidos__pedidos.jpg) · [celular](capturas/celular/pedidos__pedidos.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir; buscar, filtrar y cambiar de página. | Tabla con datos de la API, conteo y paginación; mensaje de vacío si el filtro no encuentra nada. |
| Error | Apagar la API y recargar. | Bloque de error «No se pudo conectar…» con «Reintentar». |

#### Reporte de pedidos — `src/pages/pedidos/reporte-pedidos.html`

Acceso: Sesión + permiso `pedidos.reporte` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/pedidos__reporte-pedidos.jpg) · [celular](capturas/celular/pedidos__reporte-pedidos.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Elegir un rango de fechas y pulsar «Consultar». | Totales y tabla del reporte con datos de la API; «sin resultados» si el rango no tiene datos. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |

### Ventas

#### Reporte de ventas — `src/pages/ventas/reporte-ventas.html`

Acceso: Sesión + permiso `ventas.reporte` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/ventas__reporte-ventas.jpg) · [celular](capturas/celular/ventas__reporte-ventas.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Elegir un rango de fechas y pulsar «Consultar». | Totales y tabla del reporte con datos de la API; «sin resultados» si el rango no tiene datos. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |

#### Detalle de venta — `src/pages/ventas/venta-detalle.html`

Acceso: Sesión + permiso `ventas.ver` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/ventas__venta-detalle.jpg) · [celular](capturas/celular/ventas__venta-detalle.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir desde el botón «Ver» del listado (`?id=`). | Datos del registro, historial y acciones permitidas según su estado. |
| Error | Provocar `409`: sin correo), pagar o anular (motivo obligatorio. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |
| Error | Provocar `403`: anular pagada sin ser Administrador. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Nueva venta — `src/pages/ventas/venta-nueva.html`

Acceso: Sesión + permiso `ventas.crear` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/ventas__venta-nueva.jpg) · [celular](capturas/celular/ventas__venta-nueva.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Completar los campos obligatorios y las líneas; pulsar «Guardar». | Notificación de éxito y paso al detalle del registro creado. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `409`: sin existencia, inactivo o alcohol a menor. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |
| Error | Provocar `422`: sin ítems, descuento mayor que la línea, total 0 o QR inválido. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Ventas — `src/pages/ventas/ventas.html`

Acceso: Sesión + permiso `ventas.ver` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/ventas__ventas.jpg) · [celular](capturas/celular/ventas__ventas.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir; buscar, filtrar y cambiar de página. «Nuevo …» abre el diálogo; guardar agrega la fila. | Tabla con datos de la API, conteo y paginación; mensaje de vacío si el filtro no encuentra nada. |
| Error | Provocar `409`: si alguna no está pagada. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

### Notificaciones

#### Detalle de campaña — `src/pages/notificaciones/campana-detalle.html`

Acceso: Sesión + permiso `notificaciones.campanas|notificaciones.eventos` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/notificaciones__campana-detalle.jpg) · [celular](capturas/celular/notificaciones__campana-detalle.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir desde el botón «Ver» del listado (`?id=`). | Datos del registro, historial y acciones permitidas según su estado. |
| Error | Provocar `409`: transición. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |
| Error | Provocar `409`: si no está programada. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Campañas — `src/pages/notificaciones/campanas.html`

Acceso: Sesión + permiso `notificaciones.campanas|notificaciones.eventos` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/notificaciones__campanas.jpg) · [celular](capturas/celular/notificaciones__campanas.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir; buscar, filtrar y cambiar de página. «Nuevo …» abre el diálogo; guardar agrega la fila. | Tabla con datos de la API, conteo y paginación; mensaje de vacío si el filtro no encuentra nada. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `422`: contenido, fecha pasada, variable desconocida, URL o evento requerido. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |
| Error | Provocar `403`: campaña de evento sin permiso. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |
| Error | Provocar `409`: plantilla inactiva o de otro tipo, evento no vigente o campaña no editable. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Felicitación de cumpleaños — `src/pages/notificaciones/cumpleanos.html`

Acceso: Sesión + permiso `notificaciones.cumpleanos` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/notificaciones__cumpleanos.jpg) · [celular](capturas/celular/notificaciones__cumpleanos.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Completar el formulario y enviarlo. | Aviso de éxito con la respuesta de la API. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `422`: hora, cupón o beneficio inválidos. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |
| Error | Provocar `409`: la plantilla no es de cumpleaños o está inactiva. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Detalle de lista — `src/pages/notificaciones/lista-detalle.html`

Acceso: Sesión + permiso `notificaciones.listas` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/notificaciones__lista-detalle.jpg) · [celular](capturas/celular/notificaciones__lista-detalle.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir desde el botón «Ver» del listado (`?id=`). | Datos del registro, historial y acciones permitidas según su estado. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `422`: cliente inexistente), importar por documento y exportar en CSV. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Listas de destinatarios — `src/pages/notificaciones/listas.html`

Acceso: Sesión + permiso `notificaciones.listas` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/notificaciones__listas.jpg) · [celular](capturas/celular/notificaciones__listas.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir; buscar, filtrar y cambiar de página. «Nuevo …» abre el diálogo; guardar agrega la fila. | Tabla con datos de la API, conteo y paginación; mensaje de vacío si el filtro no encuentra nada. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `422`: criterios inválidos. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |
| Error | Provocar `409`: nombre repetido o lista usada por campañas. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Monitor de envíos — `src/pages/notificaciones/metricas.html`

Acceso: Sesión + permiso `notificaciones.metricas` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/notificaciones__metricas.jpg) · [celular](capturas/celular/notificaciones__metricas.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Elegir un rango de fechas y pulsar «Consultar». | Totales y tabla del reporte con datos de la API; «sin resultados» si el rango no tiene datos. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |

#### Plantillas de mensaje — `src/pages/notificaciones/plantillas.html`

Acceso: Sesión + permiso `notificaciones.plantillas|notificaciones.campanas|notificaciones.cumpleanos` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/notificaciones__plantillas.jpg) · [celular](capturas/celular/notificaciones__plantillas.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir; buscar, filtrar y cambiar de página. «Nuevo …» abre el diálogo; guardar agrega la fila. | Tabla con datos de la API, conteo y paginación; mensaje de vacío si el filtro no encuentra nada. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `422`: variable desconocida. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |
| Error | Provocar `409`: nombre repetido, plantilla en uso por campañas programadas o por el cumpleaños (se sugiere inactivarla. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

### Programa de puntos

#### Puntos de clientes — `src/pages/puntos/puntos-clientes.html`

Acceso: Sesión + permiso `programa_puntos.consultar` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/puntos__puntos-clientes.jpg) · [celular](capturas/celular/puntos__puntos-clientes.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir; buscar, filtrar y cambiar de página. | Tabla con datos de la API, conteo y paginación; mensaje de vacío si el filtro no encuentra nada. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `409`: saldo insuficiente, recompensa no disponible o cliente inactivo. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Recompensas — `src/pages/puntos/recompensas.html`

Acceso: Sesión + permiso `programa_puntos.recompensas|programa_puntos.canjes` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/puntos__recompensas.jpg) · [celular](capturas/celular/puntos__recompensas.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir; buscar, filtrar y cambiar de página. «Nuevo …» abre el diálogo; guardar agrega la fila. | Tabla con datos de la API, conteo y paginación; mensaje de vacío si el filtro no encuentra nada. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `422`: coherencia por tipo (producto gratis exige producto. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |
| Error | Provocar `409`: nombre repetido. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Reglas de puntos — `src/pages/puntos/reglas.html`

Acceso: Sesión + permiso `programa_puntos.reglas` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/puntos__reglas.jpg) · [celular](capturas/celular/puntos__reglas.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir; buscar, filtrar y cambiar de página. «Nuevo …» abre el diálogo; guardar agrega la fila. | Tabla con datos de la API, conteo y paginación; mensaje de vacío si el filtro no encuentra nada. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `409`: ya hay una regla activa de ese tipo (o del mismo producto/servicio. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |
| Error | Provocar `422`: datos. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Reporte de puntos — `src/pages/puntos/reporte-puntos.html`

Acceso: Sesión + permiso `programa_puntos.reporte` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/puntos__reporte-puntos.jpg) · [celular](capturas/celular/puntos__reporte-puntos.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Elegir un rango de fechas y pulsar «Consultar». | Totales y tabla del reporte con datos de la API; «sin resultados» si el rango no tiene datos. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |

### Indicadores

#### Indicadores — `src/pages/indicadores/indicadores.html`

Acceso: Sesión + permiso `indicadores.ver` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/indicadores__indicadores.jpg) · [celular](capturas/celular/indicadores__indicadores.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Elegir un rango de fechas y pulsar «Consultar». | Totales y tabla del reporte con datos de la API; «sin resultados» si el rango no tiene datos. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |

### Telegram

#### Bot de Telegram — `src/pages/telegram/administracion-bot.html`

Acceso: Sesión + permiso `telegram.administrar` · Usuario: `admin` · Capturas: [escritorio](capturas/escritorio/telegram__administracion-bot.jpg) · [celular](capturas/celular/telegram__administracion-bot.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir; buscar, filtrar y cambiar de página. «Nuevo …» abre el diálogo; guardar agrega la fila. | Tabla con datos de la API, conteo y paginación; mensaje de vacío si el filtro no encuentra nada. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `502/503/504`: llegan como ErrorApi con su mensaje. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

### Portal del cliente

#### Mi perfil — `src/pages/cliente/mi-perfil.html`

Acceso: Sesión + permiso `clientes.perfil` · Usuario: `cliente` · Capturas: [escritorio](capturas/escritorio/cliente__mi-perfil.jpg) · [celular](capturas/celular/cliente__mi-perfil.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Completar el formulario y enviarlo. | Aviso de éxito con la respuesta de la API. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `422`: correo o teléfono inválidos. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Mis fiestas privadas — `src/pages/cliente/mis-eventos.html`

Acceso: Sesión + permiso `eventos.propios` · Usuario: `cliente` · Capturas: [escritorio](capturas/escritorio/cliente__mis-eventos.jpg) · [celular](capturas/celular/cliente__mis-eventos.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir desde el botón «Ver» del listado (`?id=`). | Datos del registro, historial y acciones permitidas según su estado. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `409`: si ya no lo está. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |
| Error | Provocar `422`: fin ≤ inicio. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Mis notificaciones — `src/pages/cliente/mis-notificaciones.html`

Acceso: Sesión + permiso `clientes.perfil` · Usuario: `cliente` · Capturas: [escritorio](capturas/escritorio/cliente__mis-notificaciones.jpg) · [celular](capturas/celular/cliente__mis-notificaciones.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Completar el formulario y enviarlo. | Aviso de éxito con la respuesta de la API. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |

#### Mis pedidos — `src/pages/cliente/mis-pedidos.html`

Acceso: Sesión + permiso `pedidos.propios` · Usuario: `cliente` · Capturas: [escritorio](capturas/escritorio/cliente__mis-pedidos.jpg) · [celular](capturas/celular/cliente__mis-pedidos.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir; buscar, filtrar y cambiar de página. | Tabla con datos de la API, conteo y paginación; mensaje de vacío si el filtro no encuentra nada. |
| Error | Provocar `403`: ), por eso el pre-pedido se hace con el mesero. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |

#### Mis puntos — `src/pages/cliente/mis-puntos.html`

Acceso: Sesión + permiso `clientes.perfil` · Usuario: `cliente` · Capturas: [escritorio](capturas/escritorio/cliente__mis-puntos.jpg) · [celular](capturas/celular/cliente__mis-puntos.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir la pantalla. | Se pintan los datos de la API en tarjetas y bloques ya maquetados. |
| Error | Apagar la API y recargar. | Bloque de error «No se pudo conectar…» con «Reintentar». |

#### Mis reservas — `src/pages/cliente/mis-reservas.html`

Acceso: Sesión + permiso `reservas.propias` · Usuario: `cliente` · Capturas: [escritorio](capturas/escritorio/cliente__mis-reservas.jpg) · [celular](capturas/celular/cliente__mis-reservas.jpg)

| Caso | Pasos | Resultado esperado |
|---|---|---|
| Éxito | Abrir; buscar, filtrar y cambiar de página. «Nuevo …» abre el diálogo; guardar agrega la fila. | Tabla con datos de la API, conteo y paginación; mensaje de vacío si el filtro no encuentra nada. |
| Error | Enviar el formulario vacío o con formato inválido. | Mensaje en español junto a cada campo; no se llama a la API. |
| Error | Provocar `409`: espacio ocupado o capacidad (con sugerencias), cancelación a menos de 2 h. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |
| Error | Provocar `422`: datos. | Mensaje de la API junto al campo (422) o en el aviso / notificación (409, 403). |
