# Especificación de interfaz: Control de entradas

**Rama**: `009-control-entradas` (frontend) · **Creada**: 2026-12-04 · **Estado**: Implementada · actualizada 2026-12-05
**Spec del backend**: [`specs/009-control-entradas/spec.md`](../../../specs/009-control-entradas/spec.md) (fuente de las historias, reglas y contratos)
**Constitución**: `.specify/memory/constitution.md` v2.2.0 (Principio V y anexo de frontend)

> Esta spec describe solo la **interfaz**: qué pantallas cubren cada historia, cómo se ven los estados y cómo se muestran los errores de la API. Las reglas de negocio y los contratos viven en la spec del backend y no se repiten aquí.

## Aclaraciones (Clarifications)

### Sesión 2026-12-04

- P: ¿La spec de interfaz reemplaza a la del backend? → R: No. Va en `FRONTEND/specs/NNN-modulo`, paralela, y enlaza la del backend para reglas y contratos.
- P: ¿Qué puede hacer el JavaScript de la página? → R: Solo rellenar nodos ya maquetados (`textContent`, `value`, `src`, `href`, clases de estado, `hidden`, `disabled`, `checked`, `aria-*`) y clonar `<template>`; no construye componentes.
- P: ¿Dónde vive el token de sesión? → R: En `sessionStorage`; nunca en el HTML ni en la consola. Un 401 con token lleva al login con «Su sesión expiró».
- P: ¿Quién usa el control de ingreso en las pruebas? → R: El usuario `admin`: el rol «Personal de ingreso» de los datos de prueba solo tiene `clientes.ver` (observación registrada en `CAMBIOS.md`).

### Sesión 2026-12-05

- P: ¿El registro rápido en la puerta crea un cliente? → R: No. Solo registra a la persona (documento, nombre, apellido, fecha de nacimiento, autorización de datos) y su entrada; no crea cuenta (decisión del usuario: «solo persona + ingreso»). El teléfono no se pide.
- P: ¿Qué pasa si después se crea el cliente? → R: Al crear la cuenta (en línea o desde Clientes) con el mismo documento, los ingresos de esa persona pasan al cliente.
- P: ¿Y si el documento ya es de un cliente? → R: La API devuelve el cliente existente y la puerta muestra su ficha para registrar la entrada normal.

## Pantallas

| Pantalla | Archivo | Plantilla | Acceso |
|---|---|---|---|
| Control de ingreso | `src/pages/entradas/control-ingreso.html` | panel | Sesión + permiso `ingresos.registrar` |
| Ingresos | `src/pages/entradas/ingresos.html` | panel | Sesión + permiso `ingresos.ver` |
| Aforo | `src/pages/entradas/aforo.html` | panel | Sesión + permiso `aforo.configurar` |
| Códigos QR | `src/pages/entradas/codigos-qr.html` | panel | Sesión + permiso `qr.gestionar` |
| Reporte de afluencia | `src/pages/entradas/reporte-ingresos.html` | panel | Sesión + permiso `ingresos.reporte` |

## Historias cubiertas (User Scenarios)

### HU-55 — Registrar un cliente en la entrada (P1)

- **Pantallas**: «Control de ingreso».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Control de ingreso» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-56 — Generar y gestionar códigos QR (P1)

- **Pantallas**: «Códigos QR».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Códigos QR» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

### HU-57 — Consultar un cliente por su código QR (P1)

- **Pantallas**: «Control de ingreso».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Control de ingreso» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

### HU-58 — Registrar el ingreso con código QR (P1)

- **Pantallas**: «Control de ingreso».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Control de ingreso» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-59 — Consultar el registro de ingresos (P2)

- **Pantallas**: «Ingresos».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Ingresos» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

### HU-60 — Generar el reporte de afluencia (P2)

- **Pantallas**: «Reporte de afluencia».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Reporte de afluencia» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

### HU-61 — Configurar el aforo y registrar salidas (P1)

- **Pantallas**: «Control de ingreso», «Aforo».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Control de ingreso», «Aforo» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-55 (actualizada) — Registro rápido sin cuenta (P1)

- **Dado** el portero en «Control de ingreso», **cuando** registra a una persona mayor de edad que no es cliente, **entonces** su entrada queda registrada sin crear cuenta y ve su ficha con «sin cuenta».
- **Dado** que el documento ya es de un cliente, **entonces** ve la ficha de ese cliente.

## Comportamiento por pantalla

### Control de ingreso (`entradas/control-ingreso.html`)

Control de ingreso (spec 009 · HU-55, HU-57, HU-58, HU-61). Pantalla del personal de puerta: ocupación de la noche, lectura de QR (GET /qr/:token/cliente; 404 «Código QR no válido»), búsqueda por documento, entrada (POST /ingresos; 409 «Denegado: motivo»), salida y registro rápido.

Errores de la API que la pantalla muestra al usuario:

- `404` — «Código QR no válido»), búsqueda por documento, entrada (POST /ingresos
- `409` — «Denegado: motivo»), salida y registro rápido

### Ingresos (`entradas/ingresos.html`)

Ingresos (spec 009 · HU-59) e intentos denegados, en pestañas.

### Aforo (`entradas/aforo.html`)

Configuración de aforo (spec 009 · HU-61): GET/PUT /configuracion/aforo.

### Códigos QR (`entradas/codigos-qr.html`)

Códigos QR (spec 009 · HU-56): listado e inactivación (409 si ya está inactivo).

Errores de la API que la pantalla muestra al usuario:

- `409` — si ya está inactivo

### Reporte de afluencia (`entradas/reporte-ingresos.html`)

Reporte de afluencia (spec 009 · HU-60): GET /reportes/ingresos.

## Cambios 2026-12-05 (ajustes del equipo)

### Control de ingreso (`entradas/control-ingreso.html`)

El diálogo «Registro rápido» usa `modoCampos(…, { soloBasicos: true })`, que oculta y deshabilita todos los campos opcionales (también el teléfono). Envía `{ …datos, puerta, tipoDispositivo }`. Si la respuesta trae `existente: true` se muestra la ficha del cliente; si no, la ficha de la persona (`sinCuenta`) con el aviso de éxito y la ocupación actualizada. El botón dice «Registrar entrada».

Errores de la API que la pantalla muestra al usuario:

- `422` — menor de edad (`fechaNacimiento`) o sin autorización de datos
- `409` — la persona ya está adentro esa noche

## Estados de la interfaz (obligatorio en cada pantalla)

- Carga: bloque «Cargando…» de la molécula estado-carga (y `aria-busy` en la página).
- Vacío: mensaje propio de cada listado («No hay … para mostrar»).
- Error: bloque de error con «Reintentar»; 403 muestra «sin permiso», 401 lleva al login, red caída muestra «No se pudo conectar…».

## Requerimientos de interfaz

- **UI-009-01**: Cada pantalla es HTML estático; las filas, tarjetas y opciones se clonan de un `<template>` ya escrito.
- **UI-009-02**: El JavaScript solo rellena `textContent`, `value`, `src`, `href`, clases de estado, `hidden`, `disabled`, `checked` y `aria-*`.
- **UI-009-03**: Solo `src/services/*.js` llama a `fetch` (a través de `api.js`); el JWT vive en `sessionStorage` y nunca se escribe en el HTML ni en la consola.
- **UI-009-04**: Las opciones del menú y los botones se ocultan según los permisos de la sesión (`data-permiso`); el backend vuelve a verificar.
- **UI-009-05**: Los errores 409/422 se muestran junto al campo (`error.detalles[].campo`) o en el aviso del formulario.
- **UI-009-06**: Responsive de 360 a 1920 px, navegable con teclado y con etiquetas asociadas.

## Criterios de éxito

- Todas las pantallas cargan sin errores de consola ni parciales vacíos (revisión automática con Playwright).
- Los casos de éxito y error de la lista de pruebas de interfaz (`docs/pruebas-interfaz.md`) pasan.
- Las capturas de escritorio (1366 px) y celular (390 px) están en `docs/capturas/`.
