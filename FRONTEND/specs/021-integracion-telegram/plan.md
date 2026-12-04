# Plan de implementación (interfaz): Integración con la API externa de Telegram

**Rama**: `021-integracion-telegram` · **Fecha**: 2026-12-04 · **Spec**: [spec.md](spec.md) · **Backend**: `specs/021-integracion-telegram/plan.md`

## Resumen

Pantallas vanilla (HTML5 + CSS3 + JS con módulos ES) para el módulo «Integración con la API externa de Telegram», armadas con los componentes Atomic Design de `src/` y conectadas a la API propia (`API_URL`, por defecto `http://localhost:3000/api/v1`).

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
├── src/pages/telegram/administracion-bot.html
├── src/pages/telegram/administracion-bot.js
├── src/pages/cliente/mi-perfil.html
├── src/pages/cliente/mi-perfil.js
├── src/pages/cliente/mis-notificaciones.html
├── src/pages/cliente/mis-notificaciones.js
├── src/pages/clientes/cliente-detalle.html
├── src/pages/clientes/cliente-detalle.js
├── src/services/clientes.service.js
├── src/services/notificaciones.service.js
├── src/services/telegram.service.js
└── src/{atoms,molecules,organisms,templates}/…  (compartidos)
```

## Componentes reutilizados

- `src/atoms/boton/`
- `src/atoms/codigo-qr/`
- `src/atoms/dato/`
- `src/atoms/enlace/`
- `src/atoms/icono/`
- `src/molecules/campo-formulario/`
- `src/organisms/formulario/`
- `src/organisms/modal/`
- `src/organisms/notificacion/`
- `src/organisms/pestanas/`
- `src/organisms/tabla-datos/`
- `src/organisms/vinculo-telegram/`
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
- `GET /campanas`
- `POST /campanas`
- `GET /campanas/:id`
- `PUT /campanas/:id`
- `POST /campanas/:id/envio`
- `PATCH /campanas/:id/estado`
- `GET /campanas/metricas`
- `GET /clientes/me/suscripciones`
- `PUT /clientes/me/suscripciones`
- `GET /configuracion/cumpleanos`
- `PUT /configuracion/cumpleanos`
- `POST /configuracion/cumpleanos/ejecucion`
- `GET /listas`
- `POST /listas`
- `GET /listas/:id`
- `PUT /listas/:id`
- `PATCH /listas/:id/estado`
- `GET /listas/:id/exportacion`
- `POST /listas/:id/importacion`
- `POST /listas/:id/miembros`
- `GET /plantillas`
- `POST /plantillas`
- `GET /plantillas/:id`
- `PUT /plantillas/:id`
- `POST /plantillas/:id/duplicado`
- `PATCH /plantillas/:id/estado`
- `POST /plantillas/:id/prueba`
- `POST /suscripciones/baja`
- `GET /telegram/bot`
- `PUT /telegram/bot`
- `PUT /telegram/bot/comandos`
- `POST /telegram/bot/mensajes`
- `PATCH /telegram/bot/polling`
- `POST /telegram/clientes/:id/vinculos`
- `GET /telegram/envios`
- `GET /telegram/estado`
- `GET /telegram/vinculos`
- `POST /telegram/vinculos`
- `PATCH /telegram/vinculos/:id/estado`
- `DELETE /telegram/vinculos/me`
- `GET /telegram/vinculos/me`

## Decisiones

- Los formularios de alta/edición rápidos van en `<dialog>` (organismo modal); los de varias líneas tienen página propia (`*-formulario.html`).
- Los reportes usan `montarReporte`: filtros con validación «desde ≤ hasta», tabla y exportación desde la API.
- Cada fallo de la API se traduce con `ErrorApi.mensajeUsuario`; los 422 se pintan por campo.
