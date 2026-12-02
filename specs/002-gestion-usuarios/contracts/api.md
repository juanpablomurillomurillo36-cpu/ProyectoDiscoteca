# Contrato REST — 002 Gestión de usuarios

Base `/api/v1`. Todas las rutas exigen `Authorization: Bearer <jwt>` y el permiso indicado (401 sin token / usuario inactivo, 403 sin permiso). Sobres de éxito y error según la constitución (ver `001-roles-permisos/contracts/api.md`).

## Recurso Usuario

```json
{
  "id": 7, "nombreUsuario": "mesero.uno", "primerNombre": "Mateo", "segundoNombre": null,
  "primerApellido": "Gil", "segundoApellido": null, "nombreCompleto": "Mateo Gil",
  "correo": "mesero.uno@discoteca.local", "telefono": null,
  "rol": { "id": 2, "nombre": "Empleado" }, "estado": "activo", "activo": true,
  "fechaCreacion": "2026-11-27T20:10:00", "fechaActualizacion": null
}
```

## Endpoints

| # | Método y ruta | Permiso | Cuerpo / query | Éxito | Errores | HU / FR |
|---|---|---|---|---|---|---|
| 1 | `POST /usuarios` | `usuarios.crear` | `{ nombreUsuario, primerNombre, segundoNombre?, primerApellido, segundoApellido?, correo, contrasena, telefono?, idRol, estado? }` | 201 «Usuario registrado correctamente» + `Location` | 409 «Ya existe un usuario con ese nombre de usuario» / «… con ese correo»; 422 política de contraseña, formato, rol inexistente o inactivo | HU-10 · FR-001 |
| 2 | `GET /usuarios` | `usuarios.ver` | `?q` (nombre de usuario, correo, nombre o id) `&rol&estado&sort&page&limit`; `sort` ∈ `nombreUsuario, -nombreUsuario, fechaCreacion, -fechaCreacion, estado, -estado` | 200 lista + meta; sin coincidencias «No se encontraron usuarios» | 422 filtros | HU-11 · FR-002 |
| 3 | `GET /usuarios/:id` | `usuarios.ver` | — | 200 Usuario | 400; 404 | HU-11 · FR-002 |
| 4 | `PUT /usuarios/:id` | `usuarios.editar` | cualquiera de `{ primerNombre, segundoNombre, primerApellido, segundoApellido, correo, contrasena, telefono, idRol }` | 200 «Usuario actualizado correctamente» | 422 si viene `nombreUsuario` o sin campos; 409 correo duplicado o quitar rol al único Administrador; 404 | HU-12 · FR-003 |
| 5 | `PATCH /usuarios/:id/estado` | `usuarios.cambiar_estado` | `{ estado }` | 200 «Estado del usuario actualizado a inactivo» | 409 mismo estado / único Administrador; 404; 422 | HU-13 · FR-004, FR-005 |
| 6 | `PATCH /usuarios/estado` | `usuarios.cambiar_estado` | `{ ids: [id…], estado }` | 200 `{ estado, total, exitosos, resultados: [{ id, ok, mensaje }] }` | 422 lista vacía/repetidos | HU-13 · FR-004 |
| 7 | `GET /usuarios/:id/historial` | `usuarios.ver` | — | 200 registros de bitácora (más reciente primero) | 404 | HU-13 esc. 1 |
| 8 | `GET /reportes/usuarios` | `usuarios.reporte` | `?desde&hasta` (fecha de creación) `&rol&estado&formato=json` | 200 `{ filtros, total, totalesPorRol: [{ idRol, rol, total, activos, inactivos }], usuarios: [{ id, nombreUsuario, correo, rol, fechaCreacion, estado }] }` | 422 rango invertido o `formato` ≠ json | HU-14 · FR-006 |
