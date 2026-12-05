# Tareas (interfaz): Gestión de acceso

**Rama**: `003-gestion-acceso` · **Entradas**: [spec.md](spec.md), [plan.md](plan.md)

Formato: `[ID] [P?] Descripción`. `[P]` = puede hacerse en paralelo (archivos distintos). Todas completadas.

## Fase 1 — Base

- [X] T003-001 Revisar la spec del backend `specs/003-gestion-acceso` y el contrato de sus endpoints.
- [X] T003-002 [P] Servicio `src/services/entradas.service.js` (solo llamadas a la API).
- [X] T003-003 [P] Servicio `src/services/indicadores.service.js` (solo llamadas a la API).
- [X] T003-004 [P] Servicio `src/services/productos.service.js` (solo llamadas a la API).
- [X] T003-005 [P] Servicio `src/services/reservas.service.js` (solo llamadas a la API).
- [X] T003-006 [P] Servicio `src/services/sesion.service.js` (solo llamadas a la API).

## Fase 2 — Pantallas

- [X] T003-007 [P] Maquetar `src/pages/acceso/login.html` con la plantilla autenticacion y sus `<template>`.
- [X] T003-008 Conectar `src/pages/acceso/login.js`: carga, acciones y mensajes (Iniciar sesión).
- [X] T003-009 [P] Maquetar `src/pages/acceso/recuperar.html` con la plantilla autenticacion y sus `<template>`.
- [X] T003-010 Conectar `src/pages/acceso/recuperar.js`: carga, acciones y mensajes (Recuperar contraseña).
- [X] T003-011 [P] Maquetar `src/pages/acceso/restablecer.html` con la plantilla autenticacion y sus `<template>`.
- [X] T003-012 Conectar `src/pages/acceso/restablecer.js`: carga, acciones y mensajes (Nueva contraseña).
- [X] T003-013 [P] Maquetar `src/pages/acceso/bitacora.html` con la plantilla panel y sus `<template>`.
- [X] T003-014 Conectar `src/pages/acceso/bitacora.js`: carga, acciones y mensajes (Bitácora de accesos).
- [X] T003-015 [P] Maquetar `src/pages/acceso/acceso-denegado.html` con la plantilla panel y sus `<template>`.
- [X] T003-016 Conectar `src/pages/acceso/acceso-denegado.js`: carga, acciones y mensajes (Acceso denegado).
- [X] T003-017 [P] Maquetar `src/pages/panel/inicio.html` con la plantilla panel y sus `<template>`.
- [X] T003-018 Conectar `src/pages/panel/inicio.js`: carga, acciones y mensajes (Inicio).
- [X] T003-019 [P] Maquetar `src/pages/panel/mi-cuenta.html` con la plantilla panel y sus `<template>`.
- [X] T003-020 Conectar `src/pages/panel/mi-cuenta.js`: carga, acciones y mensajes (Mi cuenta).

## Fase 3 — Estados, errores y permisos

- [X] T003-021 Estados de carga, vacío y error en cada pantalla.
- [X] T003-022 Errores 409/422 por campo y avisos; 401 al login y 403 «sin permiso».
- [X] T003-023 Botones y enlaces ocultos según permisos (`data-permiso`).

## Fase 4 — Verificación

- [X] T003-024 Revisión automática de las pantallas (consola limpia, sin parciales vacíos, íconos resueltos).
- [X] T003-025 Casos de éxito y error en `docs/pruebas-interfaz.md`.
- [X] T003-026 Capturas de escritorio y celular en `docs/capturas/`.

## Fase 5 — Ajustes del equipo (2026-12-05)

- [X] T003-027 Inicio: quitar la tarjeta de estado del sistema.
- [X] T003-028 Mi cuenta: quitar «Lo que puede hacer» y el total de permisos.
- [X] T003-029 Recorrido en navegador con Live Server y backend de pruebas; capturas actualizadas.
