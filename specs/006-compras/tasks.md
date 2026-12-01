---
description: "Tareas de implementación — 006 Compras"
---

# Tasks: Compras

- [X] T001 Schema: estados RN-10, `numero`, `descripcion`, `id_usuario`, fechas en `compras`; tabla `adjuntos_compra`; `CAMBIOS.md`
- [X] T002 [P] Seed: permisos `compras.*` (Administrador y Empleado), 5 compras con detalle
- [X] T003 [P] `models/Compra.js` (reescrito), `models/DetalleCompra.js`; eliminar `DetallesCompra.js` y los stubs `comprasService.js`, `detallesComprasService.js`
- [X] T004 [P] `utils/soportes.js` (validación común de adjuntos)
- [X] T005 [US1] Pruebas HU-33 (registro, factura, validaciones, proveedor suspendido) + `crear`, `agregarAdjunto`
- [X] T006 [US2] Pruebas HU-34 + `listar`, `obtenerPorId`
- [X] T007 [US3] Pruebas HU-35 (recálculo, fecha por rol, no editable) + `actualizar`
- [X] T008 [US4] Pruebas HU-36 (transición inválida, recibida con existencias y costo promedio, anulación) + `cambiarEstado`
- [X] T009 [US5] Pruebas HU-37 + `reporte` y `GET /reportes/compras`
- [ ] T010 Pantallas del frontend (diferido)
