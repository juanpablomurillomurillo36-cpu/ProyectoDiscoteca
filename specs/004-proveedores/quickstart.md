# Quickstart: Proveedores

Arranque como en la 001; token con `POST /api/v1/auth/login` (`empleado` / `Discoteca2026*`).

```bash
curl -X POST localhost:3000/api/v1/proveedores -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"tipoDocumento":"NIT","numeroDocumento":"901999888-1","razonSocial":"Cristaleria Envigado SAS","direccion":"Cl 38 Sur # 40-12","nombreContacto":"Lucia Mora","telefono":"3105551234","correo":"ventas@cristaleria.local","tipoProducto":"cristaleria"}'
curl -X PATCH localhost:3000/api/v1/proveedores/6/estado -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"estado":"suspendido","nota":"Entregas incompletas"}'
curl "localhost:3000/api/v1/reportes/proveedores?estado=activo" -H "Authorization: Bearer $TOKEN"
```

Semilla: 5 proveedores (3 activos, 1 suspendido, 1 inactivo). Pruebas: `tests/proveedores.test.js`.
