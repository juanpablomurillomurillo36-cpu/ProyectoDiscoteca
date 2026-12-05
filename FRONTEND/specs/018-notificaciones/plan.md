# Plan de implementación (interfaz): Notificaciones

**Rama**: `018-notificaciones` · **Fecha**: 2026-12-04 · **Spec**: [spec.md](spec.md) · **Backend**: `specs/018-notificaciones/plan.md`

## Resumen

Pantallas vanilla (HTML5 + CSS3 + JS con módulos ES) para el módulo «Notificaciones», armadas con los componentes Atomic Design de `src/` y conectadas a la API propia (`API_URL`, por defecto `http://localhost:3000/api/v1`).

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
├── src/pages/notificaciones/campanas.html
├── src/pages/notificaciones/campanas.js
├── src/pages/notificaciones/campana-detalle.html
├── src/pages/notificaciones/campana-detalle.js
├── src/pages/notificaciones/plantillas.html
├── src/pages/notificaciones/plantillas.js
├── src/pages/notificaciones/listas.html
├── src/pages/notificaciones/listas.js
├── src/pages/notificaciones/lista-detalle.html
├── src/pages/notificaciones/lista-detalle.js
├── src/pages/notificaciones/metricas.html
├── src/pages/notificaciones/metricas.js
├── src/pages/notificaciones/cumpleanos.html
├── src/pages/notificaciones/cumpleanos.js
├── src/pages/cliente/mis-notificaciones.html
├── src/pages/cliente/mis-notificaciones.js
├── src/pages/publico/baja.html
├── src/pages/publico/baja.js
├── src/pages/notificaciones/criterios-lista.js
├── src/services/clientes.service.js
├── src/services/eventos.service.js
├── src/services/notificaciones.service.js
├── src/services/sesion.service.js
└── src/{atoms,molecules,organisms,templates}/…  (compartidos)
```

## Componentes reutilizados

- `src/atoms/boton/`
- `src/atoms/campo/`
- `src/atoms/dato/`
- `src/atoms/enlace/`
- `src/atoms/insignia/`
- `src/molecules/aviso/`
- `src/organisms/formulario/`
- `src/organisms/modal/`
- `src/organisms/notificacion/`
- `src/organisms/tabla-datos/`
- `src/organisms/vinculo-telegram/`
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

- `src/organisms/campos-cliente/` (`conectarUbicacion`, `fijarUbicacion`)

**Endpoints que se agregan o cambian**

- `GET /listas?automatica=true|false`
- `GET /ubicaciones/departamentos/:codigo/municipios`

**Decisiones**

- Las listas automáticas se sincronizan en el backend cada vez que se listan; la interfaz no las crea.
