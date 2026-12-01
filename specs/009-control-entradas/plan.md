# Implementation Plan: Control de entradas

**Branch**: `009-control-entradas` | **Date**: 2026-11-27 | **Spec**: [spec.md](spec.md)

## Summary

Puerta de la discoteca (HU-55 a HU-61): registro rápido de clientes, gestión de QR (regenerar, desactivar, listar), consulta por QR sin registrar ingreso, entrada con validación RN-15 (QR activo, cliente activo y mayor de edad, no estar adentro, aforo), prioridad VIP, registro manual, salidas, ocupación con alerta, consulta de ingresos, reporte de afluencia y configuración del aforo.

## Constitution Check

| Principio | Cumplimiento | Estado |
|---|---|---|
| I | HU-55..61, FR-001..014, RN-15, RN-16 | ✅ |
| II | `Ingreso` (reescrito), `ingreso.service`, `ingreso.controller`, `ingreso.routes` (`/ingresos`, `/qr`) | ✅ |
| III | `ingresos.registrar`, `ingresos.ver`, `ingresos.reporte`, `qr.gestionar`, `aforo.configurar` (solo Administrador); QR de 128 bits sin datos personales (RNF-PRI-03); documento parcialmente oculto | ✅ |
| IV | `FOR UPDATE` sobre `config_aforo` serializa entradas (SC-002); denegados en `intentos_fallidos` fuera de la transacción | ✅ |
| V | Pantalla de puerta (modo oscuro, una mano, sin conexión) diferida | ⚠️ |
| VI | `tests/ingresos.test.js` (cada motivo de denegación, doble lectura, noche anterior, aforo) | ✅ |
| VII | Sin dependencias nuevas | ✅ |

## Decisiones

| # | Decisión | Motivo |
|---|---|---|
| D1 | Noche de operación: antes de las 12:00 pertenece al día anterior (`REGLAS_INGRESO.HORA_CORTE_NOCHE`) | La operación cruza la medianoche; horario por confirmar (TBD-06) |
| D2 | Se conservan `fecha`, `hora`, `puerta_acceso`, `validado_por` (→ `idUsuario` del empleado), `estado='valido'`; se agregan `tipo`, `noche_operacion`, `metodo`, `prioritario` | Mínimo cambio |
| D3 | Denegado → 409 «Denegado: <motivo>» con `detalles: [{ campo: 'motivo', mensaje: '<codigo>' }]`; el intento se guarda en `intentos_fallidos` | Constitución (409 regla) y FR-007 |
| D4 | Orden de validación: QR existe → QR activo → cliente activo → mayor de edad (sin fecha de nacimiento = no verificable = denegado) → no adentro → aforo | RN-15 / RNF-SAF-01 |
| D5 | Doble lectura: mismo QR con entrada en los últimos 10 s y sin salida posterior → 200 con `duplicado: true` y el resultado anterior | Caso límite |
| D6 | «Adentro» = entradas − salidas del cliente en la noche actual > 0; noches anteriores no cuentan | Caso límite |
| D7 | Salida: acepta QR activo o inactivo o id; exige entrada abierta | HU-61 esc. 2 |
| D8 | Un QR inactivo no se reactiva (409): se genera uno nuevo (`POST /clientes/:id/qr`) | RN-16 |
| D9 | Registro rápido con categoría «General» por defecto; documento existente → 200 con el cliente | FR-001, FR-002 |
| D10 | TBD-04/08: aforo único 300 / 90 % configurable; sin cover | Decisión del equipo |
| D11 | `ingresoService.suscribirEntrada(fn)` permite que la 019 acumule puntos dentro de la misma transacción | Bajo acoplamiento |
| D12 | El modo «sin conexión» es del frontend: la API no acepta ingresos diferidos | Caso límite |

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Sin `qr.png` / PDF (FR-003) y reporte JSON (FR-011) | Decisión «solo JSON»; el frontend dibuja el QR con `contenido` | — |
