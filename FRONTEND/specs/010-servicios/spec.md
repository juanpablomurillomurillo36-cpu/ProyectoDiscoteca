# Especificación de interfaz: Servicios

**Rama**: `010-servicios` (frontend) · **Creada**: 2026-12-04 · **Estado**: Implementada
**Spec del backend**: [`specs/010-servicios/spec.md`](../../../specs/010-servicios/spec.md) (fuente de las historias, reglas y contratos)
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
| Servicios | `src/pages/servicios/servicios.html` | panel | Sesión + permiso `servicios.ver` |
| Reporte de servicios | `src/pages/servicios/reporte-servicios.html` | panel | Sesión + permiso `servicios.reporte` |

## Historias cubiertas (User Scenarios)

### HU-62 — Registrar un servicio (P1)

- **Pantallas**: «Servicios».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Servicios» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-63 — Consultar servicios (P1)

- **Pantallas**: «Servicios».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Servicios» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

### HU-64 — Actualizar un servicio (P2)

- **Pantallas**: «Servicios».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Servicios» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-65 — Cambiar el estado de un servicio (P2)

- **Pantallas**: «Servicios».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Servicios» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-66 — Generar el reporte de servicios (P2)

- **Pantallas**: «Reporte de servicios».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Reporte de servicios» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

## Comportamiento por pantalla

### Servicios (`servicios/servicios.html`)

Servicios (spec 010 · HU-62..HU-65): catálogo con búsqueda, filtros, edición y estado.

### Reporte de servicios (`servicios/reporte-servicios.html`)

Reporte de servicios (spec 010 · HU-66): GET /reportes/servicios.

## Estados de la interfaz (obligatorio en cada pantalla)

- Carga: bloque «Cargando…» de la molécula estado-carga (y `aria-busy` en la página).
- Vacío: mensaje propio de cada listado («No hay … para mostrar»).
- Error: bloque de error con «Reintentar»; 403 muestra «sin permiso», 401 lleva al login, red caída muestra «No se pudo conectar…».

## Requerimientos de interfaz

- **UI-010-01**: Cada pantalla es HTML estático; las filas, tarjetas y opciones se clonan de un `<template>` ya escrito.
- **UI-010-02**: El JavaScript solo rellena `textContent`, `value`, `src`, `href`, clases de estado, `hidden`, `disabled`, `checked` y `aria-*`.
- **UI-010-03**: Solo `src/services/*.js` llama a `fetch` (a través de `api.js`); el JWT vive en `sessionStorage` y nunca se escribe en el HTML ni en la consola.
- **UI-010-04**: Las opciones del menú y los botones se ocultan según los permisos de la sesión (`data-permiso`); el backend vuelve a verificar.
- **UI-010-05**: Los errores 409/422 se muestran junto al campo (`error.detalles[].campo`) o en el aviso del formulario.
- **UI-010-06**: Responsive de 360 a 1920 px, navegable con teclado y con etiquetas asociadas.

## Criterios de éxito

- Todas las pantallas cargan sin errores de consola ni parciales vacíos (revisión automática con Playwright).
- Los casos de éxito y error de la lista de pruebas de interfaz (`docs/pruebas-interfaz.md`) pasan.
- Las capturas de escritorio (1366 px) y celular (390 px) están en `docs/capturas/`.
