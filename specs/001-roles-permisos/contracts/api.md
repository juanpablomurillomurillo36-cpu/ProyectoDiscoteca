# Contrato REST — 001 Roles y permisos

Base: `/api/v1`. Todas las rutas exigen `Authorization: Bearer <jwt>` y el permiso indicado. Sin token o con token inválido → 401. Sin permiso o con rol inactivo → 403.

Sobre de éxito: `{ "ok": true, "mensaje": string, "datos": any, "meta"?: { total, pagina, limite, devueltos, totalPaginas, hayPaginaSiguiente, hayPaginaAnterior } }`
Sobre de error: `{ "ok": false, "error": { "codigo": string, "mensaje": string, "detalles"?: [{ "campo", "mensaje" }] } }`

## Recurso Rol (JSON)

```json
{
  "id": 6, "nombre": "Mesero", "descripcion": "Atiende mesas", "estado": "activo", "activo": true,
  "esBase": false, "fechaCreacion": "2026-11-26T21:10:00", "fechaActualizacion": null,
  "totalPermisos": 2, "totalUsuarios": 0,
  "permisos": [{ "id": 12, "nombre": "pedidos.crear", "modulo": "pedidos", "descripcion": "…", "estado": "activo" }]
}
```

`permisos` solo aparece en el detalle y en las respuestas de creación y actualización.

## Endpoints

| # | Método y ruta | Permiso | Cuerpo / query | Éxito | Errores | HU / FR |
|---|---|---|---|---|---|---|
| 1 | `POST /roles` | `roles.crear` | `{ nombre, descripcion?, permisos: [idPermiso…] }` | 201 «Rol registrado correctamente» + Rol + `Location` | 422 validación / permisos vacíos, repetidos, inexistentes o inactivos; 409 «Ya existe un rol con ese nombre» | HU-01 · FR-001, FR-013 |
| 2 | `GET /roles` | `roles.ver` | `?q&estado&page&limit&sort` | 200 lista + meta; si `q` no encuentra nada: 200, lista vacía, «No se encontró el rol» | 422 `sort`/`estado` inválidos | HU-02, HU-05 · FR-002, FR-007 |
| 3 | `GET /roles/:id` | `roles.ver` | — | 200 Rol con permisos | 400 id; 404 | HU-02 · FR-002 |
| 4 | `PUT /roles/:id` | `roles.editar` | `{ nombre?, descripcion?, permisos? }` (al menos uno) | 200 «Rol actualizado correctamente» | 400; 404; 409 nombre duplicado; 422 | HU-03 · FR-003, FR-004 |
| 5 | `PATCH /roles/:id/estado` | `roles.cambiar_estado` | `{ estado: "activo"\|"inactivo" }` | 200 «Estado del rol actualizado a inactivo» | 409 rol base / usuarios activos / mismo estado; 404; 422 | HU-04 · FR-005, FR-006 |
| 6 | `POST /permisos` | `permisos.crear` | `{ nombre: "modulo.accion", descripcion? }` | 201 «Permiso registrado correctamente» | 409 duplicado; 422 formato | HU-06 · FR-008 |
| 7 | `GET /permisos` | `permisos.ver` | `?modulo&q&estado&page&limit` (limit por defecto 10, máx. 100) | 200 lista ordenada por módulo y nombre + meta | 422 | HU-06 · FR-009 |
| 8 | `GET /permisos/modulos` | `permisos.ver` | — | 200 `[{ modulo, total }]` | — | HU-06 · FR-009 |
| 9 | `PATCH /permisos/:id/estado` | `permisos.cambiar_estado` + rol Administrador | `{ estado }` | 200; al inactivar se notifica a los demás administradores | 409 asociado a un rol / mismo estado; 403 no es Administrador; 404 | HU-08 · FR-011, FR-012 |
| 10 | `GET /roles/:id/permisos` | `roles.ver` | — | 200 `{ rol: {id,nombre}, modulos: [{ modulo, permisos: [{…, asignado: bool}] }] }` (solo permisos activos) | 404 | HU-07 · FR-010 |
| 11 | `PUT /roles/:id/permisos` | `roles.asignar_permisos` | `{ permisos: [idPermiso…] }` | 200 «Permisos del rol actualizados correctamente» + matriz + `{ agregados, retirados }` | 422 vacío/repetidos/inactivos; 404 | HU-09 · FR-013, FR-014 |

Utilidades sin autenticación: `GET /api/v1` (índice de recursos) y `GET /api/v1/salud` (API + BD).
