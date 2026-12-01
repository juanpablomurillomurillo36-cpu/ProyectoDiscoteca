# Data Model: Gestión de acceso

## `accesos` (RegistroAcceso, existente + cambios)

| Columna | Tipo | Spec / API | Nota |
|---|---|---|---|
| id_acceso | INT PK | id | |
| id_usuario | INT FK **NULL** | idUsuario | **cambia a NULL**: el usuario ingresado puede no existir |
| **usuario_ingresado** | VARCHAR(120) | usuarioIngresado | **nuevo** |
| tipo_accion | ENUM(login, logout, registro, edicion_perfil, recuperar_password, restablecer_password) | tipoAccion | se conserva |
| fecha_hora | DATETIME (índice nuevo) | fechaHora | |
| resultado | ENUM('exitoso','fallido') | exitoso (bool) | se conserva el ENUM |
| ip_origen | VARCHAR(45) | ip | |
| **tipo_dispositivo** | VARCHAR(30) | tipoDispositivo | **nuevo** |

## `usuarios` (+2 columnas)

| Columna | Uso |
|---|---|
| **intentos_fallidos** INT DEFAULT 0 | fallos consecutivos (RN-06) |
| **bloqueado_hasta** DATETIME NULL | fin del bloqueo de 15 min |

## `tokens_recuperacion` (TokenRecuperacion, nueva)

`id_token` PK, `id_usuario` FK, `token_hash` CHAR(64) UNIQUE (SHA-256), `expira_en` (+30 min), `usado` TINYINT, `fecha_creacion`.

## `tokens_revocados` (nueva)

`jti` CHAR(36) PK, `id_usuario` FK, `expira_en` (exp del JWT, permite depurar), `fecha_revocacion`.

## Modelo POO

| Clase | Campos privados | Dominio |
|---|---|---|
| `Acceso` | `#id #idUsuario #usuarioIngresado #tipoAccion #fechaHora #exitoso #ip #tipoDispositivo #nombreUsuario` | `static tipoDispositivoDe(userAgent)`; `desdeFila`, `aFilaBaseDatos`, `toJSON` |

## Estados de la cuenta

`normal --(fallo n<3)--> normal(intentos=n) --(3er fallo)--> bloqueada(15 min) --(vence)--> normal(intentos=0)`; un acierto pone `intentos=0`.
