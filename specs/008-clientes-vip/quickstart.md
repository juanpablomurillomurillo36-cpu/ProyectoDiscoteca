# Quickstart: Clientes VIP

Semilla: 5 niveles (Fundador inactivo) y 5 condiciones VIP (clientes 3, 4, 6, 7 activos; 8 vencido).

```bash
curl localhost:3000/api/v1/niveles-vip -H "Authorization: Bearer $TOKEN"
curl -X POST localhost:3000/api/v1/clientes-vip -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"idCliente":2,"idNivel":2,"fechaInicio":"2026-11-27"}'
curl -X PATCH localhost:3000/api/v1/clientes-vip/6/estado -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"estado":"inactivo","motivo":"Solicitud del cliente"}'
curl "localhost:3000/api/v1/reportes/clientes-vip?estado=activo" -H "Authorization: Bearer $TOKEN"
```

Pruebas: `tests/vip.test.js`.
