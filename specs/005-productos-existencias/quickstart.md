# Quickstart: Productos y existencias

Semilla: 6 productos (licor, cerveza, ron, mojito, agua, papas agotadas) con su movimiento inicial; alertas inmediatas a `admin@` y `empleado@`.

```bash
curl -X POST localhost:3000/api/v1/productos -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"codigo":"LIC-100","nombre":"Aguardiente 750 ml","tipo":"licor","precioVenta":120000,"stockMinimo":6,"stockMaximo":48}'
curl -X POST localhost:3000/api/v1/productos/7/existencia-inicial -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"cantidad":24,"fecha":"2026-11-27"}'
curl -X POST localhost:3000/api/v1/productos/7/ajustes -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"tipo":"salida","cantidad":2,"motivo":"Rotura"}'
curl "localhost:3000/api/v1/productos?nivel=rojo" -H "Authorization: Bearer $TOKEN"
curl localhost:3000/api/v1/productos/7/movimientos -H "Authorization: Bearer $TOKEN"
```

Sin SMTP los correos de alerta salen en la consola. Pruebas: `tests/productos.test.js`.
