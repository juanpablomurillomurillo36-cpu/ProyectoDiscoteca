# Especificación de interfaz: Eventos y fichas técnicas

**Rama**: `014-eventos` (frontend) · **Creada**: 2026-12-04 · **Estado**: Implementada · actualizada 2026-12-05
**Spec del backend**: [`specs/014-eventos/spec.md`](../../../specs/014-eventos/spec.md) (fuente de las historias, reglas y contratos)
**Constitución**: `.specify/memory/constitution.md` v2.2.0 (Principio V y anexo de frontend)

> Esta spec describe solo la **interfaz**: qué pantallas cubren cada historia, cómo se ven los estados y cómo se muestran los errores de la API. Las reglas de negocio y los contratos viven en la spec del backend y no se repiten aquí.

## Aclaraciones (Clarifications)

### Sesión 2026-12-04

- P: ¿La spec de interfaz reemplaza a la del backend? → R: No. Va en `FRONTEND/specs/NNN-modulo`, paralela, y enlaza la del backend para reglas y contratos.
- P: ¿Qué puede hacer el JavaScript de la página? → R: Solo rellenar nodos ya maquetados (`textContent`, `value`, `src`, `href`, clases de estado, `hidden`, `disabled`, `checked`, `aria-*`) y clonar `<template>`; no construye componentes.
- P: ¿Dónde vive el token de sesión? → R: En `sessionStorage`; nunca en el HTML ni en la consola. Un 401 con token lleva al login con «Su sesión expiró».

### Sesión 2026-12-05

- P: ¿El evento lleva ubicación? → R: No: siempre es la discoteca. Se quitó del formulario y del detalle; la cartelera muestra la temática en su lugar.
- P: ¿Cómo se indica el tipo de fiesta? → R: Con la temática de la ficha técnica (p. ej. salsa, halloween): se elige del catálogo o se escribe una nueva.
- P: ¿Dónde se registra la ficha técnica? → R: En el mismo formulario «Nuevo evento»: temática, invitados, observaciones y servicios. Se envía como `fichaTecnica` en `POST /eventos` y su franja es el horario del evento. Si la ficha tiene errores, el evento no se crea. «Fichas técnicas» ya no tiene un alta aparte (solo para eventos antiguos sin ficha, desde su detalle).

## Pantallas

| Pantalla | Archivo | Plantilla | Acceso |
|---|---|---|---|
| Eventos | `src/pages/eventos/eventos.html` | panel | Sesión + permiso `eventos.ver` |
| Detalle de evento | `src/pages/eventos/evento-detalle.html` | panel | Sesión + permiso `eventos.ver` |
| Fichas técnicas | `src/pages/eventos/fichas-tecnicas.html` | panel | Sesión + permiso `fichas_tecnicas.ver` |
| Ficha técnica | `src/pages/eventos/ficha-detalle.html` | panel | Sesión + permiso `fichas_tecnicas.ver` |
| Temáticas | `src/pages/eventos/tematicas.html` | panel | Sesión + permiso `fichas_tecnicas.ver` |
| Reporte de eventos | `src/pages/eventos/reporte-eventos.html` | panel | Sesión + permiso `eventos.reporte|fichas_tecnicas.reporte` |
| Mis fiestas privadas | `src/pages/cliente/mis-eventos.html` | panel | Sesión + permiso `eventos.propios` |
| Ibiza Night Club | `src/pages/publico/inicio.html` | publica | Pública (sin sesión) |

## Historias cubiertas (User Scenarios)

### HU-89 — Registrar un evento (P1)

- **Pantallas**: «Eventos».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Eventos» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-90 — Consultar eventos (P1)

- **Pantallas**: «Eventos», «Detalle de evento».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Eventos», «Detalle de evento» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

### HU-91 — Actualizar un evento (P1)

- **Pantallas**: «Eventos».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Eventos» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-92 — Cambiar el estado de un evento (P1)

- **Pantallas**: «Detalle de evento».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Detalle de evento» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-93 — Generar el reporte de eventos (P2)

- **Pantallas**: «Detalle de evento», «Reporte de eventos».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Detalle de evento», «Reporte de eventos» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

### HU-94 — Registrar la ficha técnica de un evento (P1)

- **Pantallas**: «Fichas técnicas», «Temáticas».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Fichas técnicas», «Temáticas» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-95 — Consultar fichas técnicas (P1)

- **Pantallas**: «Fichas técnicas», «Ficha técnica».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Fichas técnicas», «Ficha técnica» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

### HU-96 — Actualizar una ficha técnica (P1)

- **Pantallas**: «Fichas técnicas».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Fichas técnicas» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-97 — Cambiar el estado de una ficha técnica (P2)

- **Pantallas**: «Ficha técnica».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Ficha técnica» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-98 — Generar el reporte de fichas técnicas por temática (P2)

- **Pantallas**: «Reporte de eventos».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Reporte de eventos» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

### HU-89/HU-94 (actualizadas) — Evento y ficha técnica en un solo formulario (P1)

- **Dado** el personal en «Eventos», **cuando** crea «Noche de salsa» con temática «Salsa», 120 invitados y un servicio, **entonces** se crean el evento y su ficha pendiente.
- **Dado** que los invitados superan el aforo, **entonces** el error aparece en la ficha y no se crea el evento.

## Comportamiento por pantalla

### Eventos (`eventos/eventos.html`)

Eventos (spec 014 · HU-89..HU-91). 422 fin ≤ inicio, aforo, imagen o fiesta privada sin cliente; 409 cliente inactivo o evento no editable. En curso solo se editan aforo, descripción, ubicación y fin.

Errores de la API que la pantalla muestra al usuario:

- `422` — fin ≤ inicio, aforo, imagen o fiesta privada sin cliente
- `409` — cliente inactivo o evento no editable

### Detalle de evento (`eventos/evento-detalle.html`)

Detalle de evento (spec 014 · HU-90, HU-92, HU-93): datos, ficha técnica, adjuntos (422 formato o > 10 MB), asistentes y transiciones (cancelar exige motivo; se notifica a los reservados).

Errores de la API que la pantalla muestra al usuario:

- `422` — formato o > 10 MB), asistentes y transiciones (cancelar exige motivo

### Fichas técnicas (`eventos/fichas-tecnicas.html`)

Fichas técnicas (spec 014 · HU-94..HU-96). ?evento= abre el alta con el evento elegido. 409 el evento ya tiene ficha / está cerrado / servicio inactivo; 422 franja, invitados o sin servicios (servicios[i].campo). La temática se elige o se escribe nueva (se crea al guardar).

Errores de la API que la pantalla muestra al usuario:

- `409` — el evento ya tiene ficha / está cerrado / servicio inactivo
- `422` — franja, invitados o sin servicios (servicios[i].campo

### Ficha técnica (`eventos/ficha-detalle.html`)

Detalle de ficha técnica (spec 014 · HU-95, HU-97): checklist de servicios (PATCH por servicio), transiciones de estado (409 con la lista de servicios pendientes al completar) e historial.

Errores de la API que la pantalla muestra al usuario:

- `409` — con la lista de servicios pendientes al completar

### Temáticas (`eventos/tematicas.html`)

Temáticas (spec 014 · HU-94): listado y alta (409 nombre repetido).

Errores de la API que la pantalla muestra al usuario:

- `409` — nombre repetido

### Reporte de eventos (`eventos/reporte-eventos.html`)

Reportes de eventos (spec 014 · HU-93) y de fichas técnicas por temática (HU-98), en pestañas.

### Mis fiestas privadas (`cliente/mis-eventos.html`)

Mis fiestas privadas (cliente · spec 014 HU-107..HU-109): solicitar, modificar o cancelar mientras está «solicitado» (409 si ya no lo está) y ver servicios, personal asignado e historial. 422 fin ≤ inicio.

Errores de la API que la pantalla muestra al usuario:

- `409` — si ya no lo está
- `422` — fin ≤ inicio

### Ibiza Night Club (`publico/inicio.html`)

Página pública de inicio: portada y cartelera de eventos temáticos (GET /cartelera, HU-107). No requiere sesión.

## Cambios 2026-12-05 (ajustes del equipo)

### Eventos (`eventos/eventos.html`)

Diálogo ancho con la sección «Ficha técnica» (`data-solo-crear`, oculta al editar) y líneas de servicios (organismo `lista-lineas`). Si no se llena ninguna parte de la ficha, el evento se crea sin ella; si se empieza, se exige temática, invitados y al menos un servicio.

Errores de la API que la pantalla muestra al usuario:

- `422` — `fichaTecnica.*` (temática, invitados mayores al aforo, servicios)

### Fichas técnicas (`eventos/fichas-tecnicas.html`)

El botón de la cabecera lleva a «Nuevo evento con ficha».

### Cartelera (`publico/inicio.html`, `organisms/cartelera`)

Muestra la temática (ícono de música) en lugar de la ubicación.

## Estados de la interfaz (obligatorio en cada pantalla)

- Carga: bloque «Cargando…» de la molécula estado-carga (y `aria-busy` en la página).
- Vacío: mensaje propio de cada listado («No hay … para mostrar»).
- Error: bloque de error con «Reintentar»; 403 muestra «sin permiso», 401 lleva al login, red caída muestra «No se pudo conectar…».

## Requerimientos de interfaz

- **UI-014-01**: Cada pantalla es HTML estático; las filas, tarjetas y opciones se clonan de un `<template>` ya escrito.
- **UI-014-02**: El JavaScript solo rellena `textContent`, `value`, `src`, `href`, clases de estado, `hidden`, `disabled`, `checked` y `aria-*`.
- **UI-014-03**: Solo `src/services/*.js` llama a `fetch` (a través de `api.js`); el JWT vive en `sessionStorage` y nunca se escribe en el HTML ni en la consola.
- **UI-014-04**: Las opciones del menú y los botones se ocultan según los permisos de la sesión (`data-permiso`); el backend vuelve a verificar.
- **UI-014-05**: Los errores 409/422 se muestran junto al campo (`error.detalles[].campo`) o en el aviso del formulario.
- **UI-014-06**: Responsive de 360 a 1920 px, navegable con teclado y con etiquetas asociadas.

## Criterios de éxito

- Todas las pantallas cargan sin errores de consola ni parciales vacíos (revisión automática con Playwright).
- Los casos de éxito y error de la lista de pruebas de interfaz (`docs/pruebas-interfaz.md`) pasan.
- Las capturas de escritorio (1366 px) y celular (390 px) están en `docs/capturas/`.
