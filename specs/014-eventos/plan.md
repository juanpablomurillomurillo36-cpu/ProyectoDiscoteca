# Implementation Plan: Eventos y fichas técnicas

**Branch**: `014-eventos` | **Date**: 2026-11-28 | **Spec**: [spec.md](spec.md)

## Summary

Eventos (HU-89 a HU-93): registro con código único, fiesta privada con cliente, capacidad ≤ aforo, imagen y adjuntos; consulta con ficha y asistentes; edición con reglas para eventos en curso (RN-26); flujo de estados con cancelación en cascada y notificación (RN-27); reporte. Fichas técnicas (HU-94 a HU-98): una por evento con temática del catálogo o nueva, franja dentro del evento e invitados ≤ capacidad (RN-24), edición en pendiente o en proceso, servicios registrados para completar (RN-25) y reporte por temática.

## Constitution Check

| Principio | Cumplimiento | Estado |
|---|---|---|
| I | HU-89..98, FR-001..016, RN-24..27 | ✅ |
| II | `Evento`, `FichaTecnica` (reescritos), `Tematica`; `evento.service`, `fichaTecnica.service`; `evento.controller`; routes `eventos`, `fichas-tecnicas`, `tematicas` | ✅ |
| III | `eventos.*` y `fichas_tecnicas.*` (Administrador y Empleado) | ✅ |
| IV | Cancelación en cascada (ficha, agenda de empleados, agenda de eventos) en una transacción; correos después del COMMIT | ✅ |
| V | Frontend diferido | ⚠️ |
| VI | `tests/eventos.test.js` | ✅ |
| VII | `validarSoporte` acepta formatos y tamaño por llamada; sin dependencias nuevas | ✅ |

## Decisiones

| # | Decisión | Motivo |
|---|---|---|
| D1 | Se conservan `fecha`, `hora_inicio`, `hora_fin`, `tematica` y el ENUM de estados (se agrega `solicitado`); se agrega `fecha_fin` porque un evento puede terminar otro día | Mínimo cambio |
| D2 | `codigo` = `E-` + 8 hexadecimales aleatorios; enviar `codigo` en `PUT` → 422 | FR-001, HU-91 esc. 3 |
| D3 | Se crea en `programado` (o `solicitado` si se pide) | FR-001 / FR-007 |
| D4 | Capacidad ≤ `config_aforo.aforo_maximo` (009) | FR-001 |
| D5 | En curso solo se cambian `capacidadMaxima`, `descripcion`, `ubicacion` y `fin` (solo ampliar) | RN-26 |
| D6 | Cancelar exige motivo; cancela la ficha (si no está completada), los turnos programados de `agenda_empleado` del evento y las actividades programadas de `agenda_eventos`; notifica a empleados programados y al cliente de la fiesta privada. `DELETE /eventos/:id` = cancelación lógica | RN-27 |
| D7 | Asistentes = clientes con entrada (009) entre el inicio y el fin del evento | HU-90, HU-93 |
| D8 | `ficha_tecnica.tematica` y `franja_horaria` se conservan como copia legible; la temática nueva se crea desde la ficha (`tematica: "nombre"`) y se copia a `evento.tematica` para el reporte de eventos | FR-011, FR-009 |
| D9 | Ficha: `pendiente → en_proceso | cancelado`, `en_proceso → pendiente | completado | cancelado`; completar exige todos los servicios `registrado` (409 con la lista de pendientes); `PATCH /fichas-tecnicas/:id/servicios/:idServicio` marca el registro | RN-25, SC-002 |
| D10 | Adjuntos del evento: PDF, PPTX, JPG o PNG ≤ 10 MB (referencia, sin archivo binario) | FR-003 + decisión «solo JSON» |

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Reportes solo JSON (FR-009, FR-016) | Decisión del equipo | — |
