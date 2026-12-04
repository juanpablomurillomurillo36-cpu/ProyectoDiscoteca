# Especificación de interfaz: Integración con la API externa de Telegram

**Rama**: `021-integracion-telegram` (frontend) · **Creada**: 2026-12-04 · **Estado**: Implementada
**Spec del backend**: [`specs/021-integracion-telegram/spec.md`](../../../specs/021-integracion-telegram/spec.md) (fuente de las historias, reglas y contratos)
**Constitución**: `.specify/memory/constitution.md` v2.2.0 (Principio V y anexo de frontend)

> Esta spec describe solo la **interfaz**: qué pantallas cubren cada historia, cómo se ven los estados y cómo se muestran los errores de la API. Las reglas de negocio y los contratos viven en la spec del backend y no se repiten aquí.

## Aclaraciones (Clarifications)

### Sesión 2026-12-04

- P: ¿La spec de interfaz reemplaza a la del backend? → R: No. Va en `FRONTEND/specs/NNN-modulo`, paralela, y enlaza la del backend para reglas y contratos.
- P: ¿Qué puede hacer el JavaScript de la página? → R: Solo rellenar nodos ya maquetados (`textContent`, `value`, `src`, `href`, clases de estado, `hidden`, `disabled`, `checked`, `aria-*`) y clonar `<template>`; no construye componentes.
- P: ¿Dónde vive el token de sesión? → R: En `sessionStorage`; nunca en el HTML ni en la consola. Un 401 con token lleva al login con «Su sesión expiró».
- P: ¿Se prueba contra el bot real? → R: Sí, pero solo en lectura: no se cambia su perfil ni sus comandos, ni se envían mensajes a personas reales.

## Pantallas

| Pantalla | Archivo | Plantilla | Acceso |
|---|---|---|---|
| Bot de Telegram | `src/pages/telegram/administracion-bot.html` | panel | Sesión + permiso `telegram.administrar` |
| Mi perfil | `src/pages/cliente/mi-perfil.html` | panel | Sesión + permiso `clientes.perfil` |
| Mis notificaciones | `src/pages/cliente/mis-notificaciones.html` | panel | Sesión + permiso `clientes.perfil` |
| Detalle de cliente | `src/pages/clientes/cliente-detalle.html` | panel | Sesión + permiso `clientes.ver` |

## Historias cubiertas (User Scenarios)

### HU-146 — Consultar en vivo el estado del bot (P1)

- **Pantallas**: «Bot de Telegram».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Bot de Telegram» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

### HU-147 — Recibir un error claro cuando falla la API externa (P1)

- **Pantallas**: «Bot de Telegram».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Bot de Telegram» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-148 — No saturar ni bloquearse con la API externa (P2)

- **Pantallas**: ver nota.
- **Nota**: comportamiento del servidor sin pantalla propia; la interfaz solo muestra el mensaje de error que devuelve la API (p. ej. 429/503/504).

## Comportamiento por pantalla

### Bot de Telegram (`telegram/administracion-bot.html`)

Administración del bot de Telegram (spec 022 · HU-149..HU-154): perfil en vivo, comandos, pausa o reanudación de la recepción (polling), vínculos (desvincular y mensaje de prueba) y bitácora de envíos. La API es la única que habla con Telegram: 502/503/504 llegan como ErrorApi con su mensaje.

Errores de la API que la pantalla muestra al usuario:
- `502/503/504` — llegan como ErrorApi con su mensaje

### Mi perfil (`cliente/mi-perfil.html`)

Mi perfil (cliente · spec 007 HU-48, 009 HU-59, 018 HU-132b): datos de contacto editables, QR de ingreso dibujado en el lienzo, últimos ingresos y vínculo con Telegram. 422 correo o teléfono inválidos.

Errores de la API que la pantalla muestra al usuario:
- `422` — correo o teléfono inválidos

### Mis notificaciones (`cliente/mis-notificaciones.html`)

Mis notificaciones (cliente · spec 018 HU-132, HU-132b): suscripciones por tipo y vínculo con Telegram.

### Detalle de cliente (`clientes/cliente-detalle.html`)

Detalle de cliente (spec 007 · HU-43): datos, QR (generar nuevo, spec 009 HU-56), últimos ingresos, historial y enlace de Telegram para el cliente (spec 018 HU-132b).

## Estados de la interfaz (obligatorio en cada pantalla)

- Carga: bloque «Cargando…» de la molécula estado-carga (y `aria-busy` en la página).
- Vacío: mensaje propio de cada listado («No hay … para mostrar»).
- Error: bloque de error con «Reintentar»; 403 muestra «sin permiso», 401 lleva al login, red caída muestra «No se pudo conectar…».

## Requerimientos de interfaz

- **UI-021-01**: Cada pantalla es HTML estático; las filas, tarjetas y opciones se clonan de un `<template>` ya escrito.
- **UI-021-02**: El JavaScript solo rellena `textContent`, `value`, `src`, `href`, clases de estado, `hidden`, `disabled`, `checked` y `aria-*`.
- **UI-021-03**: Solo `src/services/*.js` llama a `fetch` (a través de `api.js`); el JWT vive en `sessionStorage` y nunca se escribe en el HTML ni en la consola.
- **UI-021-04**: Las opciones del menú y los botones se ocultan según los permisos de la sesión (`data-permiso`); el backend vuelve a verificar.
- **UI-021-05**: Los errores 409/422 se muestran junto al campo (`error.detalles[].campo`) o en el aviso del formulario.
- **UI-021-06**: Responsive de 360 a 1920 px, navegable con teclado y con etiquetas asociadas.

## Criterios de éxito

- Todas las pantallas cargan sin errores de consola ni parciales vacíos (revisión automática con Playwright).
- Los casos de éxito y error de la lista de pruebas de interfaz (`docs/pruebas-interfaz.md`) pasan.
- Las capturas de escritorio (1366 px) y celular (390 px) están en `docs/capturas/`.
