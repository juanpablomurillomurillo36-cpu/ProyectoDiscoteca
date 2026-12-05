# Especificación de interfaz: Notificaciones

**Rama**: `018-notificaciones` (frontend) · **Creada**: 2026-12-04 · **Estado**: Implementada · actualizada 2026-12-05
**Spec del backend**: [`specs/018-notificaciones/spec.md`](../../../specs/018-notificaciones/spec.md) (fuente de las historias, reglas y contratos)
**Constitución**: `.specify/memory/constitution.md` v2.2.0 (Principio V y anexo de frontend)

> Esta spec describe solo la **interfaz**: qué pantallas cubren cada historia, cómo se ven los estados y cómo se muestran los errores de la API. Las reglas de negocio y los contratos viven en la spec del backend y no se repiten aquí.

## Aclaraciones (Clarifications)

### Sesión 2026-12-04

- P: ¿La spec de interfaz reemplaza a la del backend? → R: No. Va en `FRONTEND/specs/NNN-modulo`, paralela, y enlaza la del backend para reglas y contratos.
- P: ¿Qué puede hacer el JavaScript de la página? → R: Solo rellenar nodos ya maquetados (`textContent`, `value`, `src`, `href`, clases de estado, `hidden`, `disabled`, `checked`, `aria-*`) y clonar `<template>`; no construye componentes.
- P: ¿Dónde vive el token de sesión? → R: En `sessionStorage`; nunca en el HTML ni en la consola. Un 401 con token lleva al login con «Su sesión expiró».
- P: ¿Cómo llegan los enlaces de los correos al frontend? → R: `APP_URL/restablecer.html` y `APP_URL/baja` son páginas de reenvío en la raíz de `FRONTEND/` que conservan el `token`.
- P: ¿Qué variables acepta una plantilla? → R: Solo `{{nombre}}`, `{{fecha}}`, `{{hora}}`, `{{cupon}}`, `{{beneficio}}` y `{{evento}}`; otra variable devuelve 422 y se muestra bajo el mensaje.

### Sesión 2026-12-05

- P: ¿A quién van las campañas? → R: Solo a clientes, primero por Telegram y, si no se puede (sin vínculo, bot bloqueado u otro fallo), por correo.
- P: ¿Hay listas automáticas? → R: Sí (decisión del usuario: «listas por género, ciudad, mes de nacimiento»). El sistema mantiene: todos los que aceptan notificaciones, una por género, una por ciudad y una por mes de cumpleaños. Solo incluyen clientes elegibles; no se editan, no se eliminan y no admiten miembros a mano. Sí se exportan.
- P: ¿Qué criterios tiene una lista manual? → R: Categoría, nivel VIP, solo VIP, ciudad (departamento y municipio de la DIVIPOLA), género y mes de cumpleaños.

## Pantallas

| Pantalla | Archivo | Plantilla | Acceso |
|---|---|---|---|
| Campañas | `src/pages/notificaciones/campanas.html` | panel | Sesión + permiso `notificaciones.campanas|notificaciones.eventos` |
| Detalle de campaña | `src/pages/notificaciones/campana-detalle.html` | panel | Sesión + permiso `notificaciones.campanas|notificaciones.eventos` |
| Plantillas de mensaje | `src/pages/notificaciones/plantillas.html` | panel | Sesión + permiso `notificaciones.plantillas|notificaciones.campanas|notificaciones.cumpleanos` |
| Listas de destinatarios | `src/pages/notificaciones/listas.html` | panel | Sesión + permiso `notificaciones.listas` |
| Detalle de lista | `src/pages/notificaciones/lista-detalle.html` | panel | Sesión + permiso `notificaciones.listas` |
| Monitor de envíos | `src/pages/notificaciones/metricas.html` | panel | Sesión + permiso `notificaciones.metricas` |
| Felicitación de cumpleaños | `src/pages/notificaciones/cumpleanos.html` | panel | Sesión + permiso `notificaciones.cumpleanos` |
| Mis notificaciones | `src/pages/cliente/mis-notificaciones.html` | panel | Sesión + permiso `clientes.perfil` |
| Darse de baja | `src/pages/publico/baja.html` | publica | Pública (sin sesión) |

## Historias cubiertas (User Scenarios)

### HU-132b — Vincular mi Telegram (P1)

- **Pantallas**: «Mis notificaciones», «Darse de baja».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Mis notificaciones», «Darse de baja» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-126 — Programar una campaña de promociones (P2)

- **Pantallas**: «Campañas», «Detalle de campaña».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Campañas», «Detalle de campaña» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-127 — Notificar eventos especiales (P2)

- **Pantallas**: «Campañas».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Campañas» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-128 — Felicitar a los clientes en su cumpleaños (P2)

- **Pantallas**: «Felicitación de cumpleaños».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Felicitación de cumpleaños» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-129 — Gestionar plantillas de mensaje (P2)

- **Pantallas**: «Plantillas de mensaje».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Plantillas de mensaje» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-130 — Monitorear los envíos (P3)

- **Pantallas**: «Detalle de campaña», «Monitor de envíos».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Detalle de campaña», «Monitor de envíos» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-131 — Gestionar listas de destinatarios (P2)

- **Pantallas**: «Listas de destinatarios», «Detalle de lista».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Listas de destinatarios», «Detalle de lista» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-132 — Darme de baja de las notificaciones (P2)

- **Pantallas**: «Mis notificaciones», «Darse de baja».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Mis notificaciones», «Darse de baja» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-131 (actualizada) — Usar las listas automáticas (P2)

- **Dado** el personal en «Listas», **cuando** filtra por «Automáticas», **entonces** ve «Todos los que aceptan notificaciones», las de género, las de ciudad y «Cumpleaños en enero» a «Cumpleaños en diciembre», con sus conteos.
- **Dado** una lista automática, **entonces** no puede editarla, eliminarla ni agregarle miembros.

## Comportamiento por pantalla

### Campañas (`notificaciones/campanas.html`)

Campañas (spec 018 · HU-126, HU-127): listado con filtros, alta y edición. 422 contenido, fecha pasada, variable desconocida, URL o evento requerido; 403 campaña de evento sin permiso; 409 plantilla inactiva o de otro tipo, evento no vigente o campaña no editable.

Errores de la API que la pantalla muestra al usuario:

- `422` — contenido, fecha pasada, variable desconocida, URL o evento requerido
- `403` — campaña de evento sin permiso
- `409` — plantilla inactiva o de otro tipo, evento no vigente o campaña no editable

### Detalle de campaña (`notificaciones/campana-detalle.html`)

Detalle de campaña (spec 018 · HU-126, HU-130): mensaje, programación, resumen por canal y últimos 50 envíos. Pausar, reanudar, cancelar (409 transición) y enviar ahora (409 si no está programada).

Errores de la API que la pantalla muestra al usuario:

- `409` — transición
- `409` — si no está programada

### Plantillas de mensaje (`notificaciones/plantillas.html`)

Plantillas de mensaje (spec 018 · HU-129): crear, editar, duplicar, enviar una prueba a mi Telegram (o correo), activar/inactivar y eliminar. 422 variable desconocida; 409 nombre repetido, plantilla en uso por campañas programadas o por el cumpleaños (se sugiere inactivarla) o prueba fallida.

Errores de la API que la pantalla muestra al usuario:

- `422` — variable desconocida
- `409` — nombre repetido, plantilla en uso por campañas programadas o por el cumpleaños (se sugiere inactivarla

### Listas de destinatarios (`notificaciones/listas.html`)

Listas de destinatarios (spec 018 · HU-131): segmentos por criterios + miembros manuales, con el conteo de miembros, elegibles y con Telegram. 422 criterios inválidos; 409 nombre repetido o lista usada por campañas.

Errores de la API que la pantalla muestra al usuario:

- `422` — criterios inválidos
- `409` — nombre repetido o lista usada por campañas

### Detalle de lista (`notificaciones/lista-detalle.html`)

Detalle de lista (spec 018 · HU-131): miembros con el motivo por el que no recibirían, agregar o quitar miembros manuales (422 cliente inexistente), importar por documento y exportar en CSV.

Errores de la API que la pantalla muestra al usuario:

- `422` — cliente inexistente), importar por documento y exportar en CSV

### Monitor de envíos (`notificaciones/metricas.html`)

Monitor de envíos (spec 018 · HU-130, FR-009): GET /campanas/metricas. Avisa si Telegram no está configurado.

### Felicitación de cumpleaños (`notificaciones/cumpleanos.html`)

Felicitación de cumpleaños (spec 018 · HU-128): GET/PUT /configuracion/cumpleanos y ejecución manual. 422 hora, cupón o beneficio inválidos; 409 la plantilla no es de cumpleaños o está inactiva.

Errores de la API que la pantalla muestra al usuario:

- `422` — hora, cupón o beneficio inválidos
- `409` — la plantilla no es de cumpleaños o está inactiva

### Mis notificaciones (`cliente/mis-notificaciones.html`)

Mis notificaciones (cliente · spec 018 HU-132, HU-132b): suscripciones por tipo y vínculo con Telegram.

### Darse de baja (`publico/baja.html`)

Baja de suscripción por enlace (spec 018 · HU-132, RNF-PRI-04): POST /suscripciones/baja (pública) con el token firmado del correo. Se pide confirmar para que los antivirus que abren enlaces no den de baja. 422 token inválido o vencido.

Errores de la API que la pantalla muestra al usuario:

- `422` — token inválido o vencido

## Cambios 2026-12-05 (ajustes del equipo)

### Listas (`notificaciones/listas.html`)

Filtro «Origen» (todas, automáticas, creadas a mano); las automáticas muestran «Automática» y no tienen Editar ni Eliminar. En el diálogo, selects de departamento y municipio (`criterios.codigoMunicipio`), género y mes (`criterios.mesNacimiento`). `describirCriterios` traduce el municipio y el mes.

Errores de la API que la pantalla muestra al usuario:

- `422` — mes fuera de 1–12 o municipio inexistente
- `409` — modificar o eliminar una lista automática

### Detalle de lista (`notificaciones/lista-detalle.html`)

En una automática se ocultan «Agregar cliente», «Importar» y «Quitar», y se explica que la mantiene el sistema.

## Estados de la interfaz (obligatorio en cada pantalla)

- Carga: bloque «Cargando…» de la molécula estado-carga (y `aria-busy` en la página).
- Vacío: mensaje propio de cada listado («No hay … para mostrar»).
- Error: bloque de error con «Reintentar»; 403 muestra «sin permiso», 401 lleva al login, red caída muestra «No se pudo conectar…».

## Requerimientos de interfaz

- **UI-018-01**: Cada pantalla es HTML estático; las filas, tarjetas y opciones se clonan de un `<template>` ya escrito.
- **UI-018-02**: El JavaScript solo rellena `textContent`, `value`, `src`, `href`, clases de estado, `hidden`, `disabled`, `checked` y `aria-*`.
- **UI-018-03**: Solo `src/services/*.js` llama a `fetch` (a través de `api.js`); el JWT vive en `sessionStorage` y nunca se escribe en el HTML ni en la consola.
- **UI-018-04**: Las opciones del menú y los botones se ocultan según los permisos de la sesión (`data-permiso`); el backend vuelve a verificar.
- **UI-018-05**: Los errores 409/422 se muestran junto al campo (`error.detalles[].campo`) o en el aviso del formulario.
- **UI-018-06**: Responsive de 360 a 1920 px, navegable con teclado y con etiquetas asociadas.

## Criterios de éxito

- Todas las pantallas cargan sin errores de consola ni parciales vacíos (revisión automática con Playwright).
- Los casos de éxito y error de la lista de pruebas de interfaz (`docs/pruebas-interfaz.md`) pasan.
- Las capturas de escritorio (1366 px) y celular (390 px) están en `docs/capturas/`.
