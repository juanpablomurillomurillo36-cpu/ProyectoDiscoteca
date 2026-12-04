# Cambios del frontend

Formato: versión, fecha y qué cambió. Las decisiones que afectan a varias specs quedan explicadas aquí.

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
- El rol **Cliente** no tiene catálogo de productos ni de servicios (`GET /productos` y `GET /servicios` → 403). Por eso «Mis pedidos» es de solo lectura y los pedidos los toma el personal.
- Un servicio de los datos de prueba tiene una `imagenUrl` de un dominio inexistente. La interfaz oculta la imagen y muestra el respaldo, pero el navegador registra el fallo de red en la consola.

### Datos creados durante las pruebas

Las pruebas de punta a punta usaron la API real y dejaron estos registros (se borran con `npm run db:reset`):

- Clientes `Prueba Registro` (registro en línea).
- Una campaña de prueba, plantillas «Prueba UI …», una solicitud de fiesta privada del cliente de prueba, un canje de puntos con su comprobante y movimientos de listas.
- El bot de Telegram es real (`@IbizaNightClubBot`): las pruebas solo leyeron su estado. No se cambió su perfil ni sus comandos, ni se enviaron mensajes a personas reales.
