---
description: "Tareas de implementación — 015 Agenda de eventos"
---

# Tasks: Agenda de eventos

- [X] T001 Schema: columnas nuevas y estado `en_progreso` en `agenda_eventos`; tablas `agenda_evento_servicio`, `config_recordatorios`, `notificaciones_evento`, `evento_servicios`; `CAMBIOS.md`
- [X] T002 [P] Seed: permisos `agenda_eventos.*`, `recordatorios.configurar`, `eventos.propios` (Cliente); recordatorios, 5 actividades, servicios de la fiesta solicitada
- [X] T003 [P] `models/AgendaEvento.js` (reescrito); eliminar stub
- [X] T004 `eventoService.crear` con gancho `alInsertar`; aviso de aprobación o rechazo en `cambiarEstado`
- [X] T005 [US1] Pruebas HU-99 + `programar`
- [X] T006 [US5] Pruebas HU-103 (turnos creados, cruce, solo Administrador) + `asignar`
- [X] T007 [US2] Pruebas HU-100 + `listar`
- [X] T008 [US3] Pruebas HU-101 (mueve turnos, auditoría) + `actualizar`
- [X] T009 [US7] Pruebas HU-105 (envío, fallido, sin repetir, configuración, cancelada) + `procesarRecordatorios`, configuración; programador cada 15 min
- [X] T010 [US4] Pruebas HU-102 + `cambiarEstado`
- [X] T011 [US6] Pruebas HU-104 + `reporte`
- [X] T012 [US8-US12] Pruebas HU-106..110 + `fiestaPrivada.service` y `/cartelera`
- [ ] T013 Pantallas del frontend (diferido)
