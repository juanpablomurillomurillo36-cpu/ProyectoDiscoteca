# Data Model: Medición y desempeño

Sin tablas nuevas: solo un permiso nuevo, `indicadores.ver`. Fuentes de cada indicador:

| Indicador | Fuentes | Exclusiones (RN-40) |
|---|---|---|
| HU-140 top clientes | `ventas` (pagadas) + `clientes` + `clientes_vip` (activa) + `ingresos` (entradas, por noche) | ventas anuladas o pendientes |
| HU-141 servicios | `detalle_reserva` + `reservas`, `ficha_servicio` + `ficha_tecnica` + `evento`, `detalle_ventas` + `ventas` | reservas canceladas, eventos cancelados, ventas anuladas |
| HU-142 programación | `agenda_empleado` (con `id_servicios`) + `servicios` + `empleados` | actividades canceladas |
| HU-143 ventas mensuales | `ventas` (pagadas) | anuladas y pendientes |
| HU-144 temáticas | `evento` (temático) + `ficha_tecnica` + `tematicas`; asistencia = `ingresos` de la noche | eventos cancelados |
| HU-145 comparativo | `evento` + `ingresos` de la noche + `ventas` pagadas de la noche + `evento_servicios` | eventos cancelados |

Noche de una venta: `DATE(fecha_venta − INTERVAL 12 HOUR)`, igual que `ingresos.noche_operacion`.
