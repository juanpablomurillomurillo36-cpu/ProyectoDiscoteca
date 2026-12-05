/**
 * tests/eventos.test.js
 * Escenarios de aceptacion de la spec 014: HU-89 a HU-98 (RN-24..RN-27).
 */

const { api, db, tokenDe } = require('./ayudantes');
const notificador = require('../src/utils/notificador');

let empleado;
let idEvento;
let idFicha;

function dia(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toLocaleDateString('en-CA');
}
const SAB = dia(50);
const DOM = dia(51);

const evento = (extra = {}) => ({
  nombre: 'Noche de los 80',
  tipo: 'tematico',
  descripcion: 'Exitos de los ochenta',
  ubicacion: 'Pista principal',
  inicio: `${SAB}T21:00`,
  fin: `${DOM}T03:00`,
  capacidadMaxima: 300,
  imagenUrl: 'https://archivos.discoteca.local/eventos/80s.jpg',
  imagenTamanoBytes: 800000,
  ...extra
});

beforeAll(async () => {
  empleado = api(await tokenDe('empleado@discoteca.local'));
});

afterEach(() => jest.restoreAllMocks());
afterAll(() => db.cerrar());

describe('HU-89 Registrar un evento (FR-001..FR-003)', () => {
  test('HU-89 esc.1: «Noche de los 80» queda programado con codigo unico', async () => {
    const res = await empleado.post('/api/v1/eventos').send(evento());
    expect(res.status).toBe(201);
    expect(res.body.mensaje).toBe('Evento registrado correctamente');
    expect(res.body.datos).toMatchObject({ estado: 'programado', inicio: `${SAB}T21:00`, fin: `${DOM}T03:00`, capacidadMaxima: 300 });
    expect(res.body.datos.codigo).toMatch(/^E-[0-9A-F]{8}$/);
    idEvento = res.body.datos.id;

    const adjunto = await empleado.post(`/api/v1/eventos/${idEvento}/adjuntos`).send({ url: 'https://archivos.discoteca.local/eventos/plan.pptx', nombreArchivo: 'plan.pptx', tamanoBytes: 8 * 1024 * 1024 });
    expect(adjunto.status).toBe(201);
    const grande = await empleado.post(`/api/v1/eventos/${idEvento}/adjuntos`).send({ url: 'https://x.local/a.pdf', nombreArchivo: 'a.pdf', tamanoBytes: 11 * 1024 * 1024 });
    expect(grande.body.error.mensaje).toBe('El archivo supera el tamano maximo de 10 MB');
  });

  test('HU-89 esc.2 / caso limite: fiesta privada sin cliente -> 422; con cliente -> 201', async () => {
    const sin = await empleado.post('/api/v1/eventos').send(evento({ nombre: 'Boda Gomez', tipo: 'fiesta_privada', capacidadMaxima: 80 }));
    expect(sin.status).toBe(422);
    expect(sin.body.error.mensaje).toBe('Una fiesta privada debe tener el cliente que la solicita');
    const con = await empleado.post('/api/v1/eventos').send(evento({ nombre: 'Boda Gomez', tipo: 'fiesta_privada', capacidadMaxima: 80, idCliente: 2, inicio: `${dia(60)}T20:00`, fin: `${dia(61)}T02:00` }));
    expect(con.status).toBe(201);
    expect(con.body.datos.cliente.id).toBe(2);
  });

  test('HU-89 esc.3 / caso limite: obligatorio vacio, fin antes del inicio, capacidad mayor al aforo o imagen invalida -> 422', async () => {
    expect((await empleado.post('/api/v1/eventos').send(evento({ nombre: '' }))).status).toBe(422);
    expect((await empleado.post('/api/v1/eventos').send(evento({ fin: `${SAB}T20:00` }))).body.error.mensaje).toBe('La fecha de fin debe ser posterior a la de inicio');
    const aforo = await empleado.post('/api/v1/eventos').send(evento({ capacidadMaxima: 5000 }));
    expect(aforo.body.error.detalles).toContainEqual({ campo: 'capacidadMaxima', mensaje: 'La capacidad no puede superar el aforo autorizado (300)' });
    const imagen = await empleado.post('/api/v1/eventos').send(evento({ imagenUrl: 'https://x.local/a.gif', imagenTamanoBytes: 3e6 }));
    expect(imagen.body.error.detalles.map((d) => d.campo).sort()).toEqual(['imagenTamanoBytes', 'imagenUrl']);
  });
});

describe('2026-12-05 Evento con su ficha tecnica en un solo formulario', () => {
  test('crea el evento sin ubicacion, con tematica Halloween y la ficha con la franja del evento', async () => {
    const res = await empleado.post('/api/v1/eventos').send(evento({
      nombre: 'Halloween 2026', ubicacion: undefined, inicio: `${dia(70)}T21:00`, fin: `${dia(71)}T03:00`,
      fichaTecnica: { tematica: 'Halloween', cantidadInvitados: 200, observaciones: 'Disfraces', servicios: [{ idServicio: 3, cantidad: 1 }] }
    }));
    expect(res.status).toBe(201);
    expect(res.body.datos.tematica).toBe('Halloween');
    const detalle = await empleado.get(`/api/v1/eventos/${res.body.datos.id}`);
    expect(detalle.body.datos.fichaTecnica).toMatchObject({ estado: 'pendiente', cantidadInvitados: 200, franjaHoraria: '21:00 - 03:00', tematica: { nombre: 'Halloween' } });
  });

  test('ficha invalida -> 422 con el campo de la ficha y el evento no se crea', async () => {
    const res = await empleado.post('/api/v1/eventos').send(evento({
      nombre: 'Salsa sin servicios', inicio: `${dia(72)}T21:00`, fin: `${dia(73)}T03:00`,
      fichaTecnica: { tematica: 'Salsa', cantidadInvitados: 50, servicios: [] }
    }));
    expect(res.status).toBe(422);
    expect(res.body.error.detalles.map((d) => d.campo)).toContain('fichaTecnica.servicios');
    expect(await db.obtenerUno("SELECT id_evento FROM evento WHERE nombre = 'Salsa sin servicios'")).toBeNull();
    const muchos = await empleado.post('/api/v1/eventos').send(evento({
      nombre: 'Salsa llena', capacidadMaxima: 10, inicio: `${dia(74)}T21:00`, fin: `${dia(75)}T03:00`,
      fichaTecnica: { tematica: 'Salsa', cantidadInvitados: 50, servicios: [{ idServicio: 3, cantidad: 1 }] }
    }));
    expect(muchos.status).toBe(422);
    expect(await db.obtenerUno("SELECT id_evento FROM evento WHERE nombre = 'Salsa llena'")).toBeNull();
  });
});

describe('HU-90 Consultar eventos (FR-004)', () => {
  test('HU-90 esc.1: por nombre, codigo, fecha, ubicacion o tipo y estado', async () => {
    const detalle = (await empleado.get(`/api/v1/eventos/${idEvento}`)).body.datos;
    for (const q of ['los 80', detalle.codigo, 'pista principal']) {
      expect((await empleado.get(`/api/v1/eventos?q=${encodeURIComponent(q)}`)).body.datos.some((e) => e.id === idEvento)).toBe(true);
    }
    const porFecha = await empleado.get(`/api/v1/eventos?fecha=${SAB}&estado=programado&tipo=tematico`);
    expect(porFecha.body.datos.map((e) => e.id)).toContain(idEvento);
  });

  test('HU-90 esc.2: detalle con adjuntos, ficha tecnica y asistentes', async () => {
    const res = await empleado.get(`/api/v1/eventos/${idEvento}`);
    expect(res.body.datos).toMatchObject({ fichaTecnica: null, asistentes: { total: 0, clientes: [] } });
    expect(res.body.datos.adjuntos).toHaveLength(1);
  });
});

describe('HU-94 Registrar la ficha tecnica (FR-010, FR-011, RN-24)', () => {
  test('HU-94 esc.1-2: tematica nueva «Retro 80s», franja, 250 invitados y servicios -> pendiente', async () => {
    const res = await empleado.post('/api/v1/fichas-tecnicas').send({
      idEvento,
      tematica: 'Retro 80s',
      franjaInicio: `${SAB}T21:00`,
      franjaFin: `${DOM}T03:00`,
      cantidadInvitados: 250,
      servicios: [{ idServicio: 3, cantidad: 1 }, { idServicio: 4, cantidad: 1 }, { idServicio: 5, cantidad: 1 }]
    });
    expect(res.status).toBe(201);
    expect(res.body.mensaje).toBe('Ficha tecnica registrada correctamente');
    expect(res.body.datos).toMatchObject({ estado: 'pendiente', cantidadInvitados: 250, franjaHoraria: '21:00 - 03:00', tematica: { nombre: 'Retro 80s' }, serviciosPendientes: 3 });
    idFicha = res.body.datos.id;
    expect((await empleado.get('/api/v1/tematicas')).body.datos.map((t) => t.nombre)).toContain('Retro 80s');
  });

  test('HU-94 esc.3 / RN-24: invitados sobre la capacidad, franja fuera del evento o evento con ficha -> impedido', async () => {
    const base = { idTematica: 1, franjaInicio: `${SAB}T21:00`, franjaFin: `${DOM}T03:00`, cantidadInvitados: 10, servicios: [{ idServicio: 3, cantidad: 1 }] };
    const ya = await empleado.post('/api/v1/fichas-tecnicas').send({ ...base, idEvento });
    expect(ya.status).toBe(409);
    expect(ya.body.error.mensaje).toBe('El evento ya tiene una ficha tecnica');

    const otro = (await empleado.post('/api/v1/eventos').send(evento({ nombre: 'Noche Disco', capacidadMaxima: 100, inicio: `${dia(70)}T21:00`, fin: `${dia(71)}T02:00` }))).body.datos.id;
    const invitados = await empleado.post('/api/v1/fichas-tecnicas').send({ ...base, idEvento: otro, franjaInicio: `${dia(70)}T21:00`, franjaFin: `${dia(71)}T02:00`, cantidadInvitados: 150 });
    expect(invitados.body.error.mensaje).toBe('Los invitados deben estar entre 0 y la capacidad del evento (100)');
    const fuera = await empleado.post('/api/v1/fichas-tecnicas').send({ ...base, idEvento: otro, franjaInicio: `${dia(70)}T20:00`, franjaFin: `${dia(71)}T02:00` });
    expect(fuera.body.error.mensaje).toBe('La franja horaria debe estar dentro de las fechas del evento');
    const negativo = await empleado.post('/api/v1/fichas-tecnicas').send({ ...base, idEvento: otro, cantidadInvitados: -1 });
    expect(negativo.status).toBe(422);
  });
});

describe('HU-95 Consultar fichas tecnicas (FR-012)', () => {
  test('HU-95 esc.1-2: por evento, tematica o franja; detalle con servicios e historial', async () => {
    expect((await empleado.get('/api/v1/fichas-tecnicas?q=retro 80s')).body.datos.map((f) => f.id)).toEqual([idFicha]);
    expect((await empleado.get(`/api/v1/fichas-tecnicas?evento=${idEvento}`)).body.datos[0].id).toBe(idFicha);
    const detalle = await empleado.get(`/api/v1/fichas-tecnicas/${idFicha}`);
    expect(detalle.body.datos.servicios).toHaveLength(3);
    expect(detalle.body.datos.historial[0].accion).toBe('crear');
  });
});

describe('HU-96 Actualizar una ficha tecnica (FR-013, RN-25)', () => {
  test('HU-96 esc.1: 280 invitados y Catering (Fotografo) agregado', async () => {
    const res = await empleado.put(`/api/v1/fichas-tecnicas/${idFicha}`).send({
      cantidadInvitados: 280,
      servicios: [{ idServicio: 3, cantidad: 1 }, { idServicio: 4, cantidad: 1 }, { idServicio: 5, cantidad: 2 }, { idServicio: 1, cantidad: 4 }]
    });
    expect(res.status).toBe(200);
    expect(res.body.datos).toMatchObject({ cantidadInvitados: 280 });
    expect(res.body.datos.servicios).toHaveLength(4);
    expect(res.body.datos.historial[0].accion).toBe('actualizar');
  });

  test('HU-96 esc.2: completada o cancelada no se modifica', async () => {
    const res = await empleado.put('/api/v1/fichas-tecnicas/2').send({ cantidadInvitados: 10 }); // semilla: completado
    expect(res.status).toBe(409);
    expect(res.body.error.mensaje).toBe('Una ficha completado no se puede modificar');
  });
});

describe('HU-97 Cambiar el estado de una ficha tecnica (FR-014, FR-015, RN-25)', () => {
  test('HU-97 esc.2: con servicios sin registrar no se completa e indica los pendientes', async () => {
    await empleado.patch(`/api/v1/fichas-tecnicas/${idFicha}/estado`).send({ estado: 'en_proceso', nota: 'Iniciando' });
    const res = await empleado.patch(`/api/v1/fichas-tecnicas/${idFicha}/estado`).send({ estado: 'completado' });
    expect(res.status).toBe(409);
    expect(res.body.error.mensaje).toBe('No se puede completar la ficha: hay servicios sin registrar');
    expect(res.body.error.detalles).toHaveLength(4);
  });

  test('HU-97 esc.1: con todos los servicios registrados pasa a completado con nota (SC-002)', async () => {
    for (const idServicio of [1, 3, 4, 5]) {
      const r = await empleado.patch(`/api/v1/fichas-tecnicas/${idFicha}/servicios/${idServicio}`).send({ registrado: true });
      expect(r.status).toBe(200);
    }
    const res = await empleado.patch(`/api/v1/fichas-tecnicas/${idFicha}/estado`).send({ estado: 'completado', nota: 'Todo confirmado' });
    expect(res.status).toBe(200);
    expect(res.body.datos.estado).toBe('completado');
    expect(res.body.datos.historial[0].valorNuevo).toEqual({ estado: 'completado', nota: 'Todo confirmado' });
  });
});

describe('HU-91 Actualizar un evento (FR-005, FR-006, RN-26)', () => {
  test('HU-91 esc.1: descripcion y hora de fin de un evento programado', async () => {
    const res = await empleado.put(`/api/v1/eventos/${idEvento}`).send({ descripcion: 'Con concurso de baile', fin: `${DOM}T04:00` });
    expect(res.status).toBe(200);
    expect(res.body.datos).toMatchObject({ descripcion: 'Con concurso de baile', fin: `${DOM}T04:00` });
  });

  test('HU-91 esc.3: el codigo no es modificable', async () => {
    expect((await empleado.put(`/api/v1/eventos/${idEvento}`).send({ codigo: 'E-OTRO' })).body.error.mensaje).toBe('El codigo del evento no se puede modificar');
  });

  test('HU-91 esc.2 / RN-26: en curso se amplia el fin; adelantar el inicio o acortar el fin se impide', async () => {
    await empleado.patch(`/api/v1/eventos/${idEvento}/estado`).send({ estado: 'en_curso' });
    expect((await empleado.put(`/api/v1/eventos/${idEvento}`).send({ fin: `${DOM}T05:00`, capacidadMaxima: 290 })).status).toBe(200);
    const inicio = await empleado.put(`/api/v1/eventos/${idEvento}`).send({ inicio: `${SAB}T20:00` });
    expect(inicio.status).toBe(409);
    const acortar = await empleado.put(`/api/v1/eventos/${idEvento}`).send({ fin: `${DOM}T01:00` });
    expect(acortar.body.error.mensaje).toBe('En un evento en curso la hora de fin solo se puede ampliar');
  });
});

describe('HU-92 Cambiar el estado de un evento (FR-007, FR-008, RN-27)', () => {
  test('HU-92 esc.1: programado -> en curso queda registrado (ya probado) y en curso no vuelve a programado', async () => {
    const res = await empleado.patch(`/api/v1/eventos/${idEvento}/estado`).send({ estado: 'programado' });
    expect(res.status).toBe(409);
    expect(res.body.error.mensaje).toBe('Un evento en_curso no puede pasar a programado. Estados validos: finalizado, cancelado.');
  });

  test('HU-92 esc.2 / RN-27: cancelar con motivo cancela la ficha y las actividades pendientes y notifica', async () => {
    // Evento semilla 4 (Halloween) con ficha pendiente 3; se programa un DJ para el evento.
    await db.ejecutar(
      "INSERT INTO agenda_empleado (id_empleados, id_evento, fecha, hora_inicio, hora_fin, estado, titulo) VALUES (3, 4, CURDATE() + INTERVAL 25 DAY, '21:00:00', '04:00:00', 'programada', 'DJ Halloween')"
    );
    const espia = jest.spyOn(notificador, 'enviar').mockResolvedValue(true);
    const sinMotivo = await empleado.patch('/api/v1/eventos/4/estado').send({ estado: 'cancelado' });
    expect(sinMotivo.status).toBe(422);

    const res = await empleado.patch('/api/v1/eventos/4/estado').send({ estado: 'cancelado', motivo: 'Fuerza mayor' });
    expect(res.status).toBe(200);
    expect(res.body.datos).toMatchObject({ estado: 'cancelado', motivoCancelacion: 'Fuerza mayor' });
    expect(res.body.datos.notificados).toContain('dj.daniel@correo.local');
    expect(espia).toHaveBeenCalledWith(expect.objectContaining({ asunto: 'Evento cancelado: Halloween Party' }));
    expect((await db.obtenerUno('SELECT estado FROM ficha_tecnica WHERE id_ficha_tecnica = 3')).estado).toBe('cancelado');
    expect((await db.obtenerUno("SELECT COUNT(*) AS n FROM agenda_empleado WHERE id_evento = 4 AND estado = 'programada'")).n).toBe(0);
  });
});

describe('HU-93 Generar el reporte de eventos (FR-009)', () => {
  test('HU-93 esc.1: por tipo, tematica y estado con fecha y hora de generacion; asistentes por evento', async () => {
    const res = await empleado.get('/api/v1/reportes/eventos');
    const d = res.body.datos;
    expect(d.generadoEn).toMatch(/T/);
    expect(Object.values(d.porTipo).reduce((s, n) => s + n, 0)).toBe(d.total);
    expect(d.porTematica['Retro 80s']).toBe(1);
    expect(d.porEstado.cancelado).toBeGreaterThanOrEqual(1);
    const asistentes = await empleado.get(`/api/v1/eventos/${idEvento}/asistentes`);
    expect(Array.isArray(asistentes.body.datos)).toBe(true);
  });
});

describe('HU-98 Generar el reporte de fichas tecnicas por tematica (FR-016)', () => {
  test('HU-98 esc.1: cantidad de eventos por tematica y resumen de cada evento', async () => {
    const res = await empleado.get('/api/v1/reportes/fichas-tecnicas');
    const retro = res.body.datos.porTematica.find((g) => g.tematica === 'Retro 80s');
    expect(retro.eventos).toBe(1);
    expect(retro.detalle[0]).toMatchObject({ invitados: 280, franja: '21:00 - 03:00' });
    expect(res.body.datos.generadoEn).toMatch(/T/);
  });
});
