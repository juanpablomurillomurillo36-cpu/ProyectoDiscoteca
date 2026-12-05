# Tareas (interfaz): Programa de puntos

**Rama**: `019-programa-puntos` · **Entradas**: [spec.md](spec.md), [plan.md](plan.md)

Formato: `[ID] [P?] Descripción`. `[P]` = puede hacerse en paralelo (archivos distintos). Todas completadas.

## Fase 1 — Base

- [X] T019-001 Revisar la spec del backend `specs/019-programa-puntos` y el contrato de sus endpoints.
- [X] T019-002 [P] Servicio `src/services/productos.service.js` (solo llamadas a la API).
- [X] T019-003 [P] Servicio `src/services/puntos.service.js` (solo llamadas a la API).
- [X] T019-004 [P] Servicio `src/services/servicios.service.js` (solo llamadas a la API).
- [X] T019-005 [P] Servicio `src/services/sesion.service.js` (solo llamadas a la API).

## Fase 2 — Pantallas

- [X] T019-006 [P] Maquetar `src/pages/puntos/puntos-clientes.html` con la plantilla panel y sus `<template>`.
- [X] T019-007 Conectar `src/pages/puntos/puntos-clientes.js`: carga, acciones y mensajes (Puntos de clientes).
- [X] T019-008 [P] Maquetar `src/pages/puntos/recompensas.html` con la plantilla panel y sus `<template>`.
- [X] T019-009 Conectar `src/pages/puntos/recompensas.js`: carga, acciones y mensajes (Recompensas).
- [X] T019-010 [P] Maquetar `src/pages/puntos/reglas.html` con la plantilla panel y sus `<template>`.
- [X] T019-011 Conectar `src/pages/puntos/reglas.js`: carga, acciones y mensajes (Reglas de puntos).
- [X] T019-012 [P] Maquetar `src/pages/puntos/reporte-puntos.html` con la plantilla panel y sus `<template>`.
- [X] T019-013 Conectar `src/pages/puntos/reporte-puntos.js`: carga, acciones y mensajes (Reporte de puntos).
- [X] T019-014 [P] Maquetar `src/pages/cliente/mis-puntos.html` con la plantilla panel y sus `<template>`.
- [X] T019-015 Conectar `src/pages/cliente/mis-puntos.js`: carga, acciones y mensajes (Mis puntos).

## Fase 3 — Estados, errores y permisos

- [X] T019-016 Estados de carga, vacío y error en cada pantalla.
- [X] T019-017 Errores 409/422 por campo y avisos; 401 al login y 403 «sin permiso».
- [X] T019-018 Botones y enlaces ocultos según permisos (`data-permiso`).

## Fase 4 — Verificación

- [X] T019-019 Revisión automática de las pantallas (consola limpia, sin parciales vacíos, íconos resueltos).
- [X] T019-020 Casos de éxito y error en `docs/pruebas-interfaz.md`.
- [X] T019-021 Capturas de escritorio y celular en `docs/capturas/`.

## Fase 5 — Ajustes del equipo (2026-12-05)

- [X] T019-022 Mis puntos: quitar las barras de avance y listar solo las recompensas alcanzables.
- [X] T019-023 Recorrido en navegador con Live Server y backend de pruebas; capturas actualizadas.
