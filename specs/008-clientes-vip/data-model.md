# Data Model: Clientes VIP

## `niveles_vip` (NivelVip, nueva)

`id_nivel`, `nombre` VARCHAR(30) UNIQUE (3–30), `descuento_reservas` y `descuento_consumo` DECIMAL(5,2) (0–100), `multiplicador_puntos` DECIMAL(4,2) (1–10), `acceso_prioritario` TINYINT, `beneficios` VARCHAR(500), `estado`, fechas. API: `vipActivos` calculado.

## `clientes_vip` (ClienteVip, nueva)

`id_cliente_vip`, `id_cliente` FK **UNIQUE**, `id_nivel` FK, `fecha_inicio` DATE, `fecha_fin` DATE NULL (≥ inicio), `estado`, `motivo_estado` (obligatorio al inactivar; «Vencimiento» automático), `observaciones` (≤ 300), fechas.

## `adjuntos_vip` (AdjuntoVip, nueva)

`id_adjunto`, `id_cliente_vip` FK, `url`, `nombre`, `formato`, `tamano_bytes`, `fecha_carga`.

## `clientes.es_vip` (existente)

Bandera derivada: 1 mientras la condición está activa.

## Beneficios (FR-008)

`beneficiosDe(idCliente)` → `{ esVip, nivel: {id, nombre}|null, descuentoReservas, descuentoConsumo, multiplicadorPuntos, accesoPrioritario }`; sin condición activa: `{ esVip: false, nivel: null, 0, 0, 1, false }`.

## Auditoría

`bitacora` con `entidad='cliente_vip'` (`crear`, `actualizar`, `cambiar_estado` con `motivo`, `adjuntar`) y `entidad='nivel_vip'`.
