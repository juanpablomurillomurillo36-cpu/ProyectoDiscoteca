# Tareas (interfaz): Compras

**Rama**: `006-compras` · **Entradas**: [spec.md](spec.md), [plan.md](plan.md)

Formato: `[ID] [P?] Descripción`. `[P]` = puede hacerse en paralelo (archivos distintos). Todas completadas.

## Fase 1 — Base

- [X] T006-001 Revisar la spec del backend `specs/006-compras` y el contrato de sus endpoints.
- [X] T006-002 [P] Servicio `src/services/compras.service.js` (solo llamadas a la API).
- [X] T006-003 [P] Servicio `src/services/productos.service.js` (solo llamadas a la API).
- [X] T006-004 [P] Servicio `src/services/proveedores.service.js` (solo llamadas a la API).

## Fase 2 — Pantallas

- [X] T006-005 [P] Maquetar `src/pages/compras/compras.html` con la plantilla panel y sus `<template>`.
- [X] T006-006 Conectar `src/pages/compras/compras.js`: carga, acciones y mensajes (Compras).
- [X] T006-007 [P] Maquetar `src/pages/compras/compra-formulario.html` con la plantilla panel y sus `<template>`.
- [X] T006-008 Conectar `src/pages/compras/compra-formulario.js`: carga, acciones y mensajes (Compra).
- [X] T006-009 [P] Maquetar `src/pages/compras/compra-detalle.html` con la plantilla panel y sus `<template>`.
- [X] T006-010 Conectar `src/pages/compras/compra-detalle.js`: carga, acciones y mensajes (Detalle de compra).
- [X] T006-011 [P] Maquetar `src/pages/compras/reporte-compras.html` con la plantilla panel y sus `<template>`.
- [X] T006-012 Conectar `src/pages/compras/reporte-compras.js`: carga, acciones y mensajes (Reporte de compras).

## Fase 3 — Estados, errores y permisos

- [X] T006-013 Estados de carga, vacío y error en cada pantalla.
- [X] T006-014 Errores 409/422 por campo y avisos; 401 al login y 403 «sin permiso».
- [X] T006-015 Botones y enlaces ocultos según permisos (`data-permiso`).

## Fase 4 — Verificación

- [X] T006-016 Revisión automática de las pantallas (consola limpia, sin parciales vacíos, íconos resueltos).
- [X] T006-017 Casos de éxito y error en `docs/pruebas-interfaz.md`.
- [X] T006-018 Capturas de escritorio y celular en `docs/capturas/`.
