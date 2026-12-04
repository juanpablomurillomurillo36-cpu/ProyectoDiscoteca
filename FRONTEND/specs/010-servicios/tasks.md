# Tareas (interfaz): Servicios

**Rama**: `010-servicios` · **Entradas**: [spec.md](spec.md), [plan.md](plan.md)

Formato: `[ID] [P?] Descripción`. `[P]` = puede hacerse en paralelo (archivos distintos). Todas completadas.

## Fase 1 — Base

- [X] T010-001 Revisar la spec del backend `specs/010-servicios` y el contrato de sus endpoints.
- [X] T010-002 [P] Servicio `src/services/servicios.service.js` (solo llamadas a la API).

## Fase 2 — Pantallas

- [X] T010-003 [P] Maquetar `src/pages/servicios/servicios.html` con la plantilla panel y sus `<template>`.
- [X] T010-004 Conectar `src/pages/servicios/servicios.js`: carga, acciones y mensajes (Servicios).
- [X] T010-005 [P] Maquetar `src/pages/servicios/reporte-servicios.html` con la plantilla panel y sus `<template>`.
- [X] T010-006 Conectar `src/pages/servicios/reporte-servicios.js`: carga, acciones y mensajes (Reporte de servicios).

## Fase 3 — Estados, errores y permisos

- [X] T010-007 Estados de carga, vacío y error en cada pantalla.
- [X] T010-008 Errores 409/422 por campo y avisos; 401 al login y 403 «sin permiso».
- [X] T010-009 Botones y enlaces ocultos según permisos (`data-permiso`).

## Fase 4 — Verificación

- [X] T010-010 Revisión automática de las pantallas (consola limpia, sin parciales vacíos, íconos resueltos).
- [X] T010-011 Casos de éxito y error en `docs/pruebas-interfaz.md`.
- [X] T010-012 Capturas de escritorio y celular en `docs/capturas/`.
