# Contrato REST — 011 Empleados

Base `/api/v1`, token obligatorio; todos los permisos son del Administrador.

Empleado: `{ id, tipoDocumento, numeroDocumento, primerNombre, segundoNombre, primerApellido, segundoApellido, nombreCompleto, fechaNacimiento, telefono, correo, direccion, fechaIngreso, categoria: { id, nombre }, usuario: { id, nombreUsuario } | null, aceptaDatos, estado, fechaCreacion, fechaActualizacion }`; el detalle agrega `historial[]`.

| # | Método y ruta | Permiso | Cuerpo / query | Éxito | Errores | HU |
|---|---|---|---|---|---|---|
| 1 | `POST /categorias-empleados` | `categorias_empleados.crear` | `{ nombre, descripcion?, estado? }` | 201 | 409 | HU-67 |
| 2 | `GET /categorias-empleados` · `/:id` | `categorias_empleados.ver` | `?q (nombre o id)&estado` | 200 con `totalEmpleados` | 404 | HU-68 |
| 3 | `PUT /categorias-empleados/:id` | `categorias_empleados.editar` | `{ nombre?, descripcion?, estado? }` | 200 | 409; 422 | HU-69 |
| 4 | `PATCH /categorias-empleados/:id/estado` | `categorias_empleados.cambiar_estado` | `{ estado }` | 200 | 409 | HU-70 |
| 5 | `POST /empleados` | `empleados.crear` | `{ primerNombre, primerApellido, tipoDocumento?, numeroDocumento, fechaNacimiento, telefono?, correo?, direccion?, idCategoria, fechaIngreso, aceptaDatos: true, usuario?: { nombreUsuario, contrasena, idRol } }` | 201 | 409 documento / usuario; 422 (errores del usuario como `usuario.<campo>`) | HU-71 |
| 6 | `GET /empleados` | `empleados.ver` | `?q&categoria&estado&sort(nombre,apellido,fechaIngreso con -)&page&limit` | 200 | 422 | HU-72 |
| 7 | `GET /empleados/:id` | `empleados.ver` | — | 200 + historial | 404 | HU-72 |
| 8 | `PUT /empleados/:id` | `empleados.editar` | campos de #5 (sin `usuario`) | 200 + historial | 409; 422 | HU-73 |
| 9 | `PATCH /empleados/:id/estado` | `empleados.cambiar_estado` | `{ estado, cancelarTurnos? }` | 200 `{ empleado, turnosAfectados[], aviso }` | 409 mismo estado / único Administrador | HU-74 |
| 10 | `GET /reportes/empleados` | `empleados.reporte` | `?categoria&estado&formato=json` | 200 `{ total, totalesPorCategoria[], empleados[] }` | 422 | HU-75 |
