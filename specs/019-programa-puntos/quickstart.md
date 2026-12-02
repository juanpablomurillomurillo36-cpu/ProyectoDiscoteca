# Quickstart: Programa de puntos

Datos semilla:
- **Reglas**: 1 punto por $ 1.000, 10 por ingreso, 100 por cada «Ron Medellín 8 años» y una regla de servicio inactiva.
- **Recompensas**: Entrada gratis (500), Mojito de cortesía (250, stock 20), Descuento de $ 20.000 (400), Botella de aguardiente (agotada) y Gorra Ibiza (inactiva).
- **Saldos iniciales** de los clientes semilla, cargados como movimiento `ajuste`.

```bash
curl localhost:3000/api/v1/puntos/reglas -H "Authorization: Bearer $TOKEN"
# Venta a un cliente: otorga puntos automaticamente
curl -X POST localhost:3000/api/v1/ventas -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"idCliente":1,"metodoPago":"efectivo","items":[{"idProducto":2,"cantidad":5}]}'
curl localhost:3000/api/v1/puntos/clientes/1 -H "Authorization: Bearer $TOKEN"
curl -X POST localhost:3000/api/v1/puntos/canjes -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"idCliente":6,"idRecompensa":1}'
curl "localhost:3000/api/v1/reportes/puntos?desde=2026-11-01" -H "Authorization: Bearer $TOKEN"
```

Pruebas: `tests/puntos.test.js`.
