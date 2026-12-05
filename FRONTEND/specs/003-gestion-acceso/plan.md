# Plan de implementación (interfaz): Gestión de acceso

**Rama**: `003-gestion-acceso` · **Fecha**: 2026-12-04 · **Spec**: [spec.md](spec.md) · **Backend**: `specs/003-gestion-acceso/plan.md`

## Resumen

Pantallas vanilla (HTML5 + CSS3 + JS con módulos ES) para el módulo «Gestión de acceso», armadas con los componentes Atomic Design de `src/` y conectadas a la API propia (`API_URL`, por defecto `http://localhost:3000/api/v1`).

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
├── src/pages/acceso/login.html
├── src/pages/acceso/login.js
├── src/pages/acceso/recuperar.html
├── src/pages/acceso/recuperar.js
├── src/pages/acceso/restablecer.html
├── src/pages/acceso/restablecer.js
├── src/pages/acceso/bitacora.html
├── src/pages/acceso/bitacora.js
├── src/pages/acceso/acceso-denegado.html
├── src/pages/acceso/acceso-denegado.js
├── src/pages/panel/inicio.html
├── src/pages/panel/inicio.js
├── src/pages/panel/mi-cuenta.html
├── src/pages/panel/mi-cuenta.js
├── src/services/entradas.service.js
├── src/services/indicadores.service.js
├── src/services/productos.service.js
├── src/services/reservas.service.js
├── src/services/sesion.service.js
└── src/{atoms,molecules,organisms,templates}/…  (compartidos)
```

## Componentes reutilizados

- `src/atoms/campo/`
- `src/atoms/dato/`
- `src/atoms/enlace/`
- `src/molecules/aviso/`
- `src/molecules/estado-carga/`
- `src/molecules/tarjeta-dato/`
- `src/organisms/formulario/`
- `src/organisms/tabla-datos/`
- `src/organisms/vinculo-telegram/`
- `src/templates/plantilla-autenticacion/`
- `src/templates/plantilla-panel/`

## Endpoints consumidos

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
- `GET /indicadores/:id`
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

**Decisiones**

- El diagnóstico del sistema queda en el código del fallo de la plantilla panel (spec 000).
