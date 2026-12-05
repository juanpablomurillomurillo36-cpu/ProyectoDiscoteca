# Especificación de interfaz: Agenda de empleados

**Rama**: `012-agenda-empleados` (frontend) · **Creada**: 2026-12-04 · **Estado**: Implementada · actualizada 2026-12-05
**Spec del backend**: [`specs/012-agenda-empleados/spec.md`](../../../specs/012-agenda-empleados/spec.md) (fuente de las historias, reglas y contratos)
**Constitución**: `.specify/memory/constitution.md` v2.2.0 (Principio V y anexo de frontend)

> Esta spec describe solo la **interfaz**: qué pantallas cubren cada historia, cómo se ven los estados y cómo se muestran los errores de la API. Las reglas de negocio y los contratos viven en la spec del backend y no se repiten aquí.

## Aclaraciones (Clarifications)

### Sesión 2026-12-04

- P: ¿La spec de interfaz reemplaza a la del backend? → R: No. Va en `FRONTEND/specs/NNN-modulo`, paralela, y enlaza la del backend para reglas y contratos.
- P: ¿Qué puede hacer el JavaScript de la página? → R: Solo rellenar nodos ya maquetados (`textContent`, `value`, `src`, `href`, clases de estado, `hidden`, `disabled`, `checked`, `aria-*`) y clonar `<template>`; no construye componentes.
- P: ¿Dónde vive el token de sesión? → R: En `sessionStorage`; nunca en el HTML ni en la consola. Un 401 con token lleva al login con «Su sesión expiró».

### Sesión 2026-12-05

- P: ¿Quién ve la agenda de todos? → R: Solo quien tiene `agenda_empleados.todas` (el Administrador). El empleado ve, programa y reporta solo su propia agenda; el filtro «Empleado» se oculta sin ese permiso. El reporte de agenda del empleado trae solo su información.

## Pantallas

| Pantalla | Archivo | Plantilla | Acceso |
|---|---|---|---|
| Agenda de empleados | `src/pages/agenda/agenda-empleados.html` | panel | Sesión + permiso `agenda_empleados.ver` |
| Reporte de agenda | `src/pages/agenda/reporte-agenda-empleados.html` | panel | Sesión + permiso `agenda_empleados.reporte` |

## Historias cubiertas (User Scenarios)

### HU-76 — Programar una actividad en la agenda de un empleado (P1)

- **Pantallas**: «Agenda de empleados».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Agenda de empleados» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-77 — Consultar la agenda de empleados (P1)

- **Pantallas**: «Agenda de empleados».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Agenda de empleados» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

### HU-78 — Actualizar una actividad de la agenda (P2)

- **Pantallas**: «Agenda de empleados».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Agenda de empleados» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-79 — Cambiar el estado de una actividad de la agenda (P2)

- **Pantallas**: «Agenda de empleados».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Agenda de empleados» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-80 — Generar el reporte de agenda de empleados (P2)

- **Pantallas**: «Reporte de agenda».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Reporte de agenda» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

## Comportamiento por pantalla

### Agenda de empleados (`agenda/agenda-empleados.html`)

Agenda de empleados (spec 012 · HU-76..HU-79). Vista día/semana/mes/lista. Sin agenda_empleados.todas solo se ve y programa la agenda propia (RN-20). 409 cruce de horario o actividad no pendiente; 422 fin ≤ inicio o más de 24 h.

Errores de la API que la pantalla muestra al usuario:

- `409` — cruce de horario o actividad no pendiente
- `422` — fin ≤ inicio o más de 24 h

### Reporte de agenda (`agenda/reporte-agenda-empleados.html`)

Reporte de agenda de empleados (spec 012 · HU-80): GET /reportes/agenda-empleados.

## Cambios 2026-12-05 (ajustes del equipo)

### Agenda y reporte (`agenda/agenda-empleados.html`, `agenda/reporte-agenda-empleados.html`)

Sin cambios de código: se confirmó que el filtro por empleado lleva `data-permiso="agenda_empleados.todas"` y que la API limita los datos al empleado de la sesión.

Errores de la API que la pantalla muestra al usuario:

- `403` — usuario sin empleado vinculado o actividad de otro empleado

## Estados de la interfaz (obligatorio en cada pantalla)

- Carga: bloque «Cargando…» de la molécula estado-carga (y `aria-busy` en la página).
- Vacío: mensaje propio de cada listado («No hay … para mostrar»).
- Error: bloque de error con «Reintentar»; 403 muestra «sin permiso», 401 lleva al login, red caída muestra «No se pudo conectar…».

## Requerimientos de interfaz

- **UI-012-01**: Cada pantalla es HTML estático; las filas, tarjetas y opciones se clonan de un `<template>` ya escrito.
- **UI-012-02**: El JavaScript solo rellena `textContent`, `value`, `src`, `href`, clases de estado, `hidden`, `disabled`, `checked` y `aria-*`.
- **UI-012-03**: Solo `src/services/*.js` llama a `fetch` (a través de `api.js`); el JWT vive en `sessionStorage` y nunca se escribe en el HTML ni en la consola.
- **UI-012-04**: Las opciones del menú y los botones se ocultan según los permisos de la sesión (`data-permiso`); el backend vuelve a verificar.
- **UI-012-05**: Los errores 409/422 se muestran junto al campo (`error.detalles[].campo`) o en el aviso del formulario.
- **UI-012-06**: Responsive de 360 a 1920 px, navegable con teclado y con etiquetas asociadas.

## Criterios de éxito

- Todas las pantallas cargan sin errores de consola ni parciales vacíos (revisión automática con Playwright).
- Los casos de éxito y error de la lista de pruebas de interfaz (`docs/pruebas-interfaz.md`) pasan.
- Las capturas de escritorio (1366 px) y celular (390 px) están en `docs/capturas/`.
