# Especificación de interfaz: Empleados y categorías de empleados

**Rama**: `011-empleados` (frontend) · **Creada**: 2026-12-04 · **Estado**: Implementada
**Spec del backend**: [`specs/011-empleados/spec.md`](../../../specs/011-empleados/spec.md) (fuente de las historias, reglas y contratos)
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
| Empleados | `src/pages/empleados/empleados.html` | panel | Sesión + permiso `empleados.ver` |
| Detalle de empleado | `src/pages/empleados/empleado-detalle.html` | panel | Sesión + permiso `empleados.ver` |
| Categorías de empleados | `src/pages/empleados/categorias-empleados.html` | panel | Sesión + permiso `categorias_empleados.ver` |
| Reporte de empleados | `src/pages/empleados/reporte-empleados.html` | panel | Sesión + permiso `empleados.reporte` |

## Historias cubiertas (User Scenarios)

### HU-67 — Registrar una categoría de empleado (P2)

- **Pantallas**: «Categorías de empleados».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Categorías de empleados» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-68 — Consultar las categorías de empleado (P3)

- **Pantallas**: «Categorías de empleados».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Categorías de empleados» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

### HU-69 — Actualizar una categoría de empleado (P3)

- **Pantallas**: «Categorías de empleados».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Categorías de empleados» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-70 — Cambiar el estado de una categoría de empleado (P3)

- **Pantallas**: «Categorías de empleados».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Categorías de empleados» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-71 — Registrar un empleado (P1)

- **Pantallas**: «Empleados».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Empleados» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-72 — Consultar empleados (P1)

- **Pantallas**: «Empleados», «Detalle de empleado».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Empleados», «Detalle de empleado» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

### HU-73 — Actualizar un empleado (P2)

- **Pantallas**: «Empleados».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Empleados» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-74 — Cambiar el estado de un empleado (P2)

- **Pantallas**: «Empleados».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Empleados» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-75 — Generar el reporte de empleados (P3)

- **Pantallas**: «Reporte de empleados».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Reporte de empleados» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

## Comportamiento por pantalla

### Empleados (`empleados/empleados.html`)

Empleados (spec 011 · HU-71..HU-74). Alta con usuario opcional (usuario.* → 422 por campo), 409 documento/usuario duplicado, inactivación con aviso de turnos (y opción de cancelarlos).

Errores de la API que la pantalla muestra al usuario:
- `422` — por campo
- `409` — documento/usuario duplicado, inactivación con aviso de turnos (y opción de cancelarlos

### Detalle de empleado (`empleados/empleado-detalle.html`)

Detalle de empleado (spec 011 · HU-72): datos, usuario, historial y próximas actividades (spec 012).

### Categorías de empleados (`empleados/categorias-empleados.html`)

Categorías de clientes (spec 011 · HU-67..HU-70). 409 nombre duplicado, mismo estado o con empleados activos.

Errores de la API que la pantalla muestra al usuario:
- `409` — nombre duplicado, mismo estado o con empleados activos

### Reporte de empleados (`empleados/reporte-empleados.html`)

Reporte de empleados (spec 011 · HU-75): GET /reportes/empleados.

## Estados de la interfaz (obligatorio en cada pantalla)

- Carga: bloque «Cargando…» de la molécula estado-carga (y `aria-busy` en la página).
- Vacío: mensaje propio de cada listado («No hay … para mostrar»).
- Error: bloque de error con «Reintentar»; 403 muestra «sin permiso», 401 lleva al login, red caída muestra «No se pudo conectar…».

## Requerimientos de interfaz

- **UI-011-01**: Cada pantalla es HTML estático; las filas, tarjetas y opciones se clonan de un `<template>` ya escrito.
- **UI-011-02**: El JavaScript solo rellena `textContent`, `value`, `src`, `href`, clases de estado, `hidden`, `disabled`, `checked` y `aria-*`.
- **UI-011-03**: Solo `src/services/*.js` llama a `fetch` (a través de `api.js`); el JWT vive en `sessionStorage` y nunca se escribe en el HTML ni en la consola.
- **UI-011-04**: Las opciones del menú y los botones se ocultan según los permisos de la sesión (`data-permiso`); el backend vuelve a verificar.
- **UI-011-05**: Los errores 409/422 se muestran junto al campo (`error.detalles[].campo`) o en el aviso del formulario.
- **UI-011-06**: Responsive de 360 a 1920 px, navegable con teclado y con etiquetas asociadas.

## Criterios de éxito

- Todas las pantallas cargan sin errores de consola ni parciales vacíos (revisión automática con Playwright).
- Los casos de éxito y error de la lista de pruebas de interfaz (`docs/pruebas-interfaz.md`) pasan.
- Las capturas de escritorio (1366 px) y celular (390 px) están en `docs/capturas/`.
