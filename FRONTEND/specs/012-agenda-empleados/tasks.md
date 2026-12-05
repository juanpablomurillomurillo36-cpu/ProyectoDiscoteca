# Tareas (interfaz): Agenda de empleados

**Rama**: `012-agenda-empleados` · **Entradas**: [spec.md](spec.md), [plan.md](plan.md)

Formato: `[ID] [P?] Descripción`. `[P]` = puede hacerse en paralelo (archivos distintos). Todas completadas.

## Fase 1 — Base

- [X] T012-001 Revisar la spec del backend `specs/012-agenda-empleados` y el contrato de sus endpoints.
- [X] T012-002 [P] Servicio `src/services/empleados.service.js` (solo llamadas a la API).
- [X] T012-003 [P] Servicio `src/services/servicios.service.js` (solo llamadas a la API).
- [X] T012-004 [P] Servicio `src/services/sesion.service.js` (solo llamadas a la API).

## Fase 2 — Pantallas

- [X] T012-005 [P] Maquetar `src/pages/agenda/agenda-empleados.html` con la plantilla panel y sus `<template>`.
- [X] T012-006 Conectar `src/pages/agenda/agenda-empleados.js`: carga, acciones y mensajes (Agenda de empleados).
- [X] T012-007 [P] Maquetar `src/pages/agenda/reporte-agenda-empleados.html` con la plantilla panel y sus `<template>`.
- [X] T012-008 Conectar `src/pages/agenda/reporte-agenda-empleados.js`: carga, acciones y mensajes (Reporte de agenda).

## Fase 3 — Estados, errores y permisos

- [X] T012-009 Estados de carga, vacío y error en cada pantalla.
- [X] T012-010 Errores 409/422 por campo y avisos; 401 al login y 403 «sin permiso».
- [X] T012-011 Botones y enlaces ocultos según permisos (`data-permiso`).

## Fase 4 — Verificación

- [X] T012-012 Revisión automática de las pantallas (consola limpia, sin parciales vacíos, íconos resueltos).
- [X] T012-013 Casos de éxito y error en `docs/pruebas-interfaz.md`.
- [X] T012-014 Capturas de escritorio y celular en `docs/capturas/`.

## Fase 5 — Ajustes del equipo (2026-12-05)

- [X] T012-015 Verificar que el empleado solo ve y reporta su agenda (revisión en navegador).
- [X] T012-016 Recorrido en navegador con Live Server y backend de pruebas; capturas actualizadas.
