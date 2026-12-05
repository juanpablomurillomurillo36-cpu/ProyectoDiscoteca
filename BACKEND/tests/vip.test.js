/**
 * tests/vip.test.js
 * Escenarios de aceptacion de la spec 008: HU-49 a HU-54 (RN-14).
 */

const { api, db, tokenDe } = require('./ayudantes');
const clienteVipService = require('../src/services/clienteVip.service');

let admin;
let empleado;
let idVip;
let idClienteBase;

const hoy = () => new Date().toLocaleDateString('en-CA');

beforeAll(async () => {
  admin = api(await tokenDe('admin@discoteca.local'));
  empleado = api(await tokenDe('empleado@discoteca.local'));
  const res = await empleado.post('/api/v1/clientes').send({
    primerNombre: 'Camila',
    primerApellido: 'Henao',
    numeroDocumento: '1040111222',
    fechaNacimiento: '1993-05-05',
    correo: 'camila.henao@correo.local',
    telefono: '3041112233',
    idCategoria: 2,
    aceptaDatos: true
  });
  idClienteBase = res.body.datos.id;
});

afterAll(() => db.cerrar());

describe('HU-54 Configurar los niveles y beneficios VIP (FR-007, FR-008)', () => {
  test('HU-54 esc.1: nivel con descuentos, multiplicador y acceso prioritario (solo Administrador)', async () => {
    const datos = { nombre: 'Esmeralda', descuentoReservas: 10, descuentoConsumo: 5, multiplicadorPuntos: 1.5, accesoPrioritario: true, beneficios: 'Coctel de cortesia' };
    expect((await empleado.post('/api/v1/niveles-vip').send(datos)).status).toBe(403);
    const res = await admin.post('/api/v1/niveles-vip').send(datos);
    expect(res.status).toBe(201);
    expect(res.body.datos).toMatchObject({ nombre: 'Esmeralda', descuentoReservas: 10, multiplicadorPuntos: 1.5, accesoPrioritario: true, estado: 'activo' });

    expect((await admin.post('/api/v1/niveles-vip').send({ ...datos })).status).toBe(409);
    const malo = await admin.post('/api/v1/niveles-vip').send({ ...datos, nombre: 'Rubi', descuentoConsumo: 120, multiplicadorPuntos: 0.5 });
    expect(malo.body.error.detalles.map((d) => d.campo).sort()).toEqual(['descuentoConsumo', 'multiplicadorPuntos']);
  });

  test('HU-54 esc.2: un nivel con VIP activos no se inactiva', async () => {
    const res = await admin.patch('/api/v1/niveles-vip/2/estado').send({ estado: 'inactivo' }); // Oro tiene VIP activos
    expect(res.status).toBe(409);
    expect(res.body.error.mensaje).toMatch(/^No se puede inactivar el nivel porque tiene \d+ cliente\(s\) VIP activo\(s\)\.$/);
  });

  test('FR-008: los beneficios del nivel se consultan para aplicarlos (y cambian al editar el nivel)', async () => {
    expect(await clienteVipService.beneficiosDe(4)).toMatchObject({ esVip: true, nivel: { nombre: 'Platino' }, descuentoReservas: 15, multiplicadorPuntos: 2, accesoPrioritario: true });
    expect(await clienteVipService.beneficiosDe(1)).toEqual({ esVip: false, nivel: null, descuentoReservas: 0, descuentoConsumo: 0, multiplicadorPuntos: 1, accesoPrioritario: false });
    await admin.put('/api/v1/niveles-vip/3').send({ descuentoConsumo: 12 });
    expect((await clienteVipService.beneficiosDe(4)).descuentoConsumo).toBe(12);
  });
});

describe('HU-49 Registrar un cliente VIP (FR-001, FR-002, RN-14)', () => {
  test('HU-49 esc.1: cliente activo con nivel Oro, fecha de inicio y adjunto -> VIP activo', async () => {
    const res = await empleado.post('/api/v1/clientes-vip').send({ idCliente: idClienteBase, idNivel: 2, fechaInicio: hoy(), observaciones: 'Celebra cumpleanos' });
    expect(res.status).toBe(201);
    expect(res.body.mensaje).toBe('Cliente VIP registrado correctamente');
    expect(res.body.datos).toMatchObject({ estado: 'activo', nivel: { id: 2, nombre: 'Oro' }, beneficios: { accesoPrioritario: true } });
    idVip = res.body.datos.id;
    expect((await empleado.get(`/api/v1/clientes/${idClienteBase}`)).body.datos.esVip).toBe(true);

    const adjunto = await empleado.post(`/api/v1/clientes-vip/${idVip}/adjuntos`).send({
      url: 'https://archivos.discoteca.local/vip/carta.pdf',
      nombreArchivo: 'carta.pdf',
      tamanoBytes: 2000
    });
    expect(adjunto.status).toBe(201);
  });

  test('HU-49 esc.2 / FR-002: persona que aun no es cliente -> se crea con las validaciones de cliente', async () => {
    const base = { idNivel: 1, fechaInicio: hoy() };
    const menor = new Date();
    menor.setFullYear(menor.getFullYear() - 17);
    const rechazo = await empleado.post('/api/v1/clientes-vip').send({
      ...base,
      cliente: { primerNombre: 'Leo', primerApellido: 'Paz', numeroDocumento: '1100200300', fechaNacimiento: menor.toLocaleDateString('en-CA'), idCategoria: 1, aceptaDatos: true }
    });
    expect(rechazo.status).toBe(422);
    expect(rechazo.body.error.detalles[0].campo).toBe('fechaNacimiento');

    const res = await empleado.post('/api/v1/clientes-vip').send({
      ...base,
      cliente: { primerNombre: 'Leo', primerApellido: 'Paz', numeroDocumento: '1100200300', fechaNacimiento: '1990-01-01', telefono: '3001002003', correo: 'leo.paz@correo.local', idCategoria: 1, aceptaDatos: true }
    });
    expect(res.status).toBe(201);
    expect(res.body.datos.cliente.numeroDocumento).toBe('1100200300');
  });

  test('HU-49 esc.3: un cliente que ya es VIP no se registra de nuevo; cliente inactivo no puede ser VIP', async () => {
    const dup = await empleado.post('/api/v1/clientes-vip').send({ idCliente: idClienteBase, idNivel: 3, fechaInicio: hoy() });
    expect(dup.status).toBe(409);
    expect(dup.body.error.mensaje).toBe('El cliente ya tiene una condicion VIP registrada');

    const inactivo = await empleado.post('/api/v1/clientes-vip').send({ idCliente: 5, idNivel: 2, fechaInicio: hoy() }); // semilla: inactivo
    expect(inactivo.status).toBe(409);
    expect(inactivo.body.error.mensaje).toBe('El cliente esta inactivo');

    const nivelInactivo = await empleado.post('/api/v1/clientes-vip').send({ idCliente: 2, idNivel: 5, fechaInicio: hoy() });
    expect(nivelInactivo.status).toBe(422);
  });
});

describe('HU-50 Consultar clientes VIP (FR-003)', () => {
  test('HU-50 esc.1: busqueda por nombre, documento o correo con nivel, estado y beneficios', async () => {
    for (const q of ['camila henao', '1040111222', 'camila.henao@']) {
      const res = await empleado.get(`/api/v1/clientes-vip?q=${encodeURIComponent(q)}`);
      expect(res.body.datos.map((v) => v.id)).toEqual([idVip]);
      expect(res.body.datos[0]).toMatchObject({ nivel: { nombre: 'Oro' }, estado: 'activo', beneficios: expect.any(Object) });
    }
    const porNivel = await empleado.get('/api/v1/clientes-vip?nivel=2&estado=activo&limit=100');
    expect(porNivel.body.datos.every((v) => v.nivel.id === 2 && v.estado === 'activo')).toBe(true);
  });

  test('HU-50 esc.2: detalle con historial de interacciones', async () => {
    const res = await empleado.get(`/api/v1/clientes-vip/${idVip}`);
    expect(res.body.datos.interacciones).toEqual({ ingresos: [], reservas: [], compras: [] });
    expect(res.body.datos.adjuntos).toHaveLength(1);
    expect(res.body.datos.historial.map((h) => h.accion)).toEqual(['adjuntar', 'crear']);
  });
});

describe('HU-51 Actualizar un cliente VIP (FR-004)', () => {
  test('HU-51 esc.1: nivel Platino y telefono -> guardados con fecha de actualizacion', async () => {
    const res = await empleado.put(`/api/v1/clientes-vip/${idVip}`).send({ idNivel: 3, cliente: { telefono: '3049998877' } });
    expect(res.status).toBe(200);
    expect(res.body.datos.nivel.nombre).toBe('Platino');
    expect(res.body.datos.cliente.telefono).toBe('3049998877');
    expect(res.body.datos.fechaActualizacion).not.toBeNull();
  });

  test('HU-51 esc.2: dato invalido -> motivo del fallo', async () => {
    const res = await empleado.put(`/api/v1/clientes-vip/${idVip}`).send({ fechaFin: '2000-01-01' });
    expect(res.status).toBe(422);
    expect(res.body.error.mensaje).toBe('La fecha de fin no puede ser anterior a la fecha de inicio');
  });
});

describe('HU-52 Cambiar el estado de un cliente VIP (FR-005)', () => {
  test('HU-52 esc.1: inactivar con razon -> pierde beneficios y queda auditado', async () => {
    const sinRazon = await empleado.patch(`/api/v1/clientes-vip/${idVip}/estado`).send({ estado: 'inactivo' });
    expect(sinRazon.body.error.detalles).toContainEqual({ campo: 'motivo', mensaje: 'Debe indicar la razon para inactivar la condicion VIP' });

    const res = await empleado.patch(`/api/v1/clientes-vip/${idVip}/estado`).send({ estado: 'inactivo', motivo: 'Solicitud del cliente' });
    expect(res.body.datos).toMatchObject({ estado: 'inactivo', motivoEstado: 'Solicitud del cliente' });
    expect((await clienteVipService.beneficiosDe(idClienteBase)).esVip).toBe(false);
    expect((await empleado.get(`/api/v1/clientes/${idClienteBase}`)).body.datos.esVip).toBe(false);

    const auditoria = await db.obtenerUno("SELECT * FROM bitacora WHERE entidad = 'cliente_vip' AND id_entidad = ? AND accion = 'cambiar_estado'", [idVip]);
    expect(auditoria.valor_nuevo).toEqual({ estado: 'inactivo', motivo: 'Solicitud del cliente' });
  });

  test('Caso limite: condicion con fecha de fin vencida pasa a inactiva con razon «Vencimiento»', async () => {
    await db.ejecutar("UPDATE clientes_vip SET fecha_fin = CURDATE() - INTERVAL 1 DAY, fecha_inicio = CURDATE() - INTERVAL 40 DAY WHERE id_cliente = 7");
    const res = await empleado.get('/api/v1/clientes-vip?q=paola');
    expect(res.body.datos[0]).toMatchObject({ estado: 'inactivo', motivoEstado: 'Vencimiento' });
    expect((await clienteVipService.beneficiosDe(7)).esVip).toBe(false);
  });
});

describe('HU-53 Generar el reporte de clientes VIP (FR-006)', () => {
  test('HU-53 esc.1: total, activos, inactivos y por nivel', async () => {
    const res = await empleado.get('/api/v1/reportes/clientes-vip');
    const d = res.body.datos;
    expect(d.total).toBe(d.activos + d.inactivos);
    expect(d.porNivel.reduce((s, g) => s + g.total, 0)).toBe(d.total);
    const filtrado = await empleado.get('/api/v1/reportes/clientes-vip?nivel=4&estado=activo');
    expect(filtrado.body.datos.clientesVip.every((v) => v.nivel.id === 4)).toBe(true);
  });
});
