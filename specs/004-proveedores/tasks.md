---
description: "Tareas de implementación — 004 Proveedores"
---

# Tasks: Proveedores

- [X] T001 Schema: columnas nuevas en `proveedores`, estado `suspendido`, tabla `documentos_proveedor`; `CAMBIOS.md`
- [X] T002 [P] Seed: permisos `proveedores.*` (Administrador y Empleado) y 5 proveedores
- [X] T003 [P] `models/Proveedor.js`, `models/DocumentoProveedor.js`
- [X] T004 [US1] Pruebas HU-20 (registro, RUT, > 5 MB y formato, duplicado, correo, validaciones) + `crear`, `agregarDocumento`, rutas
- [X] T005 [US2] Pruebas HU-21 (búsqueda por nombre e id, estado, tipo de producto, detalle con documentos e historial) + `listar`, `obtenerPorId`
- [X] T006 [US3] Pruebas HU-22 (historial con usuario, fecha y hora; 409; 422) + `actualizar`
- [X] T007 [US4] Pruebas HU-23 / RN-07 (nota obligatoria, mismo estado, no listado para compras) + `cambiarEstado`, `verificarDisponibleParaCompra`
- [X] T008 [US5] Pruebas HU-24 + `reporte` y `GET /reportes/proveedores`
- [X] T009 `routes/index.js` con lista `RECURSOS` para montar los routers
- [ ] T010 Pantallas del frontend (diferido)
