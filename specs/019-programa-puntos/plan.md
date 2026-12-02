# Implementation Plan: Programa de puntos

**Branch**: `019-programa-puntos` | **Date**: 2026-11-28 | **Spec**: [spec.md](spec.md)

## Summary

Programa de fidelización (HU-133 a HU-139), con:

- **Reglas de acumulación**: por valor, por producto, por servicio y por ingreso.
- **Recompensas** con stock.
- **Kardex de puntos** con saldo e historial, búsqueda del cliente por id, nombre, documento o QR.
- **Canje con comprobante**, reporte y la vista «Mis puntos» del cliente.

La acumulación no tiene endpoint propio: `puntos.service` se suscribe a los ganchos de la 017 (`suscribirPago` y `suscribirAnulacion`) y de la 009 (`suscribirEntrada`). Así, los puntos se otorgan y se revierten en la misma transacción de la venta o el ingreso (RNF-SAF-03).

## Constitution Check

| Principio | Cumplimiento | Estado |
|---|---|---|
| I | HU-133..139, FR-001..011, RN-38, RN-39, SC-001 | ✅ |
| II | `ReglaPuntos`, `Recompensa`, `MovimientoPuntos`; `puntos.service`, `puntos.controller`, `puntos.routes`; `/clientes/me/puntos`; `/reportes/puntos` | ✅ |
| III | Permisos `programa_puntos.reglas/recompensas/consultar/canjes/reporte`. El Empleado tiene `consultar` y `canjes`; el Cliente usa `clientes.perfil` para lo suyo | ✅ |
| IV | Cada movimiento bloquea la fila del cliente (`FOR UPDATE`) dentro de la transacción de la venta, el ingreso o el canje, y se registra en la bitácora (RNF-SEG-07) | ✅ |
| V | Frontend diferido | ⚠️ |
| VI | `tests/puntos.test.js`, con la verificación de SC-001 sobre todos los clientes | ✅ |
| VII | Sin dependencias nuevas | ✅ |

## Decisiones

| # | Decisión | Motivo |
|---|---|---|
| D1 | El saldo sigue en `clientes.puntos_acumulados` (007) y se agrega `fecha_actualizacion_puntos`. Todo cambio pasa por el kardex `movimientos_puntos`. El saldo semilla se cargó como movimiento `ajuste` «Saldo inicial», para que SC-001 se cumpla desde el inicio | Cambio mínimo, SC-001 |
| D2 | FR-011 (TBD-07): las reglas semilla son 1 punto por $ 1.000 y 10 puntos por ingreso; los puntos no vencen | Decisión del equipo |
| D3 | Cálculo de una venta: si la línea tiene regla por producto o por servicio, da `puntos × cantidad`; las demás líneas suman su **neto** (después de los descuentos VIP y manual) para la regla por valor, a razón de `⌊suma / valorBase⌋ × puntos`. El total se multiplica por el `multiplicadorPuntos` del nivel VIP y se redondea hacia abajo | FR-001, FR-005, RN-38 |
| D4 | Solo puede haber una regla activa por tipo (y por producto o servicio); otra → 409. `valorBase` solo existe en la regla por valor | FR-001 |
| D5 | Venta: los puntos se otorgan al quedar pagada (al registrarla, al pasar de pendiente a pagada o al cobrar un pedido) y se guardan en `ventas.puntos`. El comprobante de la 017 muestra `puntosOtorgados` y `saldoPuntos` | FR-005, FR-006 |
| D6 | Anulación: se revierte el neto de puntos de esa venta. Si ya se canjearon, se revierte solo lo que alcanza el saldo (nunca queda negativo) y la descripción lo indica | RN-38, RN-39 |
| D7 | Ingreso: con la regla por ingreso, `puntos × multiplicador` una sola vez por noche de operación, garantizado por UNIQUE (`id_cliente`, `noche_ingreso`) más la consulta previa | HU-136 esc. 2 |
| D8 | Canje: se identifica al cliente por id o QR. Cliente inexistente → 404 «Cliente no encontrado»; inactivo → 409; recompensa inexistente → 404; inactiva o con stock 0 → 409; saldo insuficiente → 409 con el saldo y los puntos requeridos. Se descuenta el stock y se emite el comprobante `C-` + id del movimiento con el saldo anterior y el nuevo. Dos canjes simultáneos se serializan con el bloqueo del cliente | FR-007, FR-008, caso límite |
| D9 | Recompensas: `producto_gratis` exige producto y `descuento` exige valor; `stock` NULL significa ilimitado. El Empleado las consulta para canjear | FR-002 |
| D10 | Permisos en el módulo `programa_puntos` y el de canje se llama `programa_puntos.canjes`: la prueba HU-06 de la 001 crea `puntos.canjear`, espera que su módulo tenga un solo permiso y que la búsqueda «canjear» solo lo encuentre a él | Compatibilidad |
| D11 | Reporte en JSON: acumulados, canjeados, revertidos, ajustes, canjes por recompensa, actividad diaria, los 10 clientes que más acumularon y el saldo vigente total | FR-009, decisión del equipo |
| D12 | Numeración: RN-38 y RN-39 son las del SRS para esta spec; la regla nueva de canal de la 018 pasó a ser RN-38b | Trazabilidad |

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Ganchos entre servicios | La acumulación debe estar en la misma transacción que la venta o el ingreso | Un endpoint aparte permitiría saldos inconsistentes |
| Reporte solo JSON | Decisión del equipo | — |
