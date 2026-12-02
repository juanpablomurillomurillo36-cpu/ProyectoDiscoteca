# Quickstart: Control de entradas

Semilla: aforo 300 / 90 %; QR activos de los clientes 1–8 (p. ej. `a1b2c3d4e5f60718293a4b5c6d7e8f90` = Valentina, `d4e5f60718293a4b5c6d7e8f90a1b2c3` = Lucas, VIP Platino); entradas de noches anteriores.

```bash
curl -X POST localhost:3000/api/v1/ingresos -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"token":"a1b2c3d4e5f60718293a4b5c6d7e8f90"}'
curl localhost:3000/api/v1/ingresos/ocupacion -H "Authorization: Bearer $TOKEN"
curl -X POST localhost:3000/api/v1/ingresos/salidas -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"token":"a1b2c3d4e5f60718293a4b5c6d7e8f90"}'
curl localhost:3000/api/v1/qr/d4e5f60718293a4b5c6d7e8f90a1b2c3/cliente -H "Authorization: Bearer $TOKEN"
curl "localhost:3000/api/v1/reportes/ingresos" -H "Authorization: Bearer $TOKEN"
```

El rol «Personal de ingreso» obtiene `ingresos.registrar` e `ingresos.ver` con `PUT /api/v1/roles/4/permisos` (HU-09 de la 001). Pruebas: `tests/ingresos.test.js`.
