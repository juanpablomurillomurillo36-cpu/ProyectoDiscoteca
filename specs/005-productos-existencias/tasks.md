---
description: "Tareas de implementación — 005 Productos y existencias"
---

# Tasks: Productos y existencias

- [X] T001 Schema: columnas nuevas en `productos`, estado `agotado`, tablas `movimientos_inventario` y `config_alertas_stock`; `CAMBIOS.md`
- [X] T002 [P] Seed: permisos `productos.*`, `alertas_stock.configurar`; 6 productos con movimiento inicial; configuración de alertas
- [X] T003 [P] `models/Producto.js` (reemplaza el heredado), `models/MovimientoInventario.js`; `utils/fechas.js` (aFechaISO, aHoraCorta, hoyISO, sumarDias, edadEn)
- [X] T004 `services/inventario.service.js`: `registrarMovimiento` (FOR UPDATE, RN-08, RN-09), alertas inmediatas y resumen periódico, configuración
- [X] T005 [US1] Pruebas HU-25 + `crear`, `actualizar`
- [X] T006 [US2] Pruebas HU-26 + `registrarExistenciaInicial`
- [X] T007 [US3] Pruebas HU-27 (niveles, filtros, orden) + `listar`, `obtenerPorId`
- [X] T008 [US4] Pruebas HU-28 (salida por rotura, negativo y máximo, kardex, concurrencia) + `ajustar`, `kardex`
- [X] T009 [US5] Pruebas HU-29 + `definirLimites`
- [X] T010 [US6] Pruebas HU-30 (inactivar, agotado automático, reactivación) + `cambiarEstado`
- [X] T011 [US7] Pruebas HU-31 + `reporte` y `GET /reportes/inventario`
- [X] T012 [US8] Pruebas HU-32 (inmediata, diaria, configuración) + rutas `/configuracion/alertas-stock`, `/productos/alertas`; programador horario en `index.js`
- [X] T013 Resolver FR-013 (TBD-10) en la spec
- [ ] T014 Pantallas del frontend (diferido)
