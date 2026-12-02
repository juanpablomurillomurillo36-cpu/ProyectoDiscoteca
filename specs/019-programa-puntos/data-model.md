# Data Model: Programa de puntos

## `clientes` (existente + 1 columna)

`puntos_acumulados` es el saldo; siempre es la suma del kardex (SC-001). Se agrega **`fecha_actualizacion_puntos`** DATETIME.

## `reglas_puntos` (ReglaPuntos, nueva)

`id_regla`, `tipo` ENUM(por_valor, por_producto, por_servicio, por_ingreso), `id_producto` FK NULL, `id_servicio` FK NULL, `valor_base` (solo por_valor), `puntos` (> 0), `estado` ENUM(activa, inactiva), fechas. Una sola activa por tipo y por producto o servicio (lo controla el servicio).

## `recompensas` (Recompensa, nueva)

`id_recompensa`, `nombre` UNIQUE, `descripcion`, `tipo` ENUM(descuento, producto_gratis, entrada_gratis), `puntos_requeridos`, `id_producto` FK NULL, `valor_descuento`, `stock` NULL (ilimitado), `estado`, fechas.

## `movimientos_puntos` (MovimientoPuntos, nueva)

`id_movimiento`, `id_cliente` FK, `tipo` ENUM(acumulacion, canje, reversion, ajuste), `puntos` (con signo), `saldo_resultante` (≥ 0), `descripcion`, `id_venta` FK, `id_ingreso`, `noche_ingreso` DATE, `id_recompensa` FK, `id_usuario` FK, `fecha`. Índices (`id_cliente`, `fecha`) y UNIQUE (`id_cliente`, `noche_ingreso`).

## Flujo (RN-38, RN-39)

```
venta pagada ──→ acumulacion (+, × multiplicador VIP)      anulacion ──→ reversion (−, hasta el saldo)
ingreso      ──→ acumulacion (+10 × mult., 1 por noche)
canje        ──→ canje (−puntos requeridos; 409 si no alcanza)   stock − 1
```
