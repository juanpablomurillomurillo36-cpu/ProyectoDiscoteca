# Implementation Plan: Notificaciones

**Branch**: `018-notificaciones` | **Date**: 2026-11-28 | **Spec**: [spec.md](spec.md)

## Summary

Notificaciones por **Telegram Bot API** con respaldo por correo, que cubren HU-132b y HU-126 a HU-132:

- **Vinculación con el bot**: enlace `t.me/<bot>?start=<código>` de un solo uso y *long polling* de `getUpdates`.
- **Campañas de promociones y de eventos especiales**: únicas o recurrentes, con imagen, botón de video y botón «Darme de baja».
- **Felicitación diaria de cumpleaños**, con cupón.
- **Plantillas** con variables, **listas segmentadas** y **monitor de envíos** por canal.
- **Bajas** desde Telegram, desde el correo o desde el perfil.

Además, `utils/notificador.enviar()` conserva la firma de las specs 002-017 y entrega por Telegram cuando el destinatario tiene un vínculo activo (FR-013). Así, todos los avisos del sistema usan el nuevo canal sin cambiar a quien los envía.

## Constitution Check

| Principio | Cumplimiento | Estado |
|---|---|---|
| I | HU-132b, HU-126..132, FR-000..014, RN-36..38 | ✅ |
| II | `VinculoTelegram`, `PlantillaMensaje`, `ListaDestinatarios`, `Campana`, `Envio`. Servicios: `telegram`, `suscripcion`, `plantilla`, `lista`, `campana`, `cumpleanos`. Controladores: `telegram`, `campana`, `plantilla`, `lista`. Rutas en `notificacion.routes` | ✅ |
| III | Permisos `notificaciones.campanas/eventos/plantillas/listas/metricas/cumpleanos` y `telegram.vincular_clientes`. El Empleado tiene `campanas`, `listas`, `cumpleanos` y `vincular_clientes` | ✅ |
| IV | Vinculación, bajas y configuración en transacción con `FOR UPDATE`. El envío sale fuera de la transacción (red) y la campaña se reclama con un `UPDATE … WHERE estado='programada'` | ✅ |
| V | Frontend diferido | ⚠️ |
| VI | `tests/notificaciones.test.js` con un transporte simulado de la Bot API (nunca se llama a Telegram) | ✅ |
| VII | Sin dependencias nuevas: `fetch` nativo de Node 20 | ✅ |
| Seguridad | RNF-SEG-08: el token está solo en `.env`, el `chat_id` se enmascara en la API y el código de vinculación se guarda como hash SHA-256 | ✅ |

## Decisiones

| # | Decisión | Motivo |
|---|---|---|
| D1 | Un vínculo es de un `usuario` (cliente, empleado o administrador con cuenta) o de un `cliente` sin cuenta, vinculado desde el mostrador con `POST /telegram/clientes/:id/vinculos`. Un chat pertenece a un solo titular y un titular tiene un solo chat activo | FR-000 |
| D2 | El código tiene 32 hex, vence en 30 minutos y es de un solo uso; generar uno nuevo invalida los anteriores. Solo se guarda su hash | FR-000, RNF-SEG-08 |
| D3 | El canal se resuelve por correo: el vínculo del usuario o empleado con ese correo, o el del cliente (directo o por su cuenta). Telegram si hay vínculo y bot; si no, correo; si no hay ninguno, omitido. Todo queda en `envios` (`tipo='sistema'` para los avisos transversales) | FR-013, RN-38b |
| D4 | Telegram 403 deja el envío fallido («El usuario bloqueó el bot») sin respaldo inmediato y desactiva el vínculo, y el siguiente aviso usa el correo. Con 429 se espera `retry_after` (máximo 3 reintentos). Con otro error se envía al correo con el motivo | FR-002, SC-003, casos límite |
| D5 | Long polling: `getUpdates` con `timeout=25`; la pausa `TELEGRAM_POLLING_SEGUNDOS` solo se aplica tras un error. El bot atiende `/start <código>`, `/start`, `/baja`, `/ayuda`, el botón `baja:<tipo>` y `my_chat_member`=`kicked` (bloqueo). `procesarActualizacion()` es la unidad que se prueba | FR-014 |
| D6 | Bajas por tipo (`promocion`, `evento`, `cumpleanos`) en `suscripciones_cliente`; sin fila significa suscrito. Promociones y eventos exigen además `acepta_promociones`. Marcar promoción o evento en el perfil activa `acepta_promociones` (consentimiento expreso) | RN-36, RNF-PRI-01 |
| D7 | El enlace de baja del correo lleva un token HMAC (`JWT_SECRET`) con cliente y tipo, sin estado ni sesión, y se procesa con `POST /suscripciones/baja?token`. Apunta a `APP_URL/baja?token=…` (página pública del frontend) | FR-012, RNF-PRI-04 |
| D8 | Lista = clientes que cumplen **todos** los criterios (`categoria`, `nivelVip`, `soloVip`, `ciudad`, `genero`) **o** son miembros manuales. Sin lista se envía a todos los elegibles. Los miembros no elegibles quedan omitidos con la razón: inactivo, sin autorización o dado de baja | FR-010, SC-002 |
| D9 | Una campaña tiene título y cuerpo propios o copiados de una plantilla activa de su tipo (o `general`). Las variables son `{{nombre}}`, `{{fecha}}`, `{{hora}}`, `{{cupon}}`, `{{beneficio}}` y `{{evento}}`; cualquier otra → 422. El texto va con `parse_mode=HTML` escapado y recortado a 4096 caracteres (1024 en una foto) | FR-001, FR-007 |
| D10 | Campaña de evento: requiere `idEvento` vigente y el permiso `notificaciones.eventos` (Administrador). Si el cuerpo no incluye el nombre del evento, se agrega una línea con nombre, fecha y hora. La imagen es la propia o la del evento; el video va como botón URL en Telegram o como enlace en el correo | FR-004 |
| D11 | Estados de la campaña: `programada ⇄ pausada → cancelada`; `enviando` es interno y `enviada` es final para las de recurrencia `ninguna`. Una recurrente vuelve a `programada` con la siguiente fecha posterior a la actual. El programador revisa cada minuto. `POST /campanas/:id/envio` la envía ya | FR-001 |
| D12 | Cumpleaños: la configuración (`activo`, `hora` 10:00, plantilla, cupón y beneficio) está en `config_cumpleanos`. El proceso corre una vez al día después de la hora y felicita a cada cliente una sola vez por año. El 28 de febrero de un año no bisiesto incluye a los nacidos el 29. Los que no tienen canal quedan omitidos; los que no tienen fecha de nacimiento se cuentan en el resumen | FR-005, FR-006 |
| D13 | Una plantilla usada por campañas abiertas o por el cumpleaños no se elimina (409: «inactívela»). Una lista usada por campañas no se elimina (409). La plantilla de prueba se envía al Telegram o correo de quien la edita | FR-007, FR-008 |
| D14 | Monitor: agrupado por campaña, con los envíos sin campaña agrupados por tipo. Muestra los enviados por Telegram y por correo, los fallidos con su motivo y los omitidos, e indica cuando el bot no está configurado | FR-009 |
| D15 | Importar y exportar listas en JSON (por documentos o ids, informando los que no existen) | FR-011, decisión del equipo |
| D16 | Los avisos de la 015 registran el canal real con `notificador.canalPara()` | FR-013 |

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Envío fuera de transacción | La red no puede bloquear filas | El reclamo condicional evita envíos dobles |
| Monitor, importación y exportación solo JSON | Decisión del equipo | — |
