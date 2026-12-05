# Tareas (interfaz): Pedidos

**Rama**: `016-pedidos` · **Entradas**: [spec.md](spec.md), [plan.md](plan.md)

Formato: `[ID] [P?] Descripción`. `[P]` = puede hacerse en paralelo (archivos distintos). Todas completadas.

## Fase 1 — Base

- [X] T016-001 Revisar la spec del backend `specs/016-pedidos` y el contrato de sus endpoints.
- [X] T016-002 [P] Servicio `src/services/clientes.service.js` (solo llamadas a la API).
- [X] T016-003 [P] Servicio `src/services/empleados.service.js` (solo llamadas a la API).
- [X] T016-004 [P] Servicio `src/services/pedidos.service.js` (solo llamadas a la API).
- [X] T016-005 [P] Servicio `src/services/reservas.service.js` (solo llamadas a la API).
- [X] T016-006 [P] Servicio `src/services/sesion.service.js` (solo llamadas a la API).

## Fase 2 — Pantallas

- [X] T016-007 [P] Maquetar `src/pages/pedidos/pedidos.html` con la plantilla panel y sus `<template>`.
- [X] T016-008 Conectar `src/pages/pedidos/pedidos.js`: carga, acciones y mensajes (Pedidos).
- [X] T016-009 [P] Maquetar `src/pages/pedidos/pedido-formulario.html` con la plantilla panel y sus `<template>`.
- [X] T016-010 Conectar `src/pages/pedidos/pedido-formulario.js`: carga, acciones y mensajes (Nuevo pedido).
- [X] T016-011 [P] Maquetar `src/pages/pedidos/pedido-detalle.html` con la plantilla panel y sus `<template>`.
- [X] T016-012 Conectar `src/pages/pedidos/pedido-detalle.js`: carga, acciones y mensajes (Detalle de pedido).
- [X] T016-013 [P] Maquetar `src/pages/pedidos/reporte-pedidos.html` con la plantilla panel y sus `<template>`.
- [X] T016-014 Conectar `src/pages/pedidos/reporte-pedidos.js`: carga, acciones y mensajes (Reporte de pedidos).
- [X] T016-015 [P] Maquetar `src/pages/cliente/mis-pedidos.html` con la plantilla panel y sus `<template>`.
- [X] T016-016 Conectar `src/pages/cliente/mis-pedidos.js`: carga, acciones y mensajes (Mis pedidos).

## Fase 3 — Estados, errores y permisos

- [X] T016-017 Estados de carga, vacío y error en cada pantalla.
- [X] T016-018 Errores 409/422 por campo y avisos; 401 al login y 403 «sin permiso».
- [X] T016-019 Botones y enlaces ocultos según permisos (`data-permiso`).

## Fase 4 — Verificación

- [X] T016-020 Revisión automática de las pantallas (consola limpia, sin parciales vacíos, íconos resueltos).
- [X] T016-021 Casos de éxito y error en `docs/pruebas-interfaz.md`.
- [X] T016-022 Capturas de escritorio y celular en `docs/capturas/`.

## Fase 5 — Ajustes del equipo (2026-12-05)

- [X] T016-023 `llenarOpciones` admite `deshabilitado(item)`; CSS `option:disabled` en rojo.
- [X] T016-024 `ListaLineas`: `deshabilitado` y `limiteDe` (suma por referencia y `setCustomValidity`).
- [X] T016-025 Catálogo: `textoItemCliente`, `agotado` y `limiteItem`; Mis pedidos los usa.
- [X] T016-026 Recorrido en navegador con Live Server y backend de pruebas; capturas actualizadas.
