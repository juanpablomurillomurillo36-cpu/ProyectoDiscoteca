# Contrato REST — 004 Proveedores

Base `/api/v1`, token obligatorio.

| # | Método y ruta | Permiso | Cuerpo / query | Éxito | Errores | HU / FR |
|---|---|---|---|---|---|---|
| 1 | `POST /proveedores` | `proveedores.crear` | `{ tipoDocumento, numeroDocumento, razonSocial, direccion, nombreContacto, telefono, correo, tipoProducto }` | 201 «Proveedor registrado correctamente» | 409 «Ya existe un proveedor con ese numero de documento»; 422 | HU-20 · FR-001 |
| 2 | `POST /proveedores/:id/documentos` | `proveedores.crear` | `{ tipo, url, nombreArchivo, tamanoBytes }` | 201 «Documento asociado al proveedor correctamente» | 422 «El documento supera el tamano maximo de 5 MB» / «El documento debe ser PDF, JPG o PNG»; 404 | HU-20 · FR-002 |
| 3 | `GET /proveedores` | `proveedores.ver` | `?q` (nombre, documento o id) `&estado&tipo&sort&page&limit` | 200 lista + meta | 422 | HU-21 · FR-003 |
| 4 | `GET /proveedores/:id` | `proveedores.ver` | — | 200 proveedor + `documentos[]` + `historial[]` | 404 | HU-21 |
| 5 | `PUT /proveedores/:id` | `proveedores.editar` | cualquier campo de #1 | 200 «Proveedor actualizado correctamente» | 409; 422 | HU-22 · FR-004 |
| 6 | `PATCH /proveedores/:id/estado` | `proveedores.cambiar_estado` | `{ estado: activo\|inactivo\|suspendido, nota }` | 200 «Estado del proveedor actualizado a suspendido» | 422 sin nota; 409 mismo estado | HU-23 · FR-005, RN-07 |
| 7 | `GET /reportes/proveedores` | `proveedores.reporte` | `?estado&nombre&desde&hasta&formato=json` | 200 `{ filtros, total, totalesPorEstado, proveedores[] }` | 422 | HU-24 · FR-007 |

Recurso: `{ id, tipoDocumento, numeroDocumento, razonSocial, direccion, nombreContacto, telefono, correo, tipoProducto, estado, puedeRecibirCompras, fechaCreacion, fechaActualizacion, documentos?, historial? }`.
