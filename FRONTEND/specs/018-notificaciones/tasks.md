# Tareas (interfaz): Notificaciones

**Rama**: `018-notificaciones` · **Entradas**: [spec.md](spec.md), [plan.md](plan.md)

Formato: `[ID] [P?] Descripción`. `[P]` = puede hacerse en paralelo (archivos distintos). Todas completadas.

## Fase 1 — Base

- [X] T018-001 Revisar la spec del backend `specs/018-notificaciones` y el contrato de sus endpoints.
- [X] T018-002 [P] Servicio `src/services/clientes.service.js` (solo llamadas a la API).
- [X] T018-003 [P] Servicio `src/services/eventos.service.js` (solo llamadas a la API).
- [X] T018-004 [P] Servicio `src/services/notificaciones.service.js` (solo llamadas a la API).
- [X] T018-005 [P] Servicio `src/services/sesion.service.js` (solo llamadas a la API).

## Fase 2 — Pantallas

- [X] T018-006 [P] Maquetar `src/pages/notificaciones/campanas.html` con la plantilla panel y sus `<template>`.
- [X] T018-007 Conectar `src/pages/notificaciones/campanas.js`: carga, acciones y mensajes (Campañas).
- [X] T018-008 [P] Maquetar `src/pages/notificaciones/campana-detalle.html` con la plantilla panel y sus `<template>`.
- [X] T018-009 Conectar `src/pages/notificaciones/campana-detalle.js`: carga, acciones y mensajes (Detalle de campaña).
- [X] T018-010 [P] Maquetar `src/pages/notificaciones/plantillas.html` con la plantilla panel y sus `<template>`.
- [X] T018-011 Conectar `src/pages/notificaciones/plantillas.js`: carga, acciones y mensajes (Plantillas de mensaje).
- [X] T018-012 [P] Maquetar `src/pages/notificaciones/listas.html` con la plantilla panel y sus `<template>`.
- [X] T018-013 Conectar `src/pages/notificaciones/listas.js`: carga, acciones y mensajes (Listas de destinatarios).
- [X] T018-014 [P] Maquetar `src/pages/notificaciones/lista-detalle.html` con la plantilla panel y sus `<template>`.
- [X] T018-015 Conectar `src/pages/notificaciones/lista-detalle.js`: carga, acciones y mensajes (Detalle de lista).
- [X] T018-016 [P] Maquetar `src/pages/notificaciones/metricas.html` con la plantilla panel y sus `<template>`.
- [X] T018-017 Conectar `src/pages/notificaciones/metricas.js`: carga, acciones y mensajes (Monitor de envíos).
- [X] T018-018 [P] Maquetar `src/pages/notificaciones/cumpleanos.html` con la plantilla panel y sus `<template>`.
- [X] T018-019 Conectar `src/pages/notificaciones/cumpleanos.js`: carga, acciones y mensajes (Felicitación de cumpleaños).
- [X] T018-020 [P] Maquetar `src/pages/cliente/mis-notificaciones.html` con la plantilla panel y sus `<template>`.
- [X] T018-021 Conectar `src/pages/cliente/mis-notificaciones.js`: carga, acciones y mensajes (Mis notificaciones).
- [X] T018-022 [P] Maquetar `src/pages/publico/baja.html` con la plantilla publica y sus `<template>`.
- [X] T018-023 Conectar `src/pages/publico/baja.js`: carga, acciones y mensajes (Darse de baja).

## Fase 3 — Estados, errores y permisos

- [X] T018-024 Estados de carga, vacío y error en cada pantalla.
- [X] T018-025 Errores 409/422 por campo y avisos; 401 al login y 403 «sin permiso».
- [X] T018-026 Botones y enlaces ocultos según permisos (`data-permiso`).

## Fase 4 — Verificación

- [X] T018-027 Revisión automática de las pantallas (consola limpia, sin parciales vacíos, íconos resueltos).
- [X] T018-028 Casos de éxito y error en `docs/pruebas-interfaz.md`.
- [X] T018-029 Capturas de escritorio y celular en `docs/capturas/`.

## Fase 5 — Ajustes del equipo (2026-12-05)

- [X] T018-030 Listas: filtro de origen, marca «Automática» y acciones ocultas.
- [X] T018-031 Criterios por municipio y mes; descripción legible con nombres de municipio.
- [X] T018-032 Detalle: sin agregar, importar ni quitar en las automáticas.
- [X] T018-033 Recorrido en navegador con Live Server y backend de pruebas; capturas actualizadas.
