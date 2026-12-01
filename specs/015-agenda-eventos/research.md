# Research: Agenda de eventos

Fase 0 de `/speckit.plan` para `specs/015-agenda-eventos`. Cada decisión técnica del [plan](plan.md) con su justificación; las alternativas descartadas están en «Complexity Tracking».

## Contexto técnico común

- **Stack**: Node.js ≥ 20, Express 5, MySQL 8 (mysql2), JWT, bcryptjs; Jest + Supertest; Postman/Newman.
- **Arquitectura**: capas POO (modelos con campos privados, servicios singleton, controladores, rutas) según la constitución v2.0.0.
- **Restricción**: cambio mínimo al schema existente, documentado en `BACKEND/database/CAMBIOS.md`.

## R1. Se conservan `fecha`, `hora` (→ inicio), `descripcion` (→ 500) y el ENUM de estados (`prog…

- **Decision**: Se conservan `fecha`, `hora` (→ inicio), `descripcion` (→ 500) y el ENUM de estados (`programada` = pendiente; se agrega `en_progreso`); `hora_fin` con la regla del día siguiente de la 012
- **Rationale**: Mínimo cambio

## R2. ActividadEmpleado **no** crea tabla: es la fila de `agenda_empleado` con `id_agenda_evento…

- **Decision**: ActividadEmpleado **no** crea tabla: es la fila de `agenda_empleado` con `id_agenda_evento`. Asignar crea el turno con `agendaEmpleadoService.insertar` (empleado activo, sin cruces); retirar lo cancela; editar el horario lo mueve validando cruces
- **Rationale**: FR-006, RN-28

## R3. ActividadServicio = tabla `agenda_evento_servicio`

- **Decision**: ActividadServicio = tabla `agenda_evento_servicio`
- **Rationale**: FR-005

## R4. Completar o cancelar la actividad completa o cancela los turnos programados de los emplead…

- **Decision**: Completar o cancelar la actividad completa o cancela los turnos programados de los empleados
- **Rationale**: Coherencia con la 012

## R5. Recordatorios: `config_recordatorios` por tipo (antelación y plantilla con `{{titulo}}`, `…

- **Decision**: Recordatorios: `config_recordatorios` por tipo (antelación y plantilla con `{{titulo}}`, `{{fecha}}`, `{{hora}}`, `{{ubicacion}}`, `{{descripcion}}`); `procesarRecordatorios()` envía a cada empleado asignado y al cliente de la fiesta, una sola vez por destinatario (UNIQUE), y guarda `enviada`/`fallida` con motivo; las actividades canceladas no se notifican
- **Rationale**: FR-008, FR-009, casos límite

## R6. El canal de los recordatorios lo decide `utils/notificador` (Telegram con respaldo por cor…

- **Decision**: El canal de los recordatorios lo decide `utils/notificador` (Telegram con respaldo por correo desde la 018)
- **Rationale**: Spec 018 revisada

## R7. Fiesta privada del cliente = evento `fiesta_privada` en `solicitado` con `capacidad_maxima…

- **Decision**: Fiesta privada del cliente = evento `fiesta_privada` en `solicitado` con `capacidad_maxima` = invitados; los servicios pedidos van a `evento_servicios` con el precio vigente y se muestra el valor estimado
- **Rationale**: FR-010, FR-015

## R8. Al pasar de `solicitado` a `programado` o `cancelado` se notifica al cliente (aprobación o…

- **Decision**: Al pasar de `solicitado` a `programado` o `cancelado` se notifica al cliente (aprobación o rechazo); el cliente solo edita, cambia servicios o cancela en `solicitado`
- **Rationale**: FR-011, RN-30

## R9. Asignar empleados queda solo para el Administrador (HU-103 «Como Administrador»)

- **Decision**: Asignar empleados queda solo para el Administrador (HU-103 «Como Administrador»)
- **Rationale**: Spec

## Alternativas descartadas

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Reporte solo JSON y adjuntos de actividades omitidos (FR-001 «adjuntos opcionales») | Decisión «solo JSON» | — |
