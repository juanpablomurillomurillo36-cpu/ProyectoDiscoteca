# Tareas (interfaz): Administración del bot de Telegram desde la aplicación

**Rama**: `022-administracion-telegram` · **Entradas**: [spec.md](spec.md), [plan.md](plan.md)

Formato: `[ID] [P?] Descripción`. `[P]` = puede hacerse en paralelo (archivos distintos). Todas completadas.

## Fase 1 — Base

- [X] T022-001 Revisar la spec del backend `specs/022-administracion-telegram` y el contrato de sus endpoints.
- [X] T022-002 [P] Servicio `src/services/telegram.service.js` (solo llamadas a la API).

## Fase 2 — Pantallas

- [X] T022-003 [P] Maquetar `src/pages/telegram/administracion-bot.html` con la plantilla panel y sus `<template>`.
- [X] T022-004 Conectar `src/pages/telegram/administracion-bot.js`: carga, acciones y mensajes (Bot de Telegram).

## Fase 3 — Estados, errores y permisos

- [X] T022-005 Estados de carga, vacío y error en cada pantalla.
- [X] T022-006 Errores 409/422 por campo y avisos; 401 al login y 403 «sin permiso».
- [X] T022-007 Botones y enlaces ocultos según permisos (`data-permiso`).

## Fase 4 — Verificación

- [X] T022-008 Revisión automática de las pantallas (consola limpia, sin parciales vacíos, íconos resueltos).
- [X] T022-009 Casos de éxito y error en `docs/pruebas-interfaz.md`.
- [X] T022-010 Capturas de escritorio y celular en `docs/capturas/`.
