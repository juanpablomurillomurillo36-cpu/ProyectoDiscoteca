/**
 * tests/indicadores.test.js
 * Escenarios de aceptacion de la spec 020: HU-140 a HU-145 (RN-40, SC-002).
 * Los datos controlados se insertan en 2025 (marzo: ventas; abril: eventos), meses
 * que ningun otro archivo de pruebas toca.
 */

const { api, db, tokenDe } = require('./ayudantes');

let admin;
let empleado;
let cliente;
let vip;
let general1;
let general2;

async function nuevoCliente(documento, nombre) {
  const r = await db.ejecutar(
    `INSERT INTO clientes (id_categoria_cliente, tipo_documento, documento, primer_nombre, primer_apellido, fecha_nacimiento, email, es_vip, acepta_datos, acepta_promociones, estado, puntos_acumulados, fecha_creacion)
     VALUES (1, 'CC', ?, ?, 'Indicador', '1990-01-01', NULL, 0, 1, 0, 'activo', 0, NOW())`,
    [documento, nombre]
  );
  return r.insertId;
}

async function venta(idCliente, fechaHora, total, estado = 'pagada', servicio = null) {
  const r = await db.ejecutar(
    `INSERT INTO ventas (id_cliente, id_usuario, fecha_venta, metodo_pago, subtotal, descuento, impuesto, total, puntos, estado, existencias_descontadas)
     VALUES (?, 3, ?, 'efectivo', ?, 0, 0, ?, 0, ?, 1)`,
    [idCliente, fechaHora, total, total, estado]
  );
  if (servicio) await db.ejecutar('INSERT INTO detalle_ventas (id_venta, id_producto, id_servicio, cantidad, precio_unitario, descuento) VALUES (?, NULL, ?, ?, ?, 0)', [r.insertId, servicio.id, servicio.cantidad, total / servicio.cantidad]);
  return r.insertId;
}

const entrada = (idCliente, noche) =>
  db.ejecutar(
    "INSERT INTO ingresos (id_cliente, fecha, hora, noche_operacion, puerta_acceso, tipo_dispositivo, validado_por, estado, tipo, metodo, prioritario) VALUES (?, ?, '22:00:00', ?, 'Principal', 'movil', 3, 'valido', 'entrada', 'qr', 0)",
    [idCliente, noche, noche]
  );

async function evento(codigo, nombre, tipo, tematica, fecha, estado = 'programado') {
  const r = await db.ejecutar(
    `INSERT INTO evento (codigo, nombre, tipo, descripcion, ubicacion, tematica, fecha, hora_inicio, fecha_fin, hora_fin, capacidad_maxima, id_cliente, estado, fecha_creacion)
     VALUES (?, ?, ?, 'Prueba de indicadores', 'Pista principal', ?, ?, '21:00:00', ?, '03:00:00', 200, NULL, ?, NOW())`,
    [codigo, nombre, tipo, tematica, fecha, fecha, estado]
  );
  return r.insertId;
}

beforeAll(async () => {
  admin = api(await tokenDe('admin@discoteca.local'));
  empleado = api(await tokenDe('empleado@discoteca.local'));
  cliente = api(await tokenDe('cliente@discoteca.local'));
  vip = await nuevoCliente('1055000001', 'Victor');
  general1 = await nuevoCliente('1055000002', 'Gloria');
  general2 = await nuevoCliente('1055000003', 'Gabriel');
  await db.ejecutar("INSERT INTO clientes_vip (id_cliente, id_nivel, fecha_inicio, fecha_fin, estado, fecha_creacion) VALUES (?, 2, '2025-01-01', NULL, 'activo', NOW())", [vip]);

  // Marzo de 2025: ventas (una anulada y una de madrugada que cuenta en la noche anterior)
  await venta(vip, '2025-03-07 23:00:00', 300000);
  await venta(vip, '2025-03-15 01:30:00', 100000); // noche del 14
  await venta(general1, '2025-03-10 22:00:00', 50000);
  await venta(general1, '2025-03-11 22:00:00', 999999, 'anulada'); // RN-40
  await venta(general2, '2025-03-20 22:00:00', 80000, 'pagada', { id: 5, cantidad: 2 }); // 2 x Fotografo
  await entrada(vip, '2025-03-07');
  await entrada(vip, '2025-03-14');
  await entrada(general1, '2025-03-10');

  // Abril de 2025: eventos
  const retro1 = await evento('E-IND00001', 'Retro 1', 'tematico', 'Retro', '2025-04-05');
  await evento('E-IND00002', 'Retro 2', 'tematico', 'Retro', '2025-04-12', 'finalizado');
  await evento('E-IND00003', 'Salsa', 'tematico', 'Salsa', '2025-04-19');
  await evento('E-IND00004', 'Retro cancelado', 'tematico', 'Retro', '2025-04-20', 'cancelado');
  const privada = await evento('E-IND00005', 'Boda', 'fiesta_privada', 'Elegante', '2025-04-26');
  await db.ejecutar('INSERT INTO evento_servicios (id_evento, id_servicio, cantidad, precio_unitario) VALUES (?, 3, 1, 500000)', [privada]);
  await entrada(general1, '2025-04-05');
  await entrada(general2, '2025-04-05');
  expect(retro1).toBeGreaterThan(0);
});

afterAll(() => db.cerrar());

describe('HU-140 Top 10 de clientes VIP y generales (FR-001)', () => {
  test('HU-140 esc.1: dos listas con nombre, id, gasto total y visitas (sin anuladas), ordenables', async () => {
    const res = await empleado.get('/api/v1/indicadores/top-clientes?desde=2025-03-01&hasta=2025-03-31');
    expect(res.status).toBe(200);
    expect(res.body.datos.vip).toEqual([{ idCliente: vip, nombre: 'Victor Indicador', gastoTotal: 400000, compras: 2, visitas: 2 }]);
    expect(res.body.datos.generales).toEqual([
      { idCliente: general2, nombre: 'Gabriel Indicador', gastoTotal: 80000, compras: 1, visitas: 0 },
      { idCliente: general1, nombre: 'Gloria Indicador', gastoTotal: 50000, compras: 1, visitas: 1 }
    ]);
    const asc = await empleado.get('/api/v1/indicadores/top-clientes?desde=2025-03-01&hasta=2025-03-31&orden=asc');
    expect(asc.body.datos.generales.map((g) => g.idCliente)).toEqual([general1, general2]);
  });

  test('HU-140: periodo dia, semana, mes y anio desde una fecha de referencia', async () => {
    const semana = await empleado.get('/api/v1/indicadores/top-clientes?periodo=semana&fecha=2025-03-12');
    expect(semana.body.datos).toMatchObject({ periodo: 'semana', desde: '2025-03-10', hasta: '2025-03-16' });
    expect(semana.body.datos.vip[0]).toMatchObject({ gastoTotal: 100000 }); // la de la madrugada del 15 es de la noche del 14
    const mes = await empleado.get('/api/v1/indicadores/top-clientes?periodo=mes&fecha=2025-02-10');
    expect(mes.body.datos).toMatchObject({ desde: '2025-02-01', hasta: '2025-02-28', sinDatos: true });
    expect(mes.body.mensaje).toBe('Sin datos para el periodo');
    expect((await empleado.get('/api/v1/indicadores/top-clientes?periodo=dia&fecha=2025-03-07')).body.datos.vip[0].gastoTotal).toBe(300000);
    expect((await empleado.get('/api/v1/indicadores/top-clientes?periodo=anio&fecha=2025-06-01')).body.datos).toMatchObject({ desde: '2025-01-01', hasta: '2025-12-31' });
  });
});

describe('HU-141 Servicios mas y menos solicitados (FR-002)', () => {
  test('HU-141 esc.1: veces solicitado y porcentaje sobre el total; menos solicitados entre los activos', async () => {
    const res = await empleado.get('/api/v1/indicadores/servicios-solicitados?desde=2025-03-01&hasta=2025-03-31');
    expect(res.status).toBe(200);
    expect(res.body.datos.totalSolicitudes).toBe(2);
    expect(res.body.datos.masSolicitados).toEqual([
      expect.objectContaining({ idServicio: 5, servicio: 'Fotografo', solicitudes: 2, porcentaje: 100, porOrigen: { reservas: 0, fichasTecnicas: 0, ventas: 2 } })
    ]);
    const menos = res.body.datos.menosSolicitados;
    expect(menos.every((s) => s.estado === 'activo')).toBe(true);
    expect(menos.map((s) => s.servicio)).not.toContain('Karaoke'); // inactivo
    expect(menos[0].solicitudes).toBe(0);
  });

  test('HU-141: el rango actual incluye reservas y fichas tecnicas no canceladas', async () => {
    const res = await empleado.get('/api/v1/indicadores/servicios-solicitados?periodo=anio');
    const total = res.body.datos.masSolicitados.reduce((s, x) => s + x.porOrigen.reservas + x.porOrigen.fichasTecnicas, 0);
    expect(total).toBeGreaterThan(0);
    const suma = res.body.datos.masSolicitados.reduce((s, x) => s + x.porcentaje, 0);
    expect(suma).toBeLessThanOrEqual(100.01);
  });
});

describe('HU-142 Programacion de empleados por servicio (FR-003)', () => {
  test('HU-142 esc.1: empleados asignados al servicio con fecha y horario, en lista y calendario, filtrable', async () => {
    const hoy = new Date();
    const desde = hoy.toLocaleDateString('en-CA');
    hoy.setDate(hoy.getDate() + 10);
    const hasta = hoy.toLocaleDateString('en-CA');
    const res = await empleado.get(`/api/v1/indicadores/programacion-servicios?desde=${desde}&hasta=${hasta}&servicio=2`);
    expect(res.status).toBe(200);
    expect(res.body.datos.lista.length).toBeGreaterThan(0);
    expect(res.body.datos.lista.every((a) => a.servicio.id === 2)).toBe(true);
    expect(res.body.datos.lista.find((a) => a.titulo === 'Atencion zona VIP')).toMatchObject({ horaInicio: '21:00', horaFin: '03:30', empleado: { id: 1 } });
    expect(res.body.datos.calendario[0]).toHaveProperty('actividades');
    expect(res.body.datos.porServicio[0].servicio).toEqual({ id: 2, nombre: 'Zona VIP' });
    const porEmpleado = await empleado.get(`/api/v1/indicadores/programacion-servicios?desde=${desde}&hasta=${hasta}&empleado=3`);
    expect(porEmpleado.body.datos.lista.every((a) => a.empleado.id === 3)).toBe(true);
    expect((await empleado.get('/api/v1/indicadores/programacion-servicios?empleado=abc')).status).toBe(422);
    const semana = await empleado.get('/api/v1/indicadores/programacion-servicios');
    expect(semana.body.datos.periodo).toBe('semana');
  });
});

describe('HU-143 Ventas mes a mes (FR-004, SC-002)', () => {
  test('HU-143 esc.1: por mes total, venta mayor, menor y subtotal (12 meses del ano)', async () => {
    const res = await empleado.get('/api/v1/indicadores/ventas-mensuales?anio=2025');
    expect(res.status).toBe(200);
    expect(res.body.datos.meses).toHaveLength(12);
    const marzo = res.body.datos.meses.find((m) => m.mes === '2025-03');
    expect(marzo).toEqual({ mes: '2025-03', nombre: 'marzo', ventas: 4, total: 530000, ventaMayor: 300000, ventaMenor: 50000, subtotal: 530000, descuentos: 0 });
    expect(res.body.datos.meses.find((m) => m.mes === '2025-02')).toMatchObject({ ventas: 0, total: 0, ventaMayor: null });
    expect(res.body.datos.totalVendido).toBe(530000);
  });

  test('SC-002: el total del ano coincide con el historial de ventas pagadas', async () => {
    const anio = new Date().getFullYear();
    const res = await admin.get(`/api/v1/indicadores/ventas-mensuales?anio=${anio}`);
    const [f] = await db.ejecutar("SELECT COALESCE(SUM(total), 0) AS t FROM ventas WHERE estado = 'pagada' AND YEAR(fecha_venta) = ?", [anio]);
    expect(res.body.datos.totalVendido).toBeCloseTo(Number(f.t), 2);
    expect((await admin.get('/api/v1/indicadores/ventas-mensuales?anio=1990')).status).toBe(422);
    const rango = await admin.get('/api/v1/indicadores/ventas-mensuales?desde=2025-02-15&hasta=2025-04-10');
    expect(rango.body.datos.meses.map((m) => m.mes)).toEqual(['2025-02', '2025-03', '2025-04']);
  });
});

describe('HU-144 Top 10 de eventos tematicos (FR-005)', () => {
  test('HU-144 esc.1: tematicas con mas eventos realizados (sin cancelados) y su asistencia', async () => {
    const res = await empleado.get('/api/v1/indicadores/top-tematicas?desde=2025-04-01&hasta=2025-04-30');
    expect(res.status).toBe(200);
    expect(res.body.datos.tematicas).toEqual([
      { tematica: 'Retro', eventos: 2, asistencia: 2 },
      { tematica: 'Salsa', eventos: 1, asistencia: 0 }
    ]);
    const asc = await empleado.get('/api/v1/indicadores/top-tematicas?desde=2025-04-01&hasta=2025-04-30&orden=asc');
    expect(asc.body.datos.tematicas[0].tematica).toBe('Salsa');
  });
});

describe('HU-145 Comparativo de eventos tematicos y fiestas privadas (FR-006)', () => {
  test('HU-145 esc.1: tabla con cantidad, asistentes e ingresos de cada tipo', async () => {
    const res = await empleado.get('/api/v1/indicadores/tematicos-vs-privadas?desde=2025-04-01&hasta=2025-04-30');
    expect(res.status).toBe(200);
    expect(res.body.datos.tabla).toEqual([
      { tipo: 'tematico', etiqueta: 'Eventos tematicos', eventos: 3, asistentes: 2, ingresos: 0, porcentajeEventos: 75 },
      { tipo: 'fiesta_privada', etiqueta: 'Fiestas privadas', eventos: 1, asistentes: 0, ingresos: 500000, porcentajeEventos: 25 }
    ]);
    expect(res.body.datos.totalEventos).toBe(4);
  });
});

describe('Casos limite y permisos (RN-40, TBD-11)', () => {
  test('periodo sin datos -> «Sin datos para el periodo» con listas vacias', async () => {
    const res = await empleado.get('/api/v1/indicadores/tematicos-vs-privadas?desde=2001-01-01&hasta=2001-01-31');
    expect(res.status).toBe(200);
    expect(res.body.mensaje).toBe('Sin datos para el periodo');
    expect(res.body.datos.tabla.every((t) => t.eventos === 0)).toBe(true);
    expect((await empleado.get('/api/v1/indicadores/top-tematicas?desde=2001-01-01&hasta=2001-01-31')).body.datos.tematicas).toEqual([]);
  });

  test('filtros invalidos -> 422; el Cliente no ve indicadores -> 403', async () => {
    expect((await empleado.get('/api/v1/indicadores/top-clientes?periodo=quincena')).status).toBe(422);
    expect((await empleado.get('/api/v1/indicadores/top-clientes?formato=pdf')).status).toBe(422);
    expect((await empleado.get('/api/v1/indicadores/top-clientes?orden=arriba')).status).toBe(422);
    expect((await empleado.get('/api/v1/indicadores/top-clientes?desde=2025-03-10&hasta=2025-03-01')).status).toBe(422);
    expect((await cliente.get('/api/v1/indicadores/top-clientes')).status).toBe(403);
  });
});
