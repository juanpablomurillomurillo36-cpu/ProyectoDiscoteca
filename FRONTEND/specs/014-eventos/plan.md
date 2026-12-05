# Plan de implementación (interfaz): Eventos y fichas técnicas

**Rama**: `014-eventos` · **Fecha**: 2026-12-04 · **Spec**: [spec.md](spec.md) · **Backend**: `specs/014-eventos/plan.md`

## Resumen

Pantallas vanilla (HTML5 + CSS3 + JS con módulos ES) para el módulo «Eventos y fichas técnicas», armadas con los componentes Atomic Design de `src/` y conectadas a la API propia (`API_URL`, por defecto `http://localhost:3000/api/v1`).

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
├── src/pages/eventos/eventos.html
├── src/pages/eventos/eventos.js
├── src/pages/eventos/evento-detalle.html
├── src/pages/eventos/evento-detalle.js
├── src/pages/eventos/fichas-tecnicas.html
├── src/pages/eventos/fichas-tecnicas.js
├── src/pages/eventos/ficha-detalle.html
├── src/pages/eventos/ficha-detalle.js
├── src/pages/eventos/tematicas.html
├── src/pages/eventos/tematicas.js
├── src/pages/eventos/reporte-eventos.html
├── src/pages/eventos/reporte-eventos.js
├── src/pages/cliente/mis-eventos.html
├── src/pages/cliente/mis-eventos.js
├── src/pages/publico/inicio.html
├── src/pages/publico/inicio.js
├── src/services/clientes.service.js
├── src/services/eventos.service.js
├── src/services/servicios.service.js
├── src/services/sesion.service.js
└── src/{atoms,molecules,organisms,templates}/…  (compartidos)
```

## Componentes reutilizados

- `src/atoms/campo/`
- `src/atoms/casilla/`
- `src/atoms/dato/`
- `src/atoms/enlace/`
- `src/atoms/insignia/`
- `src/molecules/estado-carga/`
- `src/organisms/cartelera/`
- `src/organisms/formulario/`
- `src/organisms/lista-lineas/`
- `src/organisms/modal/`
- `src/organisms/notificacion/`
- `src/organisms/pestanas/`
- `src/organisms/tabla-datos/`
- `src/templates/plantilla-contenido/`
- `src/templates/plantilla-panel/`
- `src/templates/plantilla-publica/`

## Endpoints consumidos

- `GET /categorias-clientes`
- `POST /categorias-clientes`
- `GET /categorias-clientes/:id`
- `PUT /categorias-clientes/:id`
- `PATCH /categorias-clientes/:id/estado`
- `GET /clientes`
- `POST /clientes`
- `GET /clientes/:id`
- `PUT /clientes/:id`
- `PATCH /clientes/:id/estado`
- `POST /clientes/:id/qr`
- `GET /clientes/me`
- `PUT /clientes/me`
- `GET /clientes/me/qr`
- `GET /reportes/clientes`
- `GET /agenda-eventos`
- `POST /agenda-eventos`
- `GET /agenda-eventos/:id`
- `PUT /agenda-eventos/:id`
- `PUT /agenda-eventos/:id/asignaciones`
- `PATCH /agenda-eventos/:id/estado`
- `GET /agenda-eventos/:id/notificaciones`
- `GET /agenda-eventos/:id/servicios`
- `GET /cartelera`
- `GET /clientes/me/eventos`
- `POST /clientes/me/eventos`
- `GET /clientes/me/eventos/:id`
- `PUT /clientes/me/eventos/:id`
- `PATCH /clientes/me/eventos/:id/cancelacion`
- `PUT /clientes/me/eventos/:id/servicios`
- `GET /configuracion/recordatorios-eventos`
- `PUT /configuracion/recordatorios-eventos`
- `GET /eventos`
- `POST /eventos`
- `GET /eventos/:id`
- `PUT /eventos/:id`
- `POST /eventos/:id/adjuntos`
- `GET /eventos/:id/asistentes`
- `PATCH /eventos/:id/estado`
- `GET /fichas-tecnicas`
- `POST /fichas-tecnicas`
- `GET /fichas-tecnicas/:id`
- `PUT /fichas-tecnicas/:id`
- `PATCH /fichas-tecnicas/:id/estado`
- `PATCH /fichas-tecnicas/:id/servicios/:id`
- `GET /reportes/agenda-eventos`
- `GET /reportes/eventos`
- `GET /reportes/fichas-tecnicas`
- `GET /tematicas`
- `POST /tematicas`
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

**Componentes nuevos o ampliados**

- `src/organisms/lista-lineas/` (servicios de la ficha)

**Endpoints que se agregan o cambian**

- `POST /eventos` con `fichaTecnica`
- `GET /tematicas`

**Decisiones**

- La ficha se crea en la misma transacción del evento (backend); la interfaz envía un solo `POST /eventos`.
