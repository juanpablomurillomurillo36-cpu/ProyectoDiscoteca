/**
 * tests/productos.test.js
 * Escenarios de aceptacion de la spec 005: HU-25 a HU-32 (RN-08, RN-09).
 */

const { api, db, tokenDe } = require('./ayudantes');
const notificador = require('../src/utils/notificador');
const configAlertasStockService = require('../src/services/configAlertasStock.service');

let admin;
let empleado;
let idAguardiente;

const hoy = () => new Date().toLocaleDateString('en-CA');

beforeAll(async () => {
  admin = api(await tokenDe('admin@discoteca.local'));
  empleado = api(await tokenDe('empleado@discoteca.local'));
});

afterEach(() => jest.restoreAllMocks());
afterAll(() => db.cerrar());

async function crearProducto(codigo, extra = {}) {
  const res = await admin.post('/api/v1/productos').send({
    codigo,
    nombre: `Producto ${codigo}`,
    tipo: 'licor',
    precioVenta: 50000,
    stockMinimo: 2,
    stockMaximo: 20,
    ...extra
  });
  return res.body.datos.id;
}

describe('HU-25 Registrar un producto (FR-001)', () => {
  test('HU-25 esc.1: Aguardiente 750 ml queda activo con existencia 0', async () => {
    const res = await admin.post('/api/v1/productos').send({
      codigo: 'lic-100',
      nombre: 'Aguardiente 750 ml',
      tipo: 'licor',
      unidad: 'botella',
      precioVenta: 120000,
      contieneAlcohol: true,
      stockMinimo: 6,
      stockMaximo: 48
    });
    expect(res.status).toBe(201);
    expect(res.body.mensaje).toBe('Producto registrado correctamente');
    expect(res.body.datos).toMatchObject({ codigo: 'LIC-100', estado: 'activo', existencia: 0, stockMinimo: 6, stockMaximo: 48, precioVenta: 120000 });
    idAguardiente = res.body.datos.id;
  });

  test('HU-25 esc.2: codigo repetido -> 409; minimo >= maximo -> 422', async () => {
    const dup = await admin.post('/api/v1/productos').send({ codigo: 'LIC-100', nombre: 'Otro', tipo: 'licor', precioVenta: 1, stockMinimo: 1, stockMaximo: 2 });
    expect(dup.status).toBe(409);
    expect(dup.body.error.mensaje).toBe('Ya existe un producto con ese codigo');

    const limites = await admin.post('/api/v1/productos').send({ codigo: 'LIC-101', nombre: 'Otro', tipo: 'licor', precioVenta: 1, stockMinimo: 10, stockMaximo: 10 });
    expect(limites.status).toBe(422);
    expect(limites.body.error.detalles).toContainEqual({ campo: 'stockMinimo', mensaje: 'El stock minimo debe ser menor que el stock maximo' });
  });

  test('HU-25 validaciones: precio > 0, tipo valido, nombre 3-100', async () => {
    const res = await admin.post('/api/v1/productos').send({ codigo: 'X-1', nombre: 'AB', tipo: 'vino', precioVenta: 0, stockMinimo: 0, stockMaximo: 5 });
    expect(res.body.error.detalles.map((d) => d.campo).sort()).toEqual(['nombre', 'precioVenta', 'tipo']);
  });

  test('HU-25: actualizar datos del producto', async () => {
    const res = await admin.put(`/api/v1/productos/${idAguardiente}`).send({ precioVenta: 125000 });
    expect(res.status).toBe(200);
    expect(res.body.datos.precioVenta).toBe(125000);
  });
});

describe('HU-26 Registrar las existencias iniciales (FR-002)', () => {
  test('HU-26 esc.1: cantidad inicial 24 -> existencia 24 con movimiento «inicial»', async () => {
    const res = await empleado.post(`/api/v1/productos/${idAguardiente}/existencia-inicial`).send({ cantidad: 24, fecha: hoy() });
    expect(res.status).toBe(201);
    expect(res.body.mensaje).toBe('Existencia inicial registrada correctamente');
    expect(res.body.datos.producto.existencia).toBe(24);
    expect(res.body.datos.movimiento).toMatchObject({ tipo: 'inicial', cantidad: 24, stockResultante: 24, fechaReferencia: hoy() });
  });

  test('HU-26 esc.2: producto inexistente -> 404; cantidad negativa o decimal -> 422', async () => {
    expect((await empleado.post('/api/v1/productos/99999/existencia-inicial').send({ cantidad: 5, fecha: hoy() })).status).toBe(404);
    expect((await empleado.post(`/api/v1/productos/${idAguardiente}/existencia-inicial`).send({ cantidad: -1, fecha: hoy() })).status).toBe(422);
    expect((await empleado.post(`/api/v1/productos/${idAguardiente}/existencia-inicial`).send({ cantidad: 2.5, fecha: hoy() })).status).toBe(422);
  });

  test('HU-26 esc.3: ya tiene existencias iniciales -> se remite a Ajustar existencias (409)', async () => {
    const res = await empleado.post(`/api/v1/productos/${idAguardiente}/existencia-inicial`).send({ cantidad: 5, fecha: hoy() });
    expect(res.status).toBe(409);
    expect(res.body.error.mensaje).toBe('El producto ya tiene existencias iniciales. Use Ajustar existencias.');
  });
});

describe('HU-27 Consultar existencias (FR-003)', () => {
  test('HU-27 esc.1: por id o nombre con existencia, limites, estado y nivel de color', async () => {
    const res = await empleado.get('/api/v1/productos?q=aguardiente 750');
    expect(res.status).toBe(200);
    const encontrado = res.body.datos.find((p) => p.id === idAguardiente);
    expect(encontrado).toMatchObject({ existencia: 24, stockMinimo: 6, stockMaximo: 48, estado: 'activo', nivel: 'verde' });

    const porId = await empleado.get(`/api/v1/productos?q=${idAguardiente}`);
    expect(porId.body.datos.some((p) => p.id === idAguardiente)).toBe(true);
  });

  test('HU-27: niveles rojo (<= minimo), amarillo (cerca) y verde', async () => {
    const id = await crearProducto('NIV-1', { stockMinimo: 10, stockMaximo: 60 }); // margen amarillo = 10
    await admin.post(`/api/v1/productos/${id}/existencia-inicial`).send({ cantidad: 15, fecha: hoy() });
    expect((await admin.get(`/api/v1/productos/${id}`)).body.datos.nivel).toBe('amarillo');

    const rojos = await admin.get('/api/v1/productos?nivel=rojo&limit=100');
    expect(rojos.body.datos.every((p) => p.nivel === 'rojo')).toBe(true);
    const amarillos = await admin.get('/api/v1/productos?nivel=amarillo&limit=100');
    expect(amarillos.body.datos.map((p) => p.id)).toContain(id);
  });

  test('HU-27 esc.2: filtro por tipo y orden por existencia', async () => {
    const res = await empleado.get('/api/v1/productos?tipo=licor&sort=-existencia&limit=100');
    expect(res.body.datos.every((p) => p.tipo === 'licor')).toBe(true);
    const existencias = res.body.datos.map((p) => p.existencia);
    expect(existencias).toEqual([...existencias].sort((a, b) => b - a));
    expect((await empleado.get('/api/v1/productos?sort=precio')).status).toBe(422);
  });
});

describe('HU-28 Ajustar existencias (FR-004, FR-005, RN-08)', () => {
  let idAjuste;

  beforeAll(async () => {
    idAjuste = await crearProducto('AJU-1', { stockMinimo: 2, stockMaximo: 12 });
    await admin.post(`/api/v1/productos/${idAjuste}/existencia-inicial`).send({ cantidad: 10, fecha: hoy() });
  });

  test('HU-28 esc.1: salida de 2 por «Rotura» deja 8 y registra el movimiento con usuario', async () => {
    const res = await empleado.post(`/api/v1/productos/${idAjuste}/ajustes`).send({ tipo: 'salida', cantidad: 2, motivo: 'Rotura' });
    expect(res.status).toBe(201);
    expect(res.body.datos.producto.existencia).toBe(8);
    expect(res.body.datos.movimiento).toMatchObject({ tipo: 'ajuste_salida', cantidad: -2, stockResultante: 8, motivo: 'Rotura' });
    expect(res.body.datos.movimiento.idUsuario).toEqual(expect.any(Number));
  });

  test('HU-28 esc.2: ajuste que deja la existencia negativa o sobre el maximo -> 409', async () => {
    const negativo = await empleado.post(`/api/v1/productos/${idAjuste}/ajustes`).send({ tipo: 'salida', cantidad: 9, motivo: 'Conteo' });
    expect(negativo.status).toBe(409);
    expect(negativo.body.error.mensaje).toBe('El movimiento dejaria la existencia negativa. Existencia disponible: 8.');

    const maximo = await empleado.post(`/api/v1/productos/${idAjuste}/ajustes`).send({ tipo: 'entrada', cantidad: 5, motivo: 'Conteo' });
    expect(maximo.status).toBe(409);
    expect(maximo.body.error.mensaje).toMatch(/por encima del maximo \(12\)/);

    const sinMotivo = await empleado.post(`/api/v1/productos/${idAjuste}/ajustes`).send({ tipo: 'entrada', cantidad: 1 });
    expect(sinMotivo.status).toBe(422);
  });

  test('HU-28 esc.3: el kardex muestra todos los movimientos auditados', async () => {
    const res = await empleado.get(`/api/v1/productos/${idAjuste}/movimientos`);
    expect(res.status).toBe(200);
    expect(res.body.datos.map((m) => m.tipo)).toEqual(['ajuste_salida', 'inicial']);
    expect(res.body.datos[0].nombreUsuario).toBe('empleado');
  });

  test('Caso limite: dos salidas simultaneas de la ultima unidad -> una pasa y la otra 409', async () => {
    const id = await crearProducto('ULT-1', { stockMinimo: 0, stockMaximo: 5 });
    await admin.post(`/api/v1/productos/${id}/existencia-inicial`).send({ cantidad: 1, fecha: hoy() });
    const [a, b] = await Promise.all([
      empleado.post(`/api/v1/productos/${id}/ajustes`).send({ tipo: 'salida', cantidad: 1, motivo: 'Venta 1' }),
      empleado.post(`/api/v1/productos/${id}/ajustes`).send({ tipo: 'salida', cantidad: 1, motivo: 'Venta 2' })
    ]);
    expect([a.status, b.status].sort()).toEqual([201, 409]);
    expect((await admin.get(`/api/v1/productos/${id}`)).body.datos).toMatchObject({ existencia: 0, estado: 'agotado' });
  });
});

describe('HU-29 Definir stock minimo y maximo (FR-006, RN-08)', () => {
  test('HU-29 esc.1: minimo 6 y maximo 48 se guardan', async () => {
    const res = await empleado.patch(`/api/v1/productos/${idAguardiente}/limites`).send({ stockMinimo: 6, stockMaximo: 48 });
    expect(res.status).toBe(200);
    expect(res.body.datos).toMatchObject({ stockMinimo: 6, stockMaximo: 48 });
  });

  test('HU-29 esc.2: minimo >= maximo -> 422', async () => {
    const res = await empleado.patch(`/api/v1/productos/${idAguardiente}/limites`).send({ stockMinimo: 50, stockMaximo: 48 });
    expect(res.status).toBe(422);
    expect(res.body.error.detalles[0].mensaje).toBe('El stock minimo debe ser menor que el stock maximo');
  });
});

describe('HU-30 Cambiar el estado de un producto (FR-007, FR-008, RN-09)', () => {
  test('HU-30 esc.1: activo -> inactivo queda registrado; deja de estar disponible', async () => {
    const id = await crearProducto('EST-1');
    const res = await empleado.patch(`/api/v1/productos/${id}/estado`).send({ estado: 'inactivo' });
    expect(res.status).toBe(200);
    expect(res.body.datos.estado).toBe('inactivo');
    const registro = await db.obtenerUno("SELECT * FROM bitacora WHERE entidad = 'producto' AND id_entidad = ? AND accion = 'cambiar_estado'", [id]);
    expect(registro.valor_nuevo).toEqual({ estado: 'inactivo' });

    expect((await empleado.patch(`/api/v1/productos/${id}/estado`).send({ estado: 'agotado' })).status).toBe(422);
    expect((await empleado.patch(`/api/v1/productos/${id}/estado`).send({ estado: 'inactivo' })).status).toBe(409);

    // Reactivar sin existencia lo deja agotado (RN-09).
    const activo = await empleado.patch(`/api/v1/productos/${id}/estado`).send({ estado: 'activo' });
    expect(activo.body.datos.estado).toBe('agotado');
  });

  test('HU-30 esc.2 / FR-008: existencia 0 -> agotado; al entrar mercancia -> activo', async () => {
    const id = await crearProducto('EST-2', { stockMinimo: 0, stockMaximo: 10 });
    await admin.post(`/api/v1/productos/${id}/existencia-inicial`).send({ cantidad: 1, fecha: hoy() });
    const salida = await admin.post(`/api/v1/productos/${id}/ajustes`).send({ tipo: 'salida', cantidad: 1, motivo: 'Venta' });
    expect(salida.body.datos.producto.estado).toBe('agotado');
    const entrada = await admin.post(`/api/v1/productos/${id}/ajustes`).send({ tipo: 'entrada', cantidad: 3, motivo: 'Reposicion' });
    expect(entrada.body.datos.producto.estado).toBe('activo');
  });
});

describe('HU-31 Generar el reporte de inventario (FR-009)', () => {
  test('HU-31 esc.1: por fechas y tipo con existencia, limites, estado, entradas, salidas y hora de generacion', async () => {
    const res = await empleado.get(`/api/v1/reportes/inventario?desde=${hoy()}&hasta=${hoy()}&tipo=licor`);
    expect(res.status).toBe(200);
    expect(res.body.datos.generadoEn).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    const fila = res.body.datos.productos.find((p) => p.id === idAguardiente);
    expect(fila).toMatchObject({ existencia: 24, stockMinimo: 6, stockMaximo: 48, estado: 'activo', entradas: 24, salidas: 0, sobreMaximo: false });
    expect(res.body.datos.productos.every((p) => p.tipo === 'licor')).toBe(true);
  });

  test('HU-31: formato distinto de json -> 422', async () => {
    expect((await empleado.get('/api/v1/reportes/inventario?formato=csv')).status).toBe(422);
  });
});

describe('HU-32 Alertas de stock minimo por correo (FR-010..FR-012)', () => {
  test('HU-32 esc.1: frecuencia inmediata, al quedar en el minimo se envia correo con producto, existencia y minimo', async () => {
    const id = await crearProducto('ALE-1', { nombre: 'Tequila 750 ml', stockMinimo: 6, stockMaximo: 30 });
    await admin.post(`/api/v1/productos/${id}/existencia-inicial`).send({ cantidad: 8, fecha: hoy() });
    const espia = jest.spyOn(notificador, 'enviar').mockResolvedValue(true);

    await empleado.post(`/api/v1/productos/${id}/ajustes`).send({ tipo: 'salida', cantidad: 2, motivo: 'Venta' });
    expect(espia).toHaveBeenCalledTimes(1);
    const [correo] = espia.mock.calls[0];
    expect(correo.para).toEqual(['admin@discoteca.local', 'empleado@discoteca.local']);
    expect(correo.texto).toContain('ALE-1 Tequila 750 ml: existencia 6, minimo 6');

    // Ya estaba en el minimo: otra salida no repite el aviso inmediato.
    await empleado.post(`/api/v1/productos/${id}/ajustes`).send({ tipo: 'salida', cantidad: 1, motivo: 'Venta' });
    expect(espia).toHaveBeenCalledTimes(1);

    // FR-012: aparece en el tablero de alertas.
    const alertas = await empleado.get('/api/v1/productos/alertas');
    expect(alertas.body.datos.map((p) => p.id)).toContain(id);
  });

  test('HU-32 esc.3: configurar correos y frecuencia valida cada correo', async () => {
    const malo = await admin.put('/api/v1/configuracion/alertas-stock').send({ correos: ['bien@discoteca.local', 'mal@'], frecuencia: 'diaria' });
    expect(malo.status).toBe(422);
    expect(malo.body.error.detalles).toContainEqual({ campo: 'correos[1]', mensaje: 'El correo "mal@" no tiene un formato valido.' });

    const res = await admin.put('/api/v1/configuracion/alertas-stock').send({ correos: ['Bodega@Discoteca.local'], frecuencia: 'diaria' });
    expect(res.status).toBe(200);
    expect(res.body.datos).toMatchObject({ correos: ['bodega@discoteca.local'], frecuencia: 'diaria', activa: true });

    expect((await empleado.get('/api/v1/configuracion/alertas-stock')).status).toBe(403);
  });

  test('HU-32 esc.2: frecuencia diaria -> un solo correo con todos los productos en alerta', async () => {
    const espia = jest.spyOn(notificador, 'enviar').mockResolvedValue(true);
    const id = await crearProducto('ALE-2', { stockMinimo: 3, stockMaximo: 10 });
    await admin.post(`/api/v1/productos/${id}/existencia-inicial`).send({ cantidad: 4, fecha: hoy() });
    await admin.post(`/api/v1/productos/${id}/ajustes`).send({ tipo: 'salida', cantidad: 2, motivo: 'Venta' });
    expect(espia).not.toHaveBeenCalled(); // no es inmediata

    const primero = await configAlertasStockService.enviarResumenSiCorresponde();
    expect(primero.enviado).toBe(true);
    expect(espia).toHaveBeenCalledTimes(1);
    expect(espia.mock.calls[0][0].texto).toContain('ALE-2');
    expect(espia.mock.calls[0][0].texto).toContain('ALE-1');

    // El mismo dia no se repite.
    expect((await configAlertasStockService.enviarResumenSiCorresponde()).enviado).toBe(false);
    expect(espia).toHaveBeenCalledTimes(1);

    await admin.put('/api/v1/configuracion/alertas-stock').send({ correos: ['admin@discoteca.local', 'empleado@discoteca.local'], frecuencia: 'inmediata' });
  });
});
