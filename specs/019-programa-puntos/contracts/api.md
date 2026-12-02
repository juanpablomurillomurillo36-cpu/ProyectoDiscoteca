# Contrato REST — 019 Programa de puntos

Base `/api/v1`, token obligatorio.

| # | Método y ruta | Permiso | Cuerpo / query | Éxito | Errores | HU |
|---|---|---|---|---|---|---|
| 1 | `GET /puntos/reglas` | `programa_puntos.reglas` | `?tipo&estado` | 200 `[{ id, tipo, producto, servicio, valorBase, puntos, descripcion, estado }]` | — | HU-133 |
| 2 | `POST /puntos/reglas` | ídem | `{ tipo, idProducto?, idServicio?, valorBase?, puntos, estado? }` | 201 | 422; 409 ya hay una regla activa de ese tipo | HU-133 |
| 3 | `PUT /puntos/reglas/:id` | ídem | `{ valorBase?, puntos?, estado? }` | 200 | 404; 409; 422 | HU-133 |
| 4 | `GET /puntos/recompensas` · `/:id` | `.recompensas` o `.canjes` | `?q&tipo&estado&disponibles=true` | 200 con `disponible` | 404 | HU-134 |
| 5 | `POST /puntos/recompensas` · `PUT /:id` | `programa_puntos.recompensas` | `{ nombre, descripcion?, tipo, puntosRequeridos, idProducto?, valorDescuento?, stock?, estado? }` | 201 / 200 | 422 (coherencia por tipo); 409 nombre | HU-134 |
| 6 | `GET /puntos/clientes` | `programa_puntos.consultar` | `?q` (id, nombre o documento) o `?token` (QR) | 200 `[{ id, nombreCompleto, numeroDocumento (enmascarado), saldo, ultimaActualizacion }]`; sin resultados, mensaje «Cliente no encontrado» | 422 sin criterio | HU-135 |
| 7 | `GET /puntos/clientes/:idCliente` | ídem | — | 200 `{ cliente, saldo, ultimaActualizacion, vip, ultimosMovimientos[] }` | 404 «Cliente no encontrado» | HU-135 |
| 8 | `GET /puntos/clientes/:idCliente/movimientos` | ídem | `?tipo&desde&hasta&page&limit` | 200 paginado | 404 | HU-135 |
| 9 | (gancho) `POST /ventas`, `PATCH /ventas/:id/estado`, `POST /pedidos/:id/cobro`, `POST /ingresos` | — | — | la venta trae `puntosOtorgados`; su comprobante trae `puntosOtorgados` y `saldoPuntos` | — | HU-136 |
| 10 | `POST /puntos/canjes` | `programa_puntos.canjes` | `{ idCliente \| token, idRecompensa }` | 201 `{ numeroComprobante (C-000001), empresa, fechaHora, cliente, recompensa, puntosCanjeados, saldoAnterior, saldoNuevo }` | 404 cliente o recompensa; 409 saldo insuficiente, no disponible o cliente inactivo; 422 | HU-137 |
| 11 | `GET /reportes/puntos` | `programa_puntos.reporte` | `?desde&hasta&formato=json` | 200 `{ puntosAcumulados, puntosCanjeados, puntosRevertidos, ajustes, canjes, canjeadosPorRecompensa[], actividadDiaria[], clientesQueMasAcumularon[], saldoVigenteTotal }` | 422 | HU-138 |
| 12 | `GET /clientes/me/puntos` | `clientes.perfil` | — | 200 `{ saldo, ultimaActualizacion, vip, movimientos[], recompensas[{ …, alcanzable, faltan }] }` | 404 sin ficha | HU-139 |
