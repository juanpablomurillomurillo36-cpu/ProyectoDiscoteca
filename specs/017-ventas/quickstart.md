# Quickstart: Ventas

Datos semilla: 5 ventas. V-000001 es de consumidor final y V-000002 de Mariana (VIP Oro, 5 %); ambas están pagadas y ya descontaron existencias. V-000003 está pagada y viene del pedido 1, que pasó a pagado. V-000004 está anulada y V-000005 pendiente.

```bash
curl -X POST localhost:3000/api/v1/ventas -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"idCliente":4,"metodoPago":"tarjeta","items":[{"idProducto":2,"cantidad":3},{"idServicio":3,"cantidad":1}]}'
# cobrar un pedido ya entregado (créelo y entréguelo como en la 016; aquí :id es su id)
curl -X POST localhost:3000/api/v1/pedidos/:id/cobro -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"metodoPago":"efectivo"}'
curl -X PATCH localhost:3000/api/v1/ventas/5/estado -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"estado":"pagada"}'
curl localhost:3000/api/v1/ventas/2/comprobante -H "Authorization: Bearer $TOKEN"
curl "localhost:3000/api/v1/reportes/ventas?periodo=mensual" -H "Authorization: Bearer $TOKEN"
```

Pruebas: `tests/ventas.test.js`.
