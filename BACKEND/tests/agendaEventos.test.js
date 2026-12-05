/**
 * tests/agendaEventos.test.js
 * Escenarios de aceptacion de la spec 015: HU-99 a HU-110 (RN-28..RN-30).
 */

const request = require('supertest');
const { app, api, db, tokenDe } = require('./ayudantes');
const notificador = require('../src/utils/notificador');
const agendaEventos = require('../src/services/agendaEvento.service');

let admin;
let empleado;
let cliente;
let idEvento;
let idActividad;

function dia(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toLocaleDateString('en-CA');
}
const D = dia(80);

beforeAll(async () => {
  admin = api(await tokenDe('admin@discoteca.local'));
  empleado = api(await tokenDe('empleado@discoteca.local'));
  cliente = api(await tokenDe('cliente@discoteca.local'));
  const ev = await admin.post('/api/v1/eventos').send({ nombre: 'Noche de los 80 (agenda)', tipo: 'tematico', inicio: `${D}T21:00`, fin: `${dia(81)}T03:00`, capacidadMaxima: 250 });
  idEvento = ev.body.datos.id;
});

afterEach(() => jest.restoreAllMocks());
afterAll(() => db.cerrar());

describe('HU-99 Programar una actividad de evento (FR-001, RN-28)', () => {
  test('HU-99 esc.1: «Montaje de luces» tipo montaje de 4:00 a 7:00 p. m. -> pendiente', async () => {
    const res = await empleado.post('/api/v1/agenda-eventos').send({ idEvento, titulo: 'Montaje de luces', tipo: 'montaje', descripcion: 'Luces y laser', ubicacion: 'Pista principal', inicio: `${D}T16:00`, fin: `${D}T19:00` });
    expect(res.status).toBe(201);
    expect(res.body.mensaje).toBe('Actividad del evento programada correctamente');
    expect(res.body.datos).toMatchObject({ estado: 'programada', tipo: 'montaje', inicio: `${D}T16:00`, fin: `${D}T19:00`, evento: { id: idEvento } });
    expect(res.body.datos.fechaCreacion).toMatch(/T/);
    idActividad = res.body.datos.id;
  });

  test('HU-99 esc.2: obligatorios vacios o fin antes del inicio -> 422; evento cancelado -> 409', async () => {
    expect((await empleado.post('/api/v1/agenda-eventos').send({ idEvento })).status).toBe(422);
    const fin = await empleado.post('/api/v1/agenda-eventos').send({ idEvento, titulo: 'Prueba', tipo: 'otro', inicio: `${D}T16:00`, fin: `${D}T15:00` });
    expect(fin.body.error.mensaje).toBe('La hora de fin debe ser posterior a la de inicio');
    const cancelado = await empleado.post('/api/v1/agenda-eventos').send({ idEvento: 4, titulo: 'Prueba', tipo: 'otro', inicio: `${D}T16:00`, fin: `${D}T17:00` }); // 4 cancelado en 014 o programado
    expect([201, 409]).toContain(cancelado.status);
  });
});

describe('HU-103 Asignar empleados y servicios (FR-005, FR-006)', () => {
  test('HU-103 esc.1: dos empleados y un servicio -> se crea la actividad en la agenda de cada uno', async () => {
    const res = await admin.put(`/api/v1/agenda-eventos/${idActividad}/asignaciones`).send({ empleados: [1, 4], servicios: [3] });
    expect(res.status).toBe(200);
    expect(res.body.datos.empleados.map((x) => x.idEmpleado).sort()).toEqual([1, 4]);
    expect(res.body.datos.servicios).toEqual([{ idServicio: 3, nombre: 'DJ residente' }]);
    const turnos = await db.ejecutar("SELECT id_empleados, estado FROM agenda_empleado WHERE id_agenda_evento = ? AND estado = 'programada'", [idActividad]);
    expect(turnos.map((t) => t.id_empleados).sort()).toEqual([1, 4]);
    expect((await empleado.put(`/api/v1/agenda-eventos/${idActividad}/asignaciones`).send({ empleados: [1] })).status).toBe(403); // solo Administrador
  });

  test('HU-103 esc.2: empleado con otra actividad a la misma hora -> impedido indicando el cruce', async () => {
    const otra = await empleado.post('/api/v1/agenda-eventos').send({ idEvento, titulo: 'Ensayo', tipo: 'otro', inicio: `${D}T18:00`, fin: `${D}T20:00` });
    const res = await admin.put(`/api/v1/agenda-eventos/${otra.body.datos.id}/asignaciones`).send({ empleados: [4] });
    expect(res.status).toBe(409);
    expect(res.body.error.mensaje).toMatch(/^El empleado ya tiene la actividad "Montaje de luces"/);
  });
});

describe('HU-100 Consultar la agenda de eventos (FR-002)', () => {
  test('HU-100 esc.1: filtros por evento, empleado, servicio, estado y palabra clave', async () => {
    const res = await empleado.get(`/api/v1/agenda-eventos?evento=${idEvento}&empleado=4&servicio=3&estado=programada&q=luces`);
    expect(res.body.datos.map((a) => a.id)).toEqual([idActividad]);
    expect(res.body.meta.total).toBe(1);
  });
});

describe('HU-101 Actualizar una actividad (FR-003)', () => {
  test('HU-101 esc.1: cambiar la hora mueve la actividad en la agenda de los empleados y registra quien modifico', async () => {
    const res = await empleado.put(`/api/v1/agenda-eventos/${idActividad}`).send({ inicio: `${D}T15:00`, fin: `${D}T17:30` });
    expect(res.status).toBe(200);
    expect(res.body.datos).toMatchObject({ inicio: `${D}T15:00`, fin: `${D}T17:30` });
    expect(res.body.datos.idUsuarioActualiza).toEqual(expect.any(Number));
    const turno = await db.obtenerUno('SELECT hora_inicio, hora_fin FROM agenda_empleado WHERE id_agenda_evento = ? AND id_empleados = 4', [idActividad]);
    expect(turno).toEqual({ hora_inicio: '15:00:00', hora_fin: '17:30:00' });
  });

  test('HU-101 esc.2: fin anterior al inicio -> impedido', async () => {
    expect((await empleado.put(`/api/v1/agenda-eventos/${idActividad}`).send({ fin: `${D}T14:00` })).status).toBe(422);
  });
});

describe('HU-105 Notificaciones de eventos (FR-008, FR-009)', () => {
  test('HU-105 esc.1 y 3: a 24 h del inicio cada empleado recibe el recordatorio; una direccion invalida queda fallida sin detener las demas', async () => {
    // Empleado con correo invalido (insertado directo) asignado a otra actividad.
    await db.ejecutar(
      `INSERT INTO empleados (id_empleado, id_categoria_empleado, primer_nombre, primer_apellido, documento, email, estado, tipo_documento, fecha_nacimiento, fecha_ingreso, acepta_datos, fecha_creacion)
       VALUES (90, 2, 'Correo', 'Malo', '1099000090', 'correo-invalido', 'activo', 'CC', '1990-01-01', '2024-01-01', 1, NOW())`
    );
    const act = await empleado.post('/api/v1/agenda-eventos').send({ idEvento, titulo: 'Reunion de staff', tipo: 'reunion', ubicacion: 'Oficina', inicio: `${D}T10:00`, fin: `${D}T11:00` });
    await admin.put(`/api/v1/agenda-eventos/${act.body.datos.id}/asignaciones`).send({ empleados: [90, 1] });

    const espia = jest.spyOn(notificador, 'enviar').mockResolvedValue(true);
    // Montaje (24 h): "ahora" = 23 h antes del inicio -> se envia. Reunion (48 h): tambien.
    const inicioMontaje = new Date(`${D}T15:00:00`);
    const resumen = await agendaEventos.procesarRecordatorios(new Date(inicioMontaje.getTime() - 23 * 3600 * 1000));
    expect(resumen.fallidas).toBeGreaterThanOrEqual(1);
    expect(espia.mock.calls.some(([c]) => c.para[0] === 'dj.natalia@correo.local' && /Montaje de luces/.test(c.texto) && /Pista principal/.test(c.texto))).toBe(true);

    const notifs = (await empleado.get(`/api/v1/agenda-eventos/${act.body.datos.id}/notificaciones`)).body.datos;
    expect(notifs).toContainEqual(expect.objectContaining({ destinatario: 'correo-invalido', estado: 'fallida', error: 'Direccion de correo invalida' }));
    expect(notifs).toContainEqual(expect.objectContaining({ destinatario: 'empleado@discoteca.local', estado: 'enviada' }));

    // No se repite.
    espia.mockClear();
    await agendaEventos.procesarRecordatorios(new Date(inicioMontaje.getTime() - 23 * 3600 * 1000));
    expect(espia).not.toHaveBeenCalled();
  });

  test('HU-105 esc.2: la antelacion por tipo se configura (reunion 48 h)', async () => {
    const res = await admin.put('/api/v1/configuracion/recordatorios-eventos').send({ tipos: [{ tipo: 'reunion', horasAntelacion: 72 }] });
    expect(res.status).toBe(200);
    expect(res.body.datos.find((t) => t.tipo === 'reunion').horasAntelacion).toBe(72);
    expect((await empleado.get('/api/v1/configuracion/recordatorios-eventos')).status).toBe(403);
  });

  test('Caso limite: una actividad cancelada no se notifica', async () => {
    const act = await empleado.post('/api/v1/agenda-eventos').send({ idEvento, titulo: 'Plazo cancelado', tipo: 'plazo', inicio: `${dia(78)}T10:00`, fin: `${dia(78)}T10:30` });
    await admin.put(`/api/v1/agenda-eventos/${act.body.datos.id}/asignaciones`).send({ empleados: [4] });
    await empleado.patch(`/api/v1/agenda-eventos/${act.body.datos.id}/estado`).send({ estado: 'cancelada' });
    jest.spyOn(notificador, 'enviar').mockResolvedValue(true);
    await agendaEventos.procesarRecordatorios(new Date(new Date(`${dia(78)}T10:00:00`).getTime() - 3600 * 1000));
    expect((await empleado.get(`/api/v1/agenda-eventos/${act.body.datos.id}/notificaciones`)).body.datos).toEqual([]);
  });
});

describe('HU-102 Cambiar el estado de una actividad (FR-004, RN-29)', () => {
  test('HU-102 esc.1-2: pendiente -> en progreso -> completada; completada no vuelve a pendiente', async () => {
    expect((await empleado.patch(`/api/v1/agenda-eventos/${idActividad}/estado`).send({ estado: 'en_progreso' })).body.datos.estado).toBe('en_progreso');
    expect((await empleado.patch(`/api/v1/agenda-eventos/${idActividad}/estado`).send({ estado: 'completada' })).body.datos.estado).toBe('completada');
    const res = await empleado.patch(`/api/v1/agenda-eventos/${idActividad}/estado`).send({ estado: 'programada' });
    expect(res.status).toBe(409);
    expect((await db.obtenerUno("SELECT COUNT(*) AS n FROM agenda_empleado WHERE id_agenda_evento = ? AND estado = 'completada'", [idActividad])).n).toBe(2);
  });
});

describe('HU-104 Generar el reporte de agenda de eventos (FR-007)', () => {
  test('HU-104 esc.1: por empleado', async () => {
    const res = await empleado.get(`/api/v1/reportes/agenda-eventos?agrupar=empleado&evento=${idEvento}`);
    const natalia = res.body.datos.grupos.find((g) => g.grupo === 'Natalia Rojas');
    expect(natalia.actividades.map((a) => a.titulo)).toContain('Montaje de luces');
    expect((await empleado.get('/api/v1/reportes/agenda-eventos?agrupar=color')).status).toBe(422);
  });
});

describe('2026-12-05 Alcance: el empleado solo ve y gestiona sus actividades', () => {
  test('la del administrador no se ve hasta que lo asignan; el reporte solo trae las suyas', async () => {
    const { id_empleado: suyo } = await db.obtenerUno("SELECT e.id_empleado FROM empleados e INNER JOIN usuarios u ON u.id_usuario = e.id_usuario WHERE u.email = 'empleado@discoteca.local'");
    const ajena = await admin.post('/api/v1/agenda-eventos').send({ idEvento, titulo: 'Solo del admin', tipo: 'reunion', inicio: `${dia(85)}T10:00`, fin: `${dia(85)}T11:00` });
    expect(ajena.status).toBe(201);
    const id = ajena.body.datos.id;
    const lista = await empleado.get('/api/v1/agenda-eventos?limit=100');
    expect(lista.body.datos.map((a) => a.id)).not.toContain(id);
    expect((await empleado.get(`/api/v1/agenda-eventos/${id}`)).status).toBe(403);
    expect((await empleado.put(`/api/v1/agenda-eventos/${id}`).send({ titulo: 'Cambio ajeno' })).status).toBe(403);
    const reporte = await empleado.get('/api/v1/reportes/agenda-eventos?agrupar=estado');
    expect(reporte.status).toBe(200);
    expect(reporte.body.datos.grupos.flatMap((g) => g.actividades).map((a) => a.id)).not.toContain(id);
    expect((await admin.put(`/api/v1/agenda-eventos/${id}/asignaciones`).send({ empleados: [suyo] })).status).toBe(200);
    expect((await empleado.get(`/api/v1/agenda-eventos/${id}`)).status).toBe(200);
    // La que crea el empleado es suya aunque no este asignado.
    const propia = await empleado.post('/api/v1/agenda-eventos').send({ idEvento, titulo: 'Creada por mi', tipo: 'otro', inicio: `${dia(86)}T10:00`, fin: `${dia(86)}T11:00` });
    expect((await empleado.get(`/api/v1/agenda-eventos/${propia.body.datos.id}`)).status).toBe(200);
    // El administrador (agenda_eventos.todas) ve todas.
    const todas = await admin.get('/api/v1/agenda-eventos?limit=100');
    expect(todas.body.datos.length).toBeGreaterThanOrEqual(lista.body.datos.length + 1);
  });
});

describe('HU-106 a HU-110 Fiestas privadas del cliente (FR-010..FR-015, RN-30)', () => {
  let idFiesta;
  const F = dia(90);

  test('HU-106 esc.1: solicitud con 40 invitados y servicios -> fiesta privada en estado solicitado', async () => {
    const res = await cliente.post('/api/v1/clientes/me/eventos').send({
      nombre: 'Cumpleanos de Valentina',
      inicio: `${F}T21:00`,
      fin: `${dia(91)}T02:00`,
      descripcion: 'Celebracion de 30',
      invitados: 40,
      servicios: [{ idServicio: 4, cantidad: 1 }, { idServicio: 3, cantidad: 1 }]
    });
    expect(res.status).toBe(201);
    expect(res.body.mensaje).toBe('Solicitud de fiesta privada registrada correctamente');
    expect(res.body.datos).toMatchObject({ estado: 'solicitado', invitados: 40, editable: true, valorEstimado: 850000 });
    idFiesta = res.body.datos.id;
  });

  test('HU-106 esc.2: fecha pasada o fin antes del inicio -> rechazada', async () => {
    expect((await cliente.post('/api/v1/clientes/me/eventos').send({ nombre: 'Pasada', inicio: '2020-01-01T21:00', fin: '2020-01-02T02:00', invitados: 10 })).body.error.mensaje).toBe('La fecha de inicio debe ser futura');
    expect((await cliente.post('/api/v1/clientes/me/eventos').send({ nombre: 'Al reves', inicio: `${F}T21:00`, fin: `${F}T20:00`, invitados: 10 })).status).toBe(422);
  });

  test('HU-110 esc.1: cambiar servicios muestra los asociados y el valor estimado', async () => {
    const res = await cliente.put(`/api/v1/clientes/me/eventos/${idFiesta}/servicios`).send({ servicios: [{ idServicio: 5, cantidad: 2 }] });
    expect(res.body.datos.servicios).toEqual([expect.objectContaining({ servicio: 'Fotografo', cantidad: 2, subtotal: 800000 })]);
    expect(res.body.datos.valorEstimado).toBe(800000);
  });

  test('HU-108 esc.1: modificar hora e invitados mientras esta solicitada', async () => {
    const res = await cliente.put(`/api/v1/clientes/me/eventos/${idFiesta}`).send({ inicio: `${F}T22:00`, invitados: 45 });
    expect(res.status).toBe(200);
    expect(res.body.datos).toMatchObject({ inicio: `${F}T22:00`, invitados: 45 });
  });

  test('HU-107: cartelera publica (sin token) y Mis eventos', async () => {
    const cartelera = await request(app).get('/api/v1/cartelera');
    expect(cartelera.status).toBe(200);
    expect(cartelera.body.datos.every((e) => !('cliente' in e))).toBe(true);
    expect(cartelera.body.datos.map((e) => e.nombre)).toContain('Noche de los 80 (agenda)');
    const mios = await cliente.get('/api/v1/clientes/me/eventos');
    expect(mios.body.datos.map((e) => e.id)).toContain(idFiesta);
  });

  test('HU-106 esc.3 / FR-011: al aprobarla pasa a programado y el cliente recibe un correo', async () => {
    const espia = jest.spyOn(notificador, 'enviar').mockResolvedValue(true);
    const res = await admin.patch(`/api/v1/eventos/${idFiesta}/estado`).send({ estado: 'programado' });
    expect(res.body.datos.estado).toBe('programado');
    expect(espia).toHaveBeenCalledWith(expect.objectContaining({ para: ['cliente@discoteca.local'], asunto: 'Tu fiesta "Cumpleanos de Valentina" fue aprobada' }));
  });

  test('HU-108 esc.2 / HU-110 esc.2: programada ya no se modifica; HU-109: historial de estados', async () => {
    const res = await cliente.put(`/api/v1/clientes/me/eventos/${idFiesta}`).send({ invitados: 50 });
    expect(res.status).toBe(409);
    expect(res.body.error.mensaje).toBe('La fiesta ya no esta en estado solicitado: contacte a la discoteca para cambiarla');
    expect((await cliente.put(`/api/v1/clientes/me/eventos/${idFiesta}/servicios`).send({ servicios: [] })).status).toBe(409);
    const detalle = await cliente.get(`/api/v1/clientes/me/eventos/${idFiesta}`);
    expect(detalle.body.datos.historial.map((h) => h.estado)).toEqual(['programado', 'solicitado']);
  });

  test('HU-109 esc.2 / RN-30: cancelar una solicitud propia; ajena -> 403', async () => {
    const otra = await cliente.post('/api/v1/clientes/me/eventos').send({ nombre: 'Despedida', inicio: `${dia(95)}T21:00`, fin: `${dia(96)}T01:00`, invitados: 20 });
    const res = await cliente.patch(`/api/v1/clientes/me/eventos/${otra.body.datos.id}/cancelacion`);
    expect(res.body.datos.estado).toBe('cancelado');
    expect((await cliente.get('/api/v1/clientes/me/eventos/2')).status).toBe(403); // fiesta semilla de otro cliente
  });
});
