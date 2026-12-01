# Contrato REST — 003 Gestión de acceso

Base `/api/v1/auth`. `login`, `recuperar` y `restablecer` son públicos (RNF-SEG-03).

| # | Método y ruta | Auth / permiso | Cuerpo / query | Éxito | Errores | HU / FR |
|---|---|---|---|---|---|---|
| 1 | `POST /auth/login` | pública | `{ usuario (nombre de usuario o correo), contrasena }` | 200 «Inicio de sesion exitoso» `{ token, tipo: "Bearer", expiraEn: "8h", pantallaInicial, usuario: { id, email, nombreUsuario, nombreCompleto, rol, permisos } }` | 401 «Usuario o contraseña incorrectos»; 409 «La cuenta esta bloqueada por 15 minutos…»; 403 cuenta o rol inactivo; 422 | HU-15 · FR-001..003, RN-06 |
| 2 | `POST /auth/recuperar` | pública | `{ usuario }` | 200 (siempre) «Si la cuenta existe, enviaremos a su correo un enlace…» `{ vigenciaMinutos: 30 }` | 422 correo o usuario con formato inválido | HU-16 · FR-005 |
| 3 | `POST /auth/restablecer` | pública | `{ token, contrasena, confirmacion }` | 200 «Contraseña actualizada» + correo de aviso | 409 «El enlace expiró o ya fue usado»; 422 política / confirmación | HU-17 · FR-006, FR-007 |
| 4 | `POST /auth/logout` | token | — | 200 «Sesion cerrada correctamente»; el token queda revocado (401 «La sesion fue cerrada…») | 401 | HU-18 · FR-008 |
| 5 | `GET /auth/sesion` | token | — | 200 usuario del token con rol y permisos | 401 | apoyo al frontend |
| 6 | `GET /auth/accesos` | `accesos.ver` | `?desde&hasta&usuario&exitoso=true\|false&tipo&page&limit` | 200 lista (más reciente primero) `[{ id, idUsuario, nombreUsuario, usuarioIngresado, tipoAccion, fechaHora, exitoso, ip, tipoDispositivo }]` + meta | 422 filtros | HU-19 · FR-009 |
