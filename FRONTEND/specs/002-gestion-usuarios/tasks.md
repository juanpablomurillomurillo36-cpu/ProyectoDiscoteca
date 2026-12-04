# Tareas (interfaz): Gestión de usuarios

**Rama**: `002-gestion-usuarios` · **Entradas**: [spec.md](spec.md), [plan.md](plan.md)

Formato: `[ID] [P?] Descripción`. `[P]` = puede hacerse en paralelo (archivos distintos). Todas completadas.

## Fase 1 — Base

- [X] T002-001 Revisar la spec del backend `specs/002-gestion-usuarios` y el contrato de sus endpoints.
- [X] T002-002 [P] Servicio `src/services/roles.service.js` (solo llamadas a la API).
- [X] T002-003 [P] Servicio `src/services/sesion.service.js` (solo llamadas a la API).
- [X] T002-004 [P] Servicio `src/services/usuarios.service.js` (solo llamadas a la API).

## Fase 2 — Pantallas

- [X] T002-005 [P] Maquetar `src/pages/usuarios/usuarios.html` con la plantilla panel y sus `<template>`.
- [X] T002-006 Conectar `src/pages/usuarios/usuarios.js`: carga, acciones y mensajes (Usuarios).
- [X] T002-007 [P] Maquetar `src/pages/usuarios/usuario-detalle.html` con la plantilla panel y sus `<template>`.
- [X] T002-008 Conectar `src/pages/usuarios/usuario-detalle.js`: carga, acciones y mensajes (Detalle de usuario).
- [X] T002-009 [P] Maquetar `src/pages/usuarios/reporte-usuarios.html` con la plantilla panel y sus `<template>`.
- [X] T002-010 Conectar `src/pages/usuarios/reporte-usuarios.js`: carga, acciones y mensajes (Reporte de usuarios).

## Fase 3 — Estados, errores y permisos

- [X] T002-011 Estados de carga, vacío y error en cada pantalla.
- [X] T002-012 Errores 409/422 por campo y avisos; 401 al login y 403 «sin permiso».
- [X] T002-013 Botones y enlaces ocultos según permisos (`data-permiso`).

## Fase 4 — Verificación

- [X] T002-014 Revisión automática de las pantallas (consola limpia, sin parciales vacíos, íconos resueltos).
- [X] T002-015 Casos de éxito y error en `docs/pruebas-interfaz.md`.
- [X] T002-016 Capturas de escritorio y celular en `docs/capturas/`.
