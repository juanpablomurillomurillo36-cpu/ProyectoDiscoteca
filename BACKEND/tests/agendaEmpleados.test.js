/**
 * tests/agendaEmpleados.test.js
 * Escenarios de aceptacion de la spec 012: HU-76 a HU-80 (RN-19, RN-20).
 */

const { api, db, tokenDe } = require('./ayudantes');

let admin;
let empleado; // usuario "empleado" = empleado 1 (Camilo, Mesero)
let idActividad;

/** Fecha dentro de n dias, "AAAA-MM-DD". */
function dia(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toLocaleDateString('en-CA');
}

const D = dia(40);
const D1 = dia(41);

beforeAll(async () => {
  admin = api(await tokenDe('admin@discoteca.local'));
  empleado = api(await tokenDe('empleado@discoteca.local'));
});

afterAll(() => db.cerrar());

describe('HU-76 Programar una actividad (FR-001..FR-003, RN-19, RN-20)', () => {
  test('HU-76 esc.1 / caso limite: DJ con «DJ residente» de 10:00 p. m. a 3:00 a. m. -> pendiente (cruza la medianoche)', async () => {
    const res = await admin.post('/api/v1/agenda-empleados').send({
      idEmpleado: 3,
      idServicio: 3,
      titulo: 'Set del viernes',
      descripcion: 'Noche de reggaeton',
      inicio: `${D}T22:00`,
      fin: `${D1}T03:00`
    });
    expect(res.status).toBe(201);
    expect(res.body.mensaje).toBe('Actividad programada correctamente');
    expect(res.body.datos).toMatchObject({
      estado: 'programada',
      empleado: { id: 3, nombreCompleto: 'Daniel Correa' },
      servicio: { id: 3, nombre: 'DJ residente' },
      inicio: `${D}T22:00`,
      fin: `${D1}T03:00`,
      horas: 5,
      cruzaMedianoche: true
    });
    idActividad = res.body.datos.id;
  });

  test('HU-76 esc.2 / RN-19: una actividad que se cruza se impide indicando el cruce (SC-001)', async () => {
    const res = await admin.post('/api/v1/agenda-empleados').send({ idEmpleado: 3, titulo: 'Ensayo', inicio: `${D1}T01:00`, fin: `${D1}T05:00` });
    expect(res.status).toBe(409);
    expect(res.body.error.mensaje).toBe(`El empleado ya tiene la actividad "Set del viernes" de ${D} 22:00 a ${D1} 03:00 que se cruza con este horario`);

    // Termina justo cuando empieza la otra: no es cruce.
    const contigua = await admin.post('/api/v1/agenda-empleados').send({ idEmpleado: 3, titulo: 'Prueba de sonido', inicio: `${D}T20:00`, fin: `${D}T22:00` });
    expect(contigua.status).toBe(201);
  });

  test('RN-19: fin anterior al inicio, mas de 24 h, empleado o servicio inactivo -> rechazo', async () => {
    const fin = await admin.post('/api/v1/agenda-empleados').send({ idEmpleado: 4, titulo: 'Turno', inicio: `${D}T22:00`, fin: `${D}T21:00` });
    expect(fin.body.error.detalles).toContainEqual({ campo: 'fin', mensaje: 'La fecha y hora de fin deben ser posteriores al inicio' });
    const largo = await admin.post('/api/v1/agenda-empleados').send({ idEmpleado: 4, titulo: 'Turno', inicio: `${D}T10:00`, fin: `${dia(42)}T10:00` });
    expect(largo.body.error.detalles[0].mensaje).toBe('Una actividad no puede durar mas de 24 horas');
    const inactivo = await admin.post('/api/v1/agenda-empleados').send({ idEmpleado: 5, titulo: 'Turno', inicio: `${D}T20:00`, fin: `${D}T23:00` });
    expect(inactivo.status).toBe(409);
    expect(inactivo.body.error.mensaje).toBe('El empleado esta inactivo y no se puede programar');
    const servicio = await admin.post('/api/v1/agenda-empleados').send({ idEmpleado: 4, idServicio: 6, titulo: 'Turno', inicio: `${D}T20:00`, fin: `${D}T23:00` });
    expect(servicio.status).toBe(409);
  });

  test('HU-76 esc.3 / RN-20: el Empleado solo programa en su propia agenda', async () => {
    const ajena = await empleado.post('/api/v1/agenda-empleados').send({ idEmpleado: 3, titulo: 'Turno', inicio: `${D}T18:00`, fin: `${D}T19:00` });
    expect(ajena.status).toBe(403);
    expect(ajena.body.error.mensaje).toBe('Solo puede gestionar actividades de su propia agenda');
    const propia = await empleado.post('/api/v1/agenda-empleados').send({ titulo: 'Apoyo en barra', idServicio: 2, inicio: `${D}T21:00`, fin: `${D1}T02:00` });
    expect(propia.status).toBe(201);
    expect(propia.body.datos.empleado.id).toBe(1);
  });
});

describe('HU-77 Consultar la agenda (FR-004)', () => {
  test('HU-77 esc.1: vista semanal filtrada por empleado, servicio o estado', async () => {
    const res = await admin.get(`/api/v1/agenda-empleados?vista=semana&fecha=${D}&empleado=3&estado=programada`);
    expect(res.status).toBe(200);
    expect(res.body.datos.map((a) => a.id)).toContain(idActividad);
    expect(res.body.datos.every((a) => a.empleado.id === 3 && a.estado === 'programada')).toBe(true);
    expect(res.body.datos[0]).toEqual(expect.objectContaining({ inicio: expect.any(String), fin: expect.any(String), titulo: expect.any(String) }));
    const porServicio = await admin.get(`/api/v1/agenda-empleados?servicio=3&desde=${D}&hasta=${D}`);
    expect(porServicio.body.datos.every((a) => a.servicio?.id === 3)).toBe(true);
  });

  test('HU-77 esc.2 / RN-20: el Empleado ve solo sus actividades; si no hay, un mensaje', async () => {
    const res = await empleado.get('/api/v1/agenda-empleados');
    expect(res.body.datos.length).toBeGreaterThan(0);
    expect(res.body.datos.every((a) => a.empleado.id === 1)).toBe(true);
    const vacio = await empleado.get('/api/v1/agenda-empleados?vista=dia&fecha=2020-01-01');
    expect(vacio.body.mensaje).toBe('No hay actividades programadas para esos criterios');
    expect((await empleado.get(`/api/v1/agenda-empleados/${idActividad}`)).status).toBe(403);
  });
});

describe('HU-78 Actualizar una actividad (FR-005)', () => {
  test('HU-78 esc.1: cambiar la hora sin cruces', async () => {
    const res = await admin.put(`/api/v1/agenda-empleados/${idActividad}`).send({ inicio: `${D}T23:00`, fin: `${D1}T04:00` });
    expect(res.status).toBe(200);
    expect(res.body.mensaje).toBe('Actividad actualizada correctamente');
    expect(res.body.datos).toMatchObject({ inicio: `${D}T23:00`, fin: `${D1}T04:00` });
  });

  test('HU-78 esc.2: cambio que cruza o fechas incoherentes -> impedido', async () => {
    const cruce = await admin.put(`/api/v1/agenda-empleados/${idActividad}`).send({ inicio: `${D}T21:00` }); // se cruza con la prueba de sonido 20-22
    expect(cruce.status).toBe(409);
    const incoherente = await admin.put(`/api/v1/agenda-empleados/${idActividad}`).send({ fin: `${D}T21:00` });
    expect(incoherente.status).toBe(422);
  });
});

describe('HU-79 Cambiar el estado de una actividad (FR-006)', () => {
  test('HU-79 esc.1: pendiente -> completada; una completada ya no se modifica', async () => {
    const res = await admin.patch(`/api/v1/agenda-empleados/${idActividad}/estado`).send({ estado: 'completada' });
    expect(res.status).toBe(200);
    expect(res.body.datos.estado).toBe('completada');
    expect(res.body.datos.fechaActualizacion).not.toBeNull();
    expect((await admin.patch(`/api/v1/agenda-empleados/${idActividad}/estado`).send({ estado: 'cancelada' })).status).toBe(409);
    expect((await admin.put(`/api/v1/agenda-empleados/${idActividad}`).send({ titulo: 'Otro' })).status).toBe(409);
  });

  test('Una actividad cancelada libera el horario', async () => {
    const otra = await admin.post('/api/v1/agenda-empleados').send({ idEmpleado: 4, titulo: 'Turno A', inicio: `${dia(45)}T20:00`, fin: `${dia(45)}T23:00` });
    await admin.patch(`/api/v1/agenda-empleados/${otra.body.datos.id}/estado`).send({ estado: 'cancelada' });
    const nueva = await admin.post('/api/v1/agenda-empleados').send({ idEmpleado: 4, titulo: 'Turno B', inicio: `${dia(45)}T21:00`, fin: `${dia(45)}T23:30` });
    expect(nueva.status).toBe(201);
  });
});

describe('HU-80 Generar el reporte de agenda (FR-007)', () => {
  test('HU-80 esc.1: por rango y servicio con horas programadas por empleado', async () => {
    const res = await admin.get(`/api/v1/reportes/agenda-empleados?desde=${D}&hasta=${D}&empleado=3`);
    expect(res.status).toBe(200);
    expect(res.body.datos.horasPorEmpleado).toEqual([{ idEmpleado: 3, empleado: 'Daniel Correa', actividades: 2, horasProgramadas: 7 }]);
    expect(res.body.datos.actividades[0]).toEqual(expect.objectContaining({ titulo: expect.any(String), empleado: expect.any(Object), estado: expect.any(String) }));
  });
});
