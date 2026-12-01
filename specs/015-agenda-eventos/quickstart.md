# Quickstart: Agenda de eventos

Semilla: 5 actividades (eventos 1–3), recordatorios por tipo (reunión 48 h, demás 24 h) y servicios pedidos para la fiesta solicitada 5.

```bash
curl -X POST localhost:3000/api/v1/agenda-eventos -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"idEvento":1,"titulo":"Montaje de luces","tipo":"montaje","inicio":"2026-12-12T16:00","fin":"2026-12-12T19:00"}'
curl -X PUT localhost:3000/api/v1/agenda-eventos/6/asignaciones -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"empleados":[1,4],"servicios":[3]}'
curl localhost:3000/api/v1/cartelera
curl -X POST localhost:3000/api/v1/clientes/me/eventos -H "Authorization: Bearer $TOKEN_CLIENTE" -H "Content-Type: application/json" \
  -d '{"nombre":"Mi cumpleanos","inicio":"2026-12-20T21:00","fin":"2026-12-21T02:00","invitados":40,"servicios":[{"idServicio":4}]}'
```

Pruebas: `tests/agendaEventos.test.js` (los recordatorios se prueban llamando `procesarRecordatorios(ahora)` con una hora simulada).
