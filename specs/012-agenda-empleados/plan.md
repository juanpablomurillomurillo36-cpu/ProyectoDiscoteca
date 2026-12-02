# Implementation Plan: Agenda de empleados

**Branch**: `012-agenda-empleados` | **Date**: 2026-11-27 | **Spec**: [spec.md](spec.md)

## Summary

Turnos y actividades del personal (HU-76 a HU-80): programación con empleado y servicio activos, sin cruces (RN-19), alcance propio para el Empleado (RN-20), vistas día/semana/mes/lista, reprogramación, estados y reporte de horas por empleado. `agendaEmpleadoService.insertar()` y `verificarSinCruce()` los reutiliza la agenda de eventos (015).

## Constitution Check

| Principio | Cumplimiento | Estado |
|---|---|---|
| I | HU-76..80, FR-001..007, RN-19, RN-20 | ✅ |
| II | `AgendaEmpleado` (reescrito), `agendaEmpleado.service`, controller, routes | ✅ |
| III | `agenda_empleados.ver`, `.programar`, `.reporte` (Administrador y Empleado) y `.todas` (solo Administrador) | ✅ |
| IV | Fila del empleado bloqueada `FOR UPDATE` al validar cruces (SC-001); bitácora | ✅ |
| V | Calendario visual diferido; la API entrega rango y actividades por vista | ⚠️ |
| VI | `tests/agendaEmpleados.test.js` | ✅ |
| VII | Sin dependencias nuevas | ✅ |

## Decisiones

| # | Decisión | Motivo |
|---|---|---|
| D1 | Se conserva el ENUM `programada/completada/cancelada` (= pendiente/completado/cancelado de la spec) | Mínimo cambio; la 011 ya lo usa |
| D2 | Inicio/fin = `fecha` + `hora_inicio` / `hora_fin`; si `hora_fin ≤ hora_inicio` el fin es el día siguiente. La API recibe y devuelve `inicio` y `fin` (`AAAA-MM-DDTHH:mm`) y `cruzaMedianoche` | Caso límite sin columnas nuevas; duración máxima 24 h |
| D3 | Cruce = otra actividad no cancelada del empleado con `inicio < finNuevo` y `fin > inicioNuevo` (los bordes que se tocan no cruzan) | RN-19 |
| D4 | RN-20 con permiso: sin `agenda_empleados.todas` el usuario solo ve y gestiona las actividades del empleado vinculado a su usuario (sin vínculo → 403) | Denegación por defecto |
| D5 | Solo las actividades `programada` se editan; transiciones `programada → completada | cancelada` | FR-005, FR-006 |
| D6 | Vistas: `?vista=dia|semana|mes&fecha=` calcula el rango (semana de lunes a domingo); `lista` usa `desde/hasta` | FR-004 |
| D7 | Se agregan `titulo`, `descripcion`, `id_agenda_evento` (para 015) y fechas | FR-001 |

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Reporte solo JSON (FR-007) | Decisión del equipo | — |
