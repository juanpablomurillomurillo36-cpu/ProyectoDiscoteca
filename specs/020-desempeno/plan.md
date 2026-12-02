# Implementation Plan: Medición y desempeño

**Branch**: `020-desempeno` | **Date**: 2026-11-28 | **Spec**: [spec.md](spec.md)

## Summary

Seis indicadores de solo lectura bajo `/api/v1/indicadores` (HU-140 a HU-145):

- Top 10 de clientes VIP y de clientes generales.
- Servicios más y menos solicitados.
- Programación de empleados por servicio.
- Ventas mes a mes.
- Top 10 de temáticas.
- Comparativo de eventos temáticos y fiestas privadas.

Todos se entregan en JSON con un periodo común. Las gráficas y la descarga en PDF/CSV quedan para el frontend, por la decisión del equipo de usar solo JSON.

## Constitution Check

| Principio | Cumplimiento | Estado |
|---|---|---|
| I | HU-140..145, FR-001..006, RN-40, SC-002 | ✅ |
| II | `indicador.service`, `indicador.controller`, `indicador.routes`. No hay modelos nuevos: son consultas agregadas sobre las entidades de 007-017 | ✅ |
| III | `indicadores.ver` para Administrador y Empleado. `reportes.ver` sigue inactivo. TBD-11: las historias del «Cliente» son del dueño, que usa el rol Administrador | ✅ |
| IV | Solo lectura | ✅ |
| V | Frontend diferido (gráficas, PDF y CSV) | ⚠️ |
| VI | `tests/indicadores.test.js`, con datos controlados en 2025 | ✅ |
| VII | Sin dependencias nuevas | ✅ |

## Decisiones

| # | Decisión | Motivo |
|---|---|---|
| D1 | Periodo común: `?desde&hasta`, o `?periodo=dia\|semana\|mes\|anio` con `?fecha` de referencia (por defecto, hoy). La semana va de lunes a domingo. Por defecto es el mes, salvo HU-142, que usa la semana | FR-001..006 |
| D2 | Las ventas cuentan por **noche de operación** (`fecha_venta − 12 h`, el mismo corte de la 009). HU-143 agrupa por mes calendario | Coherencia con ingresos |
| D3 | HU-140: gasto = suma de las ventas **pagadas**; visitas = noches distintas con entrada. VIP = cliente con condición VIP activa. Dos listas de 10, con `orden` asc o desc | FR-001, RN-40 |
| D4 | HU-141: solicitudes = unidades en reservas no canceladas, fichas técnicas de eventos no cancelados y ventas no anuladas, con el porcentaje sobre el total. «Menos solicitados» se toma entre los servicios activos, incluidos los que tienen 0 | FR-002, RN-40 |
| D5 | HU-142: actividades de `agenda_empleado` con servicio y no canceladas. Se devuelven en lista, calendario (por fecha) y empleados por servicio | FR-003 |
| D6 | HU-143: todos los meses del año o del rango, con ventas, total, mayor, menor, subtotal (antes de descuentos) y descuentos. Solo ventas pagadas, para que el total coincida con el historial (SC-002) | FR-004 |
| D7 | HU-144 y HU-145: el modelo no enlaza el ingreso con el evento, así que la **asistencia** son las entradas registradas en la noche del evento. Los **ingresos** de un evento son las ventas pagadas de esa noche más sus servicios contratados (`evento_servicios`). La temática sale de `tematicas` (ficha técnica) o de `evento.tematica`. Se excluyen los eventos cancelados | FR-005, FR-006, RN-40 |
| D8 | Periodo sin datos: 200 con «Sin datos para el periodo», `sinDatos: true` y las listas vacías (o los meses en 0) | Caso límite |

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Asistencia derivada de la noche | No existe un vínculo ingreso-evento en el modelo físico | Agregar `ingresos.id_evento` cambiaría la 009 sin que la spec lo pida |
| Solo JSON | Decisión del equipo | — |
