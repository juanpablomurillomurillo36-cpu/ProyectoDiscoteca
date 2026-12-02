# Research: Medición y desempeño

Fase 0 de `/speckit.plan` para `specs/020-desempeno`. Cada decisión técnica del [plan](plan.md) con su justificación; las alternativas descartadas están en «Complexity Tracking».

## Contexto técnico común

- **Stack**: Node.js ≥ 20, Express 5, MySQL 8 (mysql2), JWT, bcryptjs; Jest + Supertest; Postman/Newman.
- **Arquitectura**: capas POO (modelos con campos privados, servicios singleton, controladores, rutas) según la constitución v2.0.0.
- **Restricción**: cambio mínimo al schema existente, documentado en `BACKEND/database/CAMBIOS.md`.

## R1. Periodo común: `?desde&hasta`, o `?periodo=dia\

- **Decision**: Periodo común: `?desde&hasta`, o `?periodo=dia\
- **Rationale**: semana\

## R2. Las ventas cuentan por **noche de operación** (`fecha_venta − 12 h`, el mismo corte de la …

- **Decision**: Las ventas cuentan por **noche de operación** (`fecha_venta − 12 h`, el mismo corte de la 009). HU-143 agrupa por mes calendario
- **Rationale**: Coherencia con ingresos

## R3. HU-140: gasto = suma de las ventas **pagadas**; visitas = noches distintas con entrada. VI…

- **Decision**: HU-140: gasto = suma de las ventas **pagadas**; visitas = noches distintas con entrada. VIP = cliente con condición VIP activa. Dos listas de 10, con `orden` asc o desc
- **Rationale**: FR-001, RN-40

## R4. HU-141: solicitudes = unidades en reservas no canceladas, fichas técnicas de eventos no ca…

- **Decision**: HU-141: solicitudes = unidades en reservas no canceladas, fichas técnicas de eventos no cancelados y ventas no anuladas, con el porcentaje sobre el total. «Menos solicitados» se toma entre los servicios activos, incluidos los que tienen 0
- **Rationale**: FR-002, RN-40

## R5. HU-142: actividades de `agenda_empleado` con servicio y no canceladas. Se devuelven en lis…

- **Decision**: HU-142: actividades de `agenda_empleado` con servicio y no canceladas. Se devuelven en lista, calendario (por fecha) y empleados por servicio
- **Rationale**: FR-003

## R6. HU-143: todos los meses del año o del rango, con ventas, total, mayor, menor, subtotal (an…

- **Decision**: HU-143: todos los meses del año o del rango, con ventas, total, mayor, menor, subtotal (antes de descuentos) y descuentos. Solo ventas pagadas, para que el total coincida con el historial (SC-002)
- **Rationale**: FR-004

## R7. HU-144 y HU-145: el modelo no enlaza el ingreso con el evento, así que la **asistencia** s…

- **Decision**: HU-144 y HU-145: el modelo no enlaza el ingreso con el evento, así que la **asistencia** son las entradas registradas en la noche del evento. Los **ingresos** de un evento son las ventas pagadas de esa noche más sus servicios contratados (`evento_servicios`). La temática sale de `tematicas` (ficha técnica) o de `evento.tematica`. Se excluyen los eventos cancelados
- **Rationale**: FR-005, FR-006, RN-40

## R8. Periodo sin datos: 200 con «Sin datos para el periodo», `sinDatos: true` y las listas vací…

- **Decision**: Periodo sin datos: 200 con «Sin datos para el periodo», `sinDatos: true` y las listas vacías (o los meses en 0)
- **Rationale**: Caso límite

## Alternativas descartadas

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Asistencia derivada de la noche | No existe un vínculo ingreso-evento en el modelo físico | Agregar `ingresos.id_evento` cambiaría la 009 sin que la spec lo pida |
| Solo JSON | Decisión del equipo | — |
