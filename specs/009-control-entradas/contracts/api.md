# Contrato REST — 009 Control de entradas

Base `/api/v1`, token obligatorio.

Resultado de entrada: `{ resultado: "permitido", mensaje: "Permitido", duplicado, ingreso: { id, idCliente, tipo, fechaHora, noche, puerta, metodo, prioritario, idUsuario, tipoDispositivo }, cliente, vip: { esVip, nivel, prioritario }, ocupacion: { ocupacion, aforoMaximo, umbralAlerta, porcentaje, disponible, alerta, mensajeAlerta } }`.

| # | Método y ruta | Permiso | Cuerpo / query | Éxito | Errores | HU |
|---|---|---|---|---|---|---|
| 1 | `POST /ingresos/registro-rapido` | `ingresos.registrar` | `{ primerNombre, primerApellido, numeroDocumento, fechaNacimiento, telefono?, tipoDocumento?, aceptaDatos: true, idCategoria? }` | 201 `{ existente: false, cliente (con qr) }` · 200 `{ existente: true, cliente }` | 422 | HU-55 |
| 2 | `POST /clientes/:id/qr` | `qr.gestionar` | — | 201 QR nuevo (el anterior queda inactivo) | 404 | HU-56 |
| 3 | `PATCH /qr/:id/estado` | `qr.gestionar` | `{ estado: "inactivo" }` | 200 | 409 ya inactivo / reactivar | HU-56 |
| 4 | `GET /qr` | `qr.gestionar` | `?estado&cliente&q&page&limit` | 200 `[{ id, token, contenido, estado, generadoEn, desactivadoEn, cliente }]` | 422 | HU-56 |
| 5 | `GET /qr/:token/cliente` | `ingresos.registrar` | — | 200 `{ qr, cliente: { nombreCompleto, numeroDocumento (oculto), edad, mayorDeEdad, foto, esVip, nivelVip, estado, fechaRegistro } }` | 404 «Código QR no válido» | HU-57 |
| 6 | `POST /ingresos` | `ingresos.registrar` | `{ token \| idCliente, puerta?, tipoDispositivo? }` | 201 «Permitido» · 200 doble lectura | 409 «Denegado: …» con `detalles[0].mensaje` = motivo; 400/422 | HU-58 |
| 7 | `GET /ingresos/ocupacion` | `ingresos.registrar` | — | 200 `{ noche, ocupacion, aforoMaximo, umbralAlerta, porcentaje, disponible, alerta, mensajeAlerta }` | — | HU-58, HU-61 |
| 8 | `POST /ingresos/salidas` | `ingresos.registrar` | `{ token \| idCliente, puerta? }` | 201 `{ ingreso, cliente, ocupacion }` | 409 «El cliente no tiene una entrada abierta esta noche» | HU-61 |
| 9 | `GET /ingresos` | `ingresos.ver` | `?desde&hasta (noche)&q&cliente&tipo&page&limit` | 200 lista + meta.total | 422 | HU-59 |
| 10 | `GET /reportes/ingresos` | `ingresos.reporte` | `?desde&hasta&formato=json` | 200 `{ totalIngresos, clientesUnicos, prioritarios, porNoche[], porHora[], intentosFallidosPorMotivo[], ingresos[] }` | 422 | HU-60 |
| 11 | `GET /configuracion/aforo` · `PUT /configuracion/aforo` | `aforo.configurar` | `{ aforoMaximo, umbralAlerta? }` | 200 | 403; 422 | HU-61 |
