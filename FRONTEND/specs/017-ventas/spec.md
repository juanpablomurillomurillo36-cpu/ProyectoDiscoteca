# Especificación de interfaz: Ventas

**Rama**: `017-ventas` (frontend) · **Creada**: 2026-12-04 · **Estado**: Implementada
**Spec del backend**: [`specs/017-ventas/spec.md`](../../../specs/017-ventas/spec.md) (fuente de las historias, reglas y contratos)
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
| Ventas | `src/pages/ventas/ventas.html` | panel | Sesión + permiso `ventas.ver` |
| Nueva venta | `src/pages/ventas/venta-nueva.html` | panel | Sesión + permiso `ventas.crear` |
| Detalle de venta | `src/pages/ventas/venta-detalle.html` | panel | Sesión + permiso `ventas.ver` |
| Reporte de ventas | `src/pages/ventas/reporte-ventas.html` | panel | Sesión + permiso `ventas.reporte` |
| Detalle de pedido | `src/pages/pedidos/pedido-detalle.html` | panel | Sesión + permiso `pedidos.ver` |

## Historias cubiertas (User Scenarios)

### HU-120 — Registrar una venta (P1)

- **Pantallas**: «Nueva venta».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Nueva venta» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-121 — Cobrar un pedido (P1)

- **Pantallas**: «Detalle de pedido».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Detalle de pedido» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-122 — Consultar ventas (P1)

- **Pantallas**: «Ventas», «Detalle de venta».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Ventas», «Detalle de venta» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

### HU-123 — Cambiar el estado de una venta (P1)

- **Pantallas**: «Detalle de venta».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Detalle de venta» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-124 — Generar el comprobante de pago (P1)

- **Pantallas**: «Ventas», «Detalle de venta».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Ventas», «Detalle de venta» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

### HU-125 — Generar el reporte de ventas (P2)

- **Pantallas**: «Reporte de ventas».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Reporte de ventas» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

## Comportamiento por pantalla

### Ventas (`ventas/ventas.html`)

Ventas (spec 017 · HU-122, HU-124): listado con filtros y orden; selección de ventas pagadas para ver e imprimir sus comprobantes juntos (POST /ventas/comprobantes; 409 si alguna no está pagada).

Errores de la API que la pantalla muestra al usuario:
- `409` — si alguna no está pagada

### Nueva venta (`ventas/venta-nueva.html`)

Nueva venta (spec 017 · HU-120). Cliente por lista o QR (token). 409 sin existencia, inactivo o alcohol a menor; 422 sin ítems, descuento mayor que la línea, total 0 o QR inválido.

Errores de la API que la pantalla muestra al usuario:
- `409` — sin existencia, inactivo o alcohol a menor
- `422` — sin ítems, descuento mayor que la línea, total 0 o QR inválido

### Detalle de venta (`ventas/venta-detalle.html`)

Detalle de venta (spec 017 · HU-122..HU-124): ítems, totales, comprobante (solo pagada; imprimir y enviar por correo, 409 sin correo), pagar o anular (motivo obligatorio; 403 anular pagada sin ser Administrador).

Errores de la API que la pantalla muestra al usuario:
- `409` — sin correo), pagar o anular (motivo obligatorio
- `403` — anular pagada sin ser Administrador

### Reporte de ventas (`ventas/reporte-ventas.html`)

Reporte de ventas (spec 017 · HU-125): GET /reportes/ventas.

### Detalle de pedido (`pedidos/pedido-detalle.html`)

Detalle de pedido (spec 016 · HU-112, HU-114, HU-115; spec 017 · HU-121): ítems, historial, transiciones (409 existencia al entregar; 403 cancelar en preparación sin ser Administrador), asociar cliente (id o QR; 409 inactivo o alcohol a menor) y cobro (venta + advertencia de consumo mínimo).

Errores de la API que la pantalla muestra al usuario:
- `409` — existencia al entregar
- `403` — cancelar en preparación sin ser Administrador), asociar cliente (id o QR
- `409` — inactivo o alcohol a menor

## Estados de la interfaz (obligatorio en cada pantalla)

- Carga: bloque «Cargando…» de la molécula estado-carga (y `aria-busy` en la página).
- Vacío: mensaje propio de cada listado («No hay … para mostrar»).
- Error: bloque de error con «Reintentar»; 403 muestra «sin permiso», 401 lleva al login, red caída muestra «No se pudo conectar…».

## Requerimientos de interfaz

- **UI-017-01**: Cada pantalla es HTML estático; las filas, tarjetas y opciones se clonan de un `<template>` ya escrito.
- **UI-017-02**: El JavaScript solo rellena `textContent`, `value`, `src`, `href`, clases de estado, `hidden`, `disabled`, `checked` y `aria-*`.
- **UI-017-03**: Solo `src/services/*.js` llama a `fetch` (a través de `api.js`); el JWT vive en `sessionStorage` y nunca se escribe en el HTML ni en la consola.
- **UI-017-04**: Las opciones del menú y los botones se ocultan según los permisos de la sesión (`data-permiso`); el backend vuelve a verificar.
- **UI-017-05**: Los errores 409/422 se muestran junto al campo (`error.detalles[].campo`) o en el aviso del formulario.
- **UI-017-06**: Responsive de 360 a 1920 px, navegable con teclado y con etiquetas asociadas.

## Criterios de éxito

- Todas las pantallas cargan sin errores de consola ni parciales vacíos (revisión automática con Playwright).
- Los casos de éxito y error de la lista de pruebas de interfaz (`docs/pruebas-interfaz.md`) pasan.
- Las capturas de escritorio (1366 px) y celular (390 px) están en `docs/capturas/`.
