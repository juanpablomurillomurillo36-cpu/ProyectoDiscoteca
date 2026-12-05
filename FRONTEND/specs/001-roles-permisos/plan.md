# Plan de implementación (interfaz): Roles y permisos

**Rama**: `001-roles-permisos` · **Fecha**: 2026-12-04 · **Spec**: [spec.md](spec.md) · **Backend**: `specs/001-roles-permisos/plan.md`

## Resumen

Pantallas vanilla (HTML5 + CSS3 + JS con módulos ES) para el módulo «Roles y permisos», armadas con los componentes Atomic Design de `src/` y conectadas a la API propia (`API_URL`, por defecto `http://localhost:3000/api/v1`).

## Contexto técnico

- **Lenguaje**: HTML5, CSS3, JavaScript ES2020 (módulos ES nativos). Sin frameworks, librerías, npm ni bundlers.
- **Datos**: solo la API propia; sin datos simulados.
- **Sesión**: JWT en `sessionStorage` (`src/services/api.js`); 401 → login con `?motivo=`, 403 → aviso «sin permiso».
- **Pruebas**: revisión automática de cada página (Playwright, consola limpia y capturas) y lista de casos en `docs/pruebas-interfaz.md`.

## Verificación de la constitución (Constitution Check)

| Principio | Cumple | Cómo |
|---|---|---|
| I. La especificación manda | Sí | Esta spec referencia las historias del backend; cada pantalla nombra sus HU en la cabecera del JS. |
| III. Seguridad | Sí | Token solo en `sessionStorage`, nunca en el HTML ni en la consola; rutas protegidas por `montarPanel`. |
| V. Frontend vanilla y accesible | Sí | Sin frameworks; `textContent` para datos; `<dialog>` para confirmar; etiquetas `<label>`; responsive. |
| Anexo frontend (Atomic Design) | Sí | JS no construye componentes: `<template>` + `cloneNode` y parciales `.html` fijos. |

## Estructura

```text
FRONTEND/
├── src/pages/roles/roles.html
├── src/pages/roles/roles.js
├── src/pages/roles/permisos.html
├── src/pages/roles/permisos.js
├── src/pages/roles/rol-permisos.html
├── src/pages/roles/rol-permisos.js
├── src/services/roles.service.js
├── src/services/sesion.service.js
└── src/{atoms,molecules,organisms,templates}/…  (compartidos)
```

## Componentes reutilizados

- `src/atoms/campo/`
- `src/atoms/dato/`
- `src/atoms/enlace/`
- `src/atoms/insignia/`
- `src/molecules/estado-carga/`
- `src/organisms/formulario/`
- `src/organisms/modal/`
- `src/organisms/notificacion/`
- `src/organisms/tabla-datos/`
- `src/templates/plantilla-contenido/`
- `src/templates/plantilla-panel/`

## Endpoints consumidos

- `GET /permisos`
- `POST /permisos`
- `GET /permisos/:id`
- `PUT /permisos/:id`
- `PATCH /permisos/:id/estado`
- `GET /permisos/modulos`
- `GET /roles`
- `POST /roles`
- `GET /roles/:id`
- `PUT /roles/:id`
- `PATCH /roles/:id/estado`
- `GET /roles/:id/permisos`
- `PUT /roles/:id/permisos`
- `GET /auth/accesos`
- `POST /auth/login`
- `POST /auth/logout`
- `POST /auth/recuperar`
- `POST /auth/registro`
- `POST /auth/restablecer`
- `GET /auth/sesion`

## Decisiones

- Los formularios de alta/edición rápidos van en `<dialog>` (organismo modal); los de varias líneas tienen página propia (`*-formulario.html`).
- Los reportes usan `montarReporte`: filtros con validación «desde ≤ hasta», tabla y exportación desde la API.
- Cada fallo de la API se traduce con `ErrorApi.mensajeUsuario`; los 422 se pintan por campo.

## Ajustes del 2026-12-05

Pedido del equipo (17 puntos); ver `FRONTEND/CAMBIOS.md` [1.2.0].

**Componentes nuevos o ampliados**

- `src/organisms/selector-acciones/`

**Endpoints que se agregan o cambian**

- `PUT /permisos/:id` (editar un paquete)
- `GET /permisos?tipo=accion&estado=activo` (catálogo de acciones)

**Decisiones**

- Permiso = paquete de acciones (decisión del usuario, 2026-12-05). El backend calcula las acciones efectivas del rol: las directas más las de sus paquetes activos.
- Las casillas se clonan de `<template>`; el JS solo marca `checked` y rellena textos (anexo de frontend de la constitución).
