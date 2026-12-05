# Especificación de interfaz: Roles y permisos

**Rama**: `001-roles-permisos` (frontend) · **Creada**: 2026-12-04 · **Estado**: Implementada · actualizada 2026-12-05
**Spec del backend**: [`specs/001-roles-permisos/spec.md`](../../../specs/001-roles-permisos/spec.md) (fuente de las historias, reglas y contratos)
**Constitución**: `.specify/memory/constitution.md` v2.2.0 (Principio V y anexo de frontend)

> Esta spec describe solo la **interfaz**: qué pantallas cubren cada historia, cómo se ven los estados y cómo se muestran los errores de la API. Las reglas de negocio y los contratos viven en la spec del backend y no se repiten aquí.

## Aclaraciones (Clarifications)

### Sesión 2026-12-04

- P: ¿La spec de interfaz reemplaza a la del backend? → R: No. Va en `FRONTEND/specs/NNN-modulo`, paralela, y enlaza la del backend para reglas y contratos.
- P: ¿Qué puede hacer el JavaScript de la página? → R: Solo rellenar nodos ya maquetados (`textContent`, `value`, `src`, `href`, clases de estado, `hidden`, `disabled`, `checked`, `aria-*`) y clonar `<template>`; no construye componentes.
- P: ¿Dónde vive el token de sesión? → R: En `sessionStorage`; nunca en el HTML ni en la consola. Un 401 con token lleva al login con «Su sesión expiró».

### Sesión 2026-12-05

- P: ¿Qué es un permiso que crea el administrador? → R: Un **paquete de acciones**: elige de una lista todas las acciones del sistema (`modulo.accion`, las que revisa el backend), agrupadas por módulo, y el permiso concede exactamente esas acciones. No se eligen pantallas.
- P: ¿Se puede editar un permiso? → R: Sí, los paquetes (`PUT /permisos/:id`, acción `permisos.editar`). Las acciones del sistema no se editan (409).
- P: ¿Cómo se eligen los permisos de un rol nuevo? → R: Con la misma lista de casillas (organismo `selector-acciones`), que antes era un `<select multiple>` que no funcionaba bien.

## Pantallas

| Pantalla | Archivo | Plantilla | Acceso |
|---|---|---|---|
| Roles | `src/pages/roles/roles.html` | panel | Sesión + permiso `roles.ver` |
| Permisos | `src/pages/roles/permisos.html` | panel | Sesión + permiso `permisos.ver` |
| Permisos del rol | `src/pages/roles/rol-permisos.html` | panel | Sesión + permiso `roles.ver` |

## Historias cubiertas (User Scenarios)

### HU-01 — Registrar un rol (P1)

- **Pantallas**: «Roles».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Roles» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-02 — Consultar un rol (P2)

- **Pantallas**: «Roles».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Roles» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

### HU-03 — Actualizar un rol (P1)

- **Pantallas**: «Roles».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Roles» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-04 — Cambiar el estado de un rol (P1)

- **Pantallas**: «Roles».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Roles» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-05 — Listar roles (P2)

- **Pantallas**: «Roles».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Roles» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

### HU-06 — Registrar un permiso (P2)

- **Pantallas**: «Permisos».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Permisos» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-07 — Consultar los permisos de cada rol (P2)

- **Pantallas**: «Permisos del rol».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Permisos del rol» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

### HU-08 — Cambiar el estado de un permiso (P3)

- **Pantallas**: «Permisos».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Permisos» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-09 — Asociar permisos a un rol (P1)

- **Pantallas**: «Permisos del rol».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Permisos del rol» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-06 (actualizada) — Registrar un permiso como paquete de acciones (P2)

- **Dado** el Administrador en «Permisos», **cuando** presiona «Nuevo permiso», escribe un nombre y marca acciones de varios módulos, **entonces** se crea el permiso y el rol que lo tenga puede hacer exactamente esas acciones.
- **Dado** que no marca ninguna acción, **entonces** el aviso del formulario indica que debe elegir al menos una y no se pierde lo escrito.
- **Dado** un paquete existente, **cuando** presiona «Editar», **entonces** ve sus acciones marcadas y puede cambiarlas.

## Comportamiento por pantalla

### Roles (`roles/roles.html`)

Roles (spec 001 · HU-01..HU-05). Lista con filtros, crear/editar en diálogo, activar/inactivar con confirmación. Errores 409 (nombre duplicado, rol base, usuarios activos) y 422 se muestran junto al campo o en la notificación.

Errores de la API que la pantalla muestra al usuario:

- `409` — nombre duplicado, rol base, usuarios activos
- `422` — se muestran junto al campo o en la notificación

### Permisos (`roles/permisos.html`)

Permisos (spec 001 · HU-06, HU-08). Filtro por módulo (GET /permisos/modulos), registro y activación/inactivación (solo Administrador; 409 si está asignado a un rol).

Errores de la API que la pantalla muestra al usuario:

- `409` — si está asignado a un rol

### Permisos del rol (`roles/rol-permisos.html`)

Matriz de permisos de un rol (spec 001 · HU-07, HU-09). GET /roles/:id/permisos pinta los módulos (clonados del <template>) y PUT /roles/:id/permisos guarda los marcados. Sin roles.asignar_permisos la matriz es de solo lectura.

## Cambios 2026-12-05 (ajustes del equipo)

### Permisos (`roles/permisos.html`)

Filtro por tipo (acción o permiso creado) y columna de tipo. «Nuevo permiso» abre un diálogo ancho con nombre libre, descripción y el selector de acciones (búsqueda, total marcado y *Todas / Ninguna* por módulo). Las acciones se cargan una vez con `GET /permisos?tipo=accion&estado=activo`. «Editar» solo aparece en los paquetes y trae el vigente con `GET /permisos/:id`.

Errores de la API que la pantalla muestra al usuario:

- `422` — nombre fuera de 3–60 caracteres o sin acciones (en el aviso del formulario)
- `409` — editar una acción del sistema o inactivar una acción que usa algún paquete

### Roles (`roles/roles.html`)

«Permisos iniciales» usa el selector de acciones; `preparar` envía `permisos` como números.

## Estados de la interfaz (obligatorio en cada pantalla)

- Carga: bloque «Cargando…» de la molécula estado-carga (y `aria-busy` en la página).
- Vacío: mensaje propio de cada listado («No hay … para mostrar»).
- Error: bloque de error con «Reintentar»; 403 muestra «sin permiso», 401 lleva al login, red caída muestra «No se pudo conectar…».

## Requerimientos de interfaz

- **UI-001-01**: Cada pantalla es HTML estático; las filas, tarjetas y opciones se clonan de un `<template>` ya escrito.
- **UI-001-02**: El JavaScript solo rellena `textContent`, `value`, `src`, `href`, clases de estado, `hidden`, `disabled`, `checked` y `aria-*`.
- **UI-001-03**: Solo `src/services/*.js` llama a `fetch` (a través de `api.js`); el JWT vive en `sessionStorage` y nunca se escribe en el HTML ni en la consola.
- **UI-001-04**: Las opciones del menú y los botones se ocultan según los permisos de la sesión (`data-permiso`); el backend vuelve a verificar.
- **UI-001-05**: Los errores 409/422 se muestran junto al campo (`error.detalles[].campo`) o en el aviso del formulario.
- **UI-001-06**: Responsive de 360 a 1920 px, navegable con teclado y con etiquetas asociadas.

## Criterios de éxito

- Todas las pantallas cargan sin errores de consola ni parciales vacíos (revisión automática con Playwright).
- Los casos de éxito y error de la lista de pruebas de interfaz (`docs/pruebas-interfaz.md`) pasan.
- Las capturas de escritorio (1366 px) y celular (390 px) están en `docs/capturas/`.
