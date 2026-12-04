# Tareas (interfaz): Medición y desempeño

**Rama**: `020-desempeno` · **Entradas**: [spec.md](spec.md), [plan.md](plan.md)

Formato: `[ID] [P?] Descripción`. `[P]` = puede hacerse en paralelo (archivos distintos). Todas completadas.

## Fase 1 — Base

- [X] T020-001 Revisar la spec del backend `specs/020-desempeno` y el contrato de sus endpoints.
- [X] T020-002 [P] Servicio `src/services/empleados.service.js` (solo llamadas a la API).
- [X] T020-003 [P] Servicio `src/services/indicadores.service.js` (solo llamadas a la API).
- [X] T020-004 [P] Servicio `src/services/servicios.service.js` (solo llamadas a la API).
- [X] T020-005 [P] Servicio `src/services/sesion.service.js` (solo llamadas a la API).

## Fase 2 — Pantallas

- [X] T020-006 [P] Maquetar `src/pages/indicadores/indicadores.html` con la plantilla panel y sus `<template>`.
- [X] T020-007 Conectar `src/pages/indicadores/indicadores.js`: carga, acciones y mensajes (Indicadores).

## Fase 3 — Estados, errores y permisos

- [X] T020-008 Estados de carga, vacío y error en cada pantalla.
- [X] T020-009 Errores 409/422 por campo y avisos; 401 al login y 403 «sin permiso».
- [X] T020-010 Botones y enlaces ocultos según permisos (`data-permiso`).

## Fase 4 — Verificación

- [X] T020-011 Revisión automática de las pantallas (consola limpia, sin parciales vacíos, íconos resueltos).
- [X] T020-012 Casos de éxito y error en `docs/pruebas-interfaz.md`.
- [X] T020-013 Capturas de escritorio y celular en `docs/capturas/`.
