# Implementation Plan: Clientes VIP

**Branch**: `008-clientes-vip` | **Date**: 2026-11-27 | **Spec**: [spec.md](spec.md)

## Summary

Niveles VIP configurables (HU-54) y condición VIP por cliente (HU-49 a HU-53): registro (con creación del cliente si no existe), consulta con beneficios e interacciones, actualización, estados con razón (RN-14), vencimiento automático y reporte. `vipService.beneficiosDe(idCliente)` centraliza FR-008 para ingresos, reservas, ventas y puntos.

## Constitution Check

| Principio | Cumplimiento | Estado |
|---|---|---|
| I | HU-49..54, FR-001..009, RN-14 | ✅ |
| II | `NivelVip`, `ClienteVip`; `vip.service`, `vip.controller`, `vip.routes` (dos routers) | ✅ |
| III | `clientes_vip.*` (Administrador y Empleado), `niveles_vip.gestionar` (solo Administrador) | ✅ |
| IV | `clientes.es_vip` se sincroniza en la misma transacción; bitácora de todo cambio de estado (SC-001) | ✅ |
| V | Frontend diferido | ⚠️ |
| VI | `tests/vip.test.js` | ✅ |
| VII | Sin dependencias nuevas | ✅ |

## Decisiones

| # | Decisión | Motivo |
|---|---|---|
| D1 | TBD-05: niveles configurables; semilla Plata, Oro, Platino, Diamante (+ Fundador inactivo); asignación manual | Decisión del equipo |
| D2 | `clientes.es_vip` se conserva como bandera derivada (1 si la condición está activa) | Mínimo cambio; 007 ya la expone y filtra |
| D3 | `POST /clientes-vip` acepta `idCliente` o un objeto `cliente` que se registra con `clienteService.crear` (mismas validaciones) | FR-002 |
| D4 | Un cliente tiene una sola condición (UNIQUE `id_cliente`): si ya existe, aunque esté inactiva, → 409; se reactiva por `PATCH …/estado` | RN-14 / HU-49 esc. 3 |
| D5 | Vencimiento: `expirarVencidas()` se ejecuta antes de listar, ver detalle o reportar y cada hora desde `index.js`; `beneficiosDe` además ignora condiciones vencidas | Caso límite sin depender de un cron externo |
| D6 | Reactivar exige cliente y nivel activos | RN-14 |
| D7 | Interacciones del detalle: últimos 10 ingresos, reservas y ventas del cliente | HU-50 esc. 2 |
| D8 | `GET /niveles-vip` lo puede ver quien tenga `clientes_vip.ver` (para elegir nivel) | Formularios de VIP |

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Exportes PDF/CSV/Excel y adjuntos binarios | Decisión «solo JSON» | — |
