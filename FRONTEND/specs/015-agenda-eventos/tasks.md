# Tareas (interfaz): Agenda de eventos

**Rama**: `015-agenda-eventos` · **Entradas**: [spec.md](spec.md), [plan.md](plan.md)

Formato: `[ID] [P?] Descripción`. `[P]` = puede hacerse en paralelo (archivos distintos). Todas completadas.

## Fase 1 — Base

- [X] T015-001 Revisar la spec del backend `specs/015-agenda-eventos` y el contrato de sus endpoints.
- [X] T015-002 [P] Servicio `src/services/empleados.service.js` (solo llamadas a la API).
- [X] T015-003 [P] Servicio `src/services/eventos.service.js` (solo llamadas a la API).
- [X] T015-004 [P] Servicio `src/services/servicios.service.js` (solo llamadas a la API).
- [X] T015-005 [P] Servicio `src/services/sesion.service.js` (solo llamadas a la API).

## Fase 2 — Pantallas

- [X] T015-006 [P] Maquetar `src/pages/agenda-eventos/agenda-eventos.html` con la plantilla panel y sus `<template>`.
- [X] T015-007 Conectar `src/pages/agenda-eventos/agenda-eventos.js`: carga, acciones y mensajes (Agenda de eventos).
- [X] T015-008 [P] Maquetar `src/pages/agenda-eventos/actividad-detalle.html` con la plantilla panel y sus `<template>`.
- [X] T015-009 Conectar `src/pages/agenda-eventos/actividad-detalle.js`: carga, acciones y mensajes (Actividad del evento).
- [X] T015-010 [P] Maquetar `src/pages/agenda-eventos/recordatorios.html` con la plantilla panel y sus `<template>`.
- [X] T015-011 Conectar `src/pages/agenda-eventos/recordatorios.js`: carga, acciones y mensajes (Recordatorios de eventos).
- [X] T015-012 [P] Maquetar `src/pages/agenda-eventos/reporte-agenda-eventos.html` con la plantilla panel y sus `<template>`.
- [X] T015-013 Conectar `src/pages/agenda-eventos/reporte-agenda-eventos.js`: carga, acciones y mensajes (Reporte de agenda de eventos).
- [X] T015-014 [P] Maquetar `src/pages/cliente/mis-eventos.html` con la plantilla panel y sus `<template>`.
- [X] T015-015 Conectar `src/pages/cliente/mis-eventos.js`: carga, acciones y mensajes (Mis fiestas privadas).

## Fase 3 — Estados, errores y permisos

- [X] T015-016 Estados de carga, vacío y error en cada pantalla.
- [X] T015-017 Errores 409/422 por campo y avisos; 401 al login y 403 «sin permiso».
- [X] T015-018 Botones y enlaces ocultos según permisos (`data-permiso`).

## Fase 4 — Verificación

- [X] T015-019 Revisión automática de las pantallas (consola limpia, sin parciales vacíos, íconos resueltos).
- [X] T015-020 Casos de éxito y error en `docs/pruebas-interfaz.md`.
- [X] T015-021 Capturas de escritorio y celular en `docs/capturas/`.

## Fase 5 — Ajustes del equipo (2026-12-05)

- [X] T015-022 Nueva actividad: casillas de empleados y servicios; crear y luego asignar.
- [X] T015-023 Detalle: aviso del cruce recibido por la URL.
- [X] T015-024 Reporte: texto sobre el alcance por empleado.
- [X] T015-025 Recorrido en navegador con Live Server y backend de pruebas; capturas actualizadas.
