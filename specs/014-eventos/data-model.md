# Data Model: Eventos y fichas técnicas

## `evento` (existente + cambios)

| Columna | Spec / API | Nota |
|---|---|---|
| id_evento | id | |
| **codigo** UNIQUE | codigo | E-XXXXXXXX |
| nombre | nombre (3–100) | |
| **tipo** ENUM('tematico','fiesta_privada') | tipo | |
| **descripcion** VARCHAR(1000), **ubicacion** VARCHAR(80) | | |
| fecha + hora_inicio | fecha_inicio → inicio | |
| **fecha_fin** + hora_fin | fecha_fin → fin | > inicio |
| **capacidad_maxima** | capacidadMaxima | ≤ aforo |
| **imagen_url** | imagenUrl | JPG/PNG/WEBP ≤ 2 MB |
| **id_cliente** FK | cliente | obligatorio en fiesta privada |
| tematica | tematica | copia de la ficha |
| estado ENUM(**solicitado**, programado, en_curso, finalizado, cancelado) | estado | |
| **motivo_cancelacion**, **fecha_creacion**, **fecha_actualizacion** | | |

## `adjuntos_evento` (nueva)

`id_adjunto`, `id_evento`, `url`, `nombre`, `formato` (pdf, pptx, jpg, png), `tamano_bytes` (≤ 10 MB), `fecha_carga`.

## `tematicas` (nueva)

`id_tematica`, `nombre` UNIQUE, `estado`, `fecha_creacion`.

## `ficha_tecnica` (existente + cambios)

`id_evento` UNIQUE (RN-24), **`id_tematica`** FK, `tematica` (copia), **`franja_inicio`**, **`franja_fin`**, `franja_horaria` (copia «21:00 - 03:00»), `cantidad_invitados`, `observaciones` (→ 500), **`estado`** ENUM('pendiente','en_proceso','completado','cancelado'), fechas.

## `ficha_servicio` (existente + 1 columna)

PK (`id_ficha_tecnica`, `id_servicio`), `cantidad_requerida` → cantidad, **`registrado`** TINYINT.

## Historial

`bitacora`: `entidad='evento'` (`crear`, `actualizar`, `cambiar_estado` con motivo y conteo de cancelaciones, `adjuntar`), `entidad='ficha_tecnica'` (`crear`, `actualizar`, `cambiar_estado` con nota, `registrar_servicio`), `entidad='tematica'`.
