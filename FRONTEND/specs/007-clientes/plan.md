# Plan de implementación (interfaz): Clientes y categorías de clientes

**Rama**: `007-clientes` · **Fecha**: 2026-12-04 · **Spec**: [spec.md](spec.md) · **Backend**: `specs/007-clientes/plan.md`

## Resumen

Pantallas vanilla (HTML5 + CSS3 + JS con módulos ES) para el módulo «Clientes y categorías de clientes», armadas con los componentes Atomic Design de `src/` y conectadas a la API propia (`API_URL`, por defecto `http://localhost:3000/api/v1`).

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
├── src/pages/clientes/clientes.html
├── src/pages/clientes/clientes.js
├── src/pages/clientes/cliente-detalle.html
├── src/pages/clientes/cliente-detalle.js
├── src/pages/clientes/categorias-clientes.html
├── src/pages/clientes/categorias-clientes.js
├── src/pages/clientes/reporte-clientes.html
├── src/pages/clientes/reporte-clientes.js
├── src/pages/acceso/registro.html
├── src/pages/acceso/registro.js
├── src/pages/cliente/mi-perfil.html
├── src/pages/cliente/mi-perfil.js
├── src/services/clientes.service.js
├── src/services/sesion.service.js
├── src/services/telegram.service.js
└── src/{atoms,molecules,organisms,templates}/…  (compartidos)
```

## Componentes reutilizados

- `src/atoms/boton/`
- `src/atoms/campo/`
- `src/atoms/codigo-qr/`
- `src/atoms/dato/`
- `src/atoms/enlace/`
- `src/organisms/campos-cliente/`
- `src/organisms/formulario/`
- `src/organisms/modal/`
- `src/organisms/notificacion/`
- `src/organisms/tabla-datos/`
- `src/organisms/vinculo-telegram/`
- `src/templates/plantilla-autenticacion/`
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
- `GET /auth/accesos`
- `POST /auth/login`
- `POST /auth/logout`
- `POST /auth/recuperar`
- `POST /auth/registro`
- `POST /auth/restablecer`
- `GET /auth/sesion`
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

## Ajustes del 2026-12-05

Pedido del equipo (17 puntos); ver `FRONTEND/CAMBIOS.md` [1.2.0].

**Componentes nuevos o ampliados**

- `src/organisms/campos-cliente/` (selects de ubicación)

**Endpoints que se agregan o cambian**

- `GET /ubicaciones/departamentos`
- `GET /ubicaciones/departamentos/:codigo/municipios`

**Decisiones**

- Los lugares vienen del backend (`GET /ubicaciones/...`, datos DIVIPOLA del DANE); el frontend no guarda listas propias.
- Mientras no haya SMTP, el correo con la contraseña se escribe en la consola del backend (decisión del usuario: configurará SMTP después).
