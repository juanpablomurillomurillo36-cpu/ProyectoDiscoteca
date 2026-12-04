# Tareas (interfaz): Productos y existencias

**Rama**: `005-productos-existencias` · **Entradas**: [spec.md](spec.md), [plan.md](plan.md)

Formato: `[ID] [P?] Descripción`. `[P]` = puede hacerse en paralelo (archivos distintos). Todas completadas.

## Fase 1 — Base

- [X] T005-001 Revisar la spec del backend `specs/005-productos-existencias` y el contrato de sus endpoints.
- [X] T005-002 [P] Servicio `src/services/productos.service.js` (solo llamadas a la API).

## Fase 2 — Pantallas

- [X] T005-003 [P] Maquetar `src/pages/productos/productos.html` con la plantilla panel y sus `<template>`.
- [X] T005-004 Conectar `src/pages/productos/productos.js`: carga, acciones y mensajes (Productos).
- [X] T005-005 [P] Maquetar `src/pages/productos/producto-detalle.html` con la plantilla panel y sus `<template>`.
- [X] T005-006 Conectar `src/pages/productos/producto-detalle.js`: carga, acciones y mensajes (Detalle de producto).
- [X] T005-007 [P] Maquetar `src/pages/productos/alertas-stock.html` con la plantilla panel y sus `<template>`.
- [X] T005-008 Conectar `src/pages/productos/alertas-stock.js`: carga, acciones y mensajes (Alertas de stock).
- [X] T005-009 [P] Maquetar `src/pages/productos/reporte-inventario.html` con la plantilla panel y sus `<template>`.
- [X] T005-010 Conectar `src/pages/productos/reporte-inventario.js`: carga, acciones y mensajes (Reporte de inventario).

## Fase 3 — Estados, errores y permisos

- [X] T005-011 Estados de carga, vacío y error en cada pantalla.
- [X] T005-012 Errores 409/422 por campo y avisos; 401 al login y 403 «sin permiso».
- [X] T005-013 Botones y enlaces ocultos según permisos (`data-permiso`).

## Fase 4 — Verificación

- [X] T005-014 Revisión automática de las pantallas (consola limpia, sin parciales vacíos, íconos resueltos).
- [X] T005-015 Casos de éxito y error en `docs/pruebas-interfaz.md`.
- [X] T005-016 Capturas de escritorio y celular en `docs/capturas/`.
