# Especificación de interfaz: Agenda de eventos

**Rama**: `015-agenda-eventos` (frontend) · **Creada**: 2026-12-04 · **Estado**: Implementada
**Spec del backend**: [`specs/015-agenda-eventos/spec.md`](../../../specs/015-agenda-eventos/spec.md) (fuente de las historias, reglas y contratos)
**Constitución**: `.specify/memory/constitution.md` v2.2.0 (Principio V y anexo de frontend)

> Esta spec describe solo la **interfaz**: qué pantallas cubren cada historia, cómo se ven los estados y cómo se muestran los errores de la API. Las reglas de negocio y los contratos viven en la spec del backend y no se repiten aquí.

## Aclaraciones (Clarifications)

### Sesión 2026-12-04

- P: ¿La spec de interfaz reemplaza a la del backend? → R: No. Va en `FRONTEND/specs/NNN-modulo`, paralela, y enlaza la del backend para reglas y contratos.
- P: ¿Qué puede hacer el JavaScript de la página? → R: Solo rellenar nodos ya maquetados (`textContent`, `value`, `src`, `href`, clases de estado, `hidden`, `disabled`, `checked`, `aria-*`) y clonar `<template>`; no construye componentes.
- P: ¿Dónde vive el token de sesión? → R: En `sessionStorage`; nunca en el HTML ni en la consola. Un 401 con token lleva al login con «Su sesión expiró».

## Pantallas

| Pantalla | Archivo | Plantilla | Acceso |
|---|---|---|---|
| Agenda de eventos | `src/pages/agenda-eventos/agenda-eventos.html` | panel | Sesión + permiso `agenda_eventos.ver` |
| Actividad del evento | `src/pages/agenda-eventos/actividad-detalle.html` | panel | Sesión + permiso `agenda_eventos.ver` |
| Recordatorios de eventos | `src/pages/agenda-eventos/recordatorios.html` | panel | Sesión + permiso `recordatorios.configurar` |
| Reporte de agenda de eventos | `src/pages/agenda-eventos/reporte-agenda-eventos.html` | panel | Sesión + permiso `agenda_eventos.reporte` |
| Mis fiestas privadas | `src/pages/cliente/mis-eventos.html` | panel | Sesión + permiso `eventos.propios` |

## Historias cubiertas (User Scenarios)

### HU-99 — Programar una actividad en la agenda de eventos (P2)

- **Pantallas**: «Agenda de eventos».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Agenda de eventos» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-100 — Consultar la agenda de eventos (P2)

- **Pantallas**: «Agenda de eventos», «Actividad del evento».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Agenda de eventos», «Actividad del evento» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

### HU-101 — Actualizar una actividad de evento (P2)

- **Pantallas**: «Agenda de eventos».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Agenda de eventos» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-102 — Cambiar el estado de una actividad de evento (P2)

- **Pantallas**: «Actividad del evento».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Actividad del evento» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-103 — Asignar empleados y servicios a una actividad (P1)

- **Pantallas**: «Actividad del evento».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Actividad del evento» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-104 — Generar el reporte de agenda de eventos (P3)

- **Pantallas**: «Reporte de agenda de eventos».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Reporte de agenda de eventos» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

### HU-105 — Enviar notificaciones de eventos por correo (P2)

- **Pantallas**: «Actividad del evento», «Recordatorios de eventos».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Actividad del evento», «Recordatorios de eventos» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-106 — Solicitar una fiesta privada (P1)

- **Pantallas**: «Mis fiestas privadas».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Mis fiestas privadas» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-107 — Consultar mis eventos y la cartelera (P2)

- **Pantallas**: «Mis fiestas privadas».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Mis fiestas privadas» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

### HU-108 — Modificar mi solicitud de fiesta privada (P2)

- **Pantallas**: «Mis fiestas privadas».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Mis fiestas privadas» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-109 — Seguir y cancelar mi solicitud (P2)

- **Pantallas**: «Mis fiestas privadas».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Mis fiestas privadas» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-110 — Elegir los servicios de mi evento (P2)

- **Pantallas**: «Agenda de eventos», «Actividad del evento», «Recordatorios de eventos», «Reporte de agenda de eventos», «Mis fiestas privadas».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Agenda de eventos», «Actividad del evento», «Recordatorios de eventos», «Reporte de agenda de eventos», «Mis fiestas privadas» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

## Comportamiento por pantalla

### Agenda de eventos (`agenda-eventos/agenda-eventos.html`)

Agenda de eventos (spec 015 · HU-99..HU-101). ?evento= filtra por evento. 409 evento cancelado/finalizado, cruce de horario o actividad no editable; 422 fin ≤ inicio.

Errores de la API que la pantalla muestra al usuario:
- `409` — evento cancelado/finalizado, cruce de horario o actividad no editable
- `422` — fin ≤ inicio

### Actividad del evento (`agenda-eventos/actividad-detalle.html`)

Actividad de un evento (spec 015 · HU-100, HU-102, HU-103, HU-105): datos, transiciones, asignación de empleados y servicios (409 cruce o inactivo) y recordatorios programados.

Errores de la API que la pantalla muestra al usuario:
- `409` — cruce o inactivo

### Recordatorios de eventos (`agenda-eventos/recordatorios.html`)

Recordatorios de eventos (spec 015 · HU-105): GET/PUT /configuracion/recordatorios-eventos.

### Reporte de agenda de eventos (`agenda-eventos/reporte-agenda-eventos.html`)

Reporte de agenda de eventos (spec 015 · HU-104): GET /reportes/agenda-eventos con agrupación.

### Mis fiestas privadas (`cliente/mis-eventos.html`)

Mis fiestas privadas (cliente · spec 014 HU-107..HU-109): solicitar, modificar o cancelar mientras está «solicitado» (409 si ya no lo está) y ver servicios, personal asignado e historial. 422 fin ≤ inicio.

Errores de la API que la pantalla muestra al usuario:
- `409` — si ya no lo está
- `422` — fin ≤ inicio

## Estados de la interfaz (obligatorio en cada pantalla)

- Carga: bloque «Cargando…» de la molécula estado-carga (y `aria-busy` en la página).
- Vacío: mensaje propio de cada listado («No hay … para mostrar»).
- Error: bloque de error con «Reintentar»; 403 muestra «sin permiso», 401 lleva al login, red caída muestra «No se pudo conectar…».

## Requerimientos de interfaz

- **UI-015-01**: Cada pantalla es HTML estático; las filas, tarjetas y opciones se clonan de un `<template>` ya escrito.
- **UI-015-02**: El JavaScript solo rellena `textContent`, `value`, `src`, `href`, clases de estado, `hidden`, `disabled`, `checked` y `aria-*`.
- **UI-015-03**: Solo `src/services/*.js` llama a `fetch` (a través de `api.js`); el JWT vive en `sessionStorage` y nunca se escribe en el HTML ni en la consola.
- **UI-015-04**: Las opciones del menú y los botones se ocultan según los permisos de la sesión (`data-permiso`); el backend vuelve a verificar.
- **UI-015-05**: Los errores 409/422 se muestran junto al campo (`error.detalles[].campo`) o en el aviso del formulario.
- **UI-015-06**: Responsive de 360 a 1920 px, navegable con teclado y con etiquetas asociadas.

## Criterios de éxito

- Todas las pantallas cargan sin errores de consola ni parciales vacíos (revisión automática con Playwright).
- Los casos de éxito y error de la lista de pruebas de interfaz (`docs/pruebas-interfaz.md`) pasan.
- Las capturas de escritorio (1366 px) y celular (390 px) están en `docs/capturas/`.
