# Tareas (interfaz): Integración con la API externa de Telegram

**Rama**: `021-integracion-telegram` · **Entradas**: [spec.md](spec.md), [plan.md](plan.md)

Formato: `[ID] [P?] Descripción`. `[P]` = puede hacerse en paralelo (archivos distintos). Todas completadas.

## Fase 1 — Base

- [X] T021-001 Revisar la spec del backend `specs/021-integracion-telegram` y el contrato de sus endpoints.
- [X] T021-002 [P] Servicio `src/services/clientes.service.js` (solo llamadas a la API).
- [X] T021-003 [P] Servicio `src/services/notificaciones.service.js` (solo llamadas a la API).
- [X] T021-004 [P] Servicio `src/services/telegram.service.js` (solo llamadas a la API).

## Fase 2 — Pantallas

- [X] T021-005 [P] Maquetar `src/pages/telegram/administracion-bot.html` con la plantilla panel y sus `<template>`.
- [X] T021-006 Conectar `src/pages/telegram/administracion-bot.js`: carga, acciones y mensajes (Bot de Telegram).
- [X] T021-007 [P] Maquetar `src/pages/cliente/mi-perfil.html` con la plantilla panel y sus `<template>`.
- [X] T021-008 Conectar `src/pages/cliente/mi-perfil.js`: carga, acciones y mensajes (Mi perfil).
- [X] T021-009 [P] Maquetar `src/pages/cliente/mis-notificaciones.html` con la plantilla panel y sus `<template>`.
- [X] T021-010 Conectar `src/pages/cliente/mis-notificaciones.js`: carga, acciones y mensajes (Mis notificaciones).
- [X] T021-011 [P] Maquetar `src/pages/clientes/cliente-detalle.html` con la plantilla panel y sus `<template>`.
- [X] T021-012 Conectar `src/pages/clientes/cliente-detalle.js`: carga, acciones y mensajes (Detalle de cliente).

## Fase 3 — Estados, errores y permisos

- [X] T021-013 Estados de carga, vacío y error en cada pantalla.
- [X] T021-014 Errores 409/422 por campo y avisos; 401 al login y 403 «sin permiso».
- [X] T021-015 Botones y enlaces ocultos según permisos (`data-permiso`).

## Fase 4 — Verificación

- [X] T021-016 Revisión automática de las pantallas (consola limpia, sin parciales vacíos, íconos resueltos).
- [X] T021-017 Casos de éxito y error en `docs/pruebas-interfaz.md`.
- [X] T021-018 Capturas de escritorio y celular en `docs/capturas/`.
