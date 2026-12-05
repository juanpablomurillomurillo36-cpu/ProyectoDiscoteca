# Tareas (interfaz): Control de entradas

**Rama**: `009-control-entradas` · **Entradas**: [spec.md](spec.md), [plan.md](plan.md)

Formato: `[ID] [P?] Descripción`. `[P]` = puede hacerse en paralelo (archivos distintos). Todas completadas.

## Fase 1 — Base

- [X] T009-001 Revisar la spec del backend `specs/009-control-entradas` y el contrato de sus endpoints.
- [X] T009-002 [P] Servicio `src/services/clientes.service.js` (solo llamadas a la API).
- [X] T009-003 [P] Servicio `src/services/entradas.service.js` (solo llamadas a la API).

## Fase 2 — Pantallas

- [X] T009-004 [P] Maquetar `src/pages/entradas/control-ingreso.html` con la plantilla panel y sus `<template>`.
- [X] T009-005 Conectar `src/pages/entradas/control-ingreso.js`: carga, acciones y mensajes (Control de ingreso).
- [X] T009-006 [P] Maquetar `src/pages/entradas/ingresos.html` con la plantilla panel y sus `<template>`.
- [X] T009-007 Conectar `src/pages/entradas/ingresos.js`: carga, acciones y mensajes (Ingresos).
- [X] T009-008 [P] Maquetar `src/pages/entradas/aforo.html` con la plantilla panel y sus `<template>`.
- [X] T009-009 Conectar `src/pages/entradas/aforo.js`: carga, acciones y mensajes (Aforo).
- [X] T009-010 [P] Maquetar `src/pages/entradas/codigos-qr.html` con la plantilla panel y sus `<template>`.
- [X] T009-011 Conectar `src/pages/entradas/codigos-qr.js`: carga, acciones y mensajes (Códigos QR).
- [X] T009-012 [P] Maquetar `src/pages/entradas/reporte-ingresos.html` con la plantilla panel y sus `<template>`.
- [X] T009-013 Conectar `src/pages/entradas/reporte-ingresos.js`: carga, acciones y mensajes (Reporte de afluencia).

## Fase 3 — Estados, errores y permisos

- [X] T009-014 Estados de carga, vacío y error en cada pantalla.
- [X] T009-015 Errores 409/422 por campo y avisos; 401 al login y 403 «sin permiso».
- [X] T009-016 Botones y enlaces ocultos según permisos (`data-permiso`).

## Fase 4 — Verificación

- [X] T009-017 Revisión automática de las pantallas (consola limpia, sin parciales vacíos, íconos resueltos).
- [X] T009-018 Casos de éxito y error en `docs/pruebas-interfaz.md`.
- [X] T009-019 Capturas de escritorio y celular en `docs/capturas/`.

## Fase 5 — Ajustes del equipo (2026-12-05)

- [X] T009-020 Registro rápido: solo datos de la persona y su entrada; ficha de persona sin cuenta o del cliente existente.
- [X] T009-021 Campos del cliente en modo básico: ocultar también el teléfono.
- [X] T009-022 Recorrido en navegador con Live Server y backend de pruebas; capturas actualizadas.
