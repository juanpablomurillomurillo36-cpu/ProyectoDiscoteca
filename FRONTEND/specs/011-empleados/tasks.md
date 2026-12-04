# Tareas (interfaz): Empleados y categorías de empleados

**Rama**: `011-empleados` · **Entradas**: [spec.md](spec.md), [plan.md](plan.md)

Formato: `[ID] [P?] Descripción`. `[P]` = puede hacerse en paralelo (archivos distintos). Todas completadas.

## Fase 1 — Base

- [X] T011-001 Revisar la spec del backend `specs/011-empleados` y el contrato de sus endpoints.
- [X] T011-002 [P] Servicio `src/services/empleados.service.js` (solo llamadas a la API).
- [X] T011-003 [P] Servicio `src/services/roles.service.js` (solo llamadas a la API).
- [X] T011-004 [P] Servicio `src/services/sesion.service.js` (solo llamadas a la API).

## Fase 2 — Pantallas

- [X] T011-005 [P] Maquetar `src/pages/empleados/empleados.html` con la plantilla panel y sus `<template>`.
- [X] T011-006 Conectar `src/pages/empleados/empleados.js`: carga, acciones y mensajes (Empleados).
- [X] T011-007 [P] Maquetar `src/pages/empleados/empleado-detalle.html` con la plantilla panel y sus `<template>`.
- [X] T011-008 Conectar `src/pages/empleados/empleado-detalle.js`: carga, acciones y mensajes (Detalle de empleado).
- [X] T011-009 [P] Maquetar `src/pages/empleados/categorias-empleados.html` con la plantilla panel y sus `<template>`.
- [X] T011-010 Conectar `src/pages/empleados/categorias-empleados.js`: carga, acciones y mensajes (Categorías de empleados).
- [X] T011-011 [P] Maquetar `src/pages/empleados/reporte-empleados.html` con la plantilla panel y sus `<template>`.
- [X] T011-012 Conectar `src/pages/empleados/reporte-empleados.js`: carga, acciones y mensajes (Reporte de empleados).

## Fase 3 — Estados, errores y permisos

- [X] T011-013 Estados de carga, vacío y error en cada pantalla.
- [X] T011-014 Errores 409/422 por campo y avisos; 401 al login y 403 «sin permiso».
- [X] T011-015 Botones y enlaces ocultos según permisos (`data-permiso`).

## Fase 4 — Verificación

- [X] T011-016 Revisión automática de las pantallas (consola limpia, sin parciales vacíos, íconos resueltos).
- [X] T011-017 Casos de éxito y error en `docs/pruebas-interfaz.md`.
- [X] T011-018 Capturas de escritorio y celular en `docs/capturas/`.
