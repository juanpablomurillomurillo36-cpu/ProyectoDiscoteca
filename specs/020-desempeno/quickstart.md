# Quickstart: Medición y desempeño

Los indicadores usan los datos semilla de las specs 007-017: ventas, ingresos, eventos, reservas y agenda.

```bash
curl "localhost:3000/api/v1/indicadores/top-clientes?periodo=mes" -H "Authorization: Bearer $TOKEN"
curl "localhost:3000/api/v1/indicadores/servicios-solicitados?periodo=anio" -H "Authorization: Bearer $TOKEN"
curl "localhost:3000/api/v1/indicadores/programacion-servicios?servicio=2" -H "Authorization: Bearer $TOKEN"
curl "localhost:3000/api/v1/indicadores/ventas-mensuales?anio=2026" -H "Authorization: Bearer $TOKEN"
curl "localhost:3000/api/v1/indicadores/top-tematicas?periodo=anio" -H "Authorization: Bearer $TOKEN"
curl "localhost:3000/api/v1/indicadores/tematicos-vs-privadas?periodo=anio" -H "Authorization: Bearer $TOKEN"
```

Pruebas: `tests/indicadores.test.js`.
