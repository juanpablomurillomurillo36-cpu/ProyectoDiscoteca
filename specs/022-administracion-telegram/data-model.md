# Data Model — 022 Administración del bot de Telegram

Sin tablas ni columnas nuevas.

| Entidad | Origen | Uso en la 022 |
|---|---|---|
| PerfilBot | Telegram (Bot API) | `nombre` (getMyName), `descripcion` (getMyDescription), `descripcionCorta` (getMyShortDescription), `comandos[]` (getMyCommands). No se persiste |
| VinculoTelegram | `vinculos_telegram` (018) | Lista del Administrador con `nombre_titular` (JOIN `usuarios` o `clientes` según `tipo_titular`); desactivar → `estado = 'inactivo'`, `motivo_estado`, `desvinculado_en` |
| Envio | `envios` (018) | Mensaje de prueba → `tipo = 'prueba'`, `canal = 'telegram'`; historial filtrable |
| Bitacora | `bitacora` | `modulo = notificaciones`; `entidad = bot_telegram` (acciones `configurar_bot`, `cambiar_polling`, `mensaje_prueba`) o `vinculo_telegram` (`desvincular`) |
| Permiso | `permisos` | Nuevo `telegram.administrar` (módulo `telegram`) |

Transiciones de `VinculoTelegram` permitidas al Administrador: `activo → inactivo`. La reactivación solo ocurre con un enlace nuevo del titular (018, FR-000).
