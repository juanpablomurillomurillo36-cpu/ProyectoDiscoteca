/**
 * tests/puntos.test.js
 * Escenarios de aceptacion de la spec 019: HU-133 a HU-139 (RN-38, RN-39, SC-001).
 * Reglas semilla (TBD-07): 1 punto por cada $ 1.000 y 10 por ingreso.
 */

const { api, db, tokenDe } = require('./ayudantes');

let admin;
let empleado;
let cliente;
let idProducto; // sin regla propia: acumula por valor
let idWhisky; // con regla por producto
let idCliente;
let token;

function dia(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toLocaleDateString('en-CA');
}

const saldo = async (id) => Number((await db.obtenerUno('SELECT COALESCE(puntos_acumulados, 0) AS s FROM clientes WHERE id_cliente = ?', [id])).s);
const multiplicador = async (id) =>
  Number((await db.obtenerUno("SELECT n.multiplicador_puntos AS m FROM clientes_vip v INNER JOIN niveles_vip n ON n.id_nivel = v.id_nivel WHERE v.id_cliente = ? AND v.estado = 'activo' AND n.estado = 'activo' AND (v.fecha_fin IS NULL OR v.fecha_fin >= CURDATE())", [id]))?.m ?? 1);

async function nuevoCliente(documento, nombre) {
  const r = await db.ejecutar(
    `INSERT INTO clientes (id_categoria_cliente, tipo_documento, documento, primer_nombre, primer_apellido, fecha_nacimiento, email, es_vip, acepta_datos, acepta_promociones, estado, puntos_acumulados, fecha_creacion)
     VALUES (1, 'CC', ?, ?, 'Puntos', '1992-03-03', NULL, 0, 1, 0, 'activo', 0, NOW())`,
    [documento, nombre]
  );
  return r.insertId;
}

const vender = (datos) => empleado.post('/api/v1/ventas').send({ metodoPago: 'efectivo', ...datos });

beforeAll(async () => {
  admin = api(await tokenDe('admin@discoteca.local'));
  empleado = api(await tokenDe('empleado@discoteca.local'));
  cliente = api(await tokenDe('cliente@discoteca.local'));
  const p = await admin.post('/api/v1/productos').send({ codigo: 'PTS-1', nombre: 'Gin premium', tipo: 'licor', contieneAlcohol: true, precioVenta: 100000, stockMinimo: 1, stockMaximo: 100 });
  idProducto = p.body.datos.id;
  await admin.post(`/api/v1/productos/${idProducto}/existencia-inicial`).send({ cantidad: 60, fecha: dia(0) });
  const w = await admin.post('/api/v1/productos').send({ codigo: 'PTS-2', nombre: 'Botella de whisky', tipo: 'licor', contieneAlcohol: true, precioVenta: 250000, stockMinimo: 1, stockMaximo: 50 });
  idWhisky = w.body.datos.id;
  await admin.post(`/api/v1/productos/${idWhisky}/existencia-inicial`).send({ cantidad: 20, fecha: dia(0) });
  idCliente = await nuevoCliente('1066000001', 'Ana');
  token = (await empleado.post(`/api/v1/clientes/${idCliente}/qr`)).body.datos.token;
});

afterAll(() => db.cerrar());

describe('HU-133 Configurar las reglas de acumulacion (FR-001)', () => {
  test('HU-133 esc.1: reglas semilla de 1 punto por $ 1.000 y 10 por ingreso', async () => {
    const res = await admin.get('/api/v1/puntos/reglas?estado=activa');
    expect(res.status).toBe(200);
    expect(res.body.datos).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ tipo: 'por_valor', valorBase: 1000, puntos: 1, descripcion: '1 punto(s) por cada $ 1.000 de consumo' }),
        expect.objectContaining({ tipo: 'por_ingreso', puntos: 10 })
      ])
    );
  });

  test('HU-133 esc.2: regla por producto de 100 puntos para «Botella de whisky»', async () => {
    const res = await admin.post('/api/v1/puntos/reglas').send({ tipo: 'por_producto', idProducto: idWhisky, puntos: 100 });
    expect(res.status).toBe(201);
    expect(res.body.datos).toMatchObject({ tipo: 'por_producto', producto: { id: idWhisky, nombre: 'Botella de whisky' }, puntos: 100, estado: 'activa' });
  });

  test('HU-133: una sola regla activa por tipo; validaciones; solo el Administrador', async () => {
    expect((await admin.post('/api/v1/puntos/reglas').send({ tipo: 'por_valor', valorBase: 500, puntos: 1 })).status).toBe(409);
    expect((await admin.post('/api/v1/puntos/reglas').send({ tipo: 'por_producto', idProducto: idWhisky, puntos: 5 })).status).toBe(409);
    const inactiva = await admin.post('/api/v1/puntos/reglas').send({ tipo: 'por_valor', valorBase: 500, puntos: 1, estado: 'inactiva' });
    expect(inactiva.status).toBe(201);
    expect((await admin.put(`/api/v1/puntos/reglas/${inactiva.body.datos.id}`).send({ estado: 'activa' })).status).toBe(409);
    const mala = await admin.post('/api/v1/puntos/reglas').send({ tipo: 'por_valor', puntos: 0 });
    expect(mala.status).toBe(422);
    expect(mala.body.error.detalles.map((d) => d.campo)).toEqual(expect.arrayContaining(['valorBase', 'puntos']));
    expect((await admin.post('/api/v1/puntos/reglas').send({ tipo: 'por_producto', idProducto: 99999, puntos: 5 })).status).toBe(422);
    expect((await admin.put('/api/v1/puntos/reglas/2').send({ valorBase: 1000 })).status).toBe(422); // por_ingreso
    expect((await empleado.get('/api/v1/puntos/reglas')).status).toBe(403);
  });
});

describe('HU-134 Configurar las recompensas (FR-002, FR-003)', () => {
  test('HU-134 esc.1: «Entrada gratis VIP» por 500 puntos aparece en el perfil del cliente', async () => {
    const res = await admin.post('/api/v1/puntos/recompensas').send({ nombre: 'Entrada gratis VIP', tipo: 'entrada_gratis', puntosRequeridos: 500 });
    expect(res.status).toBe(201);
    expect(res.body.datos).toMatchObject({ nombre: 'Entrada gratis VIP', disponible: true, stock: null });
    const me = await cliente.get('/api/v1/clientes/me/puntos');
    expect(me.body.datos.recompensas.map((r) => r.nombre)).toContain('Entrada gratis VIP');
    expect(me.body.datos.recompensas.map((r) => r.nombre)).not.toContain('Gorra Ibiza'); // inactiva
  });

  test('HU-134: validaciones, coherencia por tipo, nombre duplicado y edicion', async () => {
    expect((await admin.post('/api/v1/puntos/recompensas').send({ nombre: 'Sin producto', tipo: 'producto_gratis', puntosRequeridos: 10 })).status).toBe(422);
    expect((await admin.post('/api/v1/puntos/recompensas').send({ nombre: 'Sin valor', tipo: 'descuento', puntosRequeridos: 10 })).status).toBe(422);
    expect((await admin.post('/api/v1/puntos/recompensas').send({ nombre: 'Entrada gratis', tipo: 'entrada_gratis', puntosRequeridos: 10 })).status).toBe(409);
    expect((await admin.post('/api/v1/puntos/recompensas').send({ nombre: 'X', tipo: 'otro', puntosRequeridos: -1 })).status).toBe(422);
    const r = await admin.post('/api/v1/puntos/recompensas').send({ nombre: 'Shot de cortesia', tipo: 'producto_gratis', idProducto, puntosRequeridos: 80, stock: 1 });
    const editada = await admin.put(`/api/v1/puntos/recompensas/${r.body.datos.id}`).send({ puntosRequeridos: 90, stock: 2 });
    expect(editada.body.datos).toMatchObject({ puntosRequeridos: 90, stock: 2, producto: { id: idProducto, nombre: 'Gin premium' } });
    expect((await empleado.post('/api/v1/puntos/recompensas').send({ nombre: 'E', tipo: 'entrada_gratis', puntosRequeridos: 1 })).status).toBe(403);
    expect((await empleado.get('/api/v1/puntos/recompensas?disponibles=true')).body.datos.every((x) => x.disponible)).toBe(true);
  });
});

describe('HU-136 Acumular puntos por consumo e ingreso (FR-005, FR-006, RN-38)', () => {
  test('HU-136 esc.1: venta pagada de $ 200.000 por QR -> 200 puntos, saldo al instante y comprobante con puntos y saldo', async () => {
    const antes = await saldo(idCliente);
    const res = await vender({ token, items: [{ idProducto, cantidad: 2 }] });
    expect(res.status).toBe(201);
    expect(res.body.datos.puntosOtorgados).toBe(200);
    expect(await saldo(idCliente)).toBe(antes + 200);
    const comp = await empleado.get(`/api/v1/ventas/${res.body.datos.id}/comprobante`);
    expect(comp.body.datos).toMatchObject({ total: 200000, puntosOtorgados: 200, saldoPuntos: antes + 200 });
  });

  test('HU-136 esc.1: cliente VIP -> multiplicador del nivel (Oro 1,5 en la semilla) sobre lo pagado', async () => {
    const m = await multiplicador(3);
    expect(m).toBeGreaterThan(1);
    const res = await vender({ idCliente: 3, items: [{ idProducto, cantidad: 2 }] });
    // Los puntos se calculan sobre el neto (despues del descuento VIP de consumo) y luego se multiplican.
    expect(res.body.datos.puntosOtorgados).toBe(Math.floor(Math.floor(res.body.datos.total / 1000) * m));
  });

  test('HU-133 esc.2: la regla por producto prevalece sobre la regla por valor', async () => {
    const res = await vender({ idCliente, items: [{ idProducto: idWhisky, cantidad: 1 }, { idProducto, cantidad: 1 }] });
    expect(res.body.datos.puntosOtorgados).toBe(100 + 100); // whisky: 100 por unidad; gin: $ 100.000 -> 100
  });

  test('consumidor final, pendiente y venta sin regla -> sin puntos hasta quedar pagada', async () => {
    expect((await vender({ items: [{ idProducto, cantidad: 1 }] })).body.datos.puntosOtorgados).toBe(0);
    const antes = await saldo(idCliente);
    const pendiente = await vender({ idCliente, estado: 'pendiente', items: [{ idProducto, cantidad: 1 }] });
    expect(await saldo(idCliente)).toBe(antes);
    const pagada = await empleado.patch(`/api/v1/ventas/${pendiente.body.datos.id}/estado`).send({ estado: 'pagada' });
    expect(pagada.body.datos.puntosOtorgados).toBe(100);
    expect(await saldo(idCliente)).toBe(antes + 100);
  });

  test('RN-38: anular la venta revierte sus puntos en la misma transaccion', async () => {
    const v = await vender({ idCliente, items: [{ idProducto, cantidad: 3 }] });
    const antes = await saldo(idCliente);
    await admin.patch(`/api/v1/ventas/${v.body.datos.id}/estado`).send({ estado: 'anulada', motivo: 'Prueba de reversion' });
    expect(await saldo(idCliente)).toBe(antes - 300);
    const [mov] = await db.ejecutar("SELECT tipo, puntos FROM movimientos_puntos WHERE id_venta = ? AND tipo = 'reversion'", [v.body.datos.id]);
    expect(mov).toEqual({ tipo: 'reversion', puntos: -300 });
  });

  test('HU-136 esc.2: el ingreso acumula 10 puntos una sola vez por noche', async () => {
    const otro = await nuevoCliente('1066000002', 'Bruno');
    const antes = await saldo(otro);
    const entrada = await empleado.post('/api/v1/ingresos').send({ idCliente: otro, puerta: 'Principal' });
    expect(entrada.status).toBe(201);
    expect(await saldo(otro)).toBe(antes + 10);
    await empleado.post('/api/v1/ingresos/salidas').send({ idCliente: otro });
    // Fuera de la ventana de doble lectura (10 s): se corren 10 minutos atras sus lecturas (la noche no cambia).
    await db.ejecutar('UPDATE ingresos SET fecha = DATE(TIMESTAMP(fecha, hora) - INTERVAL 10 MINUTE), hora = TIME(TIMESTAMP(fecha, hora) - INTERVAL 10 MINUTE) WHERE id_cliente = ?', [otro]);
    await empleado.post('/api/v1/ingresos').send({ idCliente: otro, puerta: 'Principal' });
    expect(await saldo(otro)).toBe(antes + 10);
  });
});

describe('HU-135 Consultar el saldo de puntos de un cliente (FR-004)', () => {
  test('HU-135 esc.1: por id, nombre, documento o QR, con saldo, ultima actualizacion e historial', async () => {
    const res = await empleado.get(`/api/v1/puntos/clientes/${idCliente}`);
    expect(res.status).toBe(200);
    expect(res.body.datos).toMatchObject({ cliente: { id: idCliente, nombreCompleto: 'Ana Puntos' }, saldo: await saldo(idCliente), vip: { esVip: false, multiplicadorPuntos: 1 } });
    expect(res.body.datos.ultimaActualizacion).toMatch(/T/);
    expect(res.body.datos.ultimosMovimientos[0]).toHaveProperty('saldoResultante');
    const porDoc = await empleado.get('/api/v1/puntos/clientes?q=1066000001');
    expect(porDoc.body.datos.map((c) => c.id)).toEqual([idCliente]);
    expect(porDoc.body.datos[0].numeroDocumento).toBe('****0001');
    expect((await empleado.get(`/api/v1/puntos/clientes?token=${token}`)).body.datos[0].id).toBe(idCliente);
    expect((await empleado.get('/api/v1/puntos/clientes?q=Ana Puntos')).body.datos.map((c) => c.id)).toContain(idCliente);
    const hist = await empleado.get(`/api/v1/puntos/clientes/${idCliente}/movimientos?tipo=acumulacion&limit=50`);
    expect(hist.body.datos.length).toBeGreaterThanOrEqual(3);
    expect(hist.body.datos.every((m) => m.tipo === 'acumulacion' && m.puntos > 0)).toBe(true);
    expect(hist.body.datos[0].venta.numeroComprobante).toMatch(/^V-\d{6}$/);
  });

  test('HU-135 esc.2: cliente inexistente -> «Cliente no encontrado»', async () => {
    const res = await empleado.get('/api/v1/puntos/clientes/999999');
    expect(res.status).toBe(404);
    expect(res.body.error.mensaje).toBe('Cliente no encontrado');
    const vacio = await empleado.get('/api/v1/puntos/clientes?q=Nadie Existe Asi');
    expect(vacio.body.mensaje).toBe('Cliente no encontrado');
    expect((await empleado.get('/api/v1/puntos/clientes')).status).toBe(422);
    expect((await cliente.get(`/api/v1/puntos/clientes/${idCliente}`)).status).toBe(403);
  });
});

describe('HU-137 Canjear puntos (FR-007, FR-008, RN-39)', () => {
  let conPuntos;
  let tokenConPuntos;

  beforeAll(async () => {
    conPuntos = await nuevoCliente('1066000003', 'Carla');
    tokenConPuntos = (await empleado.post(`/api/v1/clientes/${conPuntos}/qr`)).body.datos.token;
    // $ 600.000 + $ 48.000 + $ 12.000 -> 660 puntos (el escenario de la spec usa 650; aqui 660 -> 160)
    await vender({ idCliente: conPuntos, items: [{ idProducto, cantidad: 6 }, { idProducto: 5, cantidad: 8 }, { idProducto: 2, cantidad: 1 }] });
  });

  test('HU-137 esc.1: 660 puntos por QR, «Entrada gratis» (500) -> descuenta, historial y comprobante con el nuevo saldo', async () => {
    const antes = await saldo(conPuntos);
    expect(antes).toBe(660);
    const res = await empleado.post('/api/v1/puntos/canjes').send({ token: tokenConPuntos, idRecompensa: 1 });
    expect(res.status).toBe(201);
    expect(res.body.mensaje).toBe('Canje realizado correctamente');
    expect(res.body.datos).toMatchObject({ recompensa: { id: 1, nombre: 'Entrada gratis' }, puntosCanjeados: 500, saldoAnterior: 660, saldoNuevo: 160, cliente: { id: conPuntos } });
    expect(res.body.datos.numeroComprobante).toMatch(/^C-\d{6}$/);
    expect(await saldo(conPuntos)).toBe(160);
    const [m] = await db.ejecutar("SELECT tipo, puntos, id_recompensa FROM movimientos_puntos WHERE id_cliente = ? AND tipo = 'canje'", [conPuntos]);
    expect(m).toEqual({ tipo: 'canje', puntos: -500, id_recompensa: 1 });
    const [b] = await db.ejecutar("SELECT accion FROM bitacora WHERE modulo = 'programa_puntos' AND accion = 'canjear' AND entidad = 'recompensa' AND id_entidad = 1 ORDER BY id_bitacora DESC LIMIT 1");
    expect(b.accion).toBe('canjear');
  });

  test('HU-137 esc.2: puntos insuficientes, recompensa no disponible o cliente no encontrado -> error especifico', async () => {
    const pocos = await empleado.post('/api/v1/puntos/canjes').send({ idCliente: conPuntos, idRecompensa: 1 });
    expect(pocos.status).toBe(409);
    expect(pocos.body.error.mensaje).toBe('Puntos insuficientes: tiene 160 y se necesitan 500');
    const agotada = await empleado.post('/api/v1/puntos/canjes').send({ idCliente: 6, idRecompensa: 4 });
    expect(agotada.status).toBe(409);
    expect(agotada.body.error.mensaje).toBe('La recompensa "Botella de aguardiente" no esta disponible (inactiva o agotada)');
    expect((await empleado.post('/api/v1/puntos/canjes').send({ idCliente: 6, idRecompensa: 5 })).status).toBe(409); // inactiva
    const fantasma = await empleado.post('/api/v1/puntos/canjes').send({ idCliente: 999999, idRecompensa: 1 });
    expect(fantasma.status).toBe(404);
    expect(fantasma.body.error.mensaje).toBe('Cliente no encontrado');
    expect((await empleado.post('/api/v1/puntos/canjes').send({ token: 'f'.repeat(32), idRecompensa: 1 })).status).toBe(404);
    expect((await empleado.post('/api/v1/puntos/canjes').send({ idCliente: conPuntos, idRecompensa: 99999 })).status).toBe(404);
    expect((await empleado.post('/api/v1/puntos/canjes').send({ idRecompensa: 'x' })).status).toBe(422);
    expect((await cliente.post('/api/v1/puntos/canjes').send({ idCliente: 1, idRecompensa: 1 })).status).toBe(403);
    expect(await saldo(conPuntos)).toBe(160);
  });

  test('HU-134 esc.2 / stock: al canjear se descuenta; agotada -> no disponible', async () => {
    const r = await admin.post('/api/v1/puntos/recompensas').send({ nombre: 'Llavero unico', tipo: 'producto_gratis', idProducto, puntosRequeridos: 50, stock: 1 });
    expect((await empleado.post('/api/v1/puntos/canjes').send({ idCliente: conPuntos, idRecompensa: r.body.datos.id })).status).toBe(201);
    expect((await admin.get(`/api/v1/puntos/recompensas/${r.body.datos.id}`)).body.datos).toMatchObject({ stock: 0, disponible: false });
    expect((await empleado.post('/api/v1/puntos/canjes').send({ idCliente: conPuntos, idRecompensa: r.body.datos.id })).status).toBe(409);
  });

  test('caso limite: dos canjes simultaneos del mismo cliente -> el segundo recibe 409 (nunca saldo negativo)', async () => {
    const doble = await nuevoCliente('1066000004', 'Dario');
    await vender({ idCliente: doble, items: [{ idProducto, cantidad: 6 }] }); // 600
    const [a, b] = await Promise.all([
      empleado.post('/api/v1/puntos/canjes').send({ idCliente: doble, idRecompensa: 3 }),
      empleado.post('/api/v1/puntos/canjes').send({ idCliente: doble, idRecompensa: 3 })
    ]);
    expect([a.status, b.status].sort()).toEqual([201, 409]);
    expect(await saldo(doble)).toBe(200);
  });

  test('RN-38 + RN-39: anular una venta cuyos puntos ya se canjearon revierte solo lo que alcanza el saldo', async () => {
    const parcial = await nuevoCliente('1066000005', 'Elena');
    const v = await vender({ idCliente: parcial, items: [{ idProducto, cantidad: 5 }] }); // 500
    await empleado.post('/api/v1/puntos/canjes').send({ idCliente: parcial, idRecompensa: 3 }); // -400 -> 100
    await admin.patch(`/api/v1/ventas/${v.body.datos.id}/estado`).send({ estado: 'anulada', motivo: 'Devolucion' });
    expect(await saldo(parcial)).toBe(0);
    const [rev] = await db.ejecutar("SELECT puntos, descripcion FROM movimientos_puntos WHERE id_venta = ? AND tipo = 'reversion'", [v.body.datos.id]);
    expect(rev.puntos).toBe(-100);
    expect(rev.descripcion).toMatch(/se revierten 100 de 500/);
  });
});

describe('HU-138 Generar el reporte del programa de puntos (FR-009)', () => {
  test('HU-138 esc.1: acumulados, canjeados por recompensa y actividad diaria', async () => {
    const hoy = dia(0);
    const res = await admin.get(`/api/v1/reportes/puntos?desde=${hoy}&hasta=${hoy}`);
    expect(res.status).toBe(200);
    const d = res.body.datos;
    expect(d.puntosAcumulados).toBeGreaterThan(0);
    expect(d.puntosCanjeados).toBeGreaterThanOrEqual(500 + 50 + 400 + 400);
    expect(d.canjeadosPorRecompensa.find((r) => r.recompensa === 'Entrada gratis').puntos).toBeGreaterThanOrEqual(500);
    expect(d.actividadDiaria.map((x) => x.fecha)).toContain(hoy);
    expect(d.clientesQueMasAcumularon.length).toBeGreaterThan(0);
  });

  test('HU-138: formato no JSON o rango invalido -> 422; el Empleado no ve el reporte', async () => {
    expect((await admin.get('/api/v1/reportes/puntos?formato=csv')).status).toBe(422);
    expect((await admin.get(`/api/v1/reportes/puntos?desde=${dia(1)}&hasta=${dia(0)}`)).status).toBe(422);
    expect((await empleado.get('/api/v1/reportes/puntos')).status).toBe(403);
  });
});

describe('HU-139 Consultar mis puntos y recompensas (FR-010)', () => {
  test('HU-139 esc.1: saldo, movimientos y recompensas activas marcando cuales alcanzo', async () => {
    const res = await cliente.get('/api/v1/clientes/me/puntos');
    expect(res.status).toBe(200);
    const d = res.body.datos;
    expect(d.saldo).toBe(await saldo(1));
    expect(d.movimientos[0]).toHaveProperty('tipo');
    for (const r of d.recompensas) {
      expect(r.estado).toBe('activa');
      expect(r.alcanzable).toBe(r.disponible && d.saldo >= r.puntosRequeridos);
    }
    expect(d.recompensas.find((r) => r.nombre === 'Botella de aguardiente')).toMatchObject({ disponible: false, alcanzable: false });
    expect((await empleado.get('/api/v1/clientes/me/puntos')).status).toBe(403);
  });
});

describe('SC-001 El saldo de cada cliente es la suma de sus movimientos', () => {
  test('ningun cliente tiene saldo distinto de su kardex', async () => {
    const descuadrados = await db.ejecutar(
      `SELECT c.id_cliente, COALESCE(c.puntos_acumulados, 0) AS saldo, COALESCE(SUM(m.puntos), 0) AS kardex
       FROM clientes c LEFT JOIN movimientos_puntos m ON m.id_cliente = c.id_cliente
       GROUP BY c.id_cliente, c.puntos_acumulados HAVING saldo <> kardex`
    );
    expect(descuadrados).toEqual([]);
  });
});
