# Plan de implementación (interfaz): Ventas

**Rama**: `017-ventas` · **Fecha**: 2026-12-04 · **Spec**: [spec.md](spec.md) · **Backend**: `specs/017-ventas/plan.md`

## Resumen

Pantallas vanilla (HTML5 + CSS3 + JS con módulos ES) para el módulo «Ventas», armadas con los componentes Atomic Design de `src/` y conectadas a la API propia (`API_URL`, por defecto `http://localhost:3000/api/v1`).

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
├── src/pages/ventas/ventas.html
├── src/pages/ventas/ventas.js
├── src/pages/ventas/venta-nueva.html
├── src/pages/ventas/venta-nueva.js
├── src/pages/ventas/venta-detalle.html
├── src/pages/ventas/venta-detalle.js
├── src/pages/ventas/reporte-ventas.html
├── src/pages/ventas/reporte-ventas.js
├── src/pages/pedidos/pedido-detalle.html
├── src/pages/pedidos/pedido-detalle.js
├── src/pages/pedidos/catalogo-items.js
├── src/services/clientes.service.js
├── src/services/pedidos.service.js
├── src/services/sesion.service.js
├── src/services/ventas.service.js
└── src/{atoms,molecules,organisms,templates}/…  (compartidos)
```

## Componentes reutilizados

- `src/atoms/boton/`
- `src/atoms/campo/`
- `src/atoms/casilla/`
- `src/atoms/dato/`
- `src/atoms/enlace/`
- `src/atoms/insignia/`
- `src/molecules/aviso/`
- `src/molecules/estado-carga/`
- `src/organisms/comprobante/`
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
- `GET /auth/accesos`
- `POST /auth/login`
- `POST /auth/logout`
- `POST /auth/recuperar`
- `POST /auth/registro`
- `POST /auth/restablecer`
- `GET /auth/sesion`
- `GET /reportes/ventas`
- `GET /ventas`
- `POST /ventas`
- `GET /ventas/:id`
- `GET /ventas/:id/comprobante`
- `POST /ventas/:id/comprobante/envio`
- `GET /ventas/:id/detalles`
- `PATCH /ventas/:id/estado`
- `POST /ventas/comprobantes`

## Decisiones

- Los formularios de alta/edición rápidos van en `<dialog>` (organismo modal); los de varias líneas tienen página propia (`*-formulario.html`).
- Los reportes usan `montarReporte`: filtros con validación «desde ≤ hasta», tabla y exportación desde la API.
- Cada fallo de la API se traduce con `ErrorApi.mensajeUsuario`; los 422 se pintan por campo.
