# Implementation Plan: Reservas

**Branch**: `013-reservas` | **Date**: 2026-11-28 | **Spec**: [spec.md](spec.md)

## Summary

Espacios reservables (HU-81) y reservas (HU-82 a HU-88): registro con disponibilidad y capacidad (RN-21) y sugerencias, cliente nuevo en el mismo flujo, servicios adicionales con descuento VIP (FR-004), consulta, edición, estados con correo al cliente, cumplida automática al registrar el ingreso (RN-23), eliminación de pendientes o canceladas (RN-22), reporte y portal «Mis reservas» del cliente.

## Constitution Check

| Principio | Cumplimiento | Estado |
|---|---|---|
| I | HU-81..88, FR-001..012, RN-21..23 | ✅ |
| II | `Espacio`, `Reserva` (reescrito), `DetalleReserva`; `reserva.service`, `reserva.controller`, `reserva.routes` (`/reservas`, `/espacios`) y `/clientes/me/reservas` | ✅ |
| III | `espacios.gestionar` (Administrador), `espacios.ver`, `reservas.*` (Administrador y Empleado), `reservas.propias` (Cliente). Se retiran `reservas.crear` y `reservas.ver` del rol Cliente (RNF-PRI-02) | ✅ |
| IV | Espacio bloqueado `FOR UPDATE` al validar cruces (SC-001); reserva + detalle + bitácora en una transacción; la cumplida ocurre en la transacción del ingreso | ✅ |
| V | Frontend diferido | ⚠️ |
| VI | `tests/reservas.test.js` (incluye concurrencia y cumplida automática) | ✅ |
| VII | Sin dependencias nuevas | ✅ |

## Decisiones

| # | Decisión | Motivo |
|---|---|---|
| D1 | Se conservan `fecha`, `hora` (→ inicio), `tipo_espacio` (`vip` ↔ `sala_vip`), `descuento` (monto total) y `codigo_qr`, que guarda el `codigo` único de la reserva (`R-XXXXXXXX`) | Mínimo cambio |
| D2 | Se agregan `id_espacio`, `hora_fin`, `numero_personas`, `origen`, `observaciones`, `id_usuario`, fechas y el estado `cumplida`; `detalle_reserva.descuento` (%) | FR-002, FR-004, RN-23 |
| D3 | Fin opcional (por defecto inicio + 4 h); si `horaFin ≤ horaInicio` termina al día siguiente | Reservas nocturnas |
| D4 | Ocupado o sin capacidad → 409 con `detalles` `{ campo: 'sugerencias', mensaje: 'Disponible: <espacio> (id n)' }` | FR-003 |
| D5 | Descuento VIP = `beneficiosDe(cliente).descuentoReservas` sobre cada servicio; se guarda el precio y el % aplicado | FR-004 / caso límite de la 010 |
| D6 | Transiciones: `pendiente → confirmada | cancelada`, `confirmada → cancelada | cumplida`; correo al confirmar o cancelar | FR-007 |
| D7 | Cumplida: `reservaService` se suscribe a `ingresoService.suscribirEntrada`; la reserva confirmada con `fecha` = noche de operación pasa a cumplida y el ingreso guarda `id_reserva` | RN-23 |
| D8 | Eliminar = borrado físico de pendientes o canceladas (detalle + reserva), con instantánea en la bitácora | RN-22 (la constitución permite eliminar reservas pendientes o canceladas) |
| D9 | Inactivar un espacio con reservas futuras → 409 que las lista; con `confirmar: true` se inactiva | HU-81 esc. 2 |
| D10 | El cliente reserva para sí mismo (se ignora cualquier `idCliente`), consulta disponibilidad (`/espacios/disponibles`) y cancela hasta 2 h antes | FR-011, FR-012 |

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Reporte solo JSON (FR-010) | Decisión del equipo | — |
