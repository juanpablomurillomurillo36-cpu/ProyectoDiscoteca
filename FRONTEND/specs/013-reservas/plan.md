# Plan de implementación (interfaz): Reservas

**Rama**: `013-reservas` · **Fecha**: 2026-12-04 · **Spec**: [spec.md](spec.md) · **Backend**: `specs/013-reservas/plan.md`

## Resumen

Pantallas vanilla (HTML5 + CSS3 + JS con módulos ES) para el módulo «Reservas», armadas con los componentes Atomic Design de `src/` y conectadas a la API propia (`API_URL`, por defecto `http://localhost:3000/api/v1`).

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
├── src/pages/reservas/reservas.html
├── src/pages/reservas/reservas.js
├── src/pages/reservas/reserva-formulario.html
├── src/pages/reservas/reserva-formulario.js
├── src/pages/reservas/reserva-detalle.html
├── src/pages/reservas/reserva-detalle.js
├── src/pages/reservas/espacios.html
├── src/pages/reservas/espacios.js
├── src/pages/reservas/reporte-reservas.html
├── src/pages/reservas/reporte-reservas.js
├── src/pages/cliente/mis-reservas.html
├── src/pages/cliente/mis-reservas.js
├── src/pages/reservas/acciones-reserva.js
├── src/services/clientes.service.js
├── src/services/reservas.service.js
├── src/services/servicios.service.js
└── src/{atoms,molecules,organisms,templates}/…  (compartidos)
```

## Componentes reutilizados

- `src/atoms/boton/`
- `src/atoms/campo/`
- `src/atoms/dato/`
- `src/atoms/enlace/`
- `src/atoms/titulo/`
- `src/molecules/estado-carga/`
- `src/organisms/formulario/`
- `src/organisms/lista-lineas/`
- `src/organisms/modal/`
- `src/organisms/notificacion/`
- `src/organisms/tabla-datos/`
- `src/templates/plantilla-contenido/`
- `src/templates/plantilla-panel/`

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
- `GET /clientes/me/reservas`
- `POST /clientes/me/reservas`
- `PATCH /clientes/me/reservas/:id/cancelacion`
- `GET /espacios`
- `POST /espacios`
- `GET /espacios/:id`
- `PUT /espacios/:id`
- `PATCH /espacios/:id/estado`
- `GET /espacios/disponibles`
- `GET /reportes/reservas`
- `GET /reservas`
- `POST /reservas`
- `GET /reservas/:id`
- `PUT /reservas/:id`
- `GET /reservas/:id/detalles`
- `PATCH /reservas/:id/estado`
- `GET /reportes/servicios`
- `GET /servicios`
- `POST /servicios`
- `GET /servicios/:id`
- `PATCH /servicios/:id`
- `PUT /servicios/:id`
- `PATCH /servicios/:id/estado`

## Decisiones

- Los formularios de alta/edición rápidos van en `<dialog>` (organismo modal); los de varias líneas tienen página propia (`*-formulario.html`).
- Los reportes usan `montarReporte`: filtros con validación «desde ≤ hasta», tabla y exportación desde la API.
- Cada fallo de la API se traduce con `ErrorApi.mensajeUsuario`; los 422 se pintan por campo.

## Ajustes del 2026-12-05

Pedido del equipo (17 puntos); ver `FRONTEND/CAMBIOS.md` [1.2.0].

**Endpoints que se agregan o cambian**

- `GET /espacios/disponibles` (ahora excluye los reservados esa noche)

**Decisiones**

- La regla de «una reserva por noche» vive en el backend (disponibles y validación de la reserva); la interfaz solo muestra lo que la API devuelve.
