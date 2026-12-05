# Especificación de interfaz: Clientes y categorías de clientes

**Rama**: `007-clientes` (frontend) · **Creada**: 2026-12-04 · **Estado**: Implementada · actualizada 2026-12-05
**Spec del backend**: [`specs/007-clientes/spec.md`](../../../specs/007-clientes/spec.md) (fuente de las historias, reglas y contratos)
**Constitución**: `.specify/memory/constitution.md` v2.2.0 (Principio V y anexo de frontend)

> Esta spec describe solo la **interfaz**: qué pantallas cubren cada historia, cómo se ven los estados y cómo se muestran los errores de la API. Las reglas de negocio y los contratos viven en la spec del backend y no se repiten aquí.

## Aclaraciones (Clarifications)

### Sesión 2026-12-04

- P: ¿La spec de interfaz reemplaza a la del backend? → R: No. Va en `FRONTEND/specs/NNN-modulo`, paralela, y enlaza la del backend para reglas y contratos.
- P: ¿Qué puede hacer el JavaScript de la página? → R: Solo rellenar nodos ya maquetados (`textContent`, `value`, `src`, `href`, clases de estado, `hidden`, `disabled`, `checked`, `aria-*`) y clonar `<template>`; no construye componentes.
- P: ¿Dónde vive el token de sesión? → R: En `sessionStorage`; nunca en el HTML ni en la consola. Un 401 con token lleva al login con «Su sesión expiró».
- P: ¿Qué pasa después del registro en línea? → R: Va al login con `?motivo=registrada` y el aviso «Cuenta creada…»; la persona entra con su correo.

### Sesión 2026-12-05

- P: ¿Cómo se registra la ciudad? → R: Eligiendo el departamento (los 32 y Bogotá D.C.) y luego el municipio, distrito, área no municipalizada o isla de ese departamento (DIVIPOLA del DANE). Ya no se acepta texto libre; se envía `codigoMunicipio` y la API guarda ciudad y departamento.
- P: ¿El teléfono es obligatorio? → R: Sí, en Mi perfil, el registro en línea y Clientes (10 dígitos).
- P: ¿Qué pasa al crear un cliente desde el panel? → R: Se crea también su cuenta con el rol Cliente y se le envía por correo el usuario y una contraseña temporal; por eso el correo es obligatorio. Si esa persona ya había entrado por el registro rápido de la puerta con el mismo documento, sus ingresos pasan a su cuenta. Un documento solo puede tener una cuenta.

## Pantallas

| Pantalla | Archivo | Plantilla | Acceso |
|---|---|---|---|
| Clientes | `src/pages/clientes/clientes.html` | panel | Sesión + permiso `clientes.ver` |
| Detalle de cliente | `src/pages/clientes/cliente-detalle.html` | panel | Sesión + permiso `clientes.ver` |
| Categorías de clientes | `src/pages/clientes/categorias-clientes.html` | panel | Sesión + permiso `categorias_clientes.ver` |
| Reporte de clientes | `src/pages/clientes/reporte-clientes.html` | panel | Sesión + permiso `clientes.reporte` |
| Crear cuenta | `src/pages/acceso/registro.html` | autenticacion | Pública (sin sesión) |
| Mi perfil | `src/pages/cliente/mi-perfil.html` | panel | Sesión + permiso `clientes.perfil` |

## Historias cubiertas (User Scenarios)

### HU-38 — Registrar una categoría de clientes (P2)

- **Pantallas**: «Categorías de clientes».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Categorías de clientes» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-39 — Consultar las categorías de clientes (P2)

- **Pantallas**: «Categorías de clientes».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Categorías de clientes» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

### HU-40 — Actualizar una categoría de clientes (P2)

- **Pantallas**: «Categorías de clientes».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Categorías de clientes» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-41 — Cambiar el estado de una categoría de clientes (P2)

- **Pantallas**: «Categorías de clientes».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Categorías de clientes» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-42 — Registrar un cliente (P1)

- **Pantallas**: «Clientes».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Clientes» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-43 — Consultar clientes (P1)

- **Pantallas**: «Clientes», «Detalle de cliente».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Clientes», «Detalle de cliente» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

### HU-44 — Actualizar un cliente (P2)

- **Pantallas**: «Clientes».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Clientes» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-45 — Cambiar el estado de un cliente (P2)

- **Pantallas**: «Clientes».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Clientes» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-46 — Generar el reporte de clientes (P3)

- **Pantallas**: «Reporte de clientes».
- **Dado** una sesión con el acceso indicado, **cuando** la persona abre «Reporte de clientes» y aplica filtros, **entonces** ve los datos de la API en tablas o tarjetas, con paginación, o el mensaje de «sin resultados» si no hay datos.
- **Dado** un filtro inválido (p. ej. «desde» posterior a «hasta») o una falla de la API, **entonces** se muestra el error junto al filtro o el bloque de error con «Reintentar».

### HU-47 — Registrarme como cliente (P1)

- **Pantallas**: «Crear cuenta».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Crear cuenta» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-48 — Actualizar mi perfil (P2)

- **Pantallas**: «Mi perfil».
- **Dado** una sesión con el acceso indicado, **cuando** la persona usa «Mi perfil» y confirma la acción, **entonces** la interfaz llama a la API, muestra la notificación de éxito y actualiza los datos sin recargar.
- **Dado** que la API rechaza la acción (409/422), **entonces** el mensaje aparece junto al campo afectado o en el aviso del formulario, sin perder lo escrito.

### HU-38 (actualizada) — Registrar un cliente con su cuenta (P1)

- **Dado** el personal en «Clientes», **cuando** registra un cliente con correo, teléfono, departamento y municipio, **entonces** se crea el cliente y su cuenta, y la notificación indica el usuario y el correo al que se enviaron los datos.
- **Dado** que la persona ya tenía ingresos por la puerta con el mismo documento, **entonces** esos ingresos quedan en su historial de cliente.

### HU-48 (actualizada) — Elegir un lugar real en mi perfil (P2)

- **Dado** un cliente en «Mi perfil», **cuando** elige un departamento, **entonces** el segundo select muestra solo los municipios de ese departamento y no puede escribir otro lugar.

## Comportamiento por pantalla

### Clientes (`clientes/clientes.html`)

Clientes (spec 007 · HU-42..HU-45). Campos del organismo campos-cliente, categoría, autorización de datos (obligatoria al crear). 422 menor de edad / sin autorización; 409 documento o correo duplicado.

Errores de la API que la pantalla muestra al usuario:

- `422` — menor de edad / sin autorización
- `409` — documento o correo duplicado

### Detalle de cliente (`clientes/cliente-detalle.html`)

Detalle de cliente (spec 007 · HU-43): datos, QR (generar nuevo, spec 009 HU-56), últimos ingresos, historial y enlace de Telegram para el cliente (spec 018 HU-132b).

### Categorías de clientes (`clientes/categorias-clientes.html`)

Categorías de clientes (spec 007 · HU-38..HU-41). 409 nombre duplicado o mismo estado.

Errores de la API que la pantalla muestra al usuario:

- `409` — nombre duplicado o mismo estado

### Reporte de clientes (`clientes/reporte-clientes.html`)

Reporte de clientes (spec 007 · HU-46): GET /reportes/clientes.

### Crear cuenta (`acceso/registro.html`)

Registro en línea de clientes (spec 007 · HU-47): POST /auth/registro (pública). 422 menor de edad, documento o correo inválidos, contraseña débil o sin autorización de datos; 409 documento o correo ya registrados.

Errores de la API que la pantalla muestra al usuario:

- `422` — menor de edad, documento o correo inválidos, contraseña débil o sin autorización de datos
- `409` — documento o correo ya registrados

### Mi perfil (`cliente/mi-perfil.html`)

Mi perfil (cliente · spec 007 HU-48, 009 HU-59, 018 HU-132b): datos de contacto editables, QR de ingreso dibujado en el lienzo, últimos ingresos y vínculo con Telegram. 422 correo o teléfono inválidos.

Errores de la API que la pantalla muestra al usuario:

- `422` — correo o teléfono inválidos

## Cambios 2026-12-05 (ajustes del equipo)

### Campos del cliente (`organisms/campos-cliente`)

Select de departamento (`[data-departamento]`, dentro de `data-ignorar`, no se envía) y select de municipio `name="codigoMunicipio"` deshabilitado hasta elegir el departamento. `conectarUbicacion` carga los departamentos y, al cambiar, los municipios; `fijarUbicacion` deja elegidos los de un registro (el departamento son los dos primeros dígitos del código). Teléfono y correo obligatorios.

Errores de la API que la pantalla muestra al usuario:

- `422` — `codigoMunicipio` inválido o `ciudad` en texto libre («Elija el departamento y el municipio de la lista»), teléfono faltante

### Clientes (`clientes/clientes.html`)

Editar trae el cliente con `GET /clientes/:id` y fija la ubicación. Al crear, la notificación dice la cuenta creada y el correo al que se enviaron los datos.

Errores de la API que la pantalla muestra al usuario:

- `409` — documento o correo ya registrados

### Mi perfil (`cliente/mi-perfil.html`) y Registro (`acceso/registro.html`)

Mismos selects de ubicación (prefijos `mp-` y `reg-`) y teléfono obligatorio.

## Estados de la interfaz (obligatorio en cada pantalla)

- Carga: bloque «Cargando…» de la molécula estado-carga (y `aria-busy` en la página).
- Vacío: mensaje propio de cada listado («No hay … para mostrar»).
- Error: bloque de error con «Reintentar»; 403 muestra «sin permiso», 401 lleva al login, red caída muestra «No se pudo conectar…».

## Requerimientos de interfaz

- **UI-007-01**: Cada pantalla es HTML estático; las filas, tarjetas y opciones se clonan de un `<template>` ya escrito.
- **UI-007-02**: El JavaScript solo rellena `textContent`, `value`, `src`, `href`, clases de estado, `hidden`, `disabled`, `checked` y `aria-*`.
- **UI-007-03**: Solo `src/services/*.js` llama a `fetch` (a través de `api.js`); el JWT vive en `sessionStorage` y nunca se escribe en el HTML ni en la consola.
- **UI-007-04**: Las opciones del menú y los botones se ocultan según los permisos de la sesión (`data-permiso`); el backend vuelve a verificar.
- **UI-007-05**: Los errores 409/422 se muestran junto al campo (`error.detalles[].campo`) o en el aviso del formulario.
- **UI-007-06**: Responsive de 360 a 1920 px, navegable con teclado y con etiquetas asociadas.

## Criterios de éxito

- Todas las pantallas cargan sin errores de consola ni parciales vacíos (revisión automática con Playwright).
- Los casos de éxito y error de la lista de pruebas de interfaz (`docs/pruebas-interfaz.md`) pasan.
- Las capturas de escritorio (1366 px) y celular (390 px) están en `docs/capturas/`.
