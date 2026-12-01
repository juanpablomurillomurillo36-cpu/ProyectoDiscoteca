/**
 * tests/ventas.test.js
 * Escenarios de aceptacion de la spec 017: HU-120 a HU-125 (RN-33..RN-35).
 */

const { api, db, tokenDe } = require('./ayudantes');
const notificador = require('../src/utils/notificador');
const ventaService = require('../src/services/venta.service');

let admin;
let empleado;
let cliente;
let idProducto;
let idVenta;
let idPendiente;
let idMenor;

function dia(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toLocaleDateString('en-CA');
}

/** % de descuento de consumo vigente del cliente (vip.test cambia el del nivel Platino). */
const pctConsumo = async (idCliente) =>
  Number((await db.obtenerUno("SELECT n.descuento_consumo FROM clientes_vip v INNER JOIN niveles_vip n ON n.id_nivel = v.id_nivel WHERE v.id_cliente = ? AND v.estado = 'activo'", [idCliente]))?.descuento_consumo ?? 0);

const existencia = async (id) => (await admin.get(`/api/v1/productos/${id}`)).body.datos.existencia;

async function pedidoEntregado(items, extra = {}) {
  const p = await empleado.post('/api/v1/pedidos').send({ ubicacion: 'Barra', idEmpleado: 1, metodoPagoPrevisto: 'efectivo', items, ...extra });
  await empleado.patch(`/api/v1/pedidos/${p.body.datos.id}/estado`).send({ estado: 'en_preparacion' });
  await empleado.patch(`/api/v1/pedidos/${p.body.datos.id}/estado`).send({ estado: 'entregado' });
  return p.body.datos.id;
}

beforeAll(async () => {
  admin = api(await tokenDe('admin@discoteca.local'));
  empleado = api(await tokenDe('empleado@discoteca.local'));
  cliente = api(await tokenDe('cliente@discoteca.local'));
  const p = await admin.post('/api/v1/productos').send({ codigo: 'VEN-1', nombre: 'Whisky sour', tipo: 'coctel', contieneAlcohol: true, precioVenta: 10000, stockMinimo: 1, stockMaximo: 100 });
  idProducto = p.body.datos.id;
  await admin.post(`/api/v1/productos/${idProducto}/existencia-inicial`).send({ cantidad: 30, fecha: dia(0) });
  const r = await db.ejecutar(
    `INSERT INTO clientes (id_categoria_cliente, tipo_documento, documento, primer_nombre, primer_apellido, fecha_nacimiento, email, es_vip, acepta_datos, acepta_promociones, estado, puntos_acumulados, fecha_creacion)
     VALUES (1, 'CC', '1099000111', 'Tomas', 'Menor', ?, 'tomas.menor@correo.local', 0, 1, 0, 'activo', 0, NOW())`,
    [`${new Date().getFullYear() - 16}-01-01`]
  );
  idMenor = r.insertId;
});

afterEach(() => jest.restoreAllMocks());
afterAll(() => db.cerrar());

describe('HU-120 Registrar una venta (FR-001..FR-003, RN-33)', () => {
  test('HU-120 esc.1: consumidor final, producto y servicio -> pagada con comprobante, total del servidor y existencias descontadas', async () => {
    const antes = await existencia(idProducto);
    const res = await empleado.post('/api/v1/ventas').send({ metodoPago: 'efectivo', items: [{ idProducto, cantidad: 2 }, { idServicio: 3, cantidad: 1 }], total: 1 });
    expect(res.status).toBe(201);
    expect(res.body.mensaje).toBe('Venta registrada correctamente');
    expect(res.body.datos).toMatchObject({ estado: 'pagada', subtotal: 520000, descuento: 0, impuesto: 0, total: 520000, cliente: { id: null, nombreCompleto: 'Consumidor final' } });
    expect(res.body.datos.numeroComprobante).toBe(`V-${String(res.body.datos.id).padStart(6, '0')}`);
    expect(res.body.datos.items).toHaveLength(2);
    expect(res.headers.location).toBe(`/api/v1/ventas/${res.body.datos.id}`);
    expect(await existencia(idProducto)).toBe(antes - 2);
    idVenta = res.body.datos.id;
  });

  test('HU-120 esc.2: cliente VIP -> descuento de consumo del nivel aplicado automaticamente (+ descuento manual)', async () => {
    const pct = await pctConsumo(4); // Platino (10 % en la semilla)
    const res = await empleado.post('/api/v1/ventas').send({ idCliente: 4, metodoPago: 'tarjeta', items: [{ idProducto, cantidad: 3, descuento: 500 }] });
    expect(res.status).toBe(201);
    expect(pct).toBeGreaterThan(0);
    expect(res.body.datos).toMatchObject({ subtotal: 30000, descuento: 30000 * pct / 100 + 500, total: 30000 - (30000 * pct / 100 + 500), cliente: { id: 4 } });
  });

  test('HU-120 esc.2b: cliente identificado por QR -> se asocia y aplica su nivel', async () => {
    const pct = await pctConsumo(6); // Diamante (15 % en la semilla)
    const res = await empleado.post('/api/v1/ventas').send({ token: 'f60718293a4b5c6d7e8f90a1b2c3d4e5', metodoPago: 'efectivo', items: [{ idProducto, cantidad: 1 }] });
    expect(res.status).toBe(201);
    expect(res.body.datos).toMatchObject({ cliente: { id: 6 }, descuento: 10000 * pct / 100, total: 10000 - 10000 * pct / 100 });
  });

  test('HU-120 esc.3: menor de edad con alcohol -> impedido', async () => {
    const res = await empleado.post('/api/v1/ventas').send({ idCliente: idMenor, metodoPago: 'efectivo', items: [{ idProducto, cantidad: 1 }] });
    expect(res.status).toBe(409);
    expect(res.body.error.mensaje).toBe('No se venden productos con alcohol a menores de 18 años');
    const sinAlcohol = await empleado.post('/api/v1/ventas').send({ idCliente: idMenor, metodoPago: 'efectivo', items: [{ idProducto: 5, cantidad: 1 }] });
    expect(sinAlcohol.status).toBe(201);
  });

  test('HU-120 esc.4: datos invalidos -> 422 (sin items, metodo, descuento mayor al subtotal, linea ambigua)', async () => {
    const vacia = await empleado.post('/api/v1/ventas').send({ metodoPago: 'cheque', items: [] });
    expect(vacia.status).toBe(422);
    const campos = vacia.body.error.detalles.map((d) => d.campo);
    expect(campos).toEqual(expect.arrayContaining(['metodoPago', 'items']));
    const descuento = await empleado.post('/api/v1/ventas').send({ metodoPago: 'efectivo', items: [{ idProducto, cantidad: 1, descuento: 20000 }] });
    expect(descuento.status).toBe(422);
    expect(descuento.body.error.detalles[0].mensaje).toBe('El descuento de una linea no puede superar su subtotal');
    const ambigua = await empleado.post('/api/v1/ventas').send({ metodoPago: 'efectivo', items: [{ idProducto, idServicio: 1, cantidad: 1 }] });
    expect(ambigua.status).toBe(422);
  });

  test('HU-120 esc.5: sin existencia o producto agotado -> 409', async () => {
    const res = await empleado.post('/api/v1/ventas').send({ metodoPago: 'efectivo', items: [{ idProducto, cantidad: 400 }] });
    expect(res.status).toBe(409);
    expect(res.body.error.mensaje).toMatch(/No hay existencia suficiente de "Whisky sour"/);
  });

  test('HU-120 esc.6: venta pendiente de pago -> no descuenta existencias hasta quedar pagada', async () => {
    const antes = await existencia(idProducto);
    const res = await empleado.post('/api/v1/ventas').send({ metodoPago: 'transferencia', estado: 'pendiente', items: [{ idProducto, cantidad: 4 }] });
    expect(res.status).toBe(201);
    expect(res.body.datos).toMatchObject({ estado: 'pendiente', estadosSiguientes: ['pagada', 'anulada'] });
    expect(await existencia(idProducto)).toBe(antes);
    idPendiente = res.body.datos.id;
  });

  test('HU-120: el rol Cliente no registra ventas -> 403', async () => {
    const res = await cliente.post('/api/v1/ventas').send({ metodoPago: 'efectivo', items: [{ idProducto, cantidad: 1 }] });
    expect(res.status).toBe(403);
  });
});

describe('HU-121 Cobrar un pedido (FR-004, FR-005)', () => {
  test('HU-121 esc.1: pedido entregado -> venta pagada con sus items, pedido pagado, sin descontar de nuevo', async () => {
    const idPedido = await pedidoEntregado([{ idProducto, cantidad: 2 }, { idProducto: 5, cantidad: 1 }], { idCliente: 4 });
    const antes = await existencia(idProducto);
    const res = await empleado.post(`/api/v1/pedidos/${idPedido}/cobro`).send({ metodoPago: 'tarjeta' });
    expect(res.status).toBe(201);
    expect(res.body.mensaje).toBe('Pedido cobrado correctamente');
    const pct = await pctConsumo(4);
    expect(res.body.datos).toMatchObject({ estado: 'pagada', idPedido, subtotal: 26000, descuento: 26000 * pct / 100, total: 26000 - 26000 * pct / 100, cliente: { id: 4 } });
    expect(res.body.meta.advertencias).toEqual([]);
    expect(await existencia(idProducto)).toBe(antes);
    const pedido = await empleado.get(`/api/v1/pedidos/${idPedido}`);
    expect(pedido.body.datos.estado).toBe('pagado');
    const otraVez = await empleado.post(`/api/v1/pedidos/${idPedido}/cobro`).send({ metodoPago: 'tarjeta' });
    expect(otraVez.status).toBe(409);
  });

  test('HU-121 esc.2: pedido no entregado -> 409', async () => {
    const p = await empleado.post('/api/v1/pedidos').send({ ubicacion: 'Barra', idEmpleado: 1, metodoPagoPrevisto: 'efectivo', items: [{ idProducto, cantidad: 1 }] });
    const res = await empleado.post(`/api/v1/pedidos/${p.body.datos.id}/cobro`).send({ metodoPago: 'efectivo' });
    expect(res.status).toBe(409);
    expect(res.body.error.mensaje).toBe('Solo se cobra un pedido entregado (estado actual: pendiente_confirmacion)');
  });

  test('HU-121 esc.3: no se alcanza el consumo minimo de la reserva -> se cobra con advertencia', async () => {
    const r = await cliente.post('/api/v1/clientes/me/reservas').send({ fecha: dia(57), horaInicio: '22:00', idEspacio: 2, numeroPersonas: 4 });
    const idReserva = r.body.datos.id;
    await admin.patch(`/api/v1/reservas/${idReserva}/estado`).send({ estado: 'confirmada' });
    jest.spyOn(notificador, 'enviar').mockResolvedValue(true);
    const pre = await cliente.post('/api/v1/clientes/me/pedidos').send({ idReserva, metodoPagoPrevisto: 'tarjeta', items: [{ idProducto, cantidad: 2 }] });
    const idPedido = pre.body.datos.id;
    await empleado.patch(`/api/v1/pedidos/${idPedido}/estado`).send({ estado: 'en_preparacion' });
    await empleado.patch(`/api/v1/pedidos/${idPedido}/estado`).send({ estado: 'entregado' });
    const res = await empleado.post(`/api/v1/pedidos/${idPedido}/cobro`).send({ metodoPago: 'tarjeta' });
    expect(res.status).toBe(201);
    expect(res.body.meta.advertencias[0]).toMatchObject({ minimo: 450000, consumido: 20000, diferencia: 430000 });
    expect(res.body.meta.advertencias[0].mensaje).toMatch(/^No se alcanza el consumo minimo de la reserva/);
  });

  test('HU-121: metodo de pago invalido -> 422', async () => {
    const res = await empleado.post('/api/v1/pedidos/1/cobro').send({ metodoPago: 'bitcoin' });
    expect(res.status).toBe(422);
  });
});

describe('HU-122 Consultar ventas (FR-006)', () => {
  test('HU-122 esc.1: por numero, cliente, producto, estado y orden', async () => {
    const porNumero = await empleado.get('/api/v1/ventas?q=v-000002');
    expect(porNumero.status).toBe(200);
    expect(porNumero.body.datos.map((v) => v.numeroComprobante)).toEqual(['V-000002']);
    const porCliente = await empleado.get('/api/v1/ventas?cliente=3');
    expect(porCliente.body.datos.every((v) => v.cliente.id === 3)).toBe(true);
    const porProducto = await empleado.get(`/api/v1/ventas?producto=${idProducto}&limit=100`);
    expect(porProducto.body.datos.map((v) => v.id)).toContain(idVenta);
    const anuladas = await empleado.get('/api/v1/ventas?estado=anulada');
    expect(anuladas.body.datos.every((v) => v.estado === 'anulada')).toBe(true);
    const orden = await empleado.get('/api/v1/ventas?sort=-total&limit=5');
    const totales = orden.body.datos.map((v) => v.total);
    expect(totales).toEqual([...totales].sort((a, b) => b - a));
    expect(porNumero.body.meta).toHaveProperty('total');
  });

  test('HU-122 esc.2: detalle con items e historial', async () => {
    const res = await empleado.get(`/api/v1/ventas/${idVenta}`);
    expect(res.status).toBe(200);
    expect(res.body.datos.items[0]).toMatchObject({ tipo: 'producto', idProducto, nombre: 'Whisky sour', cantidad: 2, precioUnitario: 10000, total: 20000 });
    expect(res.body.datos.items[1]).toMatchObject({ tipo: 'servicio', idServicio: 3, nombre: 'DJ residente' });
    expect(res.body.datos.historial[0]).toMatchObject({ accion: 'crear', estadoNuevo: 'pagada' });
  });

  test('HU-122 esc.3: sin resultados -> mensaje; id inexistente -> 404; filtros invalidos -> 422', async () => {
    const vacio = await empleado.get('/api/v1/ventas?q=ZZZ-no-existe');
    expect(vacio.body.mensaje).toBe('No se encontraron ventas');
    expect((await empleado.get('/api/v1/ventas/999999')).status).toBe(404);
    expect((await empleado.get('/api/v1/ventas?sort=precio')).status).toBe(422);
    expect((await empleado.get('/api/v1/ventas?formato=pdf')).status).toBe(422);
  });
});

describe('HU-123 Cambiar el estado de una venta (FR-007, FR-008, RN-34, RN-35)', () => {
  test('HU-123 esc.1: pendiente -> pagada descuenta existencias y queda en el historial', async () => {
    const antes = await existencia(idProducto);
    const res = await empleado.patch(`/api/v1/ventas/${idPendiente}/estado`).send({ estado: 'pagada' });
    expect(res.status).toBe(200);
    expect(res.body.mensaje).toBe('Estado de la venta actualizado a pagada');
    expect(res.body.datos.estadosSiguientes).toEqual(['anulada']);
    expect(await existencia(idProducto)).toBe(antes - 4);
    expect(res.body.datos.historial.map((h) => h.estadoNuevo)).toEqual(['pagada', 'pendiente']); // mas reciente primero
  });

  test('HU-123 esc.2: solo el Administrador anula una pagada, con motivo, y se devuelven existencias', async () => {
    const empleadoAnula = await empleado.patch(`/api/v1/ventas/${idPendiente}/estado`).send({ estado: 'anulada', motivo: 'Cliente devolvio' });
    expect(empleadoAnula.status).toBe(403);
    expect(empleadoAnula.body.error.mensaje).toBe('Solo el Administrador puede anular una venta pagada');
    const sinMotivo = await admin.patch(`/api/v1/ventas/${idPendiente}/estado`).send({ estado: 'anulada' });
    expect(sinMotivo.status).toBe(422);
    expect(sinMotivo.body.error.detalles[0].mensaje).toBe('Debe indicar el motivo de la anulacion');
    const antes = await existencia(idProducto);
    const res = await admin.patch(`/api/v1/ventas/${idPendiente}/estado`).send({ estado: 'anulada', motivo: 'Cobro duplicado' });
    expect(res.status).toBe(200);
    expect(res.body.datos).toMatchObject({ estado: 'anulada', motivoAnulacion: 'Cobro duplicado', estadosSiguientes: [] });
    expect(await existencia(idProducto)).toBe(antes + 4);
    expect(res.body.datos.historial[0]).toMatchObject({ accion: 'anular', estadoAnterior: 'pagada', estadoNuevo: 'anulada', motivo: 'Cobro duplicado' });
  });

  test('HU-123 esc.3: transicion invalida -> 409 con los estados validos', async () => {
    const res = await admin.patch(`/api/v1/ventas/${idPendiente}/estado`).send({ estado: 'pagada' });
    expect(res.status).toBe(409);
    expect(res.body.error.mensaje).toBe('Una venta anulada no puede pasar a pagada. Estados validos: ninguno.');
  });

  test('HU-123 esc.4: una pendiente la puede anular el personal (no devuelve nada)', async () => {
    const v = await empleado.post('/api/v1/ventas').send({ metodoPago: 'efectivo', estado: 'pendiente', items: [{ idProducto, cantidad: 1 }] });
    const antes = await existencia(idProducto);
    const res = await empleado.patch(`/api/v1/ventas/${v.body.datos.id}/estado`).send({ estado: 'anulada', motivo: 'No pago' });
    expect(res.status).toBe(200);
    expect(await existencia(idProducto)).toBe(antes);
  });
});

describe('HU-124 Generar el comprobante de pago (FR-009, FR-010, FR-012)', () => {
  test('HU-124 esc.1: comprobante con numero unico, datos de la empresa y nota de impuestos incluidos', async () => {
    const res = await empleado.get(`/api/v1/ventas/${idVenta}/comprobante`);
    expect(res.status).toBe(200);
    expect(res.body.datos).toMatchObject({
      empresa: { nombre: 'Ibiza Night Club' },
      numeroComprobante: `V-${String(idVenta).padStart(6, '0')}`,
      total: 520000,
      impuesto: 0,
      nota: 'Precios con impuestos incluidos. Comprobante interno, no es factura electronica.'
    });
    expect(res.body.datos.items[0]).toMatchObject({ descripcion: 'Whisky sour', cantidad: 2 });
  });

  test('HU-124 esc.2: varias ventas a la vez; una no pagada -> 409', async () => {
    const lote = await empleado.post('/api/v1/ventas/comprobantes').send({ ids: [1, 2] });
    expect(lote.status).toBe(200);
    expect(lote.body.datos.map((c) => c.numeroComprobante)).toEqual(['V-000001', 'V-000002']);
    const conAnulada = await empleado.post('/api/v1/ventas/comprobantes').send({ ids: [1, 4] });
    expect(conAnulada.status).toBe(409);
    expect(conAnulada.body.error.mensaje).toBe('Solo se emite comprobante de ventas pagadas');
  });

  test('HU-124 esc.3: enviar al cliente; consumidor final -> 409', async () => {
    const espia = jest.spyOn(notificador, 'enviar').mockResolvedValue(true);
    const res = await empleado.post('/api/v1/ventas/2/comprobante/envio');
    expect(res.status).toBe(200);
    expect(res.body.datos).toEqual({ numeroComprobante: 'V-000002', enviadoA: 'mariana.lopez@correo.local' });
    expect(espia).toHaveBeenCalledWith(expect.objectContaining({ para: ['mariana.lopez@correo.local'], asunto: 'Ibiza Night Club - Comprobante V-000002' }));
    const sinCliente = await empleado.post(`/api/v1/ventas/${idVenta}/comprobante/envio`);
    expect(sinCliente.status).toBe(409);
    expect(sinCliente.body.error.mensaje).toBe('La venta no tiene un cliente con correo para enviar el comprobante');
  });
});

describe('HU-125 Generar el reporte de ventas (FR-011)', () => {
  test('HU-125 esc.1: totales, cantidad, ticket promedio, por periodo y mas vendidos (solo pagadas)', async () => {
    const res = await admin.get('/api/v1/reportes/ventas?periodo=mensual');
    expect(res.status).toBe(200);
    expect(res.body.mensaje).toBe('Reporte de ventas generado correctamente.');
    const d = res.body.datos;
    expect(d.cantidadVentas).toBeGreaterThan(0);
    expect(d.ticketPromedio).toBeCloseTo(d.totalVendido / d.cantidadVentas, 1);
    expect(d.porPeriodo.reduce((s, p) => s + p.total, 0)).toBeCloseTo(d.totalVendido, 2);
    expect(Object.keys(d.porMetodoPago)).toEqual(['efectivo', 'tarjeta', 'transferencia', 'mixto']);
    expect(d.productosMasVendidos.length).toBeGreaterThan(0);
  });

  test('HU-125 esc.2: filtrado por producto y metodo de pago', async () => {
    const res = await admin.get(`/api/v1/reportes/ventas?producto=${idProducto}&metodo=tarjeta`);
    expect(res.status).toBe(200);
    expect(res.body.datos.filtros).toMatchObject({ producto: idProducto, metodo: 'tarjeta' });
    expect(Object.entries(res.body.datos.porMetodoPago).filter(([m, t]) => m !== 'tarjeta' && t > 0)).toEqual([]);
  });

  test('HU-125: periodo o formato invalidos -> 422; el Cliente no ve reportes -> 403', async () => {
    expect((await admin.get('/api/v1/reportes/ventas?periodo=quincenal')).status).toBe(422);
    expect((await admin.get('/api/v1/reportes/ventas?formato=xlsx')).status).toBe(422);
    expect((await cliente.get('/api/v1/reportes/ventas')).status).toBe(403);
  });
});

describe('RN-34 ganchos de puntos (los usa la 019, que ya esta suscrita)', () => {
  test('al pagar se suman los puntos de los suscriptores y al anular se les avisa', async () => {
    const anulaciones = [];
    // Linea base: los puntos que ya otorga el programa de puntos (019) para esta misma venta.
    const base = (await empleado.post('/api/v1/ventas').send({ idCliente: 2, metodoPago: 'efectivo', items: [{ idProducto: 5, cantidad: 1 }] })).body.datos.puntosOtorgados;
    ventaService.suscribirPago(async (conexion, { venta }) => (venta.idCliente === null ? 0 : 7));
    ventaService.suscribirAnulacion(async (conexion, { venta }) => anulaciones.push(venta.numeroComprobante));
    const v = await empleado.post('/api/v1/ventas').send({ idCliente: 2, metodoPago: 'efectivo', items: [{ idProducto: 5, cantidad: 1 }] });
    expect(v.body.datos.puntosOtorgados).toBe(base + 7);
    await admin.patch(`/api/v1/ventas/${v.body.datos.id}/estado`).send({ estado: 'anulada', motivo: 'Prueba de ganchos' });
    expect(anulaciones).toEqual([v.body.datos.numeroComprobante]);
  });
});
