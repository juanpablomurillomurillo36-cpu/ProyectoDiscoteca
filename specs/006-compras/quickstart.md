# Quickstart: Compras

Semilla: 5 compras (pendiente, aprobada, pagada, anulada, pendiente) sin efecto en existencias.

```bash
curl -X POST localhost:3000/api/v1/compras -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"fechaCompra":"2026-11-27","idProveedor":1,"descripcion":"Licores fin de semana","productos":[{"idProducto":1,"cantidad":12,"costoUnitario":65000}]}'
for e in aprobada pagada recibida; do
  curl -X PATCH localhost:3000/api/v1/compras/6/estado -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d "{\"estado\":\"$e\",\"comentario\":\"Paso a $e\"}"
done
curl localhost:3000/api/v1/productos/1/movimientos -H "Authorization: Bearer $TOKEN"   # movimiento "compra"
curl "localhost:3000/api/v1/reportes/compras?periodo=mensual" -H "Authorization: Bearer $TOKEN"
```

Pruebas: `tests/compras.test.js`.
