# Especificación de interfaz: Proveedores

**Rama**: `004-proveedores` (frontend) · **Creada**: 2026-12-04 · **Estado**: Implementada
**Spec del backend**: [`specs/004-proveedores/spec.md`](../../../specs/004-proveedores/spec.md) (fuente de las historias, reglas y contratos)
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
| Proveedores | `src/pages/proveedores/proveedores.html` | panel | Sesión + permiso `proveedores.ver` |
| Detalle de proveedor | `src/pages/proveedores/proveedor-detalle.html` | panel | Sesión + permiso `proveedores.ver` |
| Reporte de proveedores | `src/pages/proveedores/reporte-proveedores.html` | panel | Sesión + permiso `proveedores.reporte` |

## Historias cubiertas (User Scenarios)

### HU-20 — Registrar un proveedor (P1)

- **Pantallas**: «Proveedores», «Detalle de proveedor».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Proveedores», «Detalle de proveedor» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-21 — Consultar proveedores (P1)

- **Pantallas**: «Proveedores», «Detalle de proveedor».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Proveedores», «Detalle de proveedor» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

### HU-22 — Actualizar un proveedor (P2)

- **Pantallas**: «Proveedores».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Proveedores» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-23 — Cambiar el estado de un proveedor (P2)

- **Pantallas**: «Proveedores».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Proveedores» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-24 — Generar el reporte de proveedores (P3)

- **Pantallas**: «Reporte de proveedores».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Reporte de proveedores» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

## Comportamiento por pantalla

### Proveedores (`proveedores/proveedores.html`)

Proveedores (spec 004 · HU-20..HU-23). Registro/edición en diálogo y cambio de estado (activo, inactivo, suspendido) con nota obligatoria (RN-07). 409 documento duplicado o mismo estado.

Errores de la API que la pantalla muestra al usuario:
- `409` — documento duplicado o mismo estado

### Detalle de proveedor (`proveedores/proveedor-detalle.html`)

Detalle de proveedor (spec 004 · HU-21) con documentos soporte (HU-20 FR-002) e historial.

### Reporte de proveedores (`proveedores/reporte-proveedores.html`)

Reporte de proveedores (spec 004 · HU-24): GET /reportes/proveedores.

## Estados de la interfaz (obligatorio en cada pantalla)

- Carga: bloque «Cargando…» de la molécula estado-carga (y `aria-busy` en la página).
- Vacío: mensaje propio de cada listado («No hay … para mostrar»).
- Error: bloque de error con «Reintentar»; 403 muestra «sin permiso», 401 lleva al login, red caída muestra «No se pudo conectar…».

## Requerimientos de interfaz

- **UI-004-01**: Cada pantalla es HTML estático; las filas, tarjetas y opciones se clonan de un `<template>` ya escrito.
- **UI-004-02**: El JavaScript solo rellena `textContent`, `value`, `src`, `href`, clases de estado, `hidden`, `disabled`, `checked` y `aria-*`.
- **UI-004-03**: Solo `src/services/*.js` llama a `fetch` (a través de `api.js`); el JWT vive en `sessionStorage` y nunca se escribe en el HTML ni en la consola.
- **UI-004-04**: Las opciones del menú y los botones se ocultan según los permisos de la sesión (`data-permiso`); el backend vuelve a verificar.
- **UI-004-05**: Los errores 409/422 se muestran junto al campo (`error.detalles[].campo`) o en el aviso del formulario.
- **UI-004-06**: Responsive de 360 a 1920 px, navegable con teclado y con etiquetas asociadas.

## Criterios de éxito

- Todas las pantallas cargan sin errores de consola ni parciales vacíos (revisión automática con Playwright).
- Los casos de éxito y error de la lista de pruebas de interfaz (`docs/pruebas-interfaz.md`) pasan.
- Las capturas de escritorio (1366 px) y celular (390 px) están en `docs/capturas/`.
