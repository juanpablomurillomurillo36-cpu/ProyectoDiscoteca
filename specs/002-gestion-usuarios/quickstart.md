# Quickstart: Gestión de usuarios

Prerrequisitos y arranque iguales a `001-roles-permisos/quickstart.md` (`npm run db:reset` y `npm run dev`). Token: `POST /api/v1/auth/login` (spec 003) o `npm run token -- admin@discoteca.local`.

```bash
# HU-10 registrar
curl -X POST localhost:3000/api/v1/usuarios -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"nombreUsuario":"mesero.uno","primerNombre":"Mateo","primerApellido":"Gil","correo":"mesero.uno@discoteca.local","contrasena":"Noche2026*","idRol":2}'
# HU-11 buscar
curl "localhost:3000/api/v1/usuarios?q=mesero&estado=activo" -H "Authorization: Bearer $TOKEN"
# HU-13 masivo
curl -X PATCH localhost:3000/api/v1/usuarios/estado -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"ids":[7,8,9],"estado":"inactivo"}'
# HU-14 reporte
curl "localhost:3000/api/v1/reportes/usuarios?rol=2&estado=activo" -H "Authorization: Bearer $TOKEN"
```

Pruebas: `npm test` (archivo `tests/usuarios.test.js`).
