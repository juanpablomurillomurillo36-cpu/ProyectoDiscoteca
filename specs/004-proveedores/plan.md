# Implementation Plan: Proveedores

**Branch**: `004-proveedores` | **Date**: 2026-11-27 | **Spec**: [spec.md](spec.md)

## Summary

CRUD de proveedores (HU-20 a HU-24) con documento único, soportes asociados, historial de cambios con usuario, fecha y hora, estados activo/inactivo/suspendido con nota obligatoria (RN-07) y reporte JSON. Expone `verificarDisponibleParaCompra()` para que la spec 006 bloquee compras a proveedores no activos (FR-006).

## Constitution Check

| Principio | Cumplimiento | Estado |
|---|---|---|
| I | HU-20..24, FR-001..007, RN-07 trazados en código y pruebas | ✅ |
| II | `models/Proveedor.js`, `models/DocumentoProveedor.js`, `proveedor.service.js`, `proveedor.controller.js`, `proveedor.routes.js` | ✅ |
| III | Permisos `proveedores.*`; Administrador y Empleado (seed) | ✅ |
| IV | Mínimo cambio en `proveedores` + tabla `documentos_proveedor`; historial en `bitacora` | ✅ |
| V | Frontend diferido | ⚠️ |
| VI | `tests/proveedores.test.js` | ✅ |
| VII | Sin dependencias nuevas | ✅ |

## Decisiones

| # | Decisión | Motivo |
|---|---|---|
| D1 | Se conservan `nombre` (razón social), `nit` (número de documento) y `email` (correo); se agregan `tipo_documento`, `nombre_contacto`, `tipo_producto`, fechas y el estado `suspendido` | Mínimo cambio |
| D2 | `POST /proveedores/:id/documentos` registra la **referencia** del soporte (`tipo`, `url`, `nombreArchivo`, `tamanoBytes`); el formato se deduce de la extensión y se validan PDF/JPG/PNG y ≤ 5 MB | Decisión del equipo «solo JSON»: la API no recibe archivos binarios; el frontend o un almacenamiento externo los aloja |
| D3 | HistorialProveedor = `bitacora` (`entidad = 'proveedor'`) con solo los campos que cambiaron; la nota del cambio de estado va en `valor_nuevo.nota` | Bitácora única (constitución IV) |
| D4 | La lista para compras usa `GET /proveedores?estado=activo`; la 006 vuelve a validar en el servidor | HU-23 esc. 2 / FR-006 |
| D5 | Nota de estado obligatoria 5–200 caracteres, mensaje «El cambio de estado necesita una nota que lo justifique» | RN-07 |

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Sin carga binaria de archivos (FR-002) | Decisión del equipo: solo JSON | multer fuera de la lista de dependencias |
| Reporte solo JSON (FR-007) | Ídem | — |
