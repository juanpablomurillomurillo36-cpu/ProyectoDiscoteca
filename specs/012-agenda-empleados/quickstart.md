# Quickstart: Agenda de empleados

Semilla: 5 turnos (DJ Daniel y Natalia, mesero Camilo, portero Jhon; uno completado).

```bash
curl -X POST localhost:3000/api/v1/agenda-empleados -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"idEmpleado":3,"idServicio":3,"titulo":"Set del viernes","inicio":"2026-12-04T22:00","fin":"2026-12-05T03:00"}'
curl "localhost:3000/api/v1/agenda-empleados?vista=semana&fecha=2026-12-04" -H "Authorization: Bearer $TOKEN"
curl "localhost:3000/api/v1/reportes/agenda-empleados?desde=2026-12-01&hasta=2026-12-31" -H "Authorization: Bearer $TOKEN"
```

Con el token de `empleado` solo se ve y programa la agenda de Camilo. Pruebas: `tests/agendaEmpleados.test.js`.
