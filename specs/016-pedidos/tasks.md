---
description: "Tareas de implementación — 016 Pedidos"
---

# Tasks: Pedidos

- [X] T001 Schema: tablas `pedidos` y `detalle_pedido`; `CAMBIOS.md`
- [X] T002 [P] Seed: permisos `pedidos.editar/cambiar_estado/reporte/propios`; 5 pedidos (entregado con movimiento)
- [X] T003 [P] Modelos `Pedido`, `DetallePedido`
- [X] T004 [US1] Pruebas HU-111 + `crear` (existencia, inactivo, validaciones)
- [X] T005 [US2] Pruebas HU-112 + `listar`, `obtenerDetalle`
- [X] T006 [US3] Pruebas HU-113 + `actualizar`
- [X] T007 [US5] Pruebas HU-115 (QR, inactivo, alcohol) + `asociarCliente`
- [X] T008 [US4] Pruebas HU-114 (solo Administrador cancela en preparación, entrega con existencias, agotado al entregar) + `cambiarEstado`, `marcarPagado`
- [X] T009 [US6] Pruebas HU-116 + `reporte`
- [X] T010 [US7-US9] Pruebas HU-117..119 + pre-pedidos, `cancelarPorReserva` llamado desde la 013
- [X] T011 Resolver FR-012 (TBD-09); ajustar aserción de módulo de `tests/roles.test.js`
- [ ] T012 Pantallas del frontend (diferido)
