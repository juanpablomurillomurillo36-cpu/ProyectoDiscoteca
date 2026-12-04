# Tareas (interfaz): Ventas

**Rama**: `017-ventas` · **Entradas**: [spec.md](spec.md), [plan.md](plan.md)

Formato: `[ID] [P?] Descripción`. `[P]` = puede hacerse en paralelo (archivos distintos). Todas completadas.

## Fase 1 — Base

- [X] T017-001 Revisar la spec del backend `specs/017-ventas` y el contrato de sus endpoints.
- [X] T017-002 [P] Servicio `src/services/clientes.service.js` (solo llamadas a la API).
- [X] T017-003 [P] Servicio `src/services/pedidos.service.js` (solo llamadas a la API).
- [X] T017-004 [P] Servicio `src/services/sesion.service.js` (solo llamadas a la API).
- [X] T017-005 [P] Servicio `src/services/ventas.service.js` (solo llamadas a la API).

## Fase 2 — Pantallas

- [X] T017-006 [P] Maquetar `src/pages/ventas/ventas.html` con la plantilla panel y sus `<template>`.
- [X] T017-007 Conectar `src/pages/ventas/ventas.js`: carga, acciones y mensajes (Ventas).
- [X] T017-008 [P] Maquetar `src/pages/ventas/venta-nueva.html` con la plantilla panel y sus `<template>`.
- [X] T017-009 Conectar `src/pages/ventas/venta-nueva.js`: carga, acciones y mensajes (Nueva venta).
- [X] T017-010 [P] Maquetar `src/pages/ventas/venta-detalle.html` con la plantilla panel y sus `<template>`.
- [X] T017-011 Conectar `src/pages/ventas/venta-detalle.js`: carga, acciones y mensajes (Detalle de venta).
- [X] T017-012 [P] Maquetar `src/pages/ventas/reporte-ventas.html` con la plantilla panel y sus `<template>`.
- [X] T017-013 Conectar `src/pages/ventas/reporte-ventas.js`: carga, acciones y mensajes (Reporte de ventas).
- [X] T017-014 [P] Maquetar `src/pages/pedidos/pedido-detalle.html` con la plantilla panel y sus `<template>`.
- [X] T017-015 Conectar `src/pages/pedidos/pedido-detalle.js`: carga, acciones y mensajes (Detalle de pedido).

## Fase 3 — Estados, errores y permisos

- [X] T017-016 Estados de carga, vacío y error en cada pantalla.
- [X] T017-017 Errores 409/422 por campo y avisos; 401 al login y 403 «sin permiso».
- [X] T017-018 Botones y enlaces ocultos según permisos (`data-permiso`).

## Fase 4 — Verificación

- [X] T017-019 Revisión automática de las pantallas (consola limpia, sin parciales vacíos, íconos resueltos).
- [X] T017-020 Casos de éxito y error en `docs/pruebas-interfaz.md`.
- [X] T017-021 Capturas de escritorio y celular en `docs/capturas/`.
