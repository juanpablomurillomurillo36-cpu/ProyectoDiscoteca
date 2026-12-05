# Tareas (interfaz): Reservas

**Rama**: `013-reservas` · **Entradas**: [spec.md](spec.md), [plan.md](plan.md)

Formato: `[ID] [P?] Descripción`. `[P]` = puede hacerse en paralelo (archivos distintos). Todas completadas.

## Fase 1 — Base

- [X] T013-001 Revisar la spec del backend `specs/013-reservas` y el contrato de sus endpoints.
- [X] T013-002 [P] Servicio `src/services/clientes.service.js` (solo llamadas a la API).
- [X] T013-003 [P] Servicio `src/services/reservas.service.js` (solo llamadas a la API).
- [X] T013-004 [P] Servicio `src/services/servicios.service.js` (solo llamadas a la API).

## Fase 2 — Pantallas

- [X] T013-005 [P] Maquetar `src/pages/reservas/reservas.html` con la plantilla panel y sus `<template>`.
- [X] T013-006 Conectar `src/pages/reservas/reservas.js`: carga, acciones y mensajes (Reservas).
- [X] T013-007 [P] Maquetar `src/pages/reservas/reserva-formulario.html` con la plantilla panel y sus `<template>`.
- [X] T013-008 Conectar `src/pages/reservas/reserva-formulario.js`: carga, acciones y mensajes (Nueva reserva).
- [X] T013-009 [P] Maquetar `src/pages/reservas/reserva-detalle.html` con la plantilla panel y sus `<template>`.
- [X] T013-010 Conectar `src/pages/reservas/reserva-detalle.js`: carga, acciones y mensajes (Detalle de reserva).
- [X] T013-011 [P] Maquetar `src/pages/reservas/espacios.html` con la plantilla panel y sus `<template>`.
- [X] T013-012 Conectar `src/pages/reservas/espacios.js`: carga, acciones y mensajes (Espacios).
- [X] T013-013 [P] Maquetar `src/pages/reservas/reporte-reservas.html` con la plantilla panel y sus `<template>`.
- [X] T013-014 Conectar `src/pages/reservas/reporte-reservas.js`: carga, acciones y mensajes (Reporte de reservas).
- [X] T013-015 [P] Maquetar `src/pages/cliente/mis-reservas.html` con la plantilla panel y sus `<template>`.
- [X] T013-016 Conectar `src/pages/cliente/mis-reservas.js`: carga, acciones y mensajes (Mis reservas).

## Fase 3 — Estados, errores y permisos

- [X] T013-017 Estados de carga, vacío y error en cada pantalla.
- [X] T013-018 Errores 409/422 por campo y avisos; 401 al login y 403 «sin permiso».
- [X] T013-019 Botones y enlaces ocultos según permisos (`data-permiso`).

## Fase 4 — Verificación

- [X] T013-020 Revisión automática de las pantallas (consola limpia, sin parciales vacíos, íconos resueltos).
- [X] T013-021 Casos de éxito y error en `docs/pruebas-interfaz.md`.
- [X] T013-022 Capturas de escritorio y celular en `docs/capturas/`.

## Fase 5 — Ajustes del equipo (2026-12-05)

- [X] T013-023 Búsqueda automática de espacios en Mis reservas y en el formulario del personal.
- [X] T013-024 Texto de cada espacio con consumo mínimo y valor de la reserva.
- [X] T013-025 Espacios: columna y campo del valor de la reserva.
- [X] T013-026 Recorrido en navegador con Live Server y backend de pruebas; capturas actualizadas.
