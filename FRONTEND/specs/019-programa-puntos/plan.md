# Plan de implementación (interfaz): Programa de puntos

**Rama**: `019-programa-puntos` · **Fecha**: 2026-12-04 · **Spec**: [spec.md](spec.md) · **Backend**: `specs/019-programa-puntos/plan.md`

## Resumen

Pantallas vanilla (HTML5 + CSS3 + JS con módulos ES) para el módulo «Programa de puntos», armadas con los componentes Atomic Design de `src/` y conectadas a la API propia (`API_URL`, por defecto `http://localhost:3000/api/v1`).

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
├── src/pages/puntos/puntos-clientes.html
├── src/pages/puntos/puntos-clientes.js
├── src/pages/puntos/recompensas.html
├── src/pages/puntos/recompensas.js
├── src/pages/puntos/reglas.html
├── src/pages/puntos/reglas.js
├── src/pages/puntos/reporte-puntos.html
├── src/pages/puntos/reporte-puntos.js
├── src/pages/cliente/mis-puntos.html
├── src/pages/cliente/mis-puntos.js
├── src/services/productos.service.js
├── src/services/puntos.service.js
├── src/services/servicios.service.js
├── src/services/sesion.service.js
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

- `GET /configuracion/alertas-stock`
- `PUT /configuracion/alertas-stock`
- `POST /configuracion/alertas-stock/enviar-resumen`
- `GET /productos`
- `POST /productos`
- `GET /productos/:id`
- `PUT /productos/:id`
- `POST /productos/:id/ajustes`
- `PATCH /productos/:id/estado`
- `POST /productos/:id/existencia-inicial`
- `PATCH /productos/:id/limites`
- `GET /productos/:id/movimientos`
- `GET /productos/alertas`
- `GET /reportes/inventario`
- `GET /clientes/me/puntos`
- `POST /puntos/canjes`
- `GET /puntos/clientes`
- `GET /puntos/clientes/:id`
- `GET /puntos/clientes/:id/movimientos`
- `GET /puntos/recompensas`
- `POST /puntos/recompensas`
- `GET /puntos/recompensas/:id`
- `PUT /puntos/recompensas/:id`
- `GET /puntos/reglas`
- `POST /puntos/reglas`
- `PUT /puntos/reglas/:id`
- `GET /reportes/puntos`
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
