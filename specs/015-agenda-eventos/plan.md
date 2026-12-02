# Implementation Plan: Agenda de eventos

**Branch**: `015-agenda-eventos` | **Date**: 2026-11-28 | **Spec**: [spec.md](spec.md)

## Summary

Actividades de los eventos (HU-99 a HU-105): programación en eventos abiertos (RN-28), consulta filtrable, edición que mueve las agendas de los empleados, flujo de estados (RN-29), asignación de empleados y servicios con creación de su turno en la agenda de empleados y validación de cruces (FR-006, RN-19), reporte agrupado y recordatorios con antelación por tipo. Portal del cliente (HU-106 a HU-110): cartelera pública, solicitud, edición, servicios y cancelación de fiestas privadas (RN-30), con aviso de aprobación o rechazo.

## Constitution Check

| Principio | Cumplimiento | Estado |
|---|---|---|
| I | HU-99..110, FR-001..015, RN-28..30 | ✅ |
| II | `AgendaEvento` (reescrito); `agendaEvento.service`, `fiestaPrivada.service`; `agendaEvento.controller`; routes `agenda-eventos`, `cartelera`, `/clientes/me/eventos` | ✅ |
| III | `agenda_eventos.ver/programar/reporte` (Administrador y Empleado), `agenda_eventos.asignar` y `recordatorios.configurar` (Administrador), `eventos.propios` (Cliente); `/cartelera` pública (RNF-SEG-03) sin datos de clientes | ✅ |
| IV | Asignaciones, movimiento de turnos y bitácora en una transacción; cruces con `FOR UPDATE` del empleado (heredado de la 012) | ✅ |
| V | Frontend diferido | ⚠️ |
| VI | `tests/agendaEventos.test.js` | ✅ |
| VII | Sin dependencias nuevas; recordatorios con `setInterval` cada 15 min en `index.js` | ✅ |

## Decisiones

| # | Decisión | Motivo |
|---|---|---|
| D1 | Se conservan `fecha`, `hora` (→ inicio), `descripcion` (→ 500) y el ENUM de estados (`programada` = pendiente; se agrega `en_progreso`); `hora_fin` con la regla del día siguiente de la 012 | Mínimo cambio |
| D2 | ActividadEmpleado **no** crea tabla: es la fila de `agenda_empleado` con `id_agenda_evento`. Asignar crea el turno con `agendaEmpleadoService.insertar` (empleado activo, sin cruces); retirar lo cancela; editar el horario lo mueve validando cruces | FR-006, RN-28 |
| D3 | ActividadServicio = tabla `agenda_evento_servicio` | FR-005 |
| D4 | Completar o cancelar la actividad completa o cancela los turnos programados de los empleados | Coherencia con la 012 |
| D5 | Recordatorios: `config_recordatorios` por tipo (antelación y plantilla con `{{titulo}}`, `{{fecha}}`, `{{hora}}`, `{{ubicacion}}`, `{{descripcion}}`); `procesarRecordatorios()` envía a cada empleado asignado y al cliente de la fiesta, una sola vez por destinatario (UNIQUE), y guarda `enviada`/`fallida` con motivo; las actividades canceladas no se notifican | FR-008, FR-009, casos límite |
| D6 | El canal de los recordatorios lo decide `utils/notificador` (Telegram con respaldo por correo desde la 018) | Spec 018 revisada |
| D7 | Fiesta privada del cliente = evento `fiesta_privada` en `solicitado` con `capacidad_maxima` = invitados; los servicios pedidos van a `evento_servicios` con el precio vigente y se muestra el valor estimado | FR-010, FR-015 |
| D8 | Al pasar de `solicitado` a `programado` o `cancelado` se notifica al cliente (aprobación o rechazo); el cliente solo edita, cambia servicios o cancela en `solicitado` | FR-011, RN-30 |
| D9 | Asignar empleados queda solo para el Administrador (HU-103 «Como Administrador») | Spec |

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Reporte solo JSON y adjuntos de actividades omitidos (FR-001 «adjuntos opcionales») | Decisión «solo JSON» | — |
