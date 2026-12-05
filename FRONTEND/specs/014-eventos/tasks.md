# Tareas (interfaz): Eventos y fichas técnicas

**Rama**: `014-eventos` · **Entradas**: [spec.md](spec.md), [plan.md](plan.md)

Formato: `[ID] [P?] Descripción`. `[P]` = puede hacerse en paralelo (archivos distintos). Todas completadas.

## Fase 1 — Base

- [X] T014-001 Revisar la spec del backend `specs/014-eventos` y el contrato de sus endpoints.
- [X] T014-002 [P] Servicio `src/services/clientes.service.js` (solo llamadas a la API).
- [X] T014-003 [P] Servicio `src/services/eventos.service.js` (solo llamadas a la API).
- [X] T014-004 [P] Servicio `src/services/servicios.service.js` (solo llamadas a la API).
- [X] T014-005 [P] Servicio `src/services/sesion.service.js` (solo llamadas a la API).

## Fase 2 — Pantallas

- [X] T014-006 [P] Maquetar `src/pages/eventos/eventos.html` con la plantilla panel y sus `<template>`.
- [X] T014-007 Conectar `src/pages/eventos/eventos.js`: carga, acciones y mensajes (Eventos).
- [X] T014-008 [P] Maquetar `src/pages/eventos/evento-detalle.html` con la plantilla panel y sus `<template>`.
- [X] T014-009 Conectar `src/pages/eventos/evento-detalle.js`: carga, acciones y mensajes (Detalle de evento).
- [X] T014-010 [P] Maquetar `src/pages/eventos/fichas-tecnicas.html` con la plantilla panel y sus `<template>`.
- [X] T014-011 Conectar `src/pages/eventos/fichas-tecnicas.js`: carga, acciones y mensajes (Fichas técnicas).
- [X] T014-012 [P] Maquetar `src/pages/eventos/ficha-detalle.html` con la plantilla panel y sus `<template>`.
- [X] T014-013 Conectar `src/pages/eventos/ficha-detalle.js`: carga, acciones y mensajes (Ficha técnica).
- [X] T014-014 [P] Maquetar `src/pages/eventos/tematicas.html` con la plantilla panel y sus `<template>`.
- [X] T014-015 Conectar `src/pages/eventos/tematicas.js`: carga, acciones y mensajes (Temáticas).
- [X] T014-016 [P] Maquetar `src/pages/eventos/reporte-eventos.html` con la plantilla panel y sus `<template>`.
- [X] T014-017 Conectar `src/pages/eventos/reporte-eventos.js`: carga, acciones y mensajes (Reporte de eventos).
- [X] T014-018 [P] Maquetar `src/pages/cliente/mis-eventos.html` con la plantilla panel y sus `<template>`.
- [X] T014-019 Conectar `src/pages/cliente/mis-eventos.js`: carga, acciones y mensajes (Mis fiestas privadas).
- [X] T014-020 [P] Maquetar `src/pages/publico/inicio.html` con la plantilla publica y sus `<template>`.
- [X] T014-021 Conectar `src/pages/publico/inicio.js`: carga, acciones y mensajes (Ibiza Night Club).

## Fase 3 — Estados, errores y permisos

- [X] T014-022 Estados de carga, vacío y error en cada pantalla.
- [X] T014-023 Errores 409/422 por campo y avisos; 401 al login y 403 «sin permiso».
- [X] T014-024 Botones y enlaces ocultos según permisos (`data-permiso`).

## Fase 4 — Verificación

- [X] T014-025 Revisión automática de las pantallas (consola limpia, sin parciales vacíos, íconos resueltos).
- [X] T014-026 Casos de éxito y error en `docs/pruebas-interfaz.md`.
- [X] T014-027 Capturas de escritorio y celular en `docs/capturas/`.

## Fase 5 — Ajustes del equipo (2026-12-05)

- [X] T014-028 Eventos: quitar la ubicación; sección «Ficha técnica» con temática, invitados, observaciones y servicios.
- [X] T014-029 Fichas técnicas: quitar el alta aparte y enlazar a «Nuevo evento».
- [X] T014-030 Detalle y cartelera: quitar la ubicación y mostrar la temática.
- [X] T014-031 Recorrido en navegador con Live Server y backend de pruebas; capturas actualizadas.
