# Especificación de interfaz: Gestión de acceso

**Rama**: `003-gestion-acceso` (frontend) · **Creada**: 2026-12-04 · **Estado**: Implementada · actualizada 2026-12-05
**Spec del backend**: [`specs/003-gestion-acceso/spec.md`](../../../specs/003-gestion-acceso/spec.md) (fuente de las historias, reglas y contratos)
**Constitución**: `.specify/memory/constitution.md` v2.2.0 (Principio V y anexo de frontend)

> Esta spec describe solo la **interfaz**: qué pantallas cubren cada historia, cómo se ven los estados y cómo se muestran los errores de la API. Las reglas de negocio y los contratos viven en la spec del backend y no se repiten aquí.

## Aclaraciones (Clarifications)

### Sesión 2026-12-04

- P: ¿La spec de interfaz reemplaza a la del backend? → R: No. Va en `FRONTEND/specs/NNN-modulo`, paralela, y enlaza la del backend para reglas y contratos.
- P: ¿Qué puede hacer el JavaScript de la página? → R: Solo rellenar nodos ya maquetados (`textContent`, `value`, `src`, `href`, clases de estado, `hidden`, `disabled`, `checked`, `aria-*`) y clonar `<template>`; no construye componentes.
- P: ¿Dónde vive el token de sesión? → R: En `sessionStorage`; nunca en el HTML ni en la consola. Un 401 con token lleva al login con «Su sesión expiró».

### Sesión 2026-12-05

- P: ¿El inicio muestra el estado del sistema? → R: No. Se quitó la tarjeta «Estado del sistema»; si el sistema no carga, la plantilla muestra solo el código del motivo.
- P: ¿Mi cuenta lista lo que puede hacer? → R: No. Se quitó la sección «Lo que puede hacer» y la fila con el total de permisos; quedan los datos de la sesión y el vínculo con Telegram.
- P: ¿Qué rol recibe quien se registra en la página web? → R: Siempre el rol Cliente (lo asigna el backend).

## Pantallas

| Pantalla | Archivo | Plantilla | Acceso |
|---|---|---|---|
| Iniciar sesión | `src/pages/acceso/login.html` | autenticacion | Pública (sin sesión) |
| Recuperar contraseña | `src/pages/acceso/recuperar.html` | autenticacion | Pública (sin sesión) |
| Nueva contraseña | `src/pages/acceso/restablecer.html` | autenticacion | Pública (sin sesión) |
| Bitácora de accesos | `src/pages/acceso/bitacora.html` | panel | Sesión + permiso `accesos.ver` |
| Acceso denegado | `src/pages/acceso/acceso-denegado.html` | panel | Sesión iniciada |
| Inicio | `src/pages/panel/inicio.html` | panel | Sesión iniciada |
| Mi cuenta | `src/pages/panel/mi-cuenta.html` | panel | Sesión iniciada |

## Historias cubiertas (User Scenarios)

### HU-15 — Iniciar sesión (P1)

- **Pantallas**: «Iniciar sesión», «Mi cuenta».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Iniciar sesión», «Mi cuenta» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-16 — Recuperar la contraseña (P1)

- **Pantallas**: «Recuperar contraseña».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Recuperar contraseña» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-17 — Restablecer la contraseña (P1)

- **Pantallas**: «Nueva contraseña».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Nueva contraseña» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-18 — Cerrar sesión (P1)

- **Pantallas**: «Iniciar sesión», «Mi cuenta».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Iniciar sesión», «Mi cuenta» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-19 — Consultar la bitácora de accesos (P3)

- **Pantallas**: «Bitácora de accesos».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Bitácora de accesos» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

## Comportamiento por pantalla

### Iniciar sesión (`acceso/login.html`)

Login (spec 003, HU-14). POST /auth/login → guarda el JWT en sessionStorage y lleva a la pantalla inicial del rol (o a ?volver= si venía de una página protegida). Errores: 422 campos vacíos, 401 credenciales, 403 usuario inactivo/bloqueado, 0 sin conexión.

Errores de la API que la pantalla muestra al usuario:

- `422` — campos vacíos
- `401` — credenciales
- `403` — usuario inactivo/bloqueado, 0 sin conexión

### Recuperar contraseña (`acceso/recuperar.html`)

Recuperar contraseña (spec 003 · HU-16): POST /auth/recuperar (pública). Por seguridad la respuesta es la misma exista o no la cuenta; el correo trae un enlace de un solo uso a restablecer.html.

### Nueva contraseña (`acceso/restablecer.html`)

Restablecer contraseña (spec 003 · HU-17): POST /auth/restablecer con el token del enlace. 422 contraseña débil o que no coincide; 400/422 enlace vencido, usado o inválido.

Errores de la API que la pantalla muestra al usuario:

- `422` — contraseña débil o que no coincide
- `400/422` — enlace vencido, usado o inválido

### Bitácora de accesos (`acceso/bitacora.html`)

Bitácora de accesos (spec 003 · HU-19): GET /auth/accesos con filtros y paginación.

### Acceso denegado (`acceso/acceso-denegado.html`)

Pantalla 403: se muestra cuando el rol no tiene el permiso de la página pedida.

Errores de la API que la pantalla muestra al usuario:

- `403` — se muestra cuando el rol no tiene el permiso de la página pedida

### Inicio (`panel/inicio.html`)

Inicio del panel (tablero). Cada tarjeta se consulta solo si el rol tiene su permiso (las que no, ya quedaron ocultas por data-permiso). Un fallo marca la tarjeta con "—".

### Mi cuenta (`panel/mi-cuenta.html`)

Mi cuenta (personal): datos de la sesión (GET /auth/sesion), permisos y vínculo con Telegram.

## Cambios 2026-12-05 (ajustes del equipo)

### Inicio (`panel/inicio.html`)

Solo las tarjetas de ocupación, reservas pendientes, alertas de stock y ventas, la tabla de reservas por confirmar y los accesos rápidos.

### Mi cuenta (`panel/mi-cuenta.html`)

Datos de la sesión (`GET /auth/sesion`) y vínculo con Telegram.

## Estados de la interfaz (obligatorio en cada pantalla)

- Carga: bloque «Cargando…» de la molécula estado-carga (y `aria-busy` en la página).
- Vacío: mensaje propio de cada listado («No hay … para mostrar»).
- Error: bloque de error con «Reintentar»; 403 muestra «sin permiso», 401 lleva al login, red caída muestra «No se pudo conectar…».

## Requerimientos de interfaz

- **UI-003-01**: Cada pantalla es HTML estático; las filas, tarjetas y opciones se clonan de un `<template>` ya escrito.
- **UI-003-02**: El JavaScript solo rellena `textContent`, `value`, `src`, `href`, clases de estado, `hidden`, `disabled`, `checked` y `aria-*`.
- **UI-003-03**: Solo `src/services/*.js` llama a `fetch` (a través de `api.js`); el JWT vive en `sessionStorage` y nunca se escribe en el HTML ni en la consola.
- **UI-003-04**: Las opciones del menú y los botones se ocultan según los permisos de la sesión (`data-permiso`); el backend vuelve a verificar.
- **UI-003-05**: Los errores 409/422 se muestran junto al campo (`error.detalles[].campo`) o en el aviso del formulario.
- **UI-003-06**: Responsive de 360 a 1920 px, navegable con teclado y con etiquetas asociadas.

## Criterios de éxito

- Todas las pantallas cargan sin errores de consola ni parciales vacíos (revisión automática con Playwright).
- Los casos de éxito y error de la lista de pruebas de interfaz (`docs/pruebas-interfaz.md`) pasan.
- Las capturas de escritorio (1366 px) y celular (390 px) están en `docs/capturas/`.
