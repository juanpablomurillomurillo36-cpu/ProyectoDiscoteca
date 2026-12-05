/**
 * tests/pedidos.test.js
 * Escenarios de aceptacion de la spec 016: HU-111 a HU-119 (RN-31, RN-32).
 */

const { api, db, tokenDe } = require('./ayudantes');
const notificador = require('../src/utils/notificador');

let admin;
let empleado;
let cliente;
let idProducto;
let idPedido;

function dia(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toLocaleDateString('en-CA');
}

const existencia = async (id) => (await admin.get(`/api/v1/productos/${id}`)).body.datos.existencia;

beforeAll(async () => {
  admin = api(await tokenDe('admin@discoteca.local'));
  empleado = api(await tokenDe('empleado@discoteca.local'));
  cliente = api(await tokenDe('cliente@discoteca.local'));
  const p = await admin.post('/api/v1/productos').send({ codigo: 'PED-1', nombre: 'Gin tonic', tipo: 'coctel', contieneAlcohol: true, precioVenta: 30000, stockMinimo: 1, stockMaximo: 50 });
  idProducto = p.body.datos.id;
  await admin.post(`/api/v1/productos/${idProducto}/existencia-inicial`).send({ cantidad: 10, fecha: dia(0) });
});

afterEach(() => jest.restoreAllMocks());
afterAll(() => db.cerrar());

describe('HU-111 Registrar un pedido (FR-001, FR-002)', () => {
  test('HU-111 esc.1: mesa 12, mesero, dos productos y metodo de pago -> pendiente de confirmacion con numero', async () => {
    const res = await empleado.post('/api/v1/pedidos').send({
      ubicacion: 'Mesa 12',
      idEmpleado: 1,
      metodoPagoPrevisto: 'tarjeta',
      items: [{ idProducto, cantidad: 3 }, { idProducto: 5, cantidad: 2 }]
    });
    expect(res.status).toBe(201);
    expect(res.body.mensaje).toBe('Pedido registrado correctamente');
    expect(res.body.datos).toMatchObject({ estado: 'pendiente_confirmacion', ubicacion: 'Mesa 12', total: 102000, mesero: { id: 1 } });
    expect(res.body.datos.numero).toBe(`P-${String(res.body.datos.id).padStart(6, '0')}`);
    expect(res.body.datos.fechaHora).toMatch(/T/);
    idPedido = res.body.datos.id;
  });

  test('HU-111 esc.2: sin existencia suficiente o inactivo -> impedido mostrando la existencia', async () => {
    const res = await empleado.post('/api/v1/pedidos').send({ ubicacion: 'Barra', idEmpleado: 1, metodoPagoPrevisto: 'efectivo', items: [{ idProducto, cantidad: 50 }] });
    expect(res.status).toBe(409);
    expect(res.body.error.mensaje).toBe('No hay existencia suficiente de "Gin tonic". Disponible: 10.');
    const agotado = await empleado.post('/api/v1/pedidos').send({ ubicacion: 'Barra', idEmpleado: 1, metodoPagoPrevisto: 'efectivo', items: [{ idProducto: 6, cantidad: 1 }] }); // semilla agotado
    expect(agotado.status).toBe(409);
  });

  test('HU-111 esc.3: obligatorios vacios -> 422', async () => {
    const res = await empleado.post('/api/v1/pedidos').send({ items: [] });
    expect(res.status).toBe(422);
    expect(res.body.error.detalles.map((d) => d.campo)).toEqual(expect.arrayContaining(['ubicacion', 'idEmpleado', 'metodoPagoPrevisto', 'items']));
  });
});

describe('HU-112 Consultar pedidos (FR-003)', () => {
  test('HU-112 esc.1-2: por numero, estado o ubicacion; detalle con productos e historial', async () => {
    const numero = (await empleado.get(`/api/v1/pedidos/${idPedido}`)).body.datos.numero;
    expect((await empleado.get(`/api/v1/pedidos?q=${numero}`)).body.datos.map((p) => p.id)).toEqual([idPedido]);
    expect((await empleado.get('/api/v1/pedidos?ubicacion=mesa 12&estado=pendiente_confirmacion')).body.datos.some((p) => p.id === idPedido)).toBe(true);
    const detalle = await empleado.get(`/api/v1/pedidos/${idPedido}`);
    expect(detalle.body.datos.items).toHaveLength(2);
    expect(detalle.body.datos.historial[0]).toMatchObject({ accion: 'crear' });
  });
});

describe('HU-113 Actualizar un pedido (FR-004, RN-32)', () => {
  test('HU-113 esc.1: en preparacion, agregar producto y cambiar cantidad recalcula el total', async () => {
    await empleado.patch(`/api/v1/pedidos/${idPedido}/estado`).send({ estado: 'en_preparacion' });
    const res = await empleado.put(`/api/v1/pedidos/${idPedido}`).send({ items: [{ idProducto, cantidad: 4 }, { idProducto: 5, cantidad: 2 }, { idServicio: 4, cantidad: 1 }] });
    expect(res.status).toBe(200);
    expect(res.body.datos.total).toBe(4 * 30000 + 2 * 6000 + 350000);
    expect(res.body.datos.historial[0].accion).toBe('actualizar');
  });

  test('HU-113 esc.2: entregado, pagado o cancelado no se modifica', async () => {
    expect((await empleado.put('/api/v1/pedidos/1').send({ ubicacion: 'Barra' })).status).toBe(409); // semilla entregado
    expect((await empleado.put('/api/v1/pedidos/4').send({ ubicacion: 'Barra' })).status).toBe(409); // cancelado
  });
});

describe('HU-115 Asociar un cliente (FR-007)', () => {
  test('HU-115 esc.1: por QR queda asociado', async () => {
    const res = await empleado.patch(`/api/v1/pedidos/${idPedido}/cliente`).send({ token: '0718293a4b5c6d7e8f90a1b2c3d4e5f6' }); // cliente 7 (el QR del 2 lo regenera ingresos.test)
    expect(res.status).toBe(200);
    expect(res.body.datos.cliente.id).toBe(7);
  });

  test('HU-115 esc.2: inactivo o inexistente -> impedido', async () => {
    expect((await empleado.patch(`/api/v1/pedidos/${idPedido}/cliente`).send({ idCliente: 5 })).status).toBe(409);
    expect((await empleado.patch(`/api/v1/pedidos/${idPedido}/cliente`).send({ idCliente: 9999 })).status).toBe(422);
  });

  test('RN-32: alcohol solo a mayores de edad', async () => {
    const nuevo = await empleado.post('/api/v1/clientes').send({ primerNombre: 'Sin', primerApellido: 'Fecha', numeroDocumento: '1099111222', fechaNacimiento: '1990-01-01', telefono: '3009991112', correo: 'sin.fecha@correo.local', idCategoria: 1, aceptaDatos: true });
    await db.ejecutar('UPDATE clientes SET fecha_nacimiento = NULL WHERE id_cliente = ?', [nuevo.body.datos.id]);
    const res = await empleado.post('/api/v1/pedidos').send({ ubicacion: 'Barra', idEmpleado: 1, idCliente: nuevo.body.datos.id, metodoPagoPrevisto: 'efectivo', items: [{ idProducto, cantidad: 1 }] });
    expect(res.status).toBe(409);
    expect(res.body.error.mensaje).toBe('No se venden productos con alcohol a menores de 18 años');
  });
});

describe('HU-114 Cambiar el estado de un pedido (FR-005, FR-006, RN-31)', () => {
  test('HU-114 esc.2: el Empleado no cancela un pedido en preparacion (solo Administrador)', async () => {
    const res = await empleado.patch(`/api/v1/pedidos/${idPedido}/estado`).send({ estado: 'cancelado' });
    expect(res.status).toBe(403);
    expect(res.body.error.mensaje).toBe('Solo el Administrador puede cancelar un pedido en preparacion');
  });

  test('HU-114 esc.1 / SC-002: entregado descuenta existencias con nota', async () => {
    const antes = await existencia(idProducto);
    const res = await empleado.patch(`/api/v1/pedidos/${idPedido}/estado`).send({ estado: 'entregado', nota: 'Entregado en mesa' });
    expect(res.status).toBe(200);
    expect(res.body.datos.estado).toBe('entregado');
    expect(res.body.datos.historial[0]).toMatchObject({ estadoNuevo: 'entregado', nota: 'Entregado en mesa' });
    expect(await existencia(idProducto)).toBe(antes - 4);
    expect((await empleado.patch(`/api/v1/pedidos/${idPedido}/estado`).send({ estado: 'pagado' })).body.error.mensaje).toBe('El pedido pasa a pagado al registrar su venta');
  });

  test('Caso limite: producto agotado mientras se arma -> al entregar 409 con la existencia', async () => {
    const res = await empleado.post('/api/v1/pedidos').send({ ubicacion: 'Barra', idEmpleado: 1, metodoPagoPrevisto: 'efectivo', items: [{ idProducto, cantidad: 6 }] });
    await admin.post(`/api/v1/productos/${idProducto}/ajustes`).send({ tipo: 'salida', cantidad: 3, motivo: 'Rotura' });
    await empleado.patch(`/api/v1/pedidos/${res.body.datos.id}/estado`).send({ estado: 'en_preparacion' });
    const entrega = await empleado.patch(`/api/v1/pedidos/${res.body.datos.id}/estado`).send({ estado: 'entregado' });
    expect(entrega.status).toBe(409);
    expect(entrega.body.error.mensaje).toMatch(/Existencia disponible: 3\.$/);
    expect((await admin.patch(`/api/v1/pedidos/${res.body.datos.id}/estado`).send({ estado: 'cancelado' })).status).toBe(200);
  });
});

describe('HU-116 Generar el reporte de pedidos (FR-008)', () => {
  test('HU-116 esc.1: por estado, total vendido, mas pedidos y tiempo promedio de entrega', async () => {
    const res = await empleado.get('/api/v1/reportes/pedidos');
    const d = res.body.datos;
    expect(Object.values(d.porEstado).reduce((s, n) => s + n, 0)).toBe(d.totalPedidos);
    expect(d.totalVendido).toBeGreaterThanOrEqual(24000);
    expect(d.productosMasPedidos[0]).toEqual(expect.objectContaining({ producto: expect.any(String), cantidad: expect.any(Number) }));
    expect(d.tiempoPromedioEntregaMinutos).toEqual(expect.any(Number));
  });
});

describe('HU-117 a HU-119 Pedidos del cliente (FR-009..FR-011)', () => {
  let idReserva;
  let idMio;

  test('HU-117 esc.2: sin reserva confirmada -> se le indica', async () => {
    const res = await cliente.post('/api/v1/clientes/me/pedidos').send({ idReserva: 1, metodoPagoPrevisto: 'tarjeta', items: [{ idProducto: 1, cantidad: 1 }] }); // reserva 1 pendiente
    expect(res.status).toBe(409);
    expect(res.body.error.mensaje).toBe('Necesita una reserva propia confirmada para hacer un pre-pedido');
  });

  test('HU-117 esc.1: con reserva confirmada -> pendiente de confirmacion y correo', async () => {
    const r = await cliente.post('/api/v1/clientes/me/reservas').send({ fecha: dia(55), horaInicio: '22:00', idEspacio: 2, numeroPersonas: 4 });
    idReserva = r.body.datos.id;
    await admin.patch(`/api/v1/reservas/${idReserva}/estado`).send({ estado: 'confirmada' });
    const espia = jest.spyOn(notificador, 'enviar').mockResolvedValue(true);
    const res = await cliente.post('/api/v1/clientes/me/pedidos').send({ idReserva, metodoPagoPrevisto: 'tarjeta', items: [{ idProducto: 1, cantidad: 2 }] });
    expect(res.status).toBe(201);
    expect(res.body.datos).toMatchObject({ estado: 'pendiente_confirmacion', origen: 'cliente', idReserva, ubicacion: 'Mesa 2' });
    expect(espia).toHaveBeenCalledWith(expect.objectContaining({ para: ['cliente@discoteca.local'] }));
    idMio = res.body.datos.id;
  });

  test('HU-118: Mis pedidos solo muestra los propios', async () => {
    const res = await cliente.get('/api/v1/clientes/me/pedidos');
    expect(res.body.datos.every((p) => p.cliente.id === 1)).toBe(true);
    expect(res.body.datos.some((p) => p.id === idMio)).toBe(true);
    expect((await cliente.get(`/api/v1/clientes/me/pedidos/${idPedido}`)).status).toBe(403);
  });

  test('HU-119 esc.1-2: modificar mientras esta pendiente; en preparacion ya no', async () => {
    const res = await cliente.put(`/api/v1/clientes/me/pedidos/${idMio}`).send({ items: [{ idProducto: 1, cantidad: 3 }], metodoPagoPrevisto: 'efectivo' });
    expect(res.status).toBe(200);
    expect(res.body.datos).toMatchObject({ total: 360000, metodoPagoPrevisto: 'efectivo' });
    await empleado.patch(`/api/v1/pedidos/${idMio}/estado`).send({ estado: 'en_preparacion' });
    const tarde = await cliente.put(`/api/v1/clientes/me/pedidos/${idMio}`).send({ metodoPagoPrevisto: 'tarjeta' });
    expect(tarde.body.error.mensaje).toBe('Su pedido ya esta en preparacion y no se puede modificar');
  });

  test('Caso limite: si se cancela la reserva, el pre-pedido se cancela', async () => {
    await admin.patch(`/api/v1/reservas/${idReserva}/estado`).send({ estado: 'cancelada' });
    expect((await empleado.get(`/api/v1/pedidos/${idMio}`)).body.datos.estado).toBe('cancelado');
  });
});
