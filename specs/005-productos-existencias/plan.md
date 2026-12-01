# Implementation Plan: Productos y existencias

**Branch**: `005-productos-existencias` | **Date**: 2026-11-27 | **Spec**: [spec.md](spec.md)

## Summary

Catálogo de productos del bar e inventario (HU-25 a HU-32): registro con código único y límites, existencia inicial única, consulta con indicador de nivel, ajustes con motivo y kardex, límites, estados con agotado automático (RN-09), reporte de inventario y alertas de stock mínimo por correo (inmediata, diaria o semanal).

El núcleo de existencias vive en `services/inventario.service.js` (`registrarMovimiento`) y lo reutilizan compras (006), pedidos (016) y ventas (017) dentro de sus transacciones (RNF-SAF-03).

## Constitution Check

| Principio | Cumplimiento | Estado |
|---|---|---|
| I | HU-25..32, FR-001..013, RN-08, RN-09 | ✅ |
| II | `Producto`, `MovimientoInventario` (#privados, dominio `aplicarMovimiento`, `nivel`, `recalcularCostoPromedio`); `producto.service`, `inventario.service`; controller; routes `productos`, `configuracion` | ✅ |
| III | Permisos `productos.*` y `alertas_stock.configurar` | ✅ |
| IV | Movimiento + saldo en una transacción con `FOR UPDATE`; existencias nunca negativas; bitácora de ajustes y estados | ✅ |
| V | Frontend diferido | ⚠️ |
| VI | `tests/productos.test.js` (incluye concurrencia de la última unidad) | ✅ |
| VII | Sin dependencias nuevas; el resumen periódico usa `setInterval` en `index.js` | ✅ |

## Decisiones

| # | Decisión | Motivo |
|---|---|---|
| D1 | `stock_actual` se conserva y la API lo llama `existencia`; se agregan `codigo`, `tipo`, `unidad`, `costo_promedio`, `contiene_alcohol`, fechas y estado `agotado` | Mínimo cambio |
| D2 | `movimientos_inventario.cantidad` con signo; `fecha` = hora del servidor y `fecha_referencia` = fecha que digita el usuario (HU-26) | Constitución IV y HU-26 |
| D3 | La existencia inicial se permite una vez (se detecta un movimiento `inicial`); la segunda vez → 409 «…Use Ajustar existencias.» | HU-26 esc. 3 |
| D4 | Ajustes manuales controlan negativo **y** máximo; compras solo negativo (caso límite: se acepta sobre el máximo y se advierte en el reporte con `sobreMaximo`) | RN-08 + caso límite |
| D5 | Nivel: rojo `existencia ≤ mínimo`; amarillo hasta `mínimo + max(1, ⌈20 % (máx − mín)⌉)`; verde el resto | HU-27 («cerca del mínimo» no estaba cuantificado) |
| D6 | Estados manuales solo `activo`/`inactivo`; `agotado` lo pone el sistema; activar sin existencia deja `agotado` | FR-007, FR-008, RN-09 |
| D7 | Alerta inmediata solo al **cruzar** el mínimo (antes > mínimo, después ≤ mínimo), enviada después del COMMIT y sin deshacer la operación si el correo falla | HU-32 esc. 1 sin repetir correos en cada venta |
| D8 | Diaria/semanal: `enviarResumenSiCorresponde()` revisa cada hora (programador en `index.js`) y usa `config_alertas_stock.ultimo_envio`; `POST /configuracion/alertas-stock/enviar-resumen` lo fuerza | HU-32 esc. 2 |
| D9 | TBD-10: cócteles como producto con existencia propia | Supuesto del SRS |
| D10 | Costo promedio ponderado se recalcula al recibir compras (lo usa la 006) | Atributo `costo_promedio` de la spec |

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Reporte solo JSON (FR-009 pide PDF/CSV) | Decisión del equipo | — |
