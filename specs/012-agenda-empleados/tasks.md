---
description: "Tareas de implementación — 012 Agenda de empleados"
---

# Tasks: Agenda de empleados

- [X] T001 Schema: `titulo`, `descripcion`, `id_agenda_evento`, fechas e índice en `agenda_empleado`; `CAMBIOS.md`
- [X] T002 [P] Seed: permisos `agenda_empleados.*` (Empleado sin `.todas`); 5 turnos
- [X] T003 [P] `models/AgendaEmpleado.js` (reescrito, turno que cruza la medianoche); eliminar stub
- [X] T004 [US1] Pruebas HU-76 (pendiente, cruce y bordes, horario inválido, empleado/servicio inactivo, agenda propia) + `programar`, `insertar`, `verificarSinCruce`
- [X] T005 [US2] Pruebas HU-77 (vista semanal y filtros, alcance del Empleado, mensaje vacío) + `listar`
- [X] T006 [US3] Pruebas HU-78 + `actualizar`
- [X] T007 [US4] Pruebas HU-79 (completada, cancelada libera el horario) + `cambiarEstado`
- [X] T008 [US5] Pruebas HU-80 + `reporte`
- [ ] T009 Calendario del frontend (diferido)
