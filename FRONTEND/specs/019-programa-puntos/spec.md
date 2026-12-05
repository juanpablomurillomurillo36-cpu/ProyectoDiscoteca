# Especificación de interfaz: Programa de puntos

**Rama**: `019-programa-puntos` (frontend) · **Creada**: 2026-12-04 · **Estado**: Implementada · actualizada 2026-12-05
**Spec del backend**: [`specs/019-programa-puntos/spec.md`](../../../specs/019-programa-puntos/spec.md) (fuente de las historias, reglas y contratos)
**Constitución**: `.specify/memory/constitution.md` v2.2.0 (Principio V y anexo de frontend)

> Esta spec describe solo la **interfaz**: qué pantallas cubren cada historia, cómo se ven los estados y cómo se muestran los errores de la API. Las reglas de negocio y los contratos viven en la spec del backend y no se repiten aquí.

## Aclaraciones (Clarifications)

### Sesión 2026-12-04

- P: ¿La spec de interfaz reemplaza a la del backend? → R: No. Va en `FRONTEND/specs/NNN-modulo`, paralela, y enlaza la del backend para reglas y contratos.
- P: ¿Qué puede hacer el JavaScript de la página? → R: Solo rellenar nodos ya maquetados (`textContent`, `value`, `src`, `href`, clases de estado, `hidden`, `disabled`, `checked`, `aria-*`) y clonar `<template>`; no construye componentes.
- P: ¿Dónde vive el token de sesión? → R: En `sessionStorage`; nunca en el HTML ni en la consola. Un 401 con token lleva al login con «Su sesión expiró».
- P: ¿Cómo se valida el valor de reglas y recompensas? → R: Con `step="1"` y validación en `preparar` antes de enviar; la API repite la validación.

### Sesión 2026-12-05

- P: ¿Qué ve el cliente en «Mis puntos»? → R: Su saldo y la lista de recompensas que ya puede canjear con ese saldo; sin barras de avance.
- P: ¿Quién define las recompensas y su costo? → R: El administrador, en Puntos › Recompensas.

## Pantallas

| Pantalla | Archivo | Plantilla | Acceso |
|---|---|---|---|
| Puntos de clientes | `src/pages/puntos/puntos-clientes.html` | panel | Sesión + permiso `programa_puntos.consultar` |
| Recompensas | `src/pages/puntos/recompensas.html` | panel | Sesión + permiso `programa_puntos.recompensas|programa_puntos.canjes` |
| Reglas de puntos | `src/pages/puntos/reglas.html` | panel | Sesión + permiso `programa_puntos.reglas` |
| Reporte de puntos | `src/pages/puntos/reporte-puntos.html` | panel | Sesión + permiso `programa_puntos.reporte` |
| Mis puntos | `src/pages/cliente/mis-puntos.html` | panel | Sesión + permiso `clientes.perfil` |

## Historias cubiertas (User Scenarios)

### HU-133 — Configurar las reglas de acumulación de puntos (P2)

- **Pantallas**: «Reglas de puntos».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Reglas de puntos» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-134 — Configurar las recompensas (P2)

- **Pantallas**: «Recompensas».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Recompensas» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-135 — Consultar el saldo de puntos de un cliente (P2)

- **Pantallas**: «Puntos de clientes».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Puntos de clientes» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

### HU-136 — Acumular puntos por consumo e ingreso (P1)

- **Pantallas**: «Puntos de clientes», «Reglas de puntos», «Reporte de puntos», «Mis puntos».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Puntos de clientes», «Reglas de puntos», «Reporte de puntos», «Mis puntos» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-137 — Canjear puntos (P1)

- **Pantallas**: «Puntos de clientes».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Puntos de clientes» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-138 — Generar el reporte del programa de puntos (P3)

- **Pantallas**: «Reporte de puntos».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Reporte de puntos» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

### HU-139 — Consultar mis puntos y recompensas (P2)

- **Pantallas**: «Mis puntos».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Mis puntos» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

### HU-139 (actualizada) — Ver lo que puedo canjear (P2)

- **Dado** un cliente con saldo, **cuando** abre «Mis puntos», **entonces** ve su saldo y solo las recompensas que alcanza, con su costo en puntos.

## Comportamiento por pantalla

### Puntos de clientes (`puntos/puntos-clientes.html`)

Puntos de clientes (spec 019 · HU-135, HU-137): búsqueda por nombre, documento o token QR («Cliente no encontrado»), saldo con nivel VIP, movimientos filtrables y canje de recompensas con comprobante C-000001. 409 saldo insuficiente, recompensa no disponible o cliente inactivo.

Errores de la API que la pantalla muestra al usuario:

- `409` — saldo insuficiente, recompensa no disponible o cliente inactivo

### Recompensas (`puntos/recompensas.html`)

Recompensas (spec 019 · HU-134): catálogo canjeable. 422 coherencia por tipo (producto gratis exige producto; descuento exige valor); 409 nombre repetido. Activar/inactivar con PUT { estado }.

Errores de la API que la pantalla muestra al usuario:

- `422` — coherencia por tipo (producto gratis exige producto
- `409` — nombre repetido

### Reglas de puntos (`puntos/reglas.html`)

Reglas de puntos (spec 019 · HU-133): por valor, producto, servicio o ingreso. 409 ya hay una regla activa de ese tipo (o del mismo producto/servicio); 422 datos. Al editar solo cambian valorBase, puntos y estado.

Errores de la API que la pantalla muestra al usuario:

- `409` — ya hay una regla activa de ese tipo (o del mismo producto/servicio
- `422` — datos

### Reporte de puntos (`puntos/reporte-puntos.html`)

Reporte del programa de puntos (spec 019 · HU-138): GET /reportes/puntos.

### Mis puntos (`cliente/mis-puntos.html`)

Mis puntos (cliente · spec 019 HU-139): saldo, recompensas con cuánto falta y movimientos.

## Cambios 2026-12-05 (ajustes del equipo)

### Mis puntos (`cliente/mis-puntos.html`)

La sección «Puede canjear» lista las recompensas con `alcanzable`; si no hay, dice «Con su saldo actual todavía no alcanza ninguna recompensa».

## Estados de la interfaz (obligatorio en cada pantalla)

- Carga: bloque «Cargando…» de la molécula estado-carga (y `aria-busy` en la página).
- Vacío: mensaje propio de cada listado («No hay … para mostrar»).
- Error: bloque de error con «Reintentar»; 403 muestra «sin permiso», 401 lleva al login, red caída muestra «No se pudo conectar…».

## Requerimientos de interfaz

- **UI-019-01**: Cada pantalla es HTML estático; las filas, tarjetas y opciones se clonan de un `<template>` ya escrito.
- **UI-019-02**: El JavaScript solo rellena `textContent`, `value`, `src`, `href`, clases de estado, `hidden`, `disabled`, `checked` y `aria-*`.
- **UI-019-03**: Solo `src/services/*.js` llama a `fetch` (a través de `api.js`); el JWT vive en `sessionStorage` y nunca se escribe en el HTML ni en la consola.
- **UI-019-04**: Las opciones del menú y los botones se ocultan según los permisos de la sesión (`data-permiso`); el backend vuelve a verificar.
- **UI-019-05**: Los errores 409/422 se muestran junto al campo (`error.detalles[].campo`) o en el aviso del formulario.
- **UI-019-06**: Responsive de 360 a 1920 px, navegable con teclado y con etiquetas asociadas.

## Criterios de éxito

- Todas las pantallas cargan sin errores de consola ni parciales vacíos (revisión automática con Playwright).
- Los casos de éxito y error de la lista de pruebas de interfaz (`docs/pruebas-interfaz.md`) pasan.
- Las capturas de escritorio (1366 px) y celular (390 px) están en `docs/capturas/`.
