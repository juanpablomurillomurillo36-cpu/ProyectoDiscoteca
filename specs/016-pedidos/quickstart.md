# Quickstart: Pedidos

Semilla: 5 pedidos (entregado con su movimiento de inventario, en preparación, dos pendientes —uno del cliente con la reserva 1— y uno cancelado).

```bash
curl -X POST localhost:3000/api/v1/pedidos -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"ubicacion":"Mesa 12","idEmpleado":1,"metodoPagoPrevisto":"tarjeta","items":[{"idProducto":2,"cantidad":3}]}'
curl -X PATCH localhost:3000/api/v1/pedidos/6/estado -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"estado":"en_preparacion"}'
curl -X PATCH localhost:3000/api/v1/pedidos/6/estado -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"estado":"entregado","nota":"Mesa 12"}'
```

Pruebas: `tests/pedidos.test.js`.
