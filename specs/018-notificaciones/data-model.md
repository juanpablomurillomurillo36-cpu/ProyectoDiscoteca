# Data Model: Notificaciones

Todas las tablas son nuevas (el modelo físico no tenía notificaciones).

## `vinculos_telegram` (VinculoTelegram)

`id_vinculo`, `tipo_titular` ENUM(usuario, cliente), `id_titular`, `chat_id` BIGINT, `usuario_telegram`, `estado` ENUM(activo, inactivo), `motivo_estado`, `vinculado_en`, `desvinculado_en`. Índices (`tipo_titular`, `id_titular`, `estado`) y (`chat_id`, `estado`).

## `codigos_vinculacion` (CodigoVinculacion)

`id_codigo`, `tipo_titular`, `id_titular`, `codigo_hash` CHAR(64) UNIQUE (SHA-256), `expira_en` (+30 min), `usado`, `fecha_creacion`.

## `plantillas_mensaje` (Plantilla)

`id_plantilla`, `nombre` UNIQUE, `tipo` ENUM(promocion, evento, cumpleanos, general), `titulo`, `cuerpo` TEXT, `estado`, fechas. Variables: `{{nombre}} {{fecha}} {{hora}} {{cupon}} {{beneficio}} {{evento}}`.

## `listas_destinatarios` (ListaDestinatarios) + `lista_cliente` (ListaCliente)

`id_lista`, `nombre` UNIQUE, `tipo_notificacion`, `criterios` JSON `{ categoria, nivelVip, soloVip, ciudad, genero }`, fechas. `lista_cliente` (`id_lista`, `id_cliente`) es la PK compuesta de los miembros manuales (ON DELETE CASCADE con la lista).

## `campanas` (Campana + AdjuntoCampana)

`id_campana`, `tipo` ENUM(promocion, evento), `titulo`, `cuerpo`, `id_plantilla` FK (SET NULL), `id_lista` FK NULL (NULL = todos los suscritos), `id_evento` FK NULL, `imagen_url`, `video_url` (AdjuntoCampana), `programada_para`, `recurrencia` ENUM(ninguna, diaria, semanal, mensual), `estado` ENUM(programada, enviando, enviada, pausada, cancelada), `ultimo_envio`, `envios_realizados`, `id_usuario`, fechas.

## `envios` (Envio)

`id_envio`, `id_campana` NULL, `tipo` ENUM(promocion, evento, cumpleanos, sistema, prueba), `id_cliente` NULL, `destino` (chat_id o correo), `canal` ENUM(telegram, correo) NULL, `id_mensaje_telegram`, `estado` ENUM(pendiente, enviado, fallido, omitido), `motivo`, `asunto`, `fecha`.

## `suscripciones_cliente`

PK (`id_cliente`, `tipo` ENUM(promocion, evento, cumpleanos)), `suscrito`, `origen` ENUM(telegram, correo, perfil), `fecha_actualizacion`. Sin fila = suscrito.

## `config_cumpleanos`

Una fila (`id_config` = 1): `activo`, `hora` (10:00), `id_plantilla`, `cupon`, `beneficio`, `ultimo_proceso`.

## Flujo de una campaña

```
programada ⇄ pausada
    │  (hora o POST /envio)          └──→ cancelada
    ▼
enviando ──→ enviada (recurrencia ninguna)
    └──────→ programada (recurrente: siguiente fecha)
```
