# Plan de implementación (interfaz): Pedidos

**Rama**: `016-pedidos` · **Fecha**: 2026-12-04 · **Spec**: [spec.md](spec.md) · **Backend**: `specs/016-pedidos/plan.md`

## Resumen

Pantallas vanilla (HTML5 + CSS3 + JS con módulos ES) para el módulo «Pedidos», armadas con los componentes Atomic Design de `src/` y conectadas a la API propia (`API_URL`, por defecto `http://localhost:3000/api/v1`).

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
├── src/pages/pedidos/pedidos.html
├── src/pages/pedidos/pedidos.js
├── src/pages/pedidos/pedido-formulario.html
├── src/pages/pedidos/pedido-formulario.js
├── src/pages/pedidos/pedido-detalle.html
├── src/pages/pedidos/pedido-detalle.js
├── src/pages/pedidos/reporte-pedidos.html
├── src/pages/pedidos/reporte-pedidos.js
├── src/pages/cliente/mis-pedidos.html
├── src/pages/cliente/mis-pedidos.js
├── src/pages/pedidos/catalogo-items.js
├── src/services/clientes.service.js
├── src/services/empleados.service.js
├── src/services/pedidos.service.js
├── src/services/reservas.service.js
├── src/services/sesion.service.js
└── src/{atoms,molecules,organisms,templates}/…  (compartidos)
```

## Componentes reutilizados

- `src/atoms/campo/`
- `src/atoms/dato/`
- `src/atoms/enlace/`
- `src/atoms/insignia/`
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
- `GET /clientes/me/pedidos`
- `POST /clientes/me/pedidos`
- `GET /clientes/me/pedidos/:id`
- `PUT /clientes/me/pedidos/:id`
- `GET /pedidos`
- `POST /pedidos`
- `GET /pedidos/:id`
- `PUT /pedidos/:id`
- `PATCH /pedidos/:id/cliente`
- `POST /pedidos/:id/cobro`
- `GET /pedidos/:id/detalles`
- `PATCH /pedidos/:id/estado`
- `GET /reportes/pedidos`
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

- `src/organisms/lista-lineas/` (límite por elemento)
- `src/atoms/campo/` (opciones deshabilitadas)

**Endpoints que se agregan o cambian**

- `GET /productos` y `GET /servicios` (catálogo)

**Decisiones**

- El personal sigue viendo la existencia (`textoItem`); solo el portal del cliente la oculta.
