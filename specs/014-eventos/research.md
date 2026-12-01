# Research: Eventos y fichas técnicas

Fase 0 de `/speckit.plan` para `specs/014-eventos`. Cada decisión técnica del [plan](plan.md) con su justificación; las alternativas descartadas están en «Complexity Tracking».

## Contexto técnico común

- **Stack**: Node.js ≥ 20, Express 5, MySQL 8 (mysql2), JWT, bcryptjs; Jest + Supertest; Postman/Newman.
- **Arquitectura**: capas POO (modelos con campos privados, servicios singleton, controladores, rutas) según la constitución v2.0.0.
- **Restricción**: cambio mínimo al schema existente, documentado en `BACKEND/database/CAMBIOS.md`.

## R1. Se conservan `fecha`, `hora_inicio`, `hora_fin`, `tematica` y el ENUM de estados (se agreg…

- **Decision**: Se conservan `fecha`, `hora_inicio`, `hora_fin`, `tematica` y el ENUM de estados (se agrega `solicitado`); se agrega `fecha_fin` porque un evento puede terminar otro día
- **Rationale**: Mínimo cambio

## R2. `codigo` = `E-` + 8 hexadecimales aleatorios; enviar `codigo` en `PUT` → 422

- **Decision**: `codigo` = `E-` + 8 hexadecimales aleatorios; enviar `codigo` en `PUT` → 422
- **Rationale**: FR-001, HU-91 esc. 3

## R3. Se crea en `programado` (o `solicitado` si se pide)

- **Decision**: Se crea en `programado` (o `solicitado` si se pide)
- **Rationale**: FR-001 / FR-007

## R4. Capacidad ≤ `config_aforo.aforo_maximo` (009)

- **Decision**: Capacidad ≤ `config_aforo.aforo_maximo` (009)
- **Rationale**: FR-001

## R5. En curso solo se cambian `capacidadMaxima`, `descripcion`, `ubicacion` y `fin` (solo ampli…

- **Decision**: En curso solo se cambian `capacidadMaxima`, `descripcion`, `ubicacion` y `fin` (solo ampliar)
- **Rationale**: RN-26

## R6. Cancelar exige motivo; cancela la ficha (si no está completada), los turnos programados de…

- **Decision**: Cancelar exige motivo; cancela la ficha (si no está completada), los turnos programados de `agenda_empleado` del evento y las actividades programadas de `agenda_eventos`; notifica a empleados programados y al cliente de la fiesta privada. `DELETE /eventos/:id` = cancelación lógica
- **Rationale**: RN-27

## R7. Asistentes = clientes con entrada (009) entre el inicio y el fin del evento

- **Decision**: Asistentes = clientes con entrada (009) entre el inicio y el fin del evento
- **Rationale**: HU-90, HU-93

## R8. `ficha_tecnica.tematica` y `franja_horaria` se conservan como copia legible; la temática n…

- **Decision**: `ficha_tecnica.tematica` y `franja_horaria` se conservan como copia legible; la temática nueva se crea desde la ficha (`tematica: "nombre"`) y se copia a `evento.tematica` para el reporte de eventos
- **Rationale**: FR-011, FR-009

## R9. Ficha: `pendiente → en_proceso

- **Decision**: Ficha: `pendiente → en_proceso
- **Rationale**: cancelado`, `en_proceso → pendiente

## R10. Adjuntos del evento: PDF, PPTX, JPG o PNG ≤ 10 MB (referencia, sin archivo binario)

- **Decision**: Adjuntos del evento: PDF, PPTX, JPG o PNG ≤ 10 MB (referencia, sin archivo binario)
- **Rationale**: FR-003 + decisión «solo JSON»

## Alternativas descartadas

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Reportes solo JSON (FR-009, FR-016) | Decisión del equipo | — |
