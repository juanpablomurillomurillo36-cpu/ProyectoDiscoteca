# Especificación de interfaz: Productos y existencias

**Rama**: `005-productos-existencias` (frontend) · **Creada**: 2026-12-04 · **Estado**: Implementada
**Spec del backend**: [`specs/005-productos-existencias/spec.md`](../../../specs/005-productos-existencias/spec.md) (fuente de las historias, reglas y contratos)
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
| Productos | `src/pages/productos/productos.html` | panel | Sesión + permiso `productos.ver` |
| Detalle de producto | `src/pages/productos/producto-detalle.html` | panel | Sesión + permiso `productos.ver` |
| Alertas de stock | `src/pages/productos/alertas-stock.html` | panel | Sesión + permiso `productos.ver` |
| Reporte de inventario | `src/pages/productos/reporte-inventario.html` | panel | Sesión + permiso `productos.reporte` |

## Historias cubiertas (User Scenarios)

### HU-25 — Registrar un producto (P1)

- **Pantallas**: «Productos».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Productos» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-26 — Registrar las existencias iniciales (P1)

- **Pantallas**: «Detalle de producto».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Detalle de producto» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-27 — Consultar existencias (P1)

- **Pantallas**: «Productos».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Productos» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

### HU-28 — Ajustar existencias (P1)

- **Pantallas**: «Detalle de producto».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Detalle de producto» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-29 — Definir stock mínimo y máximo (P1)

- **Pantallas**: «Detalle de producto».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Detalle de producto» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-30 — Cambiar el estado de un producto (P2)

- **Pantallas**: «Productos».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Productos» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-31 — Generar el reporte de inventario (P2)

- **Pantallas**: «Reporte de inventario».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Reporte de inventario» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

### HU-32 — Recibir alertas de stock mínimo por correo (P1)

- **Pantallas**: «Alertas de stock».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Alertas de stock» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

## Comportamiento por pantalla

### Productos (`productos/productos.html`)

Productos (spec 005 · HU-25, HU-27, HU-30). Semáforo de existencias (nivel), registro y edición en diálogo, activar/inactivar. 409 código duplicado; 422 mínimo ≥ máximo.

Errores de la API que la pantalla muestra al usuario:
- `409` — código duplicado
- `422` — mínimo ≥ máximo

### Detalle de producto (`productos/producto-detalle.html`)

Detalle de producto (spec 005 · HU-26, HU-28, HU-29): existencia inicial (409 si ya tiene), ajustes de entrada/salida (409 si queda negativa o supera el máximo), límites y kárdex.

Errores de la API que la pantalla muestra al usuario:
- `409` — si ya tiene), ajustes de entrada/salida
- `409` — si queda negativa o supera el máximo), límites y kárdex

### Alertas de stock (`productos/alertas-stock.html`)

Alertas de stock (spec 005 · HU-32): GET /productos/alertas y configuración de avisos (GET/PUT /configuracion/alertas-stock, 422 por cada correo inválido en correos[i]).

Errores de la API que la pantalla muestra al usuario:
- `422` — por cada correo inválido en correos[i]

### Reporte de inventario (`productos/reporte-inventario.html`)

Reporte de inventario (spec 005 · HU-31): GET /reportes/inventario.

## Estados de la interfaz (obligatorio en cada pantalla)

- Carga: bloque «Cargando…» de la molécula estado-carga (y `aria-busy` en la página).
- Vacío: mensaje propio de cada listado («No hay … para mostrar»).
- Error: bloque de error con «Reintentar»; 403 muestra «sin permiso», 401 lleva al login, red caída muestra «No se pudo conectar…».

## Requerimientos de interfaz

- **UI-005-01**: Cada pantalla es HTML estático; las filas, tarjetas y opciones se clonan de un `<template>` ya escrito.
- **UI-005-02**: El JavaScript solo rellena `textContent`, `value`, `src`, `href`, clases de estado, `hidden`, `disabled`, `checked` y `aria-*`.
- **UI-005-03**: Solo `src/services/*.js` llama a `fetch` (a través de `api.js`); el JWT vive en `sessionStorage` y nunca se escribe en el HTML ni en la consola.
- **UI-005-04**: Las opciones del menú y los botones se ocultan según los permisos de la sesión (`data-permiso`); el backend vuelve a verificar.
- **UI-005-05**: Los errores 409/422 se muestran junto al campo (`error.detalles[].campo`) o en el aviso del formulario.
- **UI-005-06**: Responsive de 360 a 1920 px, navegable con teclado y con etiquetas asociadas.

## Criterios de éxito

- Todas las pantallas cargan sin errores de consola ni parciales vacíos (revisión automática con Playwright).
- Los casos de éxito y error de la lista de pruebas de interfaz (`docs/pruebas-interfaz.md`) pasan.
- Las capturas de escritorio (1366 px) y celular (390 px) están en `docs/capturas/`.
