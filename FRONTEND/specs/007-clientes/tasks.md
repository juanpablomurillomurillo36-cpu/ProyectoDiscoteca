# Tareas (interfaz): Clientes y categorías de clientes

**Rama**: `007-clientes` · **Entradas**: [spec.md](spec.md), [plan.md](plan.md)

Formato: `[ID] [P?] Descripción`. `[P]` = puede hacerse en paralelo (archivos distintos). Todas completadas.

## Fase 1 — Base

- [X] T007-001 Revisar la spec del backend `specs/007-clientes` y el contrato de sus endpoints.
- [X] T007-002 [P] Servicio `src/services/clientes.service.js` (solo llamadas a la API).
- [X] T007-003 [P] Servicio `src/services/sesion.service.js` (solo llamadas a la API).
- [X] T007-004 [P] Servicio `src/services/telegram.service.js` (solo llamadas a la API).

## Fase 2 — Pantallas

- [X] T007-005 [P] Maquetar `src/pages/clientes/clientes.html` con la plantilla panel y sus `<template>`.
- [X] T007-006 Conectar `src/pages/clientes/clientes.js`: carga, acciones y mensajes (Clientes).
- [X] T007-007 [P] Maquetar `src/pages/clientes/cliente-detalle.html` con la plantilla panel y sus `<template>`.
- [X] T007-008 Conectar `src/pages/clientes/cliente-detalle.js`: carga, acciones y mensajes (Detalle de cliente).
- [X] T007-009 [P] Maquetar `src/pages/clientes/categorias-clientes.html` con la plantilla panel y sus `<template>`.
- [X] T007-010 Conectar `src/pages/clientes/categorias-clientes.js`: carga, acciones y mensajes (Categorías de clientes).
- [X] T007-011 [P] Maquetar `src/pages/clientes/reporte-clientes.html` con la plantilla panel y sus `<template>`.
- [X] T007-012 Conectar `src/pages/clientes/reporte-clientes.js`: carga, acciones y mensajes (Reporte de clientes).
- [X] T007-013 [P] Maquetar `src/pages/acceso/registro.html` con la plantilla autenticacion y sus `<template>`.
- [X] T007-014 Conectar `src/pages/acceso/registro.js`: carga, acciones y mensajes (Crear cuenta).
- [X] T007-015 [P] Maquetar `src/pages/cliente/mi-perfil.html` con la plantilla panel y sus `<template>`.
- [X] T007-016 Conectar `src/pages/cliente/mi-perfil.js`: carga, acciones y mensajes (Mi perfil).

## Fase 3 — Estados, errores y permisos

- [X] T007-017 Estados de carga, vacío y error en cada pantalla.
- [X] T007-018 Errores 409/422 por campo y avisos; 401 al login y 403 «sin permiso».
- [X] T007-019 Botones y enlaces ocultos según permisos (`data-permiso`).

## Fase 4 — Verificación

- [X] T007-020 Revisión automática de las pantallas (consola limpia, sin parciales vacíos, íconos resueltos).
- [X] T007-021 Casos de éxito y error en `docs/pruebas-interfaz.md`.
- [X] T007-022 Capturas de escritorio y celular en `docs/capturas/`.

## Fase 5 — Ajustes del equipo (2026-12-05)

- [X] T007-023 Servicio `src/services/ubicaciones.service.js` (departamentos y municipios, en caché).
- [X] T007-024 Campos del cliente: selects de departamento y municipio, teléfono y correo obligatorios (`conectarUbicacion`, `fijarUbicacion`).
- [X] T007-025 Clientes: editar con el registro vigente y aviso de la cuenta creada.
- [X] T007-026 Mi perfil y Registro: selects de ubicación y teléfono obligatorio.
- [X] T007-027 Recorrido en navegador con Live Server y backend de pruebas; capturas actualizadas.
