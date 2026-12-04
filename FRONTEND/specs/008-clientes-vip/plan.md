# Plan de implementación (interfaz): Clientes VIP

**Rama**: `008-clientes-vip` · **Fecha**: 2026-12-04 · **Spec**: [spec.md](spec.md) · **Backend**: `specs/008-clientes-vip/plan.md`

## Resumen

Pantallas vanilla (HTML5 + CSS3 + JS con módulos ES) para el módulo «Clientes VIP», armadas con los componentes Atomic Design de `src/` y conectadas a la API propia (`API_URL`, por defecto `http://localhost:3000/api/v1`).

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
├── src/pages/vip/clientes-vip.html
├── src/pages/vip/clientes-vip.js
├── src/pages/vip/cliente-vip-detalle.html
├── src/pages/vip/cliente-vip-detalle.js
├── src/pages/vip/niveles-vip.html
├── src/pages/vip/niveles-vip.js
├── src/pages/vip/reporte-vip.html
├── src/pages/vip/reporte-vip.js
├── src/services/clientes.service.js
├── src/services/vip.service.js
└── src/{atoms,molecules,organisms,templates}/…  (compartidos)
```

## Componentes reutilizados

- `src/atoms/campo/`
- `src/atoms/dato/`
- `src/atoms/enlace/`
- `src/organisms/formulario/`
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
- `GET /clientes-vip`
- `POST /clientes-vip`
- `GET /clientes-vip/:id`
- `PUT /clientes-vip/:id`
- `POST /clientes-vip/:id/adjuntos`
- `PATCH /clientes-vip/:id/estado`
- `GET /niveles-vip`
- `POST /niveles-vip`
- `GET /niveles-vip/:id`
- `PUT /niveles-vip/:id`
- `PATCH /niveles-vip/:id/estado`
- `GET /reportes/clientes-vip`

## Decisiones

- Los formularios de alta/edición rápidos van en `<dialog>` (organismo modal); los de varias líneas tienen página propia (`*-formulario.html`).
- Los reportes usan `montarReporte`: filtros con validación «desde ≤ hasta», tabla y exportación desde la API.
- Cada fallo de la API se traduce con `ErrorApi.mensajeUsuario`; los 422 se pintan por campo.
