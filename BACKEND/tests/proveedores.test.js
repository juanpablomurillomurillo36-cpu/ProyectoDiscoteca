/**
 * tests/proveedores.test.js
 * Escenarios de aceptacion de la spec 004: HU-20 a HU-24 (RN-07).
 */

const { api, db, tokenDe } = require('./ayudantes');

let empleado;
let idProveedor;

const nuevo = (extra = {}) => ({
  tipoDocumento: 'NIT',
  numeroDocumento: '901999888-1',
  razonSocial: 'Cristaleria Envigado SAS',
  direccion: 'Cl 38 Sur # 40-12, Envigado',
  nombreContacto: 'Lucia Mora',
  telefono: '3105551234',
  correo: 'ventas@cristaleria.local',
  tipoProducto: 'cristaleria',
  ...extra
});

beforeAll(async () => {
  empleado = api(await tokenDe('empleado@discoteca.local'));
});

afterAll(() => db.cerrar());

describe('HU-20 Registrar un proveedor (FR-001, FR-002)', () => {
  test('HU-20 esc.1: datos validos -> activo con id unico (lo puede hacer un Empleado)', async () => {
    const res = await empleado.post('/api/v1/proveedores').send(nuevo());
    expect(res.status).toBe(201);
    expect(res.body.mensaje).toBe('Proveedor registrado correctamente');
    expect(res.body.datos).toMatchObject({ razonSocial: 'Cristaleria Envigado SAS', estado: 'activo', puedeRecibirCompras: true });
    expect(res.body.datos.id).toEqual(expect.any(Number));
    idProveedor = res.body.datos.id;
  });

  test('HU-20 esc.2: adjuntar el RUT en PDF queda asociado al proveedor', async () => {
    const res = await empleado.post(`/api/v1/proveedores/${idProveedor}/documentos`).send({
      tipo: 'RUT',
      url: 'https://archivos.discoteca.local/proveedores/rut-901999888.pdf',
      nombreArchivo: 'rut-901999888.PDF',
      tamanoBytes: 250000
    });
    expect(res.status).toBe(201);
    expect(res.body.datos).toMatchObject({ tipo: 'RUT', formato: 'pdf' });

    const detalle = await empleado.get(`/api/v1/proveedores/${idProveedor}`);
    expect(detalle.body.datos.documentos).toHaveLength(1);
  });

  test('HU-20 caso limite: documento > 5 MB o de otro formato -> 422', async () => {
    const base = { tipo: 'contrato', url: 'https://archivos.discoteca.local/c.pdf', nombreArchivo: 'c.pdf', tamanoBytes: 5 * 1024 * 1024 + 1 };
    const grande = await empleado.post(`/api/v1/proveedores/${idProveedor}/documentos`).send(base);
    expect(grande.status).toBe(422);
    expect(grande.body.error.mensaje).toBe('El documento supera el tamano maximo de 5 MB');

    const word = await empleado.post(`/api/v1/proveedores/${idProveedor}/documentos`).send({ ...base, nombreArchivo: 'c.docx', tamanoBytes: 100 });
    expect(word.status).toBe(422);
    expect(word.body.error.detalles).toContainEqual({ campo: 'nombreArchivo', mensaje: 'El documento debe ser PDF, JPG o PNG' });
  });

  test('HU-20 esc.3: documento ya registrado -> 409; correo invalido -> 422', async () => {
    const dup = await empleado.post('/api/v1/proveedores').send(nuevo({ razonSocial: 'Otra SAS' }));
    expect(dup.status).toBe(409);
    expect(dup.body.error.mensaje).toBe('Ya existe un proveedor con ese numero de documento');

    const correo = await empleado.post('/api/v1/proveedores').send(nuevo({ numeroDocumento: '901999777-2', correo: 'malo@' }));
    expect(correo.status).toBe(422);
    expect(correo.body.error.detalles.map((d) => d.campo)).toContain('correo');
  });

  test('HU-20 validaciones: telefono de 10 digitos, razon social 3-100, documento 5-15', async () => {
    const res = await empleado.post('/api/v1/proveedores').send(nuevo({ numeroDocumento: '12', telefono: '123', razonSocial: 'AB' }));
    expect(res.status).toBe(422);
    expect(res.body.error.detalles.map((d) => d.campo).sort()).toEqual(['numeroDocumento', 'razonSocial', 'telefono']);
  });
});

describe('HU-21 Consultar proveedores (FR-003)', () => {
  test('HU-21 esc.1: por parte del nombre o id, filtrable por estado y tipo de producto', async () => {
    const porNombre = await empleado.get('/api/v1/proveedores?q=cristal');
    expect(porNombre.body.datos.map((p) => p.id)).toEqual([idProveedor]);

    const porId = await empleado.get(`/api/v1/proveedores?q=${idProveedor}`);
    expect(porId.body.datos.some((p) => p.id === idProveedor)).toBe(true);

    const suspendidos = await empleado.get('/api/v1/proveedores?estado=suspendido');
    expect(suspendidos.body.datos.every((p) => p.estado === 'suspendido')).toBe(true);
    expect(suspendidos.body.meta.total).toBeGreaterThanOrEqual(1);

    const porTipo = await empleado.get('/api/v1/proveedores?tipo=licor');
    expect(porTipo.body.datos[0].tipoProducto).toBe('licores');
  });

  test('HU-21 esc.2: detalle con documentos e historial; inexistente -> 404', async () => {
    const res = await empleado.get(`/api/v1/proveedores/${idProveedor}`);
    expect(res.body.datos).toHaveProperty('documentos');
    expect(res.body.datos.historial.map((h) => h.accion)).toEqual(['adjuntar_documento', 'crear']);
    expect((await empleado.get('/api/v1/proveedores/99999')).status).toBe(404);
  });
});

describe('HU-22 Actualizar un proveedor (FR-004)', () => {
  test('HU-22 esc.1: cambiar el telefono queda en el historial con fecha, hora y usuario', async () => {
    const res = await empleado.put(`/api/v1/proveedores/${idProveedor}`).send({ telefono: '3209998877' });
    expect(res.status).toBe(200);
    expect(res.body.mensaje).toBe('Proveedor actualizado correctamente');
    expect(res.body.datos.telefono).toBe('3209998877');

    const [ultimo] = res.body.datos.historial;
    expect(ultimo).toMatchObject({ accion: 'actualizar', valorAnterior: { telefono: '3105551234' }, valorNuevo: { telefono: '3209998877' } });
    expect(ultimo.idUsuario).toEqual(expect.any(Number));
    expect(ultimo.fechaHora).toMatch(/T\d{2}:\d{2}:\d{2}$/);
  });

  test('HU-22: obligatorio vacio -> 422; documento de otro proveedor -> 409', async () => {
    expect((await empleado.put(`/api/v1/proveedores/${idProveedor}`).send({ razonSocial: '' })).status).toBe(422);
    expect((await empleado.put(`/api/v1/proveedores/${idProveedor}`).send({ numeroDocumento: '900123456-1' })).status).toBe(409);
  });
});

describe('HU-23 Cambiar el estado de un proveedor (FR-005, FR-006, RN-07)', () => {
  test('HU-23 esc.1: pasar a suspendido con nota queda registrado', async () => {
    const res = await empleado.patch(`/api/v1/proveedores/${idProveedor}/estado`).send({ estado: 'suspendido', nota: 'Entregas incompletas' });
    expect(res.status).toBe(200);
    expect(res.body.datos).toMatchObject({ estado: 'suspendido', puedeRecibirCompras: false });
    expect(res.body.datos.historial[0]).toMatchObject({ accion: 'cambiar_estado', valorNuevo: { estado: 'suspendido', nota: 'Entregas incompletas' } });
  });

  test('RN-07: sin nota -> 422; mismo estado -> 409', async () => {
    const sinNota = await empleado.patch(`/api/v1/proveedores/${idProveedor}/estado`).send({ estado: 'activo' });
    expect(sinNota.status).toBe(422);
    expect(sinNota.body.error.detalles).toContainEqual({ campo: 'nota', mensaje: 'El cambio de estado necesita una nota que lo justifique' });

    const mismo = await empleado.patch(`/api/v1/proveedores/${idProveedor}/estado`).send({ estado: 'suspendido', nota: 'Otra vez' });
    expect(mismo.status).toBe(409);
  });

  test('HU-23 esc.2 / FR-006: un proveedor suspendido no aparece en la lista de proveedores para compras', async () => {
    const activos = await empleado.get('/api/v1/proveedores?estado=activo&limit=100');
    expect(activos.body.datos.some((p) => p.id === idProveedor)).toBe(false);
  });
});

describe('HU-24 Generar el reporte de proveedores (FR-007)', () => {
  test('HU-24 esc.1: filtros de estado y fecha de registro', async () => {
    const hoy = new Date().toLocaleDateString('en-CA');
    const res = await empleado.get(`/api/v1/reportes/proveedores?estado=suspendido&desde=${hoy}&hasta=${hoy}`);
    expect(res.status).toBe(200);
    expect(res.body.datos.proveedores.every((p) => p.estado === 'suspendido')).toBe(true);
    expect(res.body.datos.proveedores[0]).toEqual(
      expect.objectContaining({ razonSocial: expect.any(String), numeroDocumento: expect.any(String), nombreContacto: expect.any(String), fechaCreacion: expect.any(String) })
    );
    expect(res.body.datos.totalesPorEstado.suspendido).toBe(res.body.datos.total);
  });

  test('HU-24: sin permiso -> 403', async () => {
    const cliente = api(await tokenDe('cliente@discoteca.local'));
    expect((await cliente.get('/api/v1/reportes/proveedores')).status).toBe(403);
  });
});
