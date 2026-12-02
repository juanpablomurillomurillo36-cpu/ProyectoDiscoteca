# Research: Agenda de empleados

Fase 0 de `/speckit.plan` para `specs/012-agenda-empleados`. Cada decisión técnica del [plan](plan.md) con su justificación; las alternativas descartadas están en «Complexity Tracking».

## Contexto técnico común

- **Stack**: Node.js ≥ 20, Express 5, MySQL 8 (mysql2), JWT, bcryptjs; Jest + Supertest; Postman/Newman.
- **Arquitectura**: capas POO (modelos con campos privados, servicios singleton, controladores, rutas) según la constitución v2.0.0.
- **Restricción**: cambio mínimo al schema existente, documentado en `BACKEND/database/CAMBIOS.md`.

## R1. Se conserva el ENUM `programada/completada/cancelada` (= pendiente/completado/cancelado de…

- **Decision**: Se conserva el ENUM `programada/completada/cancelada` (= pendiente/completado/cancelado de la spec)
- **Rationale**: Mínimo cambio; la 011 ya lo usa

## R2. Inicio/fin = `fecha` + `hora_inicio` / `hora_fin`; si `hora_fin ≤ hora_inicio` el fin es e…

- **Decision**: Inicio/fin = `fecha` + `hora_inicio` / `hora_fin`; si `hora_fin ≤ hora_inicio` el fin es el día siguiente. La API recibe y devuelve `inicio` y `fin` (`AAAA-MM-DDTHH:mm`) y `cruzaMedianoche`
- **Rationale**: Caso límite sin columnas nuevas; duración máxima 24 h

## R3. Cruce = otra actividad no cancelada del empleado con `inicio < finNuevo` y `fin > inicioNu…

- **Decision**: Cruce = otra actividad no cancelada del empleado con `inicio < finNuevo` y `fin > inicioNuevo` (los bordes que se tocan no cruzan)
- **Rationale**: RN-19

## R4. RN-20 con permiso: sin `agenda_empleados.todas` el usuario solo ve y gestiona las activida…

- **Decision**: RN-20 con permiso: sin `agenda_empleados.todas` el usuario solo ve y gestiona las actividades del empleado vinculado a su usuario (sin vínculo → 403)
- **Rationale**: Denegación por defecto

## R5. Solo las actividades `programada` se editan; transiciones `programada → completada

- **Decision**: Solo las actividades `programada` se editan; transiciones `programada → completada
- **Rationale**: cancelada`

## R6. Vistas: `?vista=dia

- **Decision**: Vistas: `?vista=dia
- **Rationale**: semana

## R7. Se agregan `titulo`, `descripcion`, `id_agenda_evento` (para 015) y fechas

- **Decision**: Se agregan `titulo`, `descripcion`, `id_agenda_evento` (para 015) y fechas
- **Rationale**: FR-001

## Alternativas descartadas

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Reporte solo JSON (FR-007) | Decisión del equipo | — |
