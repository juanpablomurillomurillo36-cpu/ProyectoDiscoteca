# Contrato REST — 005 Productos y existencias

Base `/api/v1`, token obligatorio.

Recurso Producto: `{ id, codigo, nombre, descripcion, tipo, unidad, precioVenta, costoPromedio, contieneAlcohol, existencia, stockMinimo, stockMaximo, estado, nivel: rojo|amarillo|verde, enAlerta, fechaCreacion, fechaActualizacion }`.

| # | Método y ruta | Permiso | Cuerpo / query | Éxito | Errores | HU |
|---|---|---|---|---|---|---|
| 1 | `POST /productos` | `productos.crear` | `{ codigo, nombre, descripcion?, tipo, unidad?, precioVenta, contieneAlcohol?, stockMinimo, stockMaximo }` | 201 «Producto registrado correctamente» (activo, existencia 0) | 409 «Ya existe un producto con ese codigo»; 422 «El stock minimo debe ser menor que el stock maximo» | HU-25 |
| 2 | `PUT /productos/:id` | `productos.editar` | `{ codigo?, nombre?, descripcion?, tipo?, unidad?, precioVenta?, contieneAlcohol? }` | 200 | 409; 422 | HU-25 |
| 3 | `POST /productos/:id/existencia-inicial` | `productos.existencias` | `{ cantidad (entero ≥ 0), fecha }` | 201 `{ producto, movimiento }` | 404; 409 «El producto ya tiene existencias iniciales. Use Ajustar existencias.»; 422 | HU-26 |
| 4 | `GET /productos` | `productos.ver` | `?q&tipo&estado&nivel&sort(nombre,codigo,existencia, con -)&page&limit` | 200 lista + meta | 422 | HU-27 |
| 5 | `GET /productos/:id` | `productos.ver` | — | 200 | 404 | HU-27 |
| 6 | `POST /productos/:id/ajustes` | `productos.existencias` | `{ tipo: entrada\|salida, cantidad (entero ≥ 1), motivo (3–200) }` | 201 `{ producto, movimiento }` | 409 negativa o sobre el máximo; 422 | HU-28 |
| 7 | `GET /productos/:id/movimientos` | `productos.ver` | `?desde&hasta&page&limit` | 200 kardex (más reciente primero) | 404 | HU-28 |
| 8 | `PATCH /productos/:id/limites` | `productos.limites` | `{ stockMinimo, stockMaximo }` | 200 «Limites de stock actualizados correctamente» | 422 | HU-29 |
| 9 | `PATCH /productos/:id/estado` | `productos.cambiar_estado` | `{ estado: activo\|inactivo }` | 200 | 409 mismo estado; 422 | HU-30 |
| 10 | `GET /reportes/inventario` | `productos.reporte` | `?desde&hasta&producto&tipo&formato=json` | 200 `{ generadoEn, filtros, totales, productos: [{…, entradas, salidas, sobreMaximo}] }` | 422 | HU-31 |
| 11 | `GET /productos/alertas` | `productos.ver` | — | 200 productos con existencia ≤ mínimo (no inactivos) | — | HU-32 FR-012 |
| 12 | `GET /configuracion/alertas-stock` | `alertas_stock.configurar` | — | 200 `{ correos[], frecuencia, activa, ultimoEnvio }` | 403 | HU-32 |
| 13 | `PUT /configuracion/alertas-stock` | `alertas_stock.configurar` | `{ correos: [..], frecuencia: inmediata\|diaria\|semanal, activa? }` | 200 | 422 por cada correo inválido (`correos[i]`) | HU-32 |
| 14 | `POST /configuracion/alertas-stock/enviar-resumen` | `alertas_stock.configurar` | — | 200 `{ enviado, productos }` | — | HU-32 esc. 2 |
