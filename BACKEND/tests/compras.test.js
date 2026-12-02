/**
 * tests/compras.test.js
 * Escenarios de aceptacion de la spec 006: HU-33 a HU-37 (RN-10, RN-11).
 */

const { api, db, tokenDe } = require('./ayudantes');

let admin;
let empleado;
let idProveedor;
let productoA;
let productoB;
let idCompra;

const hoy = () => new Date().toLocaleDateString('en-CA');
const manana = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toLocaleDateString('en-CA');
};

async function crearProducto(codigo, existencia) {
  const res = await admin.post('/api/v1/productos').send({ codigo, nombre: `Producto ${codigo}`, tipo: 'licor', precioVenta: 90000, stockMinimo: 2, stockMaximo: 20 });
  await admin.post(`/api/v1/productos/${res.body.datos.id}/existencia-inicial`).send({ cantidad: existencia, fecha: hoy() });
  return res.body.datos.id;
}

const compraValida = (extra = {}) => ({
  fechaCompra: hoy(),
  idProveedor,
  descripcion: 'Pedido semanal de licores',
  productos: [
    { idProducto: productoA, cantidad: 12, costoUnitario: 60000 },
    { idProducto: productoB, cantidad: 6, costoUnitario: 85000.5 }
  ],
  ...extra
});

beforeAll(async () => {
  admin = api(await tokenDe('admin@discoteca.local'));
  empleado = api(await tokenDe('empleado@discoteca.local'));
  const prov = await admin.post('/api/v1/proveedores').send({
    tipoDocumento: 'NIT',
    numeroDocumento: '902555444-3',
    razonSocial: 'Licorera del Sur SAS',
    direccion: 'Cl 40 Sur # 30-20',
    nombreContacto: 'Ana Ruiz',
    telefono: '3001239876',
    correo: 'ventas@licoreradelsur.local',
    tipoProducto: 'licores'
  });
  idProveedor = prov.body.datos.id;
  productoA = await crearProducto('COM-A', 10);
  productoB = await crearProducto('COM-B', 4);
});

afterAll(() => db.cerrar());

describe('HU-33 Registrar una compra (FR-001, FR-002)', () => {
  test('HU-33 esc.1: queda pendiente con numero consecutivo y total calculado', async () => {
    const res = await empleado.post('/api/v1/compras').send(compraValida());
    expect(res.status).toBe(201);
    expect(res.body.mensaje).toBe('Compra registrada correctamente');
    const c = res.body.datos;
    expect(c).toMatchObject({ estado: 'pendiente', fechaCompra: hoy(), total: 1230003, estadosSiguientes: ['aprobada', 'anulada'] });
    expect(c.numero).toBe(`C-${String(c.id).padStart(6, '0')}`);
    expect(c.productos).toHaveLength(2);
    expect(c.productos[1]).toMatchObject({ cantidad: 6, costoUnitario: 85000.5, subtotal: 510003 });
    idCompra = c.id;

    // No toca existencias mientras no se reciba.
    expect((await admin.get(`/api/v1/productos/${productoA}`)).body.datos.existencia).toBe(10);
  });

  test('HU-33 esc.2: la factura en PDF queda asociada', async () => {
    const res = await empleado.post(`/api/v1/compras/${idCompra}/adjuntos`).send({
      url: 'https://archivos.discoteca.local/compras/factura-001.pdf',
      nombreArchivo: 'factura-001.pdf',
      tamanoBytes: 180000
    });
    expect(res.status).toBe(201);
    const detalle = await empleado.get(`/api/v1/compras/${idCompra}`);
    expect(detalle.body.datos.adjuntos).toEqual([expect.objectContaining({ nombreArchivo: 'factura-001.pdf', formato: 'pdf' })]);

    const grande = await empleado.post(`/api/v1/compras/${idCompra}/adjuntos`).send({ url: 'https://x.local/f.png', nombreArchivo: 'f.png', tamanoBytes: 6e6 });
    expect(grande.status).toBe(422);
  });

  test('HU-33 esc.3: obligatorios vacios, sin productos o cantidades no enteras -> 422', async () => {
    const vacio = await empleado.post('/api/v1/compras').send({ descripcion: '' });
    expect(vacio.status).toBe(422);
    expect(vacio.body.error.detalles.map((d) => d.campo)).toEqual(expect.arrayContaining(['fechaCompra', 'idProveedor', 'descripcion', 'productos']));

    const sinProductos = await empleado.post('/api/v1/compras').send(compraValida({ productos: [] }));
    expect(sinProductos.body.error.detalles).toContainEqual({ campo: 'productos', mensaje: 'La compra necesita al menos un producto' });

    const decimal = await empleado.post('/api/v1/compras').send(compraValida({ productos: [{ idProducto: productoA, cantidad: 1.5, costoUnitario: 10 }] }));
    expect(decimal.body.error.detalles[0].campo).toBe('productos[0].cantidad');

    const futura = await empleado.post('/api/v1/compras').send(compraValida({ fechaCompra: manana() }));
    expect(futura.body.error.detalles).toContainEqual({ campo: 'fechaCompra', mensaje: 'La fecha de compra no puede ser futura' });

    const repetido = await empleado.post('/api/v1/compras').send(
      compraValida({ productos: [{ idProducto: productoA, cantidad: 1, costoUnitario: 1 }, { idProducto: productoA, cantidad: 2, costoUnitario: 1 }] })
    );
    expect(repetido.status).toBe(422);
  });

  test('FR-006 de la 004 / RN-07: proveedor suspendido o inactivo -> 409', async () => {
    const res = await empleado.post('/api/v1/compras').send(compraValida({ idProveedor: 4 })); // semilla: suspendido
    expect(res.status).toBe(409);
    expect(res.body.error.mensaje).toBe('El proveedor esta inactivo o suspendido y no puede recibir compras nuevas');
  });
});

describe('HU-34 Consultar compras (FR-003)', () => {
  test('HU-34 esc.1: por proveedor, numero o descripcion, paginada', async () => {
    const porProveedor = await empleado.get(`/api/v1/compras?proveedor=${idProveedor}`);
    expect(porProveedor.body.datos.map((c) => c.id)).toEqual([idCompra]);
    expect(porProveedor.body.datos[0]).toEqual(expect.objectContaining({ numero: expect.any(String), fechaCompra: hoy(), proveedor: { id: idProveedor, razonSocial: 'Licorera del Sur SAS' } }));

    const porDescripcion = await empleado.get('/api/v1/compras?q=semanal de licores');
    expect(porDescripcion.body.datos.some((c) => c.id === idCompra)).toBe(true);

    const porFecha = await empleado.get(`/api/v1/compras?desde=${hoy()}&hasta=${hoy()}&estado=pendiente&limit=2`);
    expect(porFecha.body.meta.limite).toBe(2);
  });

  test('HU-34 esc.2-3: detalle con productos, adjuntos e historial; sin coincidencias -> mensaje', async () => {
    const detalle = await empleado.get(`/api/v1/compras/${idCompra}`);
    expect(detalle.body.datos).toHaveProperty('historialEstados', []);
    const nada = await empleado.get('/api/v1/compras?q=no-existe-xyz');
    expect(nada.body.mensaje).toBe('No se encontraron compras con esos criterios');
    expect((await empleado.get('/api/v1/compras/99999')).status).toBe(404);
  });
});

describe('HU-35 Actualizar una compra (FR-004, FR-005, RN-11)', () => {
  test('HU-35 esc.1: cambiar producto y cantidad recalcula el total y queda registrado', async () => {
    const res = await empleado.put(`/api/v1/compras/${idCompra}`).send({ productos: [{ idProducto: productoA, cantidad: 10, costoUnitario: 60000 }] });
    expect(res.status).toBe(200);
    expect(res.body.mensaje).toBe('Compra actualizada correctamente');
    expect(res.body.datos.total).toBe(600000);
    const registro = await db.obtenerUno("SELECT * FROM bitacora WHERE entidad = 'compra' AND id_entidad = ? AND accion = 'actualizar'", [idCompra]);
    expect(registro.valor_anterior.total).toBe(1230003);
    expect(registro.valor_nuevo.total).toBe(600000);
  });

  test('HU-35 esc.2: el Empleado no cambia la fecha; el Administrador si, mientras este pendiente', async () => {
    const ayer = new Date(Date.now() - 86400000).toLocaleDateString('en-CA');
    const empleadoFecha = await empleado.put(`/api/v1/compras/${idCompra}`).send({ fechaCompra: ayer });
    expect(empleadoFecha.status).toBe(403);
    expect(empleadoFecha.body.error.mensaje).toBe('Solo el Administrador puede cambiar la fecha de la compra');

    const adminFecha = await admin.put(`/api/v1/compras/${idCompra}`).send({ fechaCompra: ayer });
    expect(adminFecha.status).toBe(200);
    expect(adminFecha.body.datos.fechaCompra).toBe(ayer);
  });

  test('HU-35 esc.3: compra pagada, recibida o anulada no se edita', async () => {
    const res = await empleado.put('/api/v1/compras/3').send({ descripcion: 'Cambio' }); // semilla: pagada
    expect(res.status).toBe(409);
    expect(res.body.error.mensaje).toMatch(/^Una compra pagada no se puede editar/);
  });
});

describe('HU-36 Cambiar el estado de una compra (FR-006, FR-007, RN-10)', () => {
  test('HU-36 esc.2: pendiente no pasa directo a recibida (solo estados validos)', async () => {
    const res = await empleado.patch(`/api/v1/compras/${idCompra}/estado`).send({ estado: 'recibida', comentario: 'Llego' });
    expect(res.status).toBe(409);
    expect(res.body.error.mensaje).toBe('Una compra pendiente no puede pasar a recibida. Estados validos: aprobada, anulada.');
  });

  test('HU-36 esc.1: pagada -> recibida suma existencias, recalcula costo y deja historial con comentario', async () => {
    const id = (await empleado.post('/api/v1/compras').send(compraValida())).body.datos.id;
    for (const estado of ['aprobada', 'pagada']) {
      expect((await empleado.patch(`/api/v1/compras/${id}/estado`).send({ estado, comentario: `Paso a ${estado}` })).status).toBe(200);
    }
    const antesB = (await admin.get(`/api/v1/productos/${productoB}`)).body.datos;

    const res = await empleado.patch(`/api/v1/compras/${id}/estado`).send({ estado: 'recibida', comentario: 'Mercancia completa' });
    expect(res.status).toBe(200);
    expect(res.body.datos.estado).toBe('recibida');
    expect(res.body.datos.historialEstados[0]).toMatchObject({ estadoAnterior: 'pagada', estadoNuevo: 'recibida', comentario: 'Mercancia completa' });
    expect(res.body.datos.historialEstados).toHaveLength(3);

    const a = (await admin.get(`/api/v1/productos/${productoA}`)).body.datos;
    const b = (await admin.get(`/api/v1/productos/${productoB}`)).body.datos;
    expect(a.existencia).toBe(22); // 10 + 12 (SC-001); por encima del maximo 20 se acepta (caso limite de la 005)
    expect(b.existencia).toBe(antesB.existencia + 6);
    expect(a.costoPromedio).toBe(60000); // sin costo previo toma el de la compra
  });

  test('FR-007: costo promedio ponderado con costo previo conocido', async () => {
    // Producto 3 (semilla): costo 90000. Se recibe una compra de 10 a 100000.
    const antes = (await admin.get('/api/v1/productos/3')).body.datos;
    const id = (
      await empleado.post('/api/v1/compras').send(compraValida({ productos: [{ idProducto: 3, cantidad: 10, costoUnitario: 100000 }] }))
    ).body.datos.id;
    for (const estado of ['aprobada', 'pagada', 'recibida']) {
      await empleado.patch(`/api/v1/compras/${id}/estado`).send({ estado, comentario: 'Flujo' });
    }
    const despues = (await admin.get('/api/v1/productos/3')).body.datos;
    const esperado = Math.round(((antes.existencia * 90000 + 10 * 100000) / (antes.existencia + 10)) * 100) / 100;
    expect(despues.costoPromedio).toBe(esperado);
    expect(despues.existencia).toBe(antes.existencia + 10);
  });

  test('HU-36 esc.3: anular una pendiente no afecta existencias; anular una recibida se rechaza', async () => {
    const id = (await empleado.post('/api/v1/compras').send(compraValida())).body.datos.id;
    const antes = (await admin.get(`/api/v1/productos/${productoA}`)).body.datos.existencia;
    const anulada = await empleado.patch(`/api/v1/compras/${id}/estado`).send({ estado: 'anulada', comentario: 'Proveedor sin stock' });
    expect(anulada.body.datos.estado).toBe('anulada');
    expect((await admin.get(`/api/v1/productos/${productoA}`)).body.datos.existencia).toBe(antes);

    const recibida = await db.obtenerUno("SELECT id_compra FROM compras WHERE estado = 'recibida' LIMIT 1");
    const res = await empleado.patch(`/api/v1/compras/${recibida.id_compra}/estado`).send({ estado: 'anulada', comentario: 'Error' });
    expect(res.status).toBe(409);
    expect(res.body.error.mensaje).toBe('Una compra recibida no se puede anular; corrija las existencias con un ajuste.');

    const sinComentario = await empleado.patch(`/api/v1/compras/${idCompra}/estado`).send({ estado: 'aprobada' });
    expect(sinComentario.status).toBe(422);
  });
});

describe('HU-37 Generar el reporte de compras (FR-008)', () => {
  test('HU-37 esc.1: periodo mensual y proveedor -> total comprado, numero de compras y detalle', async () => {
    const res = await empleado.get(`/api/v1/reportes/compras?periodo=mensual&proveedor=${idProveedor}`);
    expect(res.status).toBe(200);
    const d = res.body.datos;
    // Del proveedor: la de HU-35 (600000) y la recibida de HU-36 (1230003); la anulada no cuenta.
    // (La de FR-007 tambien es de este proveedor: 10 x 100000.)
    expect(d.numeroCompras).toBe(3);
    expect(d.totalComprado).toBe(600000 + 1230003 + 1000000);
    expect(d.porPeriodo.reduce((s, p) => s + p.total, 0)).toBe(d.totalComprado);
    expect(d.porPeriodo.every((p) => /^\d{4}-\d{2}$/.test(p.periodo))).toBe(true);
    expect(d.compras.every((c) => c.proveedor.id === idProveedor)).toBe(true);
  });

  test('HU-37: periodo invalido -> 422', async () => {
    expect((await empleado.get('/api/v1/reportes/compras?periodo=quincenal')).status).toBe(422);
  });
});
