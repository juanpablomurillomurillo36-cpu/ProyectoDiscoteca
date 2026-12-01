# Contrato REST — 020 Medición y desempeño

Base `/api/v1/indicadores`. Requiere token y el permiso `indicadores.ver`.

Query comunes: `desde`, `hasta` (AAAA-MM-DD), o `periodo` (dia, semana, mes, anio) con `fecha`; además `orden` (asc, desc) y `formato=json`. Toda respuesta incluye `{ desde, hasta, periodo, sinDatos }`. Si no hay datos, el mensaje es «Sin datos para el periodo».

| # | Método y ruta | Query extra | Éxito (`datos`) | Errores | HU |
|---|---|---|---|---|---|
| 1 | `GET /top-clientes` | — | `{ vip: [{ idCliente, nombre, gastoTotal, compras, visitas }], generales: [...] }` (10 + 10) | 422; 403 | HU-140 |
| 2 | `GET /servicios-solicitados` | — | `{ totalSolicitudes, masSolicitados: [{ idServicio, servicio, categoria, solicitudes, porcentaje, porOrigen: { reservas, fichasTecnicas, ventas } }], menosSolicitados: [...] }` | 422; 403 | HU-141 |
| 3 | `GET /programacion-servicios` | `empleado`, `servicio` (por defecto, la semana) | `{ lista: [{ idActividad, fecha, horaInicio, horaFin, servicio, empleado, titulo, estado }], calendario: [{ fecha, actividades }], porServicio: [{ servicio, empleados }] }` | 422; 403 | HU-142 |
| 4 | `GET /ventas-mensuales` | `anio` (por defecto, el año actual) | `{ totalVendido, cantidadVentas, meses: [{ mes, nombre, ventas, total, ventaMayor, ventaMenor, subtotal, descuentos }] }` | 422; 403 | HU-143 |
| 5 | `GET /top-tematicas` | — | `{ tematicas: [{ tematica, eventos, asistencia }] }` (10) | 422; 403 | HU-144 |
| 6 | `GET /tematicos-vs-privadas` | — | `{ totalEventos, tabla: [{ tipo, etiqueta, eventos, asistentes, ingresos, porcentajeEventos }] }` | 422; 403 | HU-145 |
