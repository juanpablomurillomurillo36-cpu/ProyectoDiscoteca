# Quickstart: Clientes

Semilla: 5 categorías (una inactiva) y 5 clientes con QR; Valentina (cliente 1) está vinculada al usuario `cliente`; Santiago (cliente 2, documento 1036222333) no tiene cuenta para probar la vinculación.

```bash
# Registro en linea (publico)
curl -X POST localhost:3000/api/v1/auth/registro -H "Content-Type: application/json" \
  -d '{"primerNombre":"Tomas","primerApellido":"Velez","numeroDocumento":"1037888777","fechaNacimiento":"2000-07-07","correo":"tomas@correo.local","contrasena":"Fiesta2026*","aceptaDatos":true}'
# Personal
curl "localhost:3000/api/v1/clientes?q=ospina" -H "Authorization: Bearer $TOKEN"
# Cliente autenticado
curl localhost:3000/api/v1/clientes/me/qr -H "Authorization: Bearer $TOKEN_CLIENTE"
```

Pruebas: `tests/clientes.test.js`.
