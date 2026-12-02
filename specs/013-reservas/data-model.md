# Data Model: Reservas

## `espacios` (Espacio, nueva)

`id_espacio`, `nombre` VARCHAR(40) UNIQUE, `tipo` ENUM('mesa','sala_vip'), `zona`, `capacidad` (1–100), `consumo_minimo` DECIMAL(12,2), `estado`, fechas.

## `reservas` (existente + cambios)

| Columna | Spec / API | Nota |
|---|---|---|
| id_reserva | id | |
| codigo_qr UNIQUE | codigo | se reutiliza para el código de la reserva |
| id_cliente FK | cliente | activo (RN-13) |
| **id_espacio** FK | espacio | activo (RN-21) |
| tipo_espacio ENUM('vip','mesa') | tipo (`sala_vip`/`mesa`) | derivado del espacio |
| fecha + hora | inicio (`hora_inicio`) | futura |
| **hora_fin** | fin | al día siguiente si ≤ hora |
| **numero_personas** | numeroPersonas | 1–capacidad |
| descuento DECIMAL(12,2) | descuentoTotal | suma de descuentos VIP |
| estado ENUM(pendiente, confirmada, cancelada, **cumplida**) | estado | |
| **origen** ENUM('interno','cliente'), **observaciones**, **id_usuario**, **fecha_creacion**, **fecha_actualizacion** | | |

Índice (`id_espacio`, `fecha`).

## `detalle_reserva` (existente + 1 columna)

`id_servicio`, `cantidad`, `precio_unitario` (precio pactado), `subtotal` (generada), **`descuento`** (% VIP). Neto = subtotal − subtotal × descuento / 100.

## HistorialReserva → `bitacora`

`entidad='reserva'`: `crear`, `actualizar`, `cambiar_estado` (incluye la cumplida automática con `idIngreso`), `eliminar` (instantánea en `valor_anterior`). `entidad='espacio'` para los espacios.
