# Quickstart: Gestión de acceso

Arranque igual que la 001 (`npm run db:reset`, `npm run dev`). Sin `SMTP_HOST`, los correos se imprimen en la consola del servidor (ahí aparece el enlace de restablecimiento).

```bash
# HU-15 login (clave semilla Discoteca2026*)
curl -X POST localhost:3000/api/v1/auth/login -H "Content-Type: application/json" -d '{"usuario":"admin","contrasena":"Discoteca2026*"}'
TOKEN=...   # datos.token
# HU-16 / HU-17
curl -X POST localhost:3000/api/v1/auth/recuperar -H "Content-Type: application/json" -d '{"usuario":"empleado@discoteca.local"}'
curl -X POST localhost:3000/api/v1/auth/restablecer -H "Content-Type: application/json" \
  -d '{"token":"<del correo>","contrasena":"Nueva2026*","confirmacion":"Nueva2026*"}'
# HU-19
curl "localhost:3000/api/v1/auth/accesos?exitoso=false" -H "Authorization: Bearer $TOKEN"
# HU-18
curl -X POST localhost:3000/api/v1/auth/logout -H "Authorization: Bearer $TOKEN"
```

`npm run token` sigue disponible para desarrollo. Pruebas: `tests/acceso.test.js`.
