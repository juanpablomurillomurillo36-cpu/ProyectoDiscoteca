---
description: "Tareas de implementación — 014 Eventos y fichas técnicas"
---

# Tasks: Eventos y fichas técnicas

- [X] T001 Schema: columnas nuevas y estado `solicitado` en `evento`; tablas `adjuntos_evento` y `tematicas`; columnas nuevas en `ficha_tecnica`; `ficha_servicio.registrado`; `CAMBIOS.md`
- [X] T002 [P] Seed: permisos `eventos.*`, `fichas_tecnicas.*`; 5 temáticas, 5 eventos, 3 fichas con servicios
- [X] T003 [P] Modelos `Evento`, `FichaTecnica` (reescritos), `Tematica`; eliminar `FichaServicio.js` y los stubs de eventos y fichas
- [X] T004 [P] `validarSoporte` con formatos y tamaño por llamada
- [X] T005 [US1] Pruebas HU-89 (programado con código, adjuntos, fiesta privada, validaciones) + `crear`, `agregarAdjunto`
- [X] T006 [US2] Pruebas HU-90 + `listar`, `obtenerDetalle`
- [X] T007 [US3] Pruebas HU-91 (código, en curso) + `actualizar`
- [X] T008 [US4] Pruebas HU-92 (transición, cancelación en cascada y notificación) + `cambiarEstado`
- [X] T009 [US5] Pruebas HU-93 + `reporte`, `asistentes`
- [X] T010 [US6] Pruebas HU-94 (temática nueva, RN-24) + `crear` de fichas y temáticas
- [X] T011 [US7] Pruebas HU-95 + `listar`, `obtenerDetalle`
- [X] T012 [US8] Pruebas HU-96 + `actualizar`
- [X] T013 [US9] Pruebas HU-97 (servicios pendientes, completar) + `cambiarEstado`, `registrarServicio`
- [X] T014 [US10] Pruebas HU-98 + `reporte` por temática
- [ ] T015 Pantallas del frontend (diferido)
