# Quickstart: Servicios

Semilla: 6 servicios (Mesa estándar, Zona VIP, DJ residente, Decoración temática, Fotógrafo, Karaoke inactivo).

```bash
curl -X POST localhost:3000/api/v1/servicios -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"nombre":"DJ invitado","precio":800000,"categoria":"servicio_adicional","imagenUrl":"https://archivos.local/dj.webp"}'
curl -X PATCH localhost:3000/api/v1/servicios/7 -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"precio":850000}'
curl "localhost:3000/api/v1/reportes/servicios?categoria=alquiler_espacio" -H "Authorization: Bearer $TOKEN"
```

Pruebas: `tests/servicios.test.js`.
