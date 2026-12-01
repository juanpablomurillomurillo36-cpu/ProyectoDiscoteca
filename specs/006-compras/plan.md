# Implementation Plan: Compras

**Branch**: `006-compras` | **Date**: 2026-11-27 | **Spec**: [spec.md](spec.md)

## Summary

Compras a proveedores (HU-33 a HU-37): registro con número consecutivo y total calculado, adjuntos, consulta con detalle e historial de estados, edición mientras está pendiente o aprobada (RN-11), flujo `pendiente → aprobada → pagada → recibida | anulada` (RN-10) y reporte por periodo. Al recibir, la misma transacción suma existencias y recalcula el costo promedio usando `inventario.registrarMovimiento` (005) y valida al proveedor con `proveedorService.verificarDisponibleParaCompra` (004).

## Constitution Check

| Principio | Cumplimiento | Estado |
|---|---|---|
| I | HU-33..37, FR-001..008, RN-10, RN-11 | ✅ |
| II | `Compra`, `DetalleCompra` (reemplazan `DetallesCompra` heredado), `compra.service`, controller, routes | ✅ |
| III | Permisos `compras.*` (Administrador y Empleado); fecha solo Administrador (`tieneRol`) | ✅ |
| IV | Encabezado + detalle + movimientos + bitácora en una transacción; existencias con `FOR UPDATE` | ✅ |
| V | Frontend diferido | ⚠️ |
| VI | `tests/compras.test.js` | ✅ |
| VII | Sin dependencias nuevas; `utils/soportes.js` compartido para adjuntos | ✅ |

## Decisiones

| # | Decisión | Motivo |
|---|---|---|
| D1 | `compras.estado` pasa a `('pendiente','aprobada','pagada','recibida','anulada')`; `confirmada` desaparece (no tenía datos) | RN-10 |
| D2 | `numero` = `C-` + id con 6 dígitos, asignado en la misma transacción | FR-001 «consecutivo» sin tabla de secuencias |
| D3 | `fecha_compra` sigue siendo DATETIME (se guarda a las 00:00) y la API expone `AAAA-MM-DD` | Mínimo cambio |
| D4 | `detalle_compras.precio_unitario` = `costoUnitario`; `subtotal` sigue siendo columna generada; editar productos reemplaza el detalle | Mínimo cambio |
| D5 | HistorialEstadoCompra = bitácora (`cambiar_estado` con `comentario`); el comentario es obligatorio (3–200) en todo cambio | HU-36 «con un comentario» |
| D6 | Transición inválida → 409 con la lista de estados válidos; el recurso trae `estadosSiguientes` para que el frontend ofrezca solo esos | HU-36 esc. 2 |
| D7 | Empleado que cambia la fecha → 403; Administrador con compra no pendiente → 409 | RN-11 / FR-005 |
| D8 | Anular una recibida → 409 «…corrija las existencias con un ajuste.» | Caso límite |
| D9 | Costo promedio ponderado; si el producto no tenía costo (0) toma el de la compra | FR-007 |
| D10 | Reporte: `?periodo=diario\|semanal\|mensual\|anual`; sin `estado` excluye anuladas | FR-008 |

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Adjuntos como referencia (FR-002) y reporte JSON (FR-008) | Decisión del equipo: solo JSON | — |
