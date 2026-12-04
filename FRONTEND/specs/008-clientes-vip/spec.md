# Especificación de interfaz: Clientes VIP

**Rama**: `008-clientes-vip` (frontend) · **Creada**: 2026-12-04 · **Estado**: Implementada
**Spec del backend**: [`specs/008-clientes-vip/spec.md`](../../../specs/008-clientes-vip/spec.md) (fuente de las historias, reglas y contratos)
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
| Clientes VIP | `src/pages/vip/clientes-vip.html` | panel | Sesión + permiso `clientes_vip.ver` |
| Detalle VIP | `src/pages/vip/cliente-vip-detalle.html` | panel | Sesión + permiso `clientes_vip.ver` |
| Niveles VIP | `src/pages/vip/niveles-vip.html` | panel | Sesión + permiso `clientes_vip.ver` |
| Reporte VIP | `src/pages/vip/reporte-vip.html` | panel | Sesión + permiso `clientes_vip.reporte` |

## Historias cubiertas (User Scenarios)

### HU-49 — Registrar un cliente VIP (P1)

- **Pantallas**: «Clientes VIP».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Clientes VIP» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-50 — Consultar clientes VIP (P2)

- **Pantallas**: «Clientes VIP», «Detalle VIP».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Clientes VIP», «Detalle VIP» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

### HU-51 — Actualizar un cliente VIP (P2)

- **Pantallas**: «Clientes VIP».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Clientes VIP» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-52 — Cambiar el estado de un cliente VIP (P2)

- **Pantallas**: «Clientes VIP».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Clientes VIP» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-53 — Generar el reporte de clientes VIP (P3)

- **Pantallas**: «Reporte VIP».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Reporte VIP» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

### HU-54 — Configurar los niveles y beneficios VIP (P2)

- **Pantallas**: «Niveles VIP».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Niveles VIP» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

## Comportamiento por pantalla

### Clientes VIP (`vip/clientes-vip.html`)

Clientes VIP (spec 008 · HU-49..HU-52). Alta sobre un cliente existente, edición de nivel y vigencia, inactivación con motivo obligatorio. 409 ya es VIP o cliente inactivo; 422 fechas.

Errores de la API que la pantalla muestra al usuario:
- `409` — ya es VIP o cliente inactivo
- `422` — fechas

### Detalle VIP (`vip/cliente-vip-detalle.html`)

Detalle VIP (spec 008 · HU-50): beneficios, interacciones (ingresos, reservas, consumos) y soportes.

### Niveles VIP (`vip/niveles-vip.html`)

Niveles VIP (spec 008 · HU-54). 409 al inactivar un nivel con VIP activos.

Errores de la API que la pantalla muestra al usuario:
- `409` — al inactivar un nivel con VIP activos

### Reporte VIP (`vip/reporte-vip.html`)

Reporte VIP (spec 008 · HU-53): GET /reportes/clientes-vip.

## Estados de la interfaz (obligatorio en cada pantalla)

- Carga: bloque «Cargando…» de la molécula estado-carga (y `aria-busy` en la página).
- Vacío: mensaje propio de cada listado («No hay … para mostrar»).
- Error: bloque de error con «Reintentar»; 403 muestra «sin permiso», 401 lleva al login, red caída muestra «No se pudo conectar…».

## Requerimientos de interfaz

- **UI-008-01**: Cada pantalla es HTML estático; las filas, tarjetas y opciones se clonan de un `<template>` ya escrito.
- **UI-008-02**: El JavaScript solo rellena `textContent`, `value`, `src`, `href`, clases de estado, `hidden`, `disabled`, `checked` y `aria-*`.
- **UI-008-03**: Solo `src/services/*.js` llama a `fetch` (a través de `api.js`); el JWT vive en `sessionStorage` y nunca se escribe en el HTML ni en la consola.
- **UI-008-04**: Las opciones del menú y los botones se ocultan según los permisos de la sesión (`data-permiso`); el backend vuelve a verificar.
- **UI-008-05**: Los errores 409/422 se muestran junto al campo (`error.detalles[].campo`) o en el aviso del formulario.
- **UI-008-06**: Responsive de 360 a 1920 px, navegable con teclado y con etiquetas asociadas.

## Criterios de éxito

- Todas las pantallas cargan sin errores de consola ni parciales vacíos (revisión automática con Playwright).
- Los casos de éxito y error de la lista de pruebas de interfaz (`docs/pruebas-interfaz.md`) pasan.
- Las capturas de escritorio (1366 px) y celular (390 px) están en `docs/capturas/`.
