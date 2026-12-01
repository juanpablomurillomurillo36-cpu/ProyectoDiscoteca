---
description: "Tareas de implementación — 017 Ventas"
---

# Tasks: Ventas

- [X] T001 Schema: columnas nuevas en `ventas` y `detalle_ventas` (cliente y producto NULL, servicio, desglose, `mixto`); `CAMBIOS.md`
- [X] T002 [P] Seed: permisos `ventas.cambiar_estado/reporte`; 5 ventas en sus tres estados, con existencias y movimientos; pedido 1 → pagado
- [X] T003 [P] Modelos `Venta` (reemplaza el legado) y `DetalleVenta`; se eliminan `ventasService.js`, `detallesVentasService.js` y `DetallesVenta.js`
- [X] T004 [US1] Pruebas HU-120 (VIP, QR, menor con alcohol, pendiente, validaciones) + `crear`
- [X] T005 [US2] Pruebas HU-121 (cobro, no entregado, consumo mínimo) + `cobrarPedido`
- [X] T006 [US3] Pruebas HU-122 + `listar`, `obtenerDetalle`
- [X] T007 [US4] Pruebas HU-123 (pago, anulación solo Administrador con motivo, devolución de existencias) + `cambiarEstado`
- [X] T008 [US5] Pruebas HU-124 + `comprobante`, `comprobantes`, `enviarComprobante`
- [X] T009 [US6] Pruebas HU-125 + `reporte`
- [X] T010 Ganchos `suscribirPago`/`suscribirAnulacion` para la 019; resolver FR-012 (TBD-03)
- [X] T011 `respuesta.creado` acepta `meta`; prueba HU-115 de `pedidos.test.js` independiente del orden (el QR del cliente 2 lo regenera `ingresos.test.js`)
- [ ] T012 Pantallas del frontend e impresión del comprobante (diferido)
