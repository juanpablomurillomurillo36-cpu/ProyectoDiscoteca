# Research: Reservas

Fase 0 de `/speckit.plan` para `specs/013-reservas`. Cada decisión técnica del [plan](plan.md) con su justificación; las alternativas descartadas están en «Complexity Tracking».

## Contexto técnico común

- **Stack**: Node.js ≥ 20, Express 5, MySQL 8 (mysql2), JWT, bcryptjs; Jest + Supertest; Postman/Newman.
- **Arquitectura**: capas POO (modelos con campos privados, servicios singleton, controladores, rutas) según la constitución v2.0.0.
- **Restricción**: cambio mínimo al schema existente, documentado en `BACKEND/database/CAMBIOS.md`.

## R1. Se conservan `fecha`, `hora` (→ inicio), `tipo_espacio` (`vip` ↔ `sala_vip`), `descuento` …

- **Decision**: Se conservan `fecha`, `hora` (→ inicio), `tipo_espacio` (`vip` ↔ `sala_vip`), `descuento` (monto total) y `codigo_qr`, que guarda el `codigo` único de la reserva (`R-XXXXXXXX`)
- **Rationale**: Mínimo cambio

## R2. Se agregan `id_espacio`, `hora_fin`, `numero_personas`, `origen`, `observaciones`, `id_usu…

- **Decision**: Se agregan `id_espacio`, `hora_fin`, `numero_personas`, `origen`, `observaciones`, `id_usuario`, fechas y el estado `cumplida`; `detalle_reserva.descuento` (%)
- **Rationale**: FR-002, FR-004, RN-23

## R3. Fin opcional (por defecto inicio + 4 h); si `horaFin ≤ horaInicio` termina al día siguient…

- **Decision**: Fin opcional (por defecto inicio + 4 h); si `horaFin ≤ horaInicio` termina al día siguiente
- **Rationale**: Reservas nocturnas

## R4. Ocupado o sin capacidad → 409 con `detalles` `{ campo: 'sugerencias', mensaje: 'Disponible…

- **Decision**: Ocupado o sin capacidad → 409 con `detalles` `{ campo: 'sugerencias', mensaje: 'Disponible: <espacio> (id n)' }`
- **Rationale**: FR-003

## R5. Descuento VIP = `beneficiosDe(cliente).descuentoReservas` sobre cada servicio; se guarda e…

- **Decision**: Descuento VIP = `beneficiosDe(cliente).descuentoReservas` sobre cada servicio; se guarda el precio y el % aplicado
- **Rationale**: FR-004 / caso límite de la 010

## R6. Transiciones: `pendiente → confirmada

- **Decision**: Transiciones: `pendiente → confirmada
- **Rationale**: cancelada`, `confirmada → cancelada

## R7. Cumplida: `reservaService` se suscribe a `ingresoService.suscribirEntrada`; la reserva con…

- **Decision**: Cumplida: `reservaService` se suscribe a `ingresoService.suscribirEntrada`; la reserva confirmada con `fecha` = noche de operación pasa a cumplida y el ingreso guarda `id_reserva`
- **Rationale**: RN-23

## R8. Eliminar = borrado físico de pendientes o canceladas (detalle + reserva), con instantánea …

- **Decision**: Eliminar = borrado físico de pendientes o canceladas (detalle + reserva), con instantánea en la bitácora
- **Rationale**: RN-22 (la constitución permite eliminar reservas pendientes o canceladas)

## R9. Inactivar un espacio con reservas futuras → 409 que las lista; con `confirmar: true` se in…

- **Decision**: Inactivar un espacio con reservas futuras → 409 que las lista; con `confirmar: true` se inactiva
- **Rationale**: HU-81 esc. 2

## R10. El cliente reserva para sí mismo (se ignora cualquier `idCliente`), consulta disponibilida…

- **Decision**: El cliente reserva para sí mismo (se ignora cualquier `idCliente`), consulta disponibilidad (`/espacios/disponibles`) y cancela hasta 2 h antes
- **Rationale**: FR-011, FR-012

## Alternativas descartadas

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Reporte solo JSON (FR-010) | Decisión del equipo | — |
