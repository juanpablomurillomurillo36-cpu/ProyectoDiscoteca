# Especificación de interfaz: Agenda de eventos

**Rama**: `015-agenda-eventos` (frontend) · **Creada**: 2026-12-04 · **Estado**: Implementada · actualizada 2026-12-05
**Spec del backend**: [`specs/015-agenda-eventos/spec.md`](../../../specs/015-agenda-eventos/spec.md) (fuente de las historias, reglas y contratos)
**Constitución**: `.specify/memory/constitution.md` v2.2.0 (Principio V y anexo de frontend)

> Esta spec describe solo la **interfaz**: qué pantallas cubren cada historia, cómo se ven los estados y cómo se muestran los errores de la API. Las reglas de negocio y los contratos viven en la spec del backend y no se repiten aquí.

## Aclaraciones (Clarifications)

### Sesión 2026-12-04

- P: ¿La spec de interfaz reemplaza a la del backend? → R: No. Va en `FRONTEND/specs/NNN-modulo`, paralela, y enlaza la del backend para reglas y contratos.
- P: ¿Qué puede hacer el JavaScript de la página? → R: Solo rellenar nodos ya maquetados (`textContent`, `value`, `src`, `href`, clases de estado, `hidden`, `disabled`, `checked`, `aria-*`) y clonar `<template>`; no construye componentes.
- P: ¿Dónde vive el token de sesión? → R: En `sessionStorage`; nunca en el HTML ni en la consola. Un 401 con token lleva al login con «Su sesión expiró».

### Sesión 2026-12-05

- P: ¿Quién ve la agenda de eventos? → R: El empleado solo ve, reporta y modifica las actividades que creó o en las que está asignado. El Administrador (`agenda_eventos.todas`) ve y gestiona todas. El reporte del empleado trae solo sus actividades.
- P: ¿Se asigna personal al crear la actividad? → R: Sí: «Nueva actividad» trae las casillas de empleados y servicios. Al guardar se crea la actividad y después se guardan las asignaciones.
- P: ¿Y si un empleado tiene un cruce de horario? → R: La actividad queda creada; la interfaz va a su detalle con el aviso del cruce para ajustar el personal.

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

### HU-99/HU-103 (actualizadas) — Programar con personal y servicios (P1)

- **Dado** el personal en «Agenda de eventos», **cuando** crea una actividad marcando empleados y servicios, **entonces** se crea con sus asignaciones y se abre su detalle.
- **Dado** que un empleado elegido tiene otra actividad a esa hora, **entonces** la actividad queda creada y el detalle muestra el cruce.
- **Dado** un empleado sin `agenda_eventos.todas`, **entonces** la lista y el reporte solo traen sus actividades.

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

## Cambios 2026-12-05 (ajustes del equipo)

### Agenda de eventos (`agenda-eventos/agenda-eventos.html`)

Diálogo ancho con casillas de empleados (si hay `empleados.ver`) y servicios, visibles solo al crear y con `agenda_eventos.asignar`. `crearConAsignaciones` hace `POST /agenda-eventos` y luego `PUT /agenda-eventos/:id/asignaciones`; si la asignación falla, abre el detalle con `?cruce=<mensaje>`.

Errores de la API que la pantalla muestra al usuario:

- `409` — cruce de horario de un empleado (se muestra en el detalle)
- `403` — actividad que no es del usuario

### Detalle de actividad (`agenda-eventos/actividad-detalle.html`)

Con `?cruce=` muestra un aviso de advertencia: «La actividad quedó creada, pero no se guardaron las asignaciones: … Ajuste el personal aquí.»

### Reporte (`agenda-eventos/reporte-agenda-eventos.html`)

El texto aclara que sin gestionar la agenda de todos solo salen las actividades propias.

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
