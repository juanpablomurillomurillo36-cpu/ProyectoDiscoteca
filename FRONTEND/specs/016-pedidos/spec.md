# Especificación de interfaz: Pedidos

**Rama**: `016-pedidos` (frontend) · **Creada**: 2026-12-04 · **Estado**: Implementada · actualizada 2026-12-05
**Spec del backend**: [`specs/016-pedidos/spec.md`](../../../specs/016-pedidos/spec.md) (fuente de las historias, reglas y contratos)
**Constitución**: `.specify/memory/constitution.md` v2.2.0 (Principio V y anexo de frontend)

> Esta spec describe solo la **interfaz**: qué pantallas cubren cada historia, cómo se ven los estados y cómo se muestran los errores de la API. Las reglas de negocio y los contratos viven en la spec del backend y no se repiten aquí.

## Aclaraciones (Clarifications)

### Sesión 2026-12-04

- P: ¿La spec de interfaz reemplaza a la del backend? → R: No. Va en `FRONTEND/specs/NNN-modulo`, paralela, y enlaza la del backend para reglas y contratos.
- P: ¿Qué puede hacer el JavaScript de la página? → R: Solo rellenar nodos ya maquetados (`textContent`, `value`, `src`, `href`, clases de estado, `hidden`, `disabled`, `checked`, `aria-*`) y clonar `<template>`; no construye componentes.
- P: ¿Dónde vive el token de sesión? → R: En `sessionStorage`; nunca en el HTML ni en la consola. Un 401 con token lleva al login con «Su sesión expiró».
- P: ¿Puede el cliente armar pedidos desde su portal? → R: No: la API no le da catálogo de productos ni servicios (403). «Mis pedidos» es de solo lectura; los pedidos los toma el personal.

### Sesión 2026-12-05

- P: ¿El cliente ve cuántas botellas hay? → R: No. Su pre-pedido no muestra la existencia.
- P: ¿Cómo ve lo agotado? → R: En rojo, con «No disponible», y no lo puede elegir (opción deshabilitada).
- P: ¿Puede pedir más de lo que hay? → R: No: si la suma de una misma referencia supera lo disponible, la cantidad queda inválida con «No hay tantas unidades disponibles; reduzca la cantidad», sin decir el número.

## Pantallas

| Pantalla | Archivo | Plantilla | Acceso |
|---|---|---|---|
| Pedidos | `src/pages/pedidos/pedidos.html` | panel | Sesión + permiso `pedidos.ver` |
| Nuevo pedido | `src/pages/pedidos/pedido-formulario.html` | panel | Sesión iniciada |
| Detalle de pedido | `src/pages/pedidos/pedido-detalle.html` | panel | Sesión + permiso `pedidos.ver` |
| Reporte de pedidos | `src/pages/pedidos/reporte-pedidos.html` | panel | Sesión + permiso `pedidos.reporte` |
| Mis pedidos | `src/pages/cliente/mis-pedidos.html` | panel | Sesión + permiso `pedidos.propios` |

## Historias cubiertas (User Scenarios)

### HU-111 — Registrar un pedido (P1)

- **Pantallas**: «Nuevo pedido».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Nuevo pedido» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-112 — Consultar pedidos y su estado (P1)

- **Pantallas**: «Pedidos», «Detalle de pedido».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Pedidos», «Detalle de pedido» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

### HU-113 — Actualizar un pedido (P1)

- **Pantallas**: «Nuevo pedido».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Nuevo pedido» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-114 — Cambiar el estado de un pedido (P1)

- **Pantallas**: «Detalle de pedido».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Detalle de pedido» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-115 — Asociar un cliente a un pedido (P2)

- **Pantallas**: «Detalle de pedido».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Detalle de pedido» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-116 — Generar el reporte de pedidos (P2)

- **Pantallas**: «Reporte de pedidos».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Reporte de pedidos» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

### HU-117 — Hacer un pre-pedido como cliente (P2)

- **Pantallas**: «Pedidos», «Nuevo pedido», «Detalle de pedido», «Reporte de pedidos», «Mis pedidos».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Pedidos», «Nuevo pedido», «Detalle de pedido», «Reporte de pedidos», «Mis pedidos» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-118 — Consultar mis pedidos (P2)

- **Pantallas**: «Mis pedidos».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Mis pedidos» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

### HU-119 — Modificar mi pedido (P3)

- **Pantallas**: «Pedidos», «Nuevo pedido», «Detalle de pedido», «Reporte de pedidos», «Mis pedidos».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Pedidos», «Nuevo pedido», «Detalle de pedido», «Reporte de pedidos», «Mis pedidos» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-117 (actualizada) — Pre-pedido sin existencias visibles (P1)

- **Dado** un cliente con una reserva confirmada, **cuando** arma su pre-pedido, **entonces** ve nombre, precio y «+18», pero no la existencia; lo agotado sale en rojo con «No disponible».
- **Dado** que escribe más unidades de las disponibles, **entonces** la línea queda inválida y no se envía.

## Comportamiento por pantalla

### Pedidos (`pedidos/pedidos.html`)

Pedidos (spec 016 · HU-112): listado con búsqueda por número o cliente y filtros.

### Nuevo pedido (`pedidos/pedido-formulario.html`)

Crear o editar un pedido (spec 016 · HU-111, HU-113). ?id= edita (solo pendiente o en preparación). 409 sin existencia, ítem inactivo o alcohol a menor; 422 por campo (items[i].campo).

Errores de la API que la pantalla muestra al usuario:

- `409` — sin existencia, ítem inactivo o alcohol a menor
- `422` — por campo (items[i].campo

### Detalle de pedido (`pedidos/pedido-detalle.html`)

Detalle de pedido (spec 016 · HU-112, HU-114, HU-115; spec 017 · HU-121): ítems, historial, transiciones (409 existencia al entregar; 403 cancelar en preparación sin ser Administrador), asociar cliente (id o QR; 409 inactivo o alcohol a menor) y cobro (venta + advertencia de consumo mínimo).

Errores de la API que la pantalla muestra al usuario:

- `409` — existencia al entregar
- `403` — cancelar en preparación sin ser Administrador), asociar cliente (id o QR
- `409` — inactivo o alcohol a menor

### Reporte de pedidos (`pedidos/reporte-pedidos.html`)

Reporte de pedidos (spec 016 · HU-116): GET /reportes/pedidos.

### Mis pedidos (`cliente/mis-pedidos.html`)

Mis pedidos (cliente · spec 016 HU-118): pedidos propios con productos, total y estado. Nota: la API no da al rol Cliente un catálogo de productos (GET /productos → 403), por eso el pre-pedido se hace con el mesero; aquí solo se consultan.

Errores de la API que la pantalla muestra al usuario:

- `403` — ), por eso el pre-pedido se hace con el mesero

## Cambios 2026-12-05 (ajustes del equipo)

### Mis pedidos (`cliente/mis-pedidos.html`)

`ListaLineas` con `textoOpcion: textoItemCliente`, `deshabilitado: agotado` y `limiteDe: limiteItem`. La validez se marca con `setCustomValidity` (el JS no escribe `max`).

Errores de la API que la pantalla muestra al usuario:

- `409` — sin existencia al confirmar (lo revisa el backend igual)

## Estados de la interfaz (obligatorio en cada pantalla)

- Carga: bloque «Cargando…» de la molécula estado-carga (y `aria-busy` en la página).
- Vacío: mensaje propio de cada listado («No hay … para mostrar»).
- Error: bloque de error con «Reintentar»; 403 muestra «sin permiso», 401 lleva al login, red caída muestra «No se pudo conectar…».

## Requerimientos de interfaz

- **UI-016-01**: Cada pantalla es HTML estático; las filas, tarjetas y opciones se clonan de un `<template>` ya escrito.
- **UI-016-02**: El JavaScript solo rellena `textContent`, `value`, `src`, `href`, clases de estado, `hidden`, `disabled`, `checked` y `aria-*`.
- **UI-016-03**: Solo `src/services/*.js` llama a `fetch` (a través de `api.js`); el JWT vive en `sessionStorage` y nunca se escribe en el HTML ni en la consola.
- **UI-016-04**: Las opciones del menú y los botones se ocultan según los permisos de la sesión (`data-permiso`); el backend vuelve a verificar.
- **UI-016-05**: Los errores 409/422 se muestran junto al campo (`error.detalles[].campo`) o en el aviso del formulario.
- **UI-016-06**: Responsive de 360 a 1920 px, navegable con teclado y con etiquetas asociadas.

## Criterios de éxito

- Todas las pantallas cargan sin errores de consola ni parciales vacíos (revisión automática con Playwright).
- Los casos de éxito y error de la lista de pruebas de interfaz (`docs/pruebas-interfaz.md`) pasan.
- Las capturas de escritorio (1366 px) y celular (390 px) están en `docs/capturas/`.
