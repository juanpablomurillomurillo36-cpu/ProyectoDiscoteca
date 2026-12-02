# Quickstart: Eventos y fichas técnicas

Semilla: 5 temáticas, 5 eventos (Halloween con ficha pendiente, uno finalizado con ficha completada, una fiesta privada solicitada).

```bash
curl -X POST localhost:3000/api/v1/eventos -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"nombre":"Noche de los 80","tipo":"tematico","inicio":"2027-01-16T21:00","fin":"2027-01-17T03:00","capacidadMaxima":300}'
curl -X POST localhost:3000/api/v1/fichas-tecnicas -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"idEvento":6,"tematica":"Retro 80s","franjaInicio":"2027-01-16T21:00","franjaFin":"2027-01-17T03:00","cantidadInvitados":250,"servicios":[{"idServicio":3,"cantidad":1}]}'
curl -X PATCH localhost:3000/api/v1/eventos/4/estado -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"estado":"cancelado","motivo":"Fuerza mayor"}'
```

Pruebas: `tests/eventos.test.js`.
