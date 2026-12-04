# Plan de implementación (interfaz): Compras

**Rama**: `006-compras` · **Fecha**: 2026-12-04 · **Spec**: [spec.md](spec.md) · **Backend**: `specs/006-compras/plan.md`

## Resumen

Pantallas vanilla (HTML5 + CSS3 + JS con módulos ES) para el módulo «Compras», armadas con los componentes Atomic Design de `src/` y conectadas a la API propia (`API_URL`, por defecto `http://localhost:3000/api/v1`).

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
├── src/pages/compras/compras.html
├── src/pages/compras/compras.js
├── src/pages/compras/compra-formulario.html
├── src/pages/compras/compra-formulario.js
├── src/pages/compras/compra-detalle.html
├── src/pages/compras/compra-detalle.js
├── src/pages/compras/reporte-compras.html
├── src/pages/compras/reporte-compras.js
├── src/services/compras.service.js
├── src/services/productos.service.js
├── src/services/proveedores.service.js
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

- `GET /compras`
- `POST /compras`
- `GET /compras/:id`
- `PUT /compras/:id`
- `POST /compras/:id/adjuntos`
- `GET /compras/:id/detalles`
- `PATCH /compras/:id/estado`
- `GET /reportes/compras`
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
- `GET /proveedores`
- `POST /proveedores`
- `GET /proveedores/:id`
- `PUT /proveedores/:id`
- `POST /proveedores/:id/documentos`
- `PATCH /proveedores/:id/estado`
- `GET /reportes/proveedores`

## Decisiones

- Los formularios de alta/edición rápidos van en `<dialog>` (organismo modal); los de varias líneas tienen página propia (`*-formulario.html`).
- Los reportes usan `montarReporte`: filtros con validación «desde ≤ hasta», tabla y exportación desde la API.
- Cada fallo de la API se traduce con `ErrorApi.mensajeUsuario`; los 422 se pintan por campo.
