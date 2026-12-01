# Quickstart: Reservas

Semilla: 6 espacios (Mesa 4 inactiva) y 5 reservas (pendiente, confirmada con servicios VIP, cancelada, cumplida, pendiente).

```bash
curl "localhost:3000/api/v1/espacios/disponibles?fecha=2026-12-20&horaInicio=22:00&personas=8&tipo=sala_vip" -H "Authorization: Bearer $TOKEN"
curl -X POST localhost:3000/api/v1/reservas -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"idCliente":6,"idEspacio":5,"fecha":"2026-12-20","horaInicio":"22:00","horaFin":"03:00","numeroPersonas":8,"servicios":[{"idServicio":4}]}'
curl -X PATCH localhost:3000/api/v1/reservas/6/estado -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"estado":"confirmada"}'
# Cliente (usuario "cliente")
curl localhost:3000/api/v1/clientes/me/reservas -H "Authorization: Bearer $TOKEN_CLIENTE"
```

Pruebas: `tests/reservas.test.js`.
