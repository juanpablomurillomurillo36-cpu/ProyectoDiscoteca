# Plan de implementación (interfaz): Control de entradas

**Rama**: `009-control-entradas` · **Fecha**: 2026-12-04 · **Spec**: [spec.md](spec.md) · **Backend**: `specs/009-control-entradas/plan.md`

## Resumen

Pantallas vanilla (HTML5 + CSS3 + JS con módulos ES) para el módulo «Control de entradas», armadas con los componentes Atomic Design de `src/` y conectadas a la API propia (`API_URL`, por defecto `http://localhost:3000/api/v1`).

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
├── src/pages/entradas/control-ingreso.html
├── src/pages/entradas/control-ingreso.js
├── src/pages/entradas/ingresos.html
├── src/pages/entradas/ingresos.js
├── src/pages/entradas/aforo.html
├── src/pages/entradas/aforo.js
├── src/pages/entradas/codigos-qr.html
├── src/pages/entradas/codigos-qr.js
├── src/pages/entradas/reporte-ingresos.html
├── src/pages/entradas/reporte-ingresos.js
├── src/services/clientes.service.js
├── src/services/entradas.service.js
└── src/{atoms,molecules,organisms,templates}/…  (compartidos)
```

## Componentes reutilizados

- `src/atoms/dato/`
- `src/molecules/aviso/`
- `src/molecules/grupo-botones/`
- `src/organisms/campos-cliente/`
- `src/organisms/formulario/`
- `src/organisms/modal/`
- `src/organisms/notificacion/`
- `src/organisms/pestanas/`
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
- `GET /configuracion/aforo`
- `PUT /configuracion/aforo`
- `GET /ingresos`
- `POST /ingresos`
- `GET /ingresos/intentos-fallidos`
- `GET /ingresos/ocupacion`
- `POST /ingresos/registro-rapido`
- `POST /ingresos/salidas`
- `GET /qr`
- `GET /qr/:id/cliente`
- `PATCH /qr/:id/estado`
- `GET /reportes/ingresos`

## Decisiones

- Los formularios de alta/edición rápidos van en `<dialog>` (organismo modal); los de varias líneas tienen página propia (`*-formulario.html`).
- Los reportes usan `montarReporte`: filtros con validación «desde ≤ hasta», tabla y exportación desde la API.
- Cada fallo de la API se traduce con `ErrorApi.mensajeUsuario`; los 422 se pintan por campo.

## Ajustes del 2026-12-05

Pedido del equipo (17 puntos); ver `FRONTEND/CAMBIOS.md` [1.2.0].

**Endpoints que se agregan o cambian**

- `POST /ingresos/registro-rapido` (ahora sin cuenta)

**Decisiones**

- La persona de la puerta vive en `personas_ingreso` (backend); la ficha usa el mismo formato que la del cliente (`aResumen`).
