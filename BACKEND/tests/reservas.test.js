/**
 * tests/reservas.test.js
 * Escenarios de aceptacion de la spec 013: HU-81 a HU-88 (RN-21, RN-22, RN-23).
 */

const { api, db, tokenDe } = require('./ayudantes');
const notificador = require('../src/utils/notificador');
const { Ingreso } = require('../src/models/Ingreso');

let admin;
let empleado;
let cliente; // usuario "cliente" = cliente 1 (Valentina)
let idSala;
let idReserva;

function dia(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toLocaleDateString('en-CA');
}
const D = dia(30);

beforeAll(async () => {
  admin = api(await tokenDe('admin@discoteca.local'));
  empleado = api(await tokenDe('empleado@discoteca.local'));
  cliente = api(await tokenDe('cliente@discoteca.local'));
});

afterEach(() => jest.restoreAllMocks());
afterAll(() => db.cerrar());

describe('HU-81 Gestionar los espacios reservables (FR-001)', () => {
  test('HU-81 esc.1: «Sala VIP 3» sala VIP, Segundo piso, capacidad 12, consumo minimo $ 1.200.000 -> activa', async () => {
    const res = await admin.post('/api/v1/espacios').send({ nombre: 'Sala VIP 3', tipo: 'sala_vip', zona: 'Segundo piso', capacidad: 12, consumoMinimo: 1200000 });
    expect(res.status).toBe(201);
    expect(res.body.datos).toMatchObject({ nombre: 'Sala VIP 3', tipo: 'sala_vip', capacidad: 12, consumoMinimo: 1200000, estado: 'activo' });
    idSala = res.body.datos.id;
    expect((await admin.post('/api/v1/espacios').send({ nombre: 'sala vip 3', tipo: 'mesa', capacidad: 2 })).status).toBe(409);
    expect((await empleado.post('/api/v1/espacios').send({ nombre: 'Mesa 9', tipo: 'mesa', capacidad: 2 })).status).toBe(403);
  });

  test('HU-81 esc.2: espacio con reservas futuras -> lista las reservas y pide confirmar', async () => {
    const res = await admin.patch('/api/v1/espacios/4/estado').send({ estado: 'inactivo' }); // Sala VIP 1 tiene la reserva semilla 2
    expect(res.status).toBe(409);
    expect(res.body.error.mensaje).toMatch(/Reenvie con "confirmar": true/);
    expect(res.body.error.detalles[0].mensaje).toMatch(/^R-SEED0002 /);
  });
});

describe('HU-82 Registrar una reserva (FR-002..FR-004, RN-21)', () => {
  const datos = (extra = {}) => ({ fecha: D, horaInicio: '22:00', horaFin: '03:00', tipo: 'sala_vip', idEspacio: idSala, numeroPersonas: 10, idCliente: 2, ...extra });

  test('HU-82 esc.1: sala VIP disponible para 10 personas -> pendiente con codigo unico', async () => {
    const res = await empleado.post('/api/v1/reservas').send(datos());
    expect(res.status).toBe(201);
    expect(res.body.mensaje).toBe('Reserva registrada correctamente');
    expect(res.body.datos).toMatchObject({ estado: 'pendiente', numeroPersonas: 10, inicio: `${D}T22:00`, fin: `${dia(31)}T03:00`, espacio: { id: idSala, tipo: 'sala_vip' }, origen: 'interno' });
    expect(res.body.datos.codigo).toMatch(/^R-[0-9A-F]{8}$/);
    idReserva = res.body.datos.id;
  });

  test('HU-82 esc.3 / RN-21: espacio ocupado o personas sobre la capacidad -> 409 con espacios sugeridos (SC-001)', async () => {
    const ocupado = await empleado.post('/api/v1/reservas').send(datos({ horaInicio: '23:00', horaFin: '02:00', idCliente: 3 }));
    expect(ocupado.status).toBe(409);
    expect(ocupado.body.error.mensaje).toBe('El espacio no esta disponible en ese horario');
    expect(ocupado.body.error.detalles.map((d) => d.mensaje)).toEqual(expect.arrayContaining(['Disponible: Sala VIP 1 (id 4)', 'Disponible: Sala VIP 2 (id 5)']));

    const capacidad = await empleado.post('/api/v1/reservas').send(datos({ fecha: dia(31), numeroPersonas: 15 }));
    expect(capacidad.body.error.mensaje).toBe('El numero de personas supera la capacidad del espacio (12)');
  });

  test('Caso limite: dos reservas simultaneas del mismo espacio -> la segunda 409', async () => {
    const otra = { ...datos({ fecha: dia(33), idEspacio: 1, tipo: 'mesa', numeroPersonas: 2 }) };
    const [a, b] = await Promise.all([empleado.post('/api/v1/reservas').send(otra), empleado.post('/api/v1/reservas').send({ ...otra, idCliente: 3 })]);
    expect([a.status, b.status].sort()).toEqual([201, 409]);
  });

  test('Caso limite: hora ya pasada -> rechazada', async () => {
    const hoy = new Date();
    const res = await empleado.post('/api/v1/reservas').send(datos({ fecha: hoy.toLocaleDateString('en-CA'), horaInicio: '00:00', horaFin: '00:30', idEspacio: 2, tipo: 'mesa', numeroPersonas: 2 }));
    expect(res.status).toBe(422);
    expect(res.body.error.mensaje).toBe('La fecha y hora de la reserva deben ser futuras');
  });

  test('HU-82 esc.2: cliente nuevo en el mismo flujo con sus validaciones', async () => {
    const res = await empleado.post('/api/v1/reservas').send({
      ...datos({ idCliente: undefined, idEspacio: 2, tipo: 'mesa', numeroPersonas: 4 }),
      cliente: { primerNombre: 'Ana', primerApellido: 'Toro', numeroDocumento: '1040555666', fechaNacimiento: '1998-08-08', telefono: '3004445566', correo: 'ana.toro@correo.local', idCategoria: 1, aceptaDatos: true }
    });
    expect(res.status).toBe(201);
    expect(res.body.datos.cliente.nombreCompleto).toBe('Ana Toro');
  });

  test('HU-82 esc.4 / FR-004: cliente VIP con un servicio adicional -> descuento de su nivel', async () => {
    // Cliente 6 = Diamante (20 %); servicio 4 Decoracion tematica $ 350.000
    const res = await empleado.post('/api/v1/reservas').send(datos({ fecha: dia(34), idCliente: 6, idEspacio: 5, numeroPersonas: 8, servicios: [{ idServicio: 4, cantidad: 1 }] }));
    expect(res.status).toBe(201);
    expect(res.body.datos.servicios[0]).toMatchObject({ servicio: 'Decoracion tematica', precioUnitario: 350000, descuentoPorcentaje: 20, descuento: 70000, total: 280000 });
    expect(res.body.datos.descuentoTotal).toBe(70000);
    const sinVip = await empleado.post('/api/v1/reservas').send(datos({ fecha: dia(35), idCliente: 2, idEspacio: 5, numeroPersonas: 8, servicios: [{ idServicio: 4 }] }));
    expect(sinVip.body.datos.servicios[0].descuentoPorcentaje).toBe(0);
  });
});

describe('HU-83 Consultar reservas (FR-005)', () => {
  test('HU-83 esc.1: por fecha, tipo, cliente o codigo; ordenable', async () => {
    const reserva = (await empleado.get(`/api/v1/reservas/${idReserva}`)).body.datos;
    expect((await empleado.get(`/api/v1/reservas?q=${reserva.codigo}`)).body.datos.map((r) => r.id)).toEqual([idReserva]);
    const porFecha = await empleado.get(`/api/v1/reservas?fecha=${D}&tipo=sala_vip&sort=cliente`);
    expect(porFecha.body.datos.some((r) => r.id === idReserva)).toBe(true);
    expect(porFecha.body.datos[0]).toEqual(expect.objectContaining({ inicio: expect.any(String), espacio: expect.any(Object), cliente: expect.any(Object), numeroPersonas: expect.any(Number), estado: expect.any(String) }));
    expect((await empleado.get('/api/v1/reservas?q=santiago')).body.datos.length).toBeGreaterThan(0);
  });

  test('HU-83 esc.2: sin coincidencias -> mensaje', async () => {
    expect((await empleado.get('/api/v1/reservas?q=nadie-asi')).body.mensaje).toBe('No se encontraron reservas');
  });
});

describe('HU-84 Actualizar una reserva (FR-006)', () => {
  test('HU-84 esc.1: cambiar la hora y las personas con el espacio disponible queda en el historial', async () => {
    const res = await empleado.put(`/api/v1/reservas/${idReserva}`).send({ horaInicio: '21:00', horaFin: '02:00', numeroPersonas: 8 });
    expect(res.status).toBe(200);
    expect(res.body.datos).toMatchObject({ inicio: `${D}T21:00`, numeroPersonas: 8 });
    const registro = await db.obtenerUno("SELECT * FROM bitacora WHERE entidad = 'reserva' AND id_entidad = ? AND accion = 'actualizar'", [idReserva]);
    expect(registro.valor_anterior.inicio).toBe(`${D}T22:00`);
  });

  test('HU-84 esc.2: el nuevo horario no esta disponible -> 409', async () => {
    const otra = await empleado.post('/api/v1/reservas').send({ fecha: dia(36), horaInicio: '22:00', horaFin: '02:00', idEspacio: idSala, numeroPersonas: 4, idCliente: 3 });
    expect(otra.status).toBe(201);
    const res = await empleado.put(`/api/v1/reservas/${idReserva}`).send({ fecha: dia(36) });
    expect(res.status).toBe(409);
  });
});

describe('2026-12-05 Un espacio por noche y valor de la reserva', () => {
  test('reservado esa noche -> no aparece en disponibles y otra reserva en otro horario da 409', async () => {
    const noche = dia(40);
    const primera = await empleado.post('/api/v1/reservas').send({ fecha: noche, horaInicio: '18:00', horaFin: '20:00', idEspacio: 1, numeroPersonas: 2, idCliente: 3 });
    expect(primera.status).toBe(201);
    const libres = await empleado.get(`/api/v1/espacios/disponibles?fecha=${noche}&horaInicio=22:00&personas=2&tipo=mesa`);
    expect(libres.body.datos.map((e) => e.id)).not.toContain(1);
    expect(libres.body.datos[0]).toHaveProperty('precioReserva');
    expect(libres.body.datos[0]).toHaveProperty('consumoMinimo');
    const segunda = await empleado.post('/api/v1/reservas').send({ fecha: noche, horaInicio: '22:00', horaFin: '02:00', idEspacio: 1, numeroPersonas: 2, idCliente: 2 });
    expect(segunda.status).toBe(409);
    const otraNoche = await empleado.get(`/api/v1/espacios/disponibles?fecha=${dia(41)}&horaInicio=22:00&personas=2&tipo=mesa`);
    expect(otraNoche.body.datos.map((e) => e.id)).toContain(1);
  });

  test('el administrador fija el valor de la reserva del espacio', async () => {
    const res = await admin.put('/api/v1/espacios/3').send({ precioReserva: 65000 });
    expect(res.status).toBe(200);
    expect(res.body.datos.precioReserva).toBe(65000);
    expect((await admin.put('/api/v1/espacios/3').send({ precioReserva: -1 })).status).toBe(422);
  });
});

describe('HU-85 Cambiar el estado de una reserva (FR-007, FR-008, RN-23)', () => {
  test('HU-85 esc.1: confirmar envia correo al cliente', async () => {
    const espia = jest.spyOn(notificador, 'enviar').mockResolvedValue(true);
    const res = await empleado.patch(`/api/v1/reservas/${idReserva}/estado`).send({ estado: 'confirmada' });
    expect(res.status).toBe(200);
    expect(res.body.datos.estado).toBe('confirmada');
    expect(espia.mock.calls[0][0].para[0]).toMatch(/^santiago/);
    expect((await empleado.patch(`/api/v1/reservas/${idReserva}/estado`).send({ estado: 'pendiente' })).status).toBe(409);
  });

  test('HU-85 esc.2 / RN-23: la reserva confirmada de la noche pasa a cumplida al registrar el ingreso', async () => {
    const nuevo = await empleado.post('/api/v1/clientes').send({ primerNombre: 'Pablo', primerApellido: 'Rios', numeroDocumento: '1040777888', fechaNacimiento: '1990-01-01', telefono: '3007778888', correo: 'pablo.rios@correo.local', idCategoria: 1, aceptaDatos: true });
    const idCliente = nuevo.body.datos.id;
    const noche = Ingreso.nocheDe();
    await db.ejecutar(
      `INSERT INTO reservas (codigo_qr, id_cliente, id_espacio, tipo_espacio, fecha, hora, hora_fin, numero_personas, descuento, estado, origen, fecha_creacion)
       VALUES ('R-TESTNOCH', ?, 3, 'mesa', ?, '23:00:00', '03:00:00', 2, 0, 'confirmada', 'interno', NOW())`,
      [idCliente, noche]
    );
    const entrada = await empleado.post('/api/v1/ingresos').send({ token: nuevo.body.datos.qr.token });
    expect(entrada.status).toBe(201);
    const reserva = await db.obtenerUno("SELECT estado, id_reserva FROM reservas WHERE codigo_qr = 'R-TESTNOCH'");
    expect(reserva.estado).toBe('cumplida');
    expect((await db.obtenerUno('SELECT id_reserva FROM ingresos WHERE id_ingreso = ?', [entrada.body.datos.ingreso.id])).id_reserva).toBe(reserva.id_reserva);
  });
});

describe('HU-86 Eliminar una reserva (FR-009, RN-22)', () => {
  test('HU-86 esc.1: una cancelada se elimina y queda en el historial', async () => {
    const res = await empleado.delete('/api/v1/reservas/3'); // semilla: cancelada
    expect(res.status).toBe(204);
    expect((await empleado.get('/api/v1/reservas/3')).status).toBe(404);
    const registro = await db.obtenerUno("SELECT * FROM bitacora WHERE entidad = 'reserva' AND id_entidad = 3 AND accion = 'eliminar'");
    expect(registro.valor_anterior.codigo).toBe('R-SEED0003');
    expect(registro.id_usuario).not.toBeNull();
  });

  test('HU-86 esc.2: confirmada o cumplida no se elimina', async () => {
    const res = await empleado.delete(`/api/v1/reservas/${idReserva}`);
    expect(res.status).toBe(409);
    expect(res.body.error.mensaje).toBe('Solo se eliminan reservas pendientes o canceladas; las confirmadas se cancelan');
    expect((await empleado.delete('/api/v1/reservas/4')).status).toBe(409);
  });
});

describe('HU-87 Generar el reporte de reservas (FR-010)', () => {
  test('HU-87 esc.1: mensual y sala VIP con totales por estado, ocupacion por espacio e ingresos de servicios', async () => {
    const res = await empleado.get('/api/v1/reportes/reservas?periodo=mensual&tipo=sala_vip');
    const d = res.body.datos;
    expect(Object.values(d.porEstado).reduce((s, n) => s + n, 0)).toBe(d.totalReservas);
    expect(d.reservas.every((r) => r.tipo === 'sala_vip')).toBe(true);
    expect(d.ingresosServiciosAdicionales).toBeGreaterThanOrEqual(280000);
    expect(d.ocupacionPorEspacio.length).toBeGreaterThan(0);
  });
});

describe('HU-88 Reservar como cliente (FR-011, FR-012)', () => {
  let mia;

  test('HU-88 esc.1: ve los espacios disponibles con su consumo minimo y reserva pendiente', async () => {
    const disponibles = await cliente.get(`/api/v1/espacios/disponibles?fecha=${dia(37)}&horaInicio=22:00&personas=4&tipo=mesa`);
    expect(disponibles.status).toBe(200);
    expect(disponibles.body.datos.every((e) => e.tipo === 'mesa' && e.capacidad >= 4 && e.consumoMinimo >= 0)).toBe(true);
    const res = await cliente.post('/api/v1/clientes/me/reservas').send({ fecha: dia(37), horaInicio: '22:00', idEspacio: disponibles.body.datos[0].id, numeroPersonas: 4, idCliente: 2 });
    expect(res.status).toBe(201);
    expect(res.body.datos).toMatchObject({ estado: 'pendiente', origen: 'cliente', cliente: { id: 1 } }); // se ignora otro idCliente
    mia = res.body.datos.id;
  });

  test('HU-88 esc.2: Mis reservas muestra solo las propias (RNF-PRI-02)', async () => {
    const res = await cliente.get('/api/v1/clientes/me/reservas');
    expect(res.body.datos.every((r) => r.cliente.id === 1)).toBe(true);
    expect(res.body.datos.some((r) => r.id === mia)).toBe(true);
    expect((await cliente.get('/api/v1/reservas')).status).toBe(403);
  });

  test('HU-88 esc.3: cancelar con 2 h de anticipacion; ajena o tardia -> rechazo', async () => {
    const res = await cliente.patch(`/api/v1/clientes/me/reservas/${mia}/cancelacion`);
    expect(res.status).toBe(200);
    expect(res.body.datos.estado).toBe('cancelada');
    expect((await cliente.patch(`/api/v1/clientes/me/reservas/${idReserva}/cancelacion`)).status).toBe(403);

    const pronto = new Date(Date.now() + 60 * 60 * 1000); // en 1 hora
    const texto = pronto.toLocaleString('sv-SE').slice(0, 16);
    await db.ejecutar(
      `INSERT INTO reservas (codigo_qr, id_cliente, id_espacio, tipo_espacio, fecha, hora, hora_fin, numero_personas, descuento, estado, origen, fecha_creacion)
       VALUES ('R-TESTPRON', 1, 6, 'mesa', ?, ?, ?, 2, 0, 'pendiente', 'cliente', NOW())`,
      [texto.slice(0, 10), `${texto.slice(11)}:00`, `${texto.slice(11)}:00`]
    );
    const { id_reserva } = await db.obtenerUno("SELECT id_reserva FROM reservas WHERE codigo_qr = 'R-TESTPRON'");
    const tarde = await cliente.patch(`/api/v1/clientes/me/reservas/${id_reserva}/cancelacion`);
    expect(tarde.status).toBe(409);
    expect(tarde.body.error.mensaje).toBe('Solo puede cancelar su reserva hasta 2 horas antes de la hora reservada');
  });
});
