# Tareas (interfaz): Clientes VIP

**Rama**: `008-clientes-vip` · **Entradas**: [spec.md](spec.md), [plan.md](plan.md)

Formato: `[ID] [P?] Descripción`. `[P]` = puede hacerse en paralelo (archivos distintos). Todas completadas.

## Fase 1 — Base

- [X] T008-001 Revisar la spec del backend `specs/008-clientes-vip` y el contrato de sus endpoints.
- [X] T008-002 [P] Servicio `src/services/clientes.service.js` (solo llamadas a la API).
- [X] T008-003 [P] Servicio `src/services/vip.service.js` (solo llamadas a la API).

## Fase 2 — Pantallas

- [X] T008-004 [P] Maquetar `src/pages/vip/clientes-vip.html` con la plantilla panel y sus `<template>`.
- [X] T008-005 Conectar `src/pages/vip/clientes-vip.js`: carga, acciones y mensajes (Clientes VIP).
- [X] T008-006 [P] Maquetar `src/pages/vip/cliente-vip-detalle.html` con la plantilla panel y sus `<template>`.
- [X] T008-007 Conectar `src/pages/vip/cliente-vip-detalle.js`: carga, acciones y mensajes (Detalle VIP).
- [X] T008-008 [P] Maquetar `src/pages/vip/niveles-vip.html` con la plantilla panel y sus `<template>`.
- [X] T008-009 Conectar `src/pages/vip/niveles-vip.js`: carga, acciones y mensajes (Niveles VIP).
- [X] T008-010 [P] Maquetar `src/pages/vip/reporte-vip.html` con la plantilla panel y sus `<template>`.
- [X] T008-011 Conectar `src/pages/vip/reporte-vip.js`: carga, acciones y mensajes (Reporte VIP).

## Fase 3 — Estados, errores y permisos

- [X] T008-012 Estados de carga, vacío y error en cada pantalla.
- [X] T008-013 Errores 409/422 por campo y avisos; 401 al login y 403 «sin permiso».
- [X] T008-014 Botones y enlaces ocultos según permisos (`data-permiso`).

## Fase 4 — Verificación

- [X] T008-015 Revisión automática de las pantallas (consola limpia, sin parciales vacíos, íconos resueltos).
- [X] T008-016 Casos de éxito y error en `docs/pruebas-interfaz.md`.
- [X] T008-017 Capturas de escritorio y celular en `docs/capturas/`.
