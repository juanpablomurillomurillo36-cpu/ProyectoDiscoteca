# Data Model: Control de entradas

## `ingresos` (existente + cambios)

| Columna | Spec / API | Nota |
|---|---|---|
| id_ingreso | id | |
| id_cliente FK | cliente | |
| id_reserva FK NULL | — | se conserva (013) |
| fecha + hora | fecha_hora → fechaHora | hora del servidor |
| **tipo** ENUM('entrada','salida') | tipo | nuevo |
| **noche_operacion** DATE | noche | nuevo; índice (`noche_operacion`, `id_cliente`) |
| puerta_acceso | puerta | |
| **metodo** ENUM('qr','manual') | metodo | nuevo |
| **prioritario** TINYINT | prioritario | nuevo (FR-008) |
| validado_por FK usuarios | id_empleado → idUsuario | |
| tipo_dispositivo | tipoDispositivo | del User-Agent o del cuerpo |
| estado ENUM('valido','rechazado') | — | siempre `valido` |

## `intentos_fallidos` (IntentoFallido, nueva)

`id_intento`, `token_leido`, `id_cliente` NULL, `motivo` ENUM('qr_invalido','qr_inactivo','cliente_inactivo','menor_edad','aforo_completo','ya_adentro'), `metodo`, `puerta`, `tipo_dispositivo`, `noche_operacion`, `id_usuario`, `fecha_hora`.

## `config_aforo` (ConfigAforo, nueva, fila id 1)

`aforo_maximo` (> 0, inicial 300), `umbral_alerta` (1–100, inicial 90), `fecha_actualizacion`.

## `codigos_qr`

Creada en la 007; aquí se usan regenerar (RN-16) y desactivar.

## Ocupación

`entradas − salidas` de la noche de operación actual; alerta cuando `ocupación / aforo ≥ umbral`.
