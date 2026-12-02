# Quickstart: Empleados

Semilla: categorías DJ, Mesero, Ingreso, Administrativo y Seguridad (inactiva); 5 empleados (Camilo y Jhon vinculados a los usuarios `empleado` y `portero`).

```bash
curl -X POST localhost:3000/api/v1/empleados -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"primerNombre":"Andrea","primerApellido":"Mesa","numeroDocumento":"1036777888","fechaNacimiento":"1995-09-09","correo":"andrea@discoteca.local","idCategoria":1,"fechaIngreso":"2026-01-15","aceptaDatos":true,"usuario":{"nombreUsuario":"andrea.mesa","contrasena":"Barra2026*","idRol":2}}'
curl -X PATCH localhost:3000/api/v1/empleados/6/estado -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"estado":"inactivo","cancelarTurnos":true}'
```

Pruebas: `tests/empleados.test.js`.
