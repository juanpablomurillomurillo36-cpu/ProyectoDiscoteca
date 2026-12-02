# Implementation Plan: Servicios

**Branch**: `010-servicios` | **Date**: 2026-11-27 | **Spec**: [spec.md](spec.md)

## Summary

Catálogo de servicios (HU-62 a HU-66): registro con nombre único, categoría, precio e imagen; búsqueda; edición parcial o total (PUT y PATCH); estados (RN-17) y reporte de solicitudes e ingresos. Expone `servicioService.verificarActivo(conexion, idServicio)` para agenda (012), reservas (013) y eventos (014).

## Constitution Check

| Principio | Cumplimiento | Estado |
|---|---|---|
| I | HU-62..66, FR-001..005, RN-17 | ✅ |
| II | `Servicio` (reescrito), `servicio.service`, `servicio.controller`, `servicio.routes` | ✅ |
| III | Permisos `servicios.*` (Administrador y Empleado) | ✅ |
| IV | Mínimo cambio en `servicios`; bitácora de cambios | ✅ |
| V | Frontend diferido | ⚠️ |
| VI | `tests/servicios.test.js` | ✅ |
| VII | Sin dependencias nuevas | ✅ |

## Decisiones

| # | Decisión | Motivo |
|---|---|---|
| D1 | Se agregan `categoria`, `imagen_url`, fechas y UNIQUE `nombre`; `descripcion` pasa a VARCHAR(500) | FR-001 |
| D2 | Imagen como URL (JPG, PNG o WEBP por extensión); `imagenTamanoBytes` opcional valida ≤ 2 MB; la API expone `imagenes: [url]` | Decisión «solo JSON» |
| D3 | `PUT` y `PATCH /servicios/:id` hacen edición parcial | HU-64 |
| D4 | Las reservas guardan `precio_unitario` en `detalle_reserva`: cambiar el precio no altera reservas existentes | Caso límite |
| D5 | Reporte: solicitudes en reservas (`detalle_reserva`, no canceladas) y en eventos (`ficha_servicio`, eventos no cancelados); ingresos = subtotales de reservas + cantidad × precio en eventos; `ventas` = 0 porque la venta (017) solo registra productos | FR-005 |
| D6 | La búsqueda `q` cubre nombre y categoría («alquiler espacio» ≈ `alquiler_espacio`) | HU-63 |

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Imágenes por URL y reporte JSON | Decisión «solo JSON» | — |
