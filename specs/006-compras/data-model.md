# Data Model: Compras

## `compras` (existente + cambios)

| Columna | Spec / API | Nota |
|---|---|---|
| id_compra | id | |
| **numero** VARCHAR(20) UNIQUE | numero | `C-000001` |
| fecha_compra DATETIME | fechaCompra (AAAA-MM-DD, ≤ hoy) | se conserva el tipo |
| id_proveedor FK | proveedor { id, razonSocial } | activo (RN-07) |
| **descripcion** VARCHAR(300) | descripcion | 3–300 |
| total DECIMAL(12,2) | total | suma de subtotales |
| estado ENUM(pendiente, **aprobada, pagada, recibida**, anulada) | estado | RN-10 |
| **id_usuario** FK | idUsuario | quien registró |
| **fecha_creacion**, **fecha_actualizacion** | | |

## `detalle_compras` (sin cambios)

`id_detalle_compra`, `id_compra`, `id_producto`, `cantidad` (> 0), `precio_unitario` → `costoUnitario` (> 0), `subtotal` (generada).

## `adjuntos_compra` (AdjuntoCompra, nueva)

`id_adjunto`, `id_compra`, `url`, `nombre`, `formato` (pdf/jpg/png), `tamano_bytes` (≤ 5 MB), `id_usuario`, `fecha_carga`.

## HistorialEstadoCompra → `bitacora`

`entidad='compra'`, `accion='cambiar_estado'`, `valor_anterior={estado}`, `valor_nuevo={estado, comentario}`. También `crear`, `actualizar`, `adjuntar`.

## Flujo (RN-10)

```
pendiente → aprobada → pagada → recibida (suma existencias + costo promedio)
    └──────────┴──────────┴──→ anulada (sin efecto en existencias)
```
Editable (RN-11): pendiente y aprobada. Fecha: solo Administrador y solo en pendiente.
