/**
 * tests/servicios.test.js
 * Escenarios de aceptacion de la spec 010: HU-62 a HU-66 (RN-17).
 */

const { api, db, tokenDe } = require('./ayudantes');
const servicioService = require('../src/services/servicio.service');

let empleado;
let idDj;

beforeAll(async () => {
  empleado = api(await tokenDe('empleado@discoteca.local'));
});

afterAll(() => db.cerrar());

describe('HU-62 Registrar un servicio (FR-001)', () => {
  test('HU-62 esc.1: «DJ invitado» $ 800.000, servicio adicional, con imagen -> activo', async () => {
    const res = await empleado.post('/api/v1/servicios').send({
      nombre: 'DJ invitado',
      descripcion: 'Set internacional de 3 horas',
      precio: 800000,
      categoria: 'servicio_adicional',
      imagenUrl: 'https://archivos.discoteca.local/servicios/dj.webp',
      imagenTamanoBytes: 900000
    });
    expect(res.status).toBe(201);
    expect(res.body.mensaje).toBe('Servicio registrado correctamente');
    expect(res.body.datos).toMatchObject({ nombre: 'DJ invitado', precio: 800000, estado: 'activo', imagenes: ['https://archivos.discoteca.local/servicios/dj.webp'] });
    idDj = res.body.datos.id;
  });

  test('HU-62 esc.2: precio invalido u obligatorios vacios -> 422; nombre repetido -> 409; imagen no valida -> 422', async () => {
    const res = await empleado.post('/api/v1/servicios').send({ nombre: '', precio: '80.000,00' });
    expect(res.status).toBe(422);
    expect(res.body.error.detalles.map((d) => d.campo).sort()).toEqual(['categoria', 'nombre', 'precio']);
    expect((await empleado.post('/api/v1/servicios').send({ nombre: 'dj invitado', precio: 1, categoria: 'servicio_adicional' })).status).toBe(409);
    const imagen = await empleado.post('/api/v1/servicios').send({ nombre: 'Show laser', precio: 1, categoria: 'servicio_adicional', imagenUrl: 'https://x.local/a.gif', imagenTamanoBytes: 3e6 });
    expect(imagen.body.error.detalles.map((d) => d.mensaje)).toEqual(['La imagen debe ser JPG, PNG o WEBP', 'La imagen supera el tamano maximo de 2 MB']);
  });
});

describe('HU-63 Consultar servicios (FR-002)', () => {
  test('HU-63 esc.1: por nombre, parte del nombre o categoria, filtrable por estado; mensaje si no hay', async () => {
    expect((await empleado.get('/api/v1/servicios?q=invitado')).body.datos.map((s) => s.id)).toEqual([idDj]);
    const porCategoria = await empleado.get('/api/v1/servicios?q=alquiler espacio');
    expect(porCategoria.body.datos.every((s) => s.categoria === 'alquiler_espacio')).toBe(true);
    const inactivos = await empleado.get('/api/v1/servicios?estado=inactivo');
    expect(inactivos.body.datos.map((s) => s.nombre)).toContain('Karaoke');
    expect((await empleado.get('/api/v1/servicios?q=zzz')).body.mensaje).toBe('No se encontraron servicios');
  });

  test('HU-63 esc.2: detalle con nombre, descripcion, precio, categoria, imagenes y estado', async () => {
    const res = await empleado.get(`/api/v1/servicios/${idDj}`);
    expect(Object.keys(res.body.datos)).toEqual(expect.arrayContaining(['nombre', 'descripcion', 'precio', 'categoria', 'imagenes', 'estado']));
  });
});

describe('HU-64 Actualizar un servicio (FR-003)', () => {
  test('HU-64 esc.1: cambiar solo el precio (PATCH parcial)', async () => {
    const res = await empleado.patch(`/api/v1/servicios/${idDj}`).send({ precio: 850000 });
    expect(res.status).toBe(200);
    expect(res.body.mensaje).toBe('Servicio actualizado correctamente');
    expect(res.body.datos).toMatchObject({ precio: 850000, nombre: 'DJ invitado' });
    expect((await empleado.put(`/api/v1/servicios/${idDj}`).send({ precio: -1 })).status).toBe(422);
  });
});

describe('HU-65 Cambiar el estado de un servicio (FR-004, RN-17)', () => {
  test('HU-65 esc.1: inactivo deja de ofrecerse y queda con fecha y hora', async () => {
    const res = await empleado.patch(`/api/v1/servicios/${idDj}/estado`).send({ estado: 'inactivo' });
    expect(res.body.datos.estado).toBe('inactivo');
    expect(res.body.datos.fechaActualizacion).not.toBeNull();
    await expect(servicioService.verificarActivo(null, idDj)).rejects.toThrow('El servicio "DJ invitado" esta inactivo y no se puede ofrecer');
    expect((await empleado.patch(`/api/v1/servicios/${idDj}/estado`).send({ estado: 'inactivo' })).status).toBe(409);
  });
});

describe('HU-66 Generar el reporte de servicios (FR-005)', () => {
  test('HU-66 esc.1: cada servicio con veces solicitado e ingresos generados, filtrable por categoria', async () => {
    const res = await empleado.get('/api/v1/reportes/servicios?categoria=alquiler_espacio');
    expect(res.status).toBe(200);
    expect(res.body.datos.servicios.every((s) => s.categoria === 'alquiler_espacio')).toBe(true);
    expect(res.body.datos.servicios[0]).toEqual(
      expect.objectContaining({ solicitudes: expect.objectContaining({ reservas: expect.any(Number), eventos: expect.any(Number), total: expect.any(Number) }), ingresosGenerados: expect.any(Number) })
    );
    expect((await empleado.get('/api/v1/reportes/servicios?formato=pdf')).status).toBe(422);
  });
});
