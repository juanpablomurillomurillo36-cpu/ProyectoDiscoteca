# Tareas (interfaz): Proveedores

**Rama**: `004-proveedores` · **Entradas**: [spec.md](spec.md), [plan.md](plan.md)

Formato: `[ID] [P?] Descripción`. `[P]` = puede hacerse en paralelo (archivos distintos). Todas completadas.

## Fase 1 — Base

- [X] T004-001 Revisar la spec del backend `specs/004-proveedores` y el contrato de sus endpoints.
- [X] T004-002 [P] Servicio `src/services/proveedores.service.js` (solo llamadas a la API).

## Fase 2 — Pantallas

- [X] T004-003 [P] Maquetar `src/pages/proveedores/proveedores.html` con la plantilla panel y sus `<template>`.
- [X] T004-004 Conectar `src/pages/proveedores/proveedores.js`: carga, acciones y mensajes (Proveedores).
- [X] T004-005 [P] Maquetar `src/pages/proveedores/proveedor-detalle.html` con la plantilla panel y sus `<template>`.
- [X] T004-006 Conectar `src/pages/proveedores/proveedor-detalle.js`: carga, acciones y mensajes (Detalle de proveedor).
- [X] T004-007 [P] Maquetar `src/pages/proveedores/reporte-proveedores.html` con la plantilla panel y sus `<template>`.
- [X] T004-008 Conectar `src/pages/proveedores/reporte-proveedores.js`: carga, acciones y mensajes (Reporte de proveedores).

## Fase 3 — Estados, errores y permisos

- [X] T004-009 Estados de carga, vacío y error en cada pantalla.
- [X] T004-010 Errores 409/422 por campo y avisos; 401 al login y 403 «sin permiso».
- [X] T004-011 Botones y enlaces ocultos según permisos (`data-permiso`).

## Fase 4 — Verificación

- [X] T004-012 Revisión automática de las pantallas (consola limpia, sin parciales vacíos, íconos resueltos).
- [X] T004-013 Casos de éxito y error en `docs/pruebas-interfaz.md`.
- [X] T004-014 Capturas de escritorio y celular en `docs/capturas/`.
