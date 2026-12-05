# Especificación de interfaz: Reservas

**Rama**: `013-reservas` (frontend) · **Creada**: 2026-12-04 · **Estado**: Implementada · actualizada 2026-12-05
**Spec del backend**: [`specs/013-reservas/spec.md`](../../../specs/013-reservas/spec.md) (fuente de las historias, reglas y contratos)
**Constitución**: `.specify/memory/constitution.md` v2.2.0 (Principio V y anexo de frontend)

> Esta spec describe solo la **interfaz**: qué pantallas cubren cada historia, cómo se ven los estados y cómo se muestran los errores de la API. Las reglas de negocio y los contratos viven en la spec del backend y no se repiten aquí.

## Aclaraciones (Clarifications)

### Sesión 2026-12-04

- P: ¿La spec de interfaz reemplaza a la del backend? → R: No. Va en `FRONTEND/specs/NNN-modulo`, paralela, y enlaza la del backend para reglas y contratos.
- P: ¿Qué puede hacer el JavaScript de la página? → R: Solo rellenar nodos ya maquetados (`textContent`, `value`, `src`, `href`, clases de estado, `hidden`, `disabled`, `checked`, `aria-*`) y clonar `<template>`; no construye componentes.
- P: ¿Dónde vive el token de sesión? → R: En `sessionStorage`; nunca en el HTML ni en la consola. Un 401 con token lleva al login con «Su sesión expiró».
- P: ¿Qué fecha usa la búsqueda de espacios del cliente? → R: La fecha local del navegador (no UTC), para no saltar al día siguiente en la noche.

### Sesión 2026-12-05

- P: ¿Por qué «Espacios disponibles» salía vacío? → R: Solo se llenaba al presionar «Buscar». Ahora se busca solo al cambiar fecha, horas, personas o tipo.
- P: ¿Qué espacios aparecen? → R: Solo mesas y salas VIP activas, con capacidad, que no tienen otra reserva activa esa noche. Un espacio se reserva una vez por noche.
- P: ¿Qué información se ve de cada espacio? → R: Nombre, tipo, capacidad, consumo mínimo y el valor de la reserva (campo nuevo `precioReserva` que fija el administrador en Espacios).

## Pantallas

| Pantalla | Archivo | Plantilla | Acceso |
|---|---|---|---|
| Reservas | `src/pages/reservas/reservas.html` | panel | Sesión + permiso `reservas.ver` |
| Nueva reserva | `src/pages/reservas/reserva-formulario.html` | panel | Sesión iniciada |
| Detalle de reserva | `src/pages/reservas/reserva-detalle.html` | panel | Sesión + permiso `reservas.ver` |
| Espacios | `src/pages/reservas/espacios.html` | panel | Sesión + permiso `espacios.ver` |
| Reporte de reservas | `src/pages/reservas/reporte-reservas.html` | panel | Sesión + permiso `reservas.reporte` |
| Mis reservas | `src/pages/cliente/mis-reservas.html` | panel | Sesión + permiso `reservas.propias` |

## Historias cubiertas (User Scenarios)

### HU-81 — Gestionar los espacios reservables (P1)

- **Pantallas**: «Espacios», «Mis reservas».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Espacios», «Mis reservas» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-82 — Registrar una reserva (P1)

- **Pantallas**: «Nueva reserva», «Mis reservas».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Nueva reserva», «Mis reservas» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-83 — Consultar reservas (P1)

- **Pantallas**: «Reservas», «Detalle de reserva», «Mis reservas».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Reservas», «Detalle de reserva», «Mis reservas» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

### HU-84 — Actualizar una reserva (P2)

- **Pantallas**: «Reservas», «Nueva reserva», «Detalle de reserva», «Mis reservas».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Reservas», «Nueva reserva», «Detalle de reserva», «Mis reservas» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-85 — Cambiar el estado de una reserva (P1)

- **Pantallas**: «Reservas», «Detalle de reserva».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Reservas», «Detalle de reserva» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-86 — Eliminar una reserva (P3)

- **Pantallas**: «Reservas», «Detalle de reserva».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Reservas», «Detalle de reserva» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-87 — Generar el reporte de reservas (P2)

- **Pantallas**: «Reporte de reservas».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Reporte de reservas» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

### HU-88 — Reservar como cliente (P1)

- **Pantallas**: «Reservas», «Nueva reserva», «Detalle de reserva», «Espacios», «Reporte de reservas», «Mis reservas».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Reservas», «Nueva reserva», «Detalle de reserva», «Espacios», «Reporte de reservas», «Mis reservas» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-88 (actualizada) — Ver los espacios libres al reservar (P1)

- **Dado** un cliente en «Nueva reserva», **cuando** elige la fecha y la hora, **entonces** ve sin presionar nada más los espacios libres esa noche con su consumo mínimo y el valor de la reserva.
- **Dado** que todos están reservados esa noche, **entonces** ve «No hay espacios libres esa noche».

## Comportamiento por pantalla

### Reservas (`reservas/reservas.html`)

Reservas (spec 013 · HU-83..HU-86): listado con filtros y acciones de estado.

### Nueva reserva (`reservas/reserva-formulario.html`)

Crear o editar una reserva (spec 013 · HU-82, HU-84). ?id= edita; ?cliente= precarga. Busca espacios libres (GET /espacios/disponibles). 409 ocupado/capacidad trae sugerencias en error.detalles; 422 hora pasada. Servicios con el organismo lista-lineas.

Errores de la API que la pantalla muestra al usuario:

- `409` — ocupado/capacidad trae sugerencias en error.detalles
- `422` — hora pasada

### Detalle de reserva (`reservas/reserva-detalle.html`)

Detalle de reserva (spec 013 · HU-83..HU-86): datos, servicios con descuento VIP y acciones.

### Espacios (`reservas/espacios.html`)

Espacios (spec 013 · HU-81). Inactivar un espacio con reservas futuras devuelve 409 con la lista en error.detalles: se muestra y se pide una segunda confirmación ({ confirmar: true }).

Errores de la API que la pantalla muestra al usuario:

- `409` — con la lista en error.detalles: se muestra y se pide una segunda confirmación ({ confirmar: true }

### Reporte de reservas (`reservas/reporte-reservas.html`)

Reporte de reservas (spec 013 · HU-87): GET /reportes/reservas.

### Mis reservas (`cliente/mis-reservas.html`)

Mis reservas (cliente · spec 013 HU-80..HU-84): listado propio, nueva reserva con búsqueda de espacios libres y cancelación. 409 espacio ocupado o capacidad (con sugerencias), cancelación a menos de 2 h; 422 datos.

Errores de la API que la pantalla muestra al usuario:

- `409` — espacio ocupado o capacidad (con sugerencias), cancelación a menos de 2 h
- `422` — datos

## Cambios 2026-12-05 (ajustes del equipo)

### Mis reservas (`cliente/mis-reservas.html`) y Reserva (`reservas/reserva-formulario.html`)

Los cambios de `fecha`, `horaInicio`, `horaFin`, `numeroPersonas` y `tipo` llaman a `GET /espacios/disponibles`; cada opción dice «Mesa 1 · Mesa · hasta 4 personas · consumo mínimo $ 300.000 · reserva $ 50.000». Sin fecha, el select dice «Elija primero la fecha…».

Errores de la API que la pantalla muestra al usuario:

- `409` — espacio ya reservado esa noche (con sugerencias)

### Espacios (`reservas/espacios.html`)

Columna y campo «Valor de la reserva (COP)».

Errores de la API que la pantalla muestra al usuario:

- `422` — valor negativo

## Estados de la interfaz (obligatorio en cada pantalla)

- Carga: bloque «Cargando…» de la molécula estado-carga (y `aria-busy` en la página).
- Vacío: mensaje propio de cada listado («No hay … para mostrar»).
- Error: bloque de error con «Reintentar»; 403 muestra «sin permiso», 401 lleva al login, red caída muestra «No se pudo conectar…».

## Requerimientos de interfaz

- **UI-013-01**: Cada pantalla es HTML estático; las filas, tarjetas y opciones se clonan de un `<template>` ya escrito.
- **UI-013-02**: El JavaScript solo rellena `textContent`, `value`, `src`, `href`, clases de estado, `hidden`, `disabled`, `checked` y `aria-*`.
- **UI-013-03**: Solo `src/services/*.js` llama a `fetch` (a través de `api.js`); el JWT vive en `sessionStorage` y nunca se escribe en el HTML ni en la consola.
- **UI-013-04**: Las opciones del menú y los botones se ocultan según los permisos de la sesión (`data-permiso`); el backend vuelve a verificar.
- **UI-013-05**: Los errores 409/422 se muestran junto al campo (`error.detalles[].campo`) o en el aviso del formulario.
- **UI-013-06**: Responsive de 360 a 1920 px, navegable con teclado y con etiquetas asociadas.

## Criterios de éxito

- Todas las pantallas cargan sin errores de consola ni parciales vacíos (revisión automática con Playwright).
- Los casos de éxito y error de la lista de pruebas de interfaz (`docs/pruebas-interfaz.md`) pasan.
- Las capturas de escritorio (1366 px) y celular (390 px) están en `docs/capturas/`.
