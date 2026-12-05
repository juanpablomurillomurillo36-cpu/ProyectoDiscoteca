# Cambios del frontend

Formato: versión, fecha y qué cambió. Las decisiones que afectan a varias specs quedan explicadas aquí.

## [1.2.2] — 2026-12-05 · versión 1.3.2 del proyecto

### Corregido

- Auditoría de las reglas del frontend (sin frameworks, fetch solo en `services/`, sin `innerHTML` armado ni `createElement`, sin datos simulados, JWT fuera del HTML y la consola): se cumplen. Faltaba `src/atoms/codigo-qr/codigo-qr.html`, ya agregado.
- Los 10 escenarios de error se volvieron a ejecutar tras los ajustes del equipo: 10/10, con capturas nuevas.

## [1.2.1] — 2026-12-05 · versión 1.3.1 del proyecto

### Documentación

- Specs de interfaz 000, 001, 003, 007, 009, 012, 013, 014, 015, 016, 018 y 019 actualizadas con los ajustes del equipo: sesión de aclaraciones 2026-12-05, cambios por pantalla, historias, endpoints, decisiones y Fase 5 de tareas.

## [1.2.0] — 2026-12-05 · versión 1.3.0 del proyecto

### Agregado

- **Permisos como paquetes de acciones**: «Nuevo permiso» muestra todas las acciones del sistema agrupadas por módulo, con buscador y botones *Todas / Ninguna*; el permiso concede exactamente las acciones marcadas y se puede editar. «Nuevo rol» usa la misma lista de casillas.
- **Ubicación real**: en Mi perfil, el registro en línea y Clientes se elige departamento y luego municipio, distrito o área no municipalizada (DIVIPOLA del DANE). Ya no se acepta texto libre. El teléfono es obligatorio.
- **Crear cliente crea su cuenta**: se envía por correo el usuario y la contraseña. El registro rápido de la puerta solo registra a la persona y su entrada (sin cuenta); si después se crea el cliente con el mismo documento, sus ingresos pasan a él.
- **Listas automáticas** de destinatarios: todos los que aceptan notificaciones, por género, por ciudad y por mes de cumpleaños. No se editan ni eliminan; se filtran con «Origen». Las listas manuales admiten ciudad (municipio) y mes de cumpleaños como criterios.
- **Evento con su ficha técnica** en un solo formulario: temática o tipo de fiesta (salsa, halloween…), invitados, observaciones y servicios. La ubicación se quitó (siempre es la discoteca); la cartelera muestra la temática.
- **Nueva actividad** de la agenda de eventos con empleados y servicios. Si un empleado tiene un cruce, la actividad queda creada y su detalle muestra el aviso.
- **Reservas**: los espacios libres se cargan solos al elegir fecha, hora, personas o tipo; solo salen los que no tienen reserva esa noche, con su consumo mínimo y el valor de la reserva (nuevo campo en Espacios).

### Cambiado

- **Menú lateral**: los enlaces de una sección se abren y cierran al presionar su título (antes, al pasar el mouse). Con 10 pantallas o menos (p. ej. el cliente) se muestran sin secciones.
- **Barra superior**: solo la foto (iniciales) de la cuenta; al presionarla se abre un menú con «Mi cuenta» y «Cerrar sesión».
- **Inicio** ya no muestra el estado del sistema; si el panel no carga, solo se ve el código del motivo. **Mi cuenta** ya no lista «Lo que puede hacer».
- **Pre-pedido del cliente**: no se muestra la existencia; los productos agotados salen en rojo con «No disponible» y la cantidad no puede superar lo disponible.
- **Mis puntos**: sin barra de avance; solo el saldo y las recompensas que ya puede canjear (las administra el Administrador en Puntos › Recompensas).
- **Agenda**: cada empleado ve y reporta solo su agenda; el Administrador ve y gestiona la de todos.
- **Campañas**: si Telegram falla (incluso con el bot bloqueado), el mensaje se intenta por correo.

## [1.1.0] — 2026-12-05 · versión 1.3.0 del proyecto

### Agregado

- **Todos los endpoints de la API se consumen desde la interfaz (259 de 259).** Los que faltaban:
  - Portal del cliente: **pre-pedido** para una reserva confirmada, su detalle y su modificación mientras está pendiente (HU-117, HU-119); **servicios de la fiesta privada** con valor estimado (HU-110); el QR sale de `GET /clientes/me/qr`.
  - Detalles de compras, reservas, pedidos y ventas: las líneas vienen de `GET /…/:id/detalles`.
  - **Asistentes de un evento** en el reporte de eventos (HU-93).
  - Editar en los catálogos (categorías, niveles VIP, servicios, espacios, plantillas, recompensas, reglas, temáticas) y en la agenda abre el registro vigente (`GET /…/:id`).
  - Servicios: edición parcial con `PATCH /servicios/:id` (solo viajan los campos cambiados, HU-64).
  - Inactivar categorías de clientes y clientes, y cancelar eventos y fichas técnicas, usan sus `DELETE` (baja lógica).
  - Permisos y roles: `GET /permisos/:id` antes de cambiar el estado; la cabecera del rol muestra su descripción y usuarios (`GET /roles/:id`).
  - Bot de Telegram: «Consultar en vivo» usa `GET /telegram/estado?fresco=true`.
  - Inicio: tarjeta **Estado del sistema** con `GET /salud` y `GET /`.
- **Menú lateral por secciones**: solo se ven los títulos; los enlaces se despliegan al pasar el mouse y se pliegan al salir. Con teclado se abren al enfocarlos; en pantallas táctiles, al tocar el título. La sección de la pantalla actual se marca en dorado.

### Corregido

- **Live Server**: la aplicación quedaba vacía (sin datos, sin nombre en la barra y sin «Cerrar sesión»). Live Server inyecta su script de recarga en cada `.html`, y en los fragmentos sin `</body>` lo ponía antes de cada `</svg>` y cortaba el archivo. Cada fragmento lleva ahora un comentario-marca con `</body>` (una sola inyección) y `parciales.service.js` la quita. El sprite de íconos ya no menciona `</svg>` en su comentario.
- La agenda de empleados abre en «Todas»: con «Semana» no mostraba nada cuando las actividades eran de otra semana.
- Un cliente ya no puede abrir pantallas del personal escribiendo su dirección: solo usa su portal.

## [1.0.0] — 2026-12-04 · versión 1.2.0 del proyecto

Primera versión del frontend vanilla con Atomic Design. Reemplaza el prototipo anterior (páginas sueltas en `FRONTEND/pages`): de ese prototipo se conservó solo la identidad visual (paleta violeta y dorado, tipografías, logo IBIZA); el código se rehízo completo.

### Agregado

- **Estructura Atomic Design** en `src/`: 12 átomos, 9 moléculas, 16 organismos, 4 plantillas y 90 pantallas, con una hoja de estilos única (`assets/css/estilos.css`).
- **Cliente HTTP único** (`src/services/api.js`): token, sobre `{ ok, mensaje, datos, meta, error }`, `ErrorApi`, 401 → login, tiempo agotado. Un servicio por recurso en `src/services/`.
- **Sesión y rutas protegidas**: `montarPanel({ permiso })`, «Acceso denegado», menú y botones según permisos, portal separado para el rol Cliente.
- **Pantallas de las specs 001–022**, incluida la nueva **administración del bot de Telegram** (spec 022: perfil en vivo, comandos, vínculos, pausa/reanudación de la recepción, mensajes de prueba e historial de envíos).
- **Portal del cliente**: Mi perfil con QR de ingreso (dibujado en `<canvas>` con un codificador QR propio, sin librerías), mis reservas, mis fiestas privadas, mis pedidos, mis puntos y mis notificaciones.
- **Reenvío de enlaces de correo**: `restablecer.html`, `baja.html` y `baja/index.html` llevan a las pantallas reales y conservan el `token`.
- **Vitrinas** por nivel en `src/pages/vitrina/`.
- **Specs de interfaz** `specs/000`–`022` (spec, plan y tareas) y enmienda de la constitución a v2.2.0 (Principio V y anexo «Reglas del JavaScript del frontend»).
- **Documentación de pruebas**: `docs/pruebas-interfaz.md`, `docs/escenarios-error.md` (10/10) y capturas de las 94 páginas (90 pantallas y 4 vitrinas) en escritorio y celular.
- `.env.example` + `scripts/generar-env.mjs` para las variables del cliente.

### Diseño y experiencia

- **Logo**: emblema propio en SVG (`assets/img/logo.svg`) en lugar del ícono de línea, que casi no se veía. Ahora es visible en el menú, en la barra del celular (antes no aparecía), en la cabecera pública, en las pantallas de acceso (con un panel de marca animado) y como favicon.
- **Pantallas de todos los tamaños** (`assets/css/responsive.css`): seis rangos (XS < 360, S, M, L, XL y XXL ≥ 1600/1920 px), además de reglas para pantallas táctiles, celulares en horizontal e impresión. En celular, los diálogos se abren como hoja inferior con título y botones fijos, los filtros van en dos columnas y las acciones ocupan el ancho. El menú deslizable se cierra al tocar fuera o al elegir un enlace.
- **Animaciones** (`assets/css/animaciones.css`): entrada escalonada de cada pantalla, filas y tarjetas que aparecen al llegar los datos, diálogos y notificaciones que emergen, tarjetas que se elevan al pasar el cursor y emblema con brillo. Respetan `prefers-reduced-motion`.
- **Detalles visuales**: fondo con brillos violeta y dorado; tarjetas con relieve; íconos en la misma línea que los títulos; insignias que ya no se estiran a todo el ancho; accesos rápidos del inicio en rejilla pareja; fechas, montos y códigos sin cortes de línea en las tablas; dirección y ciudad en filas separadas.
- **Código limpio**: se eliminaron funciones nunca usadas (`apuntar`, `cambiarIcono`, `apuntarLogo`, `marcarRequerida`, `mostrarCargador`, `mostrarTarjeta`, `pintarDetalle`, `pintarEncabezado`, `pintarProgreso`) y un import sin uso. Los componentes sin comportamiento ya no tienen `.js` vacío de sentido.
- Se retiró la mención «Proyecto formativo» del pie del sitio público.

### Corregido durante la verificación

- **Desborde horizontal en celular** en 34 pantallas con tablas (y en la vitrina de organismos): los textos «solo para lectores» (posición absoluta) se salían del contenedor desplazable. Ahora `.organismo-tabla__desplazable` tiene `position: relative`, y las rejillas de plantillas y organismos usan `minmax(0, 1fr)`.
- **Motivo del login**: al abrir una página protegida sin sesión se muestra «Debe iniciar sesión para ver esa página.». Un token vencido o inválido muestra «Su sesión expiró» (antes ambos casos se confundían, porque la API responde `NO_AUTENTICADO` en los dos).
- **Mostrar contraseña** sin cambiar el `type` del campo: se alterna entre dos campos ya maquetados (regla del JavaScript).
- Validación de reglas y recompensas: se quitó `required` asignado desde JS; ahora la validación va en `preparar`. Además, `step="1"` evita que valores como 500 o 20 000 se marquen como inválidos.
- Importación de miembros de una lista: los documentos no encontrados se muestran por su número (antes «[object Object]»).

### Observaciones para el backend (no se cambiaron)

- El usuario de prueba **`portero`** (rol «Personal de ingreso») solo tiene `clientes.ver`. Por eso no puede abrir «Control de ingreso», «Ingresos» ni «Aforo»; para probarlas use `admin`, o asigne a ese rol los permisos del módulo de entradas.
- ~~El rol Cliente no tenía catálogo de productos ni de servicios~~: resuelto en 1.1.0 con permisos de solo lectura (`productos.ver`, `servicios.ver`) en los datos de prueba.
- Un servicio de los datos de prueba tiene una `imagenUrl` de un dominio inexistente. La interfaz oculta la imagen y muestra el respaldo, pero el navegador registra el fallo de red en la consola.

### Datos creados durante las pruebas

Las pruebas de punta a punta usaron la API real y dejaron estos registros (se borran con `npm run db:reset`):

- Clientes `Prueba Registro` (registro en línea).
- Una campaña de prueba, plantillas «Prueba UI …», una solicitud de fiesta privada del cliente de prueba, un canje de puntos con su comprobante y movimientos de listas.
- El bot de Telegram es real (`@IbizaNightClubBot`): las pruebas solo leyeron su estado. No se cambió su perfil ni sus comandos, ni se enviaron mensajes a personas reales.
