# Tareas (interfaz): Roles y permisos

**Rama**: `001-roles-permisos` · **Entradas**: [spec.md](spec.md), [plan.md](plan.md)

Formato: `[ID] [P?] Descripción`. `[P]` = puede hacerse en paralelo (archivos distintos). Todas completadas.

## Fase 1 — Base

- [X] T001-001 Revisar la spec del backend `specs/001-roles-permisos` y el contrato de sus endpoints.
- [X] T001-002 [P] Servicio `src/services/roles.service.js` (solo llamadas a la API).
- [X] T001-003 [P] Servicio `src/services/sesion.service.js` (solo llamadas a la API).

## Fase 2 — Pantallas

- [X] T001-004 [P] Maquetar `src/pages/roles/roles.html` con la plantilla panel y sus `<template>`.
- [X] T001-005 Conectar `src/pages/roles/roles.js`: carga, acciones y mensajes (Roles).
- [X] T001-006 [P] Maquetar `src/pages/roles/permisos.html` con la plantilla panel y sus `<template>`.
- [X] T001-007 Conectar `src/pages/roles/permisos.js`: carga, acciones y mensajes (Permisos).
- [X] T001-008 [P] Maquetar `src/pages/roles/rol-permisos.html` con la plantilla panel y sus `<template>`.
- [X] T001-009 Conectar `src/pages/roles/rol-permisos.js`: carga, acciones y mensajes (Permisos del rol).

## Fase 3 — Estados, errores y permisos

- [X] T001-010 Estados de carga, vacío y error en cada pantalla.
- [X] T001-011 Errores 409/422 por campo y avisos; 401 al login y 403 «sin permiso».
- [X] T001-012 Botones y enlaces ocultos según permisos (`data-permiso`).

## Fase 4 — Verificación

- [X] T001-013 Revisión automática de las pantallas (consola limpia, sin parciales vacíos, íconos resueltos).
- [X] T001-014 Casos de éxito y error en `docs/pruebas-interfaz.md`.
- [X] T001-015 Capturas de escritorio y celular en `docs/capturas/`.

## Fase 5 — Ajustes del equipo (2026-12-05)

- [X] T001-016 Organismo `selector-acciones` (fieldset con grupos `<details>` por módulo, búsqueda, *Todas / Ninguna* y total marcado).
- [X] T001-017 Permisos: diálogo de paquete con el selector, filtro y columna de tipo, «Editar» para paquetes (`PUT /permisos/:id`).
- [X] T001-018 Roles: «Permisos iniciales» con el selector de acciones.
- [X] T001-019 Formulario: los errores de un grupo de casillas (RadioNodeList) van al aviso del formulario.
- [X] T001-020 Recorrido en navegador con Live Server y backend de pruebas; capturas actualizadas.
