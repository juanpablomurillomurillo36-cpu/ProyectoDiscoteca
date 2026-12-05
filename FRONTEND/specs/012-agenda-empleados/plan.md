# Plan de implementación (interfaz): Agenda de empleados

**Rama**: `012-agenda-empleados` · **Fecha**: 2026-12-04 · **Spec**: [spec.md](spec.md) · **Backend**: `specs/012-agenda-empleados/plan.md`

## Resumen

Pantallas vanilla (HTML5 + CSS3 + JS con módulos ES) para el módulo «Agenda de empleados», armadas con los componentes Atomic Design de `src/` y conectadas a la API propia (`API_URL`, por defecto `http://localhost:3000/api/v1`).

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
├── src/pages/agenda/agenda-empleados.html
├── src/pages/agenda/agenda-empleados.js
├── src/pages/agenda/reporte-agenda-empleados.html
├── src/pages/agenda/reporte-agenda-empleados.js
├── src/services/empleados.service.js
├── src/services/servicios.service.js
├── src/services/sesion.service.js
└── src/{atoms,molecules,organisms,templates}/…  (compartidos)
```

## Componentes reutilizados

- `src/atoms/campo/`
- `src/atoms/enlace/`
- `src/organisms/modal/`
- `src/organisms/notificacion/`
- `src/organisms/tabla-datos/`
- `src/templates/plantilla-contenido/`
- `src/templates/plantilla-panel/`

## Endpoints consumidos

- `GET /agenda-empleados`
- `POST /agenda-empleados`
- `GET /agenda-empleados/:id`
- `PUT /agenda-empleados/:id`
- `PATCH /agenda-empleados/:id/estado`
- `GET /categorias-empleados`
- `POST /categorias-empleados`
- `GET /categorias-empleados/:id`
- `PUT /categorias-empleados/:id`
- `PATCH /categorias-empleados/:id/estado`
- `GET /empleados`
- `POST /empleados`
- `GET /empleados/:id`
- `PUT /empleados/:id`
- `PATCH /empleados/:id/estado`
- `GET /reportes/agenda-empleados`
- `GET /reportes/empleados`
- `GET /reportes/servicios`
- `GET /servicios`
- `POST /servicios`
- `GET /servicios/:id`
- `PATCH /servicios/:id`
- `PUT /servicios/:id`
- `PATCH /servicios/:id/estado`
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

**Decisiones**

- La misma regla se aplicó a la agenda de eventos (spec 015) con `agenda_eventos.todas`.
