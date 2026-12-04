# Especificación de interfaz: Administración del bot de Telegram desde la aplicación

**Rama**: `022-administracion-telegram` (frontend) · **Creada**: 2026-12-04 · **Estado**: Implementada
**Spec del backend**: [`specs/022-administracion-telegram/spec.md`](../../../specs/022-administracion-telegram/spec.md) (fuente de las historias, reglas y contratos)
**Constitución**: `.specify/memory/constitution.md` v2.2.0 (Principio V y anexo de frontend)

> Esta spec describe solo la **interfaz**: qué pantallas cubren cada historia, cómo se ven los estados y cómo se muestran los errores de la API. Las reglas de negocio y los contratos viven en la spec del backend y no se repiten aquí.

## Aclaraciones (Clarifications)

### Sesión 2026-12-04

- P: ¿La spec de interfaz reemplaza a la del backend? → R: No. Va en `FRONTEND/specs/NNN-modulo`, paralela, y enlaza la del backend para reglas y contratos.
- P: ¿Qué puede hacer el JavaScript de la página? → R: Solo rellenar nodos ya maquetados (`textContent`, `value`, `src`, `href`, clases de estado, `hidden`, `disabled`, `checked`, `aria-*`) y clonar `<template>`; no construye componentes.
- P: ¿Dónde vive el token de sesión? → R: En `sessionStorage`; nunca en el HTML ni en la consola. Un 401 con token lleva al login con «Su sesión expiró».
- P: ¿Se prueba contra el bot real? → R: Sí, pero solo en lectura: no se cambia su perfil ni sus comandos, ni se pausa la recepción, ni se envían mensajes a personas reales.
- P: ¿El historial de envíos muestra otros canales? → R: No: la pantalla consulta `/telegram/envios`, que solo devuelve envíos por Telegram; por eso el filtro de canal no ofrece «Todos».

## Pantallas

| Pantalla | Archivo | Plantilla | Acceso |
|---|---|---|---|
| Bot de Telegram | `src/pages/telegram/administracion-bot.html` | panel | Sesión + permiso `telegram.administrar` |

## Historias cubiertas (User Scenarios)

### HU-149 — Consultar y editar el perfil del bot (P1)

- **Pantallas**: «Bot de Telegram».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Bot de Telegram» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

### HU-150 — Definir los comandos del bot (P1)

- **Pantallas**: «Bot de Telegram».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Bot de Telegram» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-151 — Administrar los vínculos de todos los titulares (P1)

- **Pantallas**: «Bot de Telegram».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Bot de Telegram» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-152 — Activar o detener la recepción de mensajes (P2)

- **Pantallas**: «Bot de Telegram».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Bot de Telegram» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-153 — Enviar un mensaje de prueba (P2)

- **Pantallas**: «Bot de Telegram».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Bot de Telegram» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-154 — Historial de envíos por Telegram (P2)

- **Pantallas**: «Bot de Telegram».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Bot de Telegram» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

## Comportamiento por pantalla

### Bot de Telegram (`telegram/administracion-bot.html`)

Administración del bot de Telegram (spec 022 · HU-149..HU-154): perfil en vivo, comandos, pausa o reanudación de la recepción (polling), vínculos (desvincular y mensaje de prueba) y bitácora de envíos. La API es la única que habla con Telegram: 502/503/504 llegan como ErrorApi con su mensaje.

Errores de la API que la pantalla muestra al usuario:
- `502/503/504` — llegan como ErrorApi con su mensaje

## Estados de la interfaz (obligatorio en cada pantalla)

- Carga: bloque «Cargando…» de la molécula estado-carga (y `aria-busy` en la página).
- Vacío: mensaje propio de cada listado («No hay … para mostrar»).
- Error: bloque de error con «Reintentar»; 403 muestra «sin permiso», 401 lleva al login, red caída muestra «No se pudo conectar…».

## Requerimientos de interfaz

- **UI-022-01**: Cada pantalla es HTML estático; las filas, tarjetas y opciones se clonan de un `<template>` ya escrito.
- **UI-022-02**: El JavaScript solo rellena `textContent`, `value`, `src`, `href`, clases de estado, `hidden`, `disabled`, `checked` y `aria-*`.
- **UI-022-03**: Solo `src/services/*.js` llama a `fetch` (a través de `api.js`); el JWT vive en `sessionStorage` y nunca se escribe en el HTML ni en la consola.
- **UI-022-04**: Las opciones del menú y los botones se ocultan según los permisos de la sesión (`data-permiso`); el backend vuelve a verificar.
- **UI-022-05**: Los errores 409/422 se muestran junto al campo (`error.detalles[].campo`) o en el aviso del formulario.
- **UI-022-06**: Responsive de 360 a 1920 px, navegable con teclado y con etiquetas asociadas.

## Criterios de éxito

- Todas las pantallas cargan sin errores de consola ni parciales vacíos (revisión automática con Playwright).
- Los casos de éxito y error de la lista de pruebas de interfaz (`docs/pruebas-interfaz.md`) pasan.
- Las capturas de escritorio (1366 px) y celular (390 px) están en `docs/capturas/`.
