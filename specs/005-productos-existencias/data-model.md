# Data Model: Productos y existencias

## `productos` (existente + cambios)

| Columna | Spec / API | Nota |
|---|---|---|
| id_producto | id | |
| **codigo** VARCHAR(20) UNIQUE | codigo | nuevo; mayúsculas, `[A-Z0-9-]` |
| nombre, descripcion | nombre (3–100), descripcion | |
| **tipo** ENUM(licor, cerveza, coctel, bebida_sin_alcohol, snack, insumo) | tipo | nuevo |
| **unidad** VARCHAR(20) | unidad | nuevo |
| precio_venta DECIMAL(10,2) | precioVenta (> 0) | se conserva el tipo |
| **costo_promedio** DECIMAL(12,2) | costoPromedio | nuevo, ponderado por compras |
| **contiene_alcohol** TINYINT | contieneAlcohol | nuevo |
| stock_actual | stock → existencia | ≥ 0 siempre |
| stock_minimo, stock_maximo | stockMinimo < stockMaximo | RN-08 |
| estado ENUM(activo, inactivo, **agotado**) | estado | RN-09 |
| **fecha_creacion**, **fecha_actualizacion** | | nuevas |

## `movimientos_inventario` (MovimientoInventario, nueva)

`id_movimiento`, `id_producto` FK, `tipo` ENUM(inicial, compra, venta, pedido, ajuste_entrada, ajuste_salida, anulacion), `cantidad` (con signo), `stock_resultante`, `motivo`, `documento_ref` (p. ej. `COMPRA-12`, `VENTA-30`), `fecha_referencia` DATE, `id_usuario` FK, `fecha` (servidor). Índice (`id_producto`, `fecha`).

## `config_alertas_stock` (ConfigAlertaStock, nueva, una fila id 1)

`correos` (lista separada por comas, ≤ 500), `frecuencia` ENUM(inmediata, diaria, semanal), `activa`, `ultimo_envio`, `fecha_actualizacion`.

## Reglas de estado (RN-09)

| Evento | Antes | Después |
|---|---|---|
| Movimiento deja existencia 0 | activo | agotado |
| Entra mercancía | agotado | activo |
| Cualquier movimiento | inactivo | inactivo |
| Manual «activo» | inactivo | activo si hay existencia; agotado si no |
| Manual «inactivo» | activo/agotado | inactivo |
