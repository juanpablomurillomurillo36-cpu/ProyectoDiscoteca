# Plan de implementación (interfaz): Gestión de usuarios

**Rama**: `002-gestion-usuarios` · **Fecha**: 2026-12-04 · **Spec**: [spec.md](spec.md) · **Backend**: `specs/002-gestion-usuarios/plan.md`

## Resumen

Pantallas vanilla (HTML5 + CSS3 + JS con módulos ES) para el módulo «Gestión de usuarios», armadas con los componentes Atomic Design de `src/` y conectadas a la API propia (`API_URL`, por defecto `http://localhost:3000/api/v1`).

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
├── src/pages/usuarios/usuarios.html
├── src/pages/usuarios/usuarios.js
├── src/pages/usuarios/usuario-detalle.html
├── src/pages/usuarios/usuario-detalle.js
├── src/pages/usuarios/reporte-usuarios.html
├── src/pages/usuarios/reporte-usuarios.js
├── src/services/roles.service.js
├── src/services/sesion.service.js
├── src/services/usuarios.service.js
└── src/{atoms,molecules,organisms,templates}/…  (compartidos)
```

## Componentes reutilizados

- `src/atoms/campo/`
- `src/atoms/dato/`
- `src/atoms/enlace/`
- `src/organisms/modal/`
- `src/organisms/notificacion/`
- `src/organisms/tabla-datos/`
- `src/templates/plantilla-contenido/`
- `src/templates/plantilla-panel/`

## Endpoints consumidos

- `GET /permisos`
- `POST /permisos`
- `GET /permisos/:id`
- `PUT /permisos/:id`
- `PATCH /permisos/:id/estado`
- `GET /permisos/modulos`
- `GET /roles`
- `POST /roles`
- `GET /roles/:id`
- `PUT /roles/:id`
- `PATCH /roles/:id/estado`
- `GET /roles/:id/permisos`
- `PUT /roles/:id/permisos`
- `GET /auth/accesos`
- `POST /auth/login`
- `POST /auth/logout`
- `POST /auth/recuperar`
- `POST /auth/registro`
- `POST /auth/restablecer`
- `GET /auth/sesion`
- `GET /reportes/usuarios`
- `GET /usuarios`
- `POST /usuarios`
- `GET /usuarios/:id`
- `PUT /usuarios/:id`
- `PATCH /usuarios/:id/estado`
- `GET /usuarios/:id/historial`
- `PATCH /usuarios/estado`

## Decisiones

- Los formularios de alta/edición rápidos van en `<dialog>` (organismo modal); los de varias líneas tienen página propia (`*-formulario.html`).
- Los reportes usan `montarReporte`: filtros con validación «desde ≤ hasta», tabla y exportación desde la API.
- Cada fallo de la API se traduce con `ErrorApi.mensajeUsuario`; los 422 se pintan por campo.
