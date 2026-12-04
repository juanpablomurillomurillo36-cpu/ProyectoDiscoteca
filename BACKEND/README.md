# discoteca-api · Ibiza Night Club

API REST del **Sistema de Gestión Integral para Discoteca** (Envigado). Cubre usuarios y permisos, inventario, compras, clientes y VIP, control de entradas con QR, reservas, eventos, pedidos, ventas, notificaciones por Telegram, programa de puntos e indicadores.

- **Tecnología**: Node.js 20+, Express 5 y MySQL 8, programada con POO y encapsulamiento.
- **Método**: *Spec-Driven Development* con GitHub spec-kit. Las reglas del proyecto están en [`../.specify/memory/constitution.md`](../.specify/memory/constitution.md) (v2.2.0) y las 22 specs en [`../specs/`](../specs/).
- **Alcance**: esta carpeta es el backend; el frontend vanilla (Atomic Design) está en [`../FRONTEND`](../FRONTEND/README.md) y consume esta API.

---

## 1. Cómo arrancar la aplicación

### 1.1 Requisitos

| Requisito | Versión | Para qué |
|---|---|---|
| [Node.js](https://nodejs.org) (incluye npm) | **20 o superior** | Ejecutar la API (`fetch` nativo, `node --watch`) |
| [MySQL Server](https://dev.mysql.com/downloads/) | **8.x**, encendido | Base de datos. Debe tener un usuario con permiso para crear bases (p. ej. `root`) |
| Cuenta de Telegram | — | *Opcional*: notificaciones por Telegram. Sin ella todo sale por correo o por la consola |
| Postman | — | *Opcional*: probar la API a mano con la colección incluida |

Verifique las versiones:

```bash
node -v      # v20.x o superior
mysql --version
```

### 1.2 Pasos

**1. Instalar las dependencias** (desde la carpeta `BACKEND/`):

```bash
cd BACKEND
npm install
```

**2. Crear el archivo de configuración `.env`** a partir de la plantilla:

```bash
cp .env.example .env          # Linux / macOS / Git Bash
copy .env.example .env        # Windows (cmd o PowerShell)
```

Edítelo y complete **como mínimo** estas variables:

| Variable | Obligatoria | Ejemplo | Descripción |
|---|---|---|---|
| `DB_USER` / `DB_PASSWORD` | ✅ | `root` / `su_clave` | Usuario de MySQL con permiso para crear bases |
| `DB_NAME` | ✅ | `discoteca` | Base de desarrollo. `npm run db:reset` la **borra y la crea** |
| `DB_NAME_TEST` | ✅ para las pruebas | `discoteca_test` | Base de las pruebas; debe ser **distinta** de `DB_NAME` |
| `JWT_SECRET` | ✅ | (aleatorio, 64 caracteres) | Firma de los tokens. Genérelo con `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `PORT` | — | `3000` | Puerto HTTP |
| `DB_HOST` / `DB_PORT` | — | `localhost` / `3306` | Servidor MySQL |
| `JWT_EXPIRES_IN` | — | `8h` | Duración de la sesión |
| `CORS_ORIGIN` | — | `http://localhost:5500` | Orígenes del frontend autorizados, separados por coma |
| `APP_URL` | — | `http://localhost:5500` | Dirección del frontend para los enlaces de los correos |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` | — | | Correo real. **Vacío** = los correos se escriben en la consola |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_BOT_USERNAME` | — | `123456:ABC…` / `IbizaNightClubBot` | Bot de Telegram (ver el paso 4). **Vacío** = sin Telegram, todo por correo |
| `TELEGRAM_POLLING_SEGUNDOS`, `TELEGRAM_TIMEOUT_MS`, `TELEGRAM_CACHE_SEGUNDOS` | — | `3`, `10000`, `60` | Pausa del *long polling* tras un error, límite de espera de cada llamada a Telegram y vida de la caché |

> El `.env` **no se sube a git**: tiene credenciales. El que se versiona es `.env.example`.

**3. Crear la base de datos con su estructura y los datos de prueba:**

```bash
npm run db:reset
```

El comando crea la base `DB_NAME` y ejecuta `database/01_schema.sql` (tablas) y `database/02_datos_prueba.sql` (datos semilla). ⚠️ Si la base ya existía, **la borra** con todos sus datos.

**4. (Opcional) Conectar el bot de Telegram:**

1. En Telegram, escriba a **@BotFather**, envíe `/newbot` y siga los pasos.
2. Copie el token que le entrega en `TELEGRAM_BOT_TOKEN` y el nombre del bot, sin `@`, en `TELEGRAM_BOT_USERNAME`.
3. Al arrancar, la API empieza a recibir los mensajes del bot sola, por *long polling*: no necesita una URL pública.

**5. Arrancar el servidor:**

```bash
npm run dev      # desarrollo: se reinicia solo al guardar cambios
# o
npm start        # normal
```

Si todo está bien, verá un banner como este:

```
==============================================================
  discoteca-api  ·  API REST Sistema de Gestion Discoteca
==============================================================
  Entorno        : development
  Servidor       : http://localhost:3000
  Recursos       : http://localhost:3000/api/v1
  Estado salud   : http://localhost:3000/api/v1/salud
  Base de datos  : discoteca @ localhost:3306
  Telegram       : @IbizaNightClubBot (long polling)
==============================================================
```

**6. Comprobar que funciona:**

| Qué | Cómo |
|---|---|
| API y base de datos activas | Abra <http://localhost:3000/api/v1/salud> en el navegador |
| Documentación interactiva (Swagger) | <http://localhost:3000/api/v1/docs> |
| Iniciar sesión y obtener un token | `curl -X POST localhost:3000/api/v1/auth/login -H "Content-Type: application/json" -d "{\"usuario\":\"admin\",\"contrasena\":\"Discoteca2026*\"}"` |
| Usar el token | Envíe la cabecera `Authorization: Bearer <token>` en las demás peticiones |

**Usuarios semilla** (todos con la clave `Discoteca2026*`):

| Usuario | Correo | Rol |
|---|---|---|
| `admin` / `admin2` | `admin@` / `admin2@discoteca.local` | Administrador |
| `empleado` | `empleado@discoteca.local` | Empleado |
| `cliente` | `cliente@discoteca.local` | Cliente (Valentina Ospina) |
| `portero` | `portero@discoteca.local` | Personal de ingreso |
| `supervisor` | `supervisor@discoteca.local` | Supervisor |

### 1.3 Problemas comunes

| Mensaje o síntoma | Causa y solución |
|---|---|
| `No se pudo iniciar el servidor. ... ECONNREFUSED` | MySQL está apagado: inicie el servicio de MySQL |
| `Access denied for user` | `DB_USER` o `DB_PASSWORD` incorrectos en `.env` |
| `Unknown database 'discoteca'` | Falta el paso 3: `npm run db:reset` |
| `Falta la variable de entorno "...". Revise su archivo .env` | Falta una variable obligatoria en `.env` (paso 2) |
| `EADDRINUSE: address already in use :::3000` | El puerto está ocupado: cierre el otro proceso o cambie `PORT` |
| `Defina DB_NAME_TEST ... distinto de DB_NAME` (al correr pruebas) | Ponga en `DB_NAME_TEST` una base diferente de `DB_NAME` |
| Banner: `Telegram : sin configurar (solo correo)` | `TELEGRAM_BOT_TOKEN` vacío (es opcional, ver el paso 4) |
| `GET /api/v1/telegram/estado` responde 503 | Token del bot inválido o sin conexión con Telegram |

### 1.4 Scripts disponibles

| Script | Qué hace |
|---|---|
| `npm run dev` / `npm start` | Arranca el servidor (`index.js`), con o sin recarga automática |
| `npm run db:reset` | **Borra** y recrea `DB_NAME` con el schema y los datos semilla |
| `npm run db:reset:test` | Igual, para `DB_NAME_TEST` |
| `npm test` | Pruebas automáticas Jest + Supertest (recrean `DB_NAME_TEST`) |
| `npm run test:api` | Ejecuta con **Newman** la colección Postman completa contra la API real |
| `npm run docs:api` | Regenera la colección Postman y el `openapi.json` desde las rutas reales |
| `npm run telegram:probar` | Prueba **en vivo** contra el bot real de Telegram (pide abrir un enlace y pulsar botones) |
| `npm run token -- <correo>` | Firma un token de desarrollo para un usuario semilla, sin pasar por el login |

---

## 2. Cómo está hecha

### 2.1 Arquitectura en capas (POO)

```
               HTTP (JSON)
                   │
┌──────────────────▼───────────────────┐  src/config/app.js
│ helmet → cors → json → logger        │  cabeceras de seguridad, orígenes, cuerpo, registro
├──────────────────────────────────────┤  src/routes/*.routes.js
│ RUTAS   /api/v1/<recurso>            │  autenticar → exigirPermiso → validar parámetros
├──────────────────────────────────────┤  src/controllers/*.controller.js
│ CONTROLADORES                        │  traducen HTTP ↔ servicio y arman el sobre de respuesta
├──────────────────────────────────────┤  src/services/*.service.js
│ SERVICIOS                            │  reglas de negocio (RN-xx), validación, transacciones y SQL
├──────────────────────────────────────┤  src/models/*.js
│ MODELOS                              │  clases con campos #privados: desdeFila / aFilaBaseDatos / toJSON
├──────────────────────────────────────┤  src/config/database.js
│ BASE DE DATOS (MySQL, pool mysql2)   │  consultas parametrizadas, conTransaccion()
└──────────────────────────────────────┘
      cualquier error ──► middleware/errorHandler.js ──► { ok:false, error }
```

**Una cadena por entidad.** Cada entidad tiene sus cuatro archivos con el mismo nombre, y cada capa solo llama a la de abajo:

```
app.js ──app.use('/api/v1/usuarios')──► routes/usuario.routes.js
                                          └─► controllers/usuario.controller.js
                                                └─► services/usuario.service.js
                                                      └─► models/Usuario.js  (class Usuario)
```

- **No hay puntos únicos de importación**: no existen `models/index.js` ni `routes/index.js`. Cada archivo hace `require` directo de lo que usa (`require('../models/Venta')`), y `config/app.js` monta cada route con su propio `app.use('/api/v1', require('../routes/x.routes'))`.
- **Un archivo por tabla en cada capa**: 58 tablas = 58 modelos = 58 services = 58 controllers = 58 routes (tabla en la sección 2.13).
- Cada route declara sus **URLs completas** (`router.get('/clientes/me/puntos', ...)`) y su propia autenticación; así un endpoint puede vivir en la entidad que lo resuelve aunque su URL empiece por otro recurso.
- Una route solo requiere **su** controller, y un controller solo **su** service. Los services sí pueden usarse entre sí (por ejemplo, `venta.service` pide a `detalleVenta.service` que guarde las líneas y a `movimientoInventario.service` que descuente existencias).
- Lo que no es una tabla se reparte entre las entidades: `/auth/login` está en usuario, `/auth/recuperar` en tokenRecuperacion, `/auth/logout` en tokenRevocado, `/auth/accesos` en acceso; cada `/reportes/x` y cada `/configuracion/x` en su entidad; los `/indicadores` en la entidad que miden y `/cartelera` en evento.

**Convenciones POO** (constitución, Principio II, y `PROMNT.MD`):

- **Modelos**: cada entidad es una clase con campos privados (`#nombre`), getters y setters, y tres métodos:
  - `static desdeFila(fila)`: fila de MySQL → objeto. Traduce los nombres de columna (`nombre_rol`) a los de la API (`nombre`).
  - `aFilaBaseDatos()`: objeto → columnas. **Toda escritura en la base de datos sale de aquí.**
  - `toJSON()`: lo que se devuelve al cliente. Nunca expone contraseñas ni tokens.
  - Las clases que solo existen para su entidad (detalles, adjuntos, tokens, configuraciones, tablas intermedias) están **dentro del archivo de su modelo dueño**, y cada archivo exporta `{ Clase, ...internas }`. Ejemplo: `models/Venta.js` exporta `{ Venta, DetalleVenta }`.
- **Servicios**: una clase por entidad exportada como **instancia única**. Cada método sigue el mismo orden: **normalizar → validar → instanciar el modelo → persistir con SQL parametrizado (`aFilaBaseDatos()`) → devolver el objeto**. Validan con `ColectorErrores`. Las escrituras de varias tablas van en `db.conTransaccion()` con bloqueo `FOR UPDATE`.
- **Controladores**: delgados (de 3 a 8 líneas por método, sin SQL ni reglas de negocio). Sus métodos se envuelven en `capturarAsync`, así un error asíncrono llega siempre al manejador central.
- **Errores**: se lanzan como `AppError` (`AppError.noEncontrado(...)`, `AppError.reglaNegocio(...)`…). El manejador global los convierte en el código HTTP y el sobre de error.

### 2.2 Recorrido de una petición (ejemplo: registrar una venta)

1. `POST /api/v1/ventas` llega a `routes/venta.routes.js`.
2. `autenticar` verifica el JWT (firma, vencimiento, que no esté revocado) y carga el usuario con sus permisos.
3. `exigirPermiso('ventas.crear')` responde 403 si el rol no lo tiene.
4. `VentaController.crear` llama a `ventaService.crear(req.body, req.usuario)`.
5. El servicio valida los datos (422 con `detalles` por campo) y abre una **transacción**:
   - Bloquea los productos y verifica la existencia.
   - Aplica el descuento VIP y calcula los totales.
   - Descuenta el inventario y dispara el gancho del programa de puntos.
   - Escribe la bitácora.
   - Si algo falla, **no queda nada a medias**.
6. El controlador responde `201 { ok: true, mensaje, datos }` con la cabecera `Location`.

### 2.3 Respuestas y códigos HTTP

Todas las respuestas usan el mismo sobre, el estándar `{ ok, data, meta, error }` con los nombres en español: `datos` = `data`.

```json
{ "ok": true, "mensaje": "Venta registrada correctamente", "datos": { "id": 6 }, "meta": { "total": 6, "pagina": 1, "limite": 10, "totalPaginas": 1 } }
{ "ok": false, "error": { "codigo": "VALIDACION", "mensaje": "…", "detalles": [{ "campo": "metodoPago", "mensaje": "…" }] } }
```

| Código | Cuándo | `error.codigo` |
|---|---|---|
| 200 / 201 / 204 | Éxito, recurso creado, sin contenido | — |
| 400 | JSON mal formado, id no numérico, cuerpo vacío | `SOLICITUD_INCORRECTA` |
| 401 | Sin token, token inválido o sesión cerrada | `NO_AUTENTICADO` |
| 403 | El rol no tiene el permiso | `ACCESO_DENEGADO` |
| 404 | Recurso o ruta inexistente | `NO_ENCONTRADO`, `RUTA_NO_ENCONTRADA` |
| 409 | Duplicado o regla de negocio (p. ej. sin existencia) | `DUPLICADO`, `REGLA_NEGOCIO` |
| 422 | Validación de campos | `VALIDACION` |
| 500 | Error interno (nunca se envían trazas) | `INTERNO`, `BASE_DATOS` |
| 502 / 503 / 504 | La API externa (Telegram) falló, no está disponible o no respondió a tiempo | `API_EXTERNA_ERROR`, `API_EXTERNA_NO_DISPONIBLE`, `API_EXTERNA_TIEMPO_AGOTADO` |

Los listados admiten `?page`, `?limit` (hasta 100), `?q` (búsqueda) y filtros propios, y devuelven la paginación en `meta`.

### 2.4 Base de datos

- `database/01_schema.sql` crea **todas las tablas**. Parte del modelo físico original del curso (`schemadatabases.sql`, ya retirado del repositorio porque este archivo lo reemplaza) con la regla de **cambio mínimo**: se conservan los nombres existentes y solo se agrega lo que una spec exige.
- Cada cambio queda justificado en `database/CAMBIOS.md`, con la spec y el requisito que lo pide.
- `database/02_datos_prueba.sql` carga los **datos semilla**: usuarios, productos, clientes, VIP, reservas, eventos, ventas, plantillas, recompensas…
- La tabla **`bitacora`** registra quién cambió qué y cuándo, con los valores anterior y nuevo, en todos los módulos.

### 2.5 Seguridad

- **Autenticación**: JWT (`Authorization: Bearer`) con identificador único (`jti`), de modo que cerrar sesión **revoca** ese token. Las contraseñas se guardan con **bcrypt**.
- **Bloqueo**: 15 minutos tras 3 intentos fallidos de inicio de sesión. La recuperación de contraseña usa un enlace de un solo uso, del que solo se guarda el hash.
- **Autorización por permisos** (`modulo.accion`, p. ej. `ventas.crear`): cada rol tiene su lista, que se verifica en el servidor en cada ruta. El rol Cliente solo ve lo suyo (`/clientes/me/...`).
- **Capa HTTP**: `helmet` añade las cabeceras de seguridad y `cors` restringe los orígenes a `CORS_ORIGIN`.
- **Datos**: consultas siempre parametrizadas (sin SQL concatenado). Los secretos (`JWT_SECRET`, `TELEGRAM_BOT_TOKEN`) viven solo en `.env`.

### 2.6 Notificaciones y API externa (Telegram)

- `src/utils/notificador.js` es el **servicio único** de avisos: recuperación de contraseña, reservas, recordatorios, comprobantes, alertas de stock, campañas, cumpleaños…
- Cada aviso se entrega por **Telegram** si la persona vinculó su cuenta con el bot. Si no, por **correo**; si no tiene ninguno, se registra como omitido.
- `src/utils/telegram.js` es el cliente de la Telegram Bot API con `fetch` nativo:
  - Límite de espera configurable (`TELEGRAM_TIMEOUT_MS`).
  - Reintento ante el límite de envíos de Telegram (429).
  - Traducción de las fallas a 502, 503 y 504.
  - Caché del estado del bot (`GET /api/v1/telegram/estado`).
- El bot recibe `/start <código>` (vincular), `/baja`, `/ayuda` y el botón «Darme de baja» por *long polling*.

### 2.7 Procesos en segundo plano (`index.js`)

| Cada | Proceso |
|---|---|
| minuto | Campañas programadas que ya llegaron a su hora y felicitación de cumpleaños (una vez al día, a la hora configurada) |
| 15 minutos | Recordatorios de las actividades de eventos |
| hora | Resumen de alertas de stock y vencimiento de condiciones VIP |
| continuo | *Long polling* del bot de Telegram (si hay token) |

### 2.8 Módulos conectados entre sí

Algunos efectos entre módulos ocurren **dentro de la misma transacción**, por medio de suscripciones:

- Registrar un ingreso → la reserva del cliente pasa a «cumplida» y suma puntos por ingreso.
- Pagar una venta → descuenta existencias y otorga puntos (con el multiplicador VIP); anularla devuelve las existencias y revierte los puntos.
- Cancelar una reserva → cancela sus pre-pedidos. Cobrar un pedido → crea la venta y pasa el pedido a «pagado».

### 2.9 Pruebas y documentación

| Herramienta | Qué cubre | Cómo |
|---|---|---|
| **Jest + Supertest** | Cada escenario de aceptación de las specs (una `describe` por historia de usuario) | `npm test` (411 pruebas) |
| **Postman + Newman** | Cada endpoint con un caso de éxito y uno de error, en una carpeta por spec | `npm run test:api` (527 peticiones, 2 099 aserciones), o importe `docs/postman/*.json` en Postman |
| **Swagger / OpenAPI 3** | Documentación interactiva de los 251 endpoints | <http://localhost:3000/api/v1/docs> |
| **Prueba en vivo** | Integración real con Telegram | `npm run telegram:probar` |

La colección y el `openapi.json` se generan desde la lista **real** de rutas de Express. El generador falla si un endpoint queda sin probar.

El detalle (carpetas, qué verifica cada petición y cómo ejecutarlas) está en la [sección 3](#3-documentación-de-pruebas-por-spec-postman-newman-y-swagger).

### 2.10 Desarrollo guiado por specs (spec-kit)

Cada funcionalidad nace en `../specs/NNN-modulo/` y sigue el flujo de spec-kit:

```
spec.md (+ ## Clarifications) → plan.md + research.md + data-model.md + contracts/api.md + quickstart.md → tasks.md [X] → código + pruebas
```

El código cita las historias y requisitos que implementa (`HU-120`, `FR-003`, `RN-34`). Así se puede rastrear cada línea hasta su spec.

### 2.11 Estructura de carpetas

```
BACKEND/
├── index.js                 arranque: verifica MySQL, escucha, programadores, long polling, apagado ordenado
├── .env.example             plantilla de configuración
├── src/
│   ├── config/              env.js (configuración), database.js (pool y transacciones),
│   │                        app.js (Express + Swagger + un app.use por cada route)
│   ├── middleware/          autenticacion, errorHandler, logger, validarParametros
│   ├── utils/               AppError, respuesta, mensajes, constants, validadores, consulta, fechas,
│   │                        notificador, telegram, CacheTTL, soportes, indicadores
│   ├── models/              un archivo por tabla (58), con su clase (ver 2.13)
│   ├── services/            x.service.js: reglas de negocio de la entidad x (58)
│   ├── controllers/         x.controller.js: solo llama a x.service (58)
│   └── routes/              x.routes.js: solo llama a x.controller (58, sin index.js)
├── database/                01_schema.sql, 02_datos_prueba.sql, CAMBIOS.md
├── docs/
│   ├── api/                 casos.js (casos de prueba), generar.js, rutas.js, openapi.json
│   └── postman/             colección, environment y reporte de Newman
├── scripts/                 db.js, generarToken.js, newman.js, probarTelegram.js
└── tests/                   un archivo por spec (roles.test.js … telegramApi.test.js)
```

### 2.12 Módulos implementados

| Spec | Recursos (`/api/v1/…`) |
|---|---|
| 001 Roles y permisos | `roles`, `permisos` |
| 002 Usuarios | `usuarios` |
| 003 Acceso | `auth` (login, logout, registro, recuperar, restablecer, sesión, accesos) |
| 004 Proveedores | `proveedores` |
| 005 Productos y existencias | `productos`, `configuracion/alertas-stock` |
| 006 Compras | `compras` |
| 007 Clientes | `categorias-clientes`, `clientes`, `clientes/me` |
| 008 Clientes VIP | `clientes-vip`, `niveles-vip` |
| 009 Control de entradas | `ingresos`, `qr`, `configuracion/aforo` |
| 010 Servicios | `servicios` |
| 011 Empleados | `categorias-empleados`, `empleados` |
| 012 Agenda de empleados | `agenda-empleados` |
| 013 Reservas | `espacios`, `reservas`, `clientes/me/reservas` |
| 014 Eventos | `eventos`, `fichas-tecnicas`, `tematicas` |
| 015 Agenda de eventos | `agenda-eventos`, `cartelera` (pública), `clientes/me/eventos`, `configuracion/recordatorios-eventos` |
| 016 Pedidos | `pedidos`, `clientes/me/pedidos` |
| 017 Ventas | `ventas`, `pedidos/:id/cobro` |
| 018 Notificaciones | `telegram`, `campanas`, `plantillas`, `listas`, `suscripciones`, `configuracion/cumpleanos` |
| 019 Programa de puntos | `puntos`, `clientes/me/puntos` |
| 020 Desempeño | `indicadores` |
| 021 API externa Telegram | `telegram/estado` |
| Reportes | `reportes/*` (uno por módulo) |

En `GET /api/v1` está la lista completa de recursos, y en `/api/v1/docs`, el detalle de cada endpoint.

### 2.13 Una cadena por tabla

**58 tablas = 58 modelos = 58 services = 58 controllers = 58 routes.** Cada fila es una cadena `x.routes.js → x.controller.js → x.service.js → models/X.js`, y cada service escribe en su tabla con su clase (`aFilaBaseDatos()`). Las URLs se agrupan por entidad, no por prefijo: por ejemplo, `/clientes/me/puntos` está en `movimientoPuntos.routes.js` porque devuelve el kardex de puntos.

| Entidad (`x`) | Modelo | Tabla | Endpoints | URLs |
|---|---|---|---|---|
| `acceso` | `models/Acceso.js` | `accesos` | 1 | `GET /auth/accesos` |
| `adjuntoCompra` | `models/AdjuntoCompra.js` | `adjuntos_compra` | 1 | `POST /compras/:id/adjuntos` |
| `adjuntoEvento` | `models/AdjuntoEvento.js` | `adjuntos_evento` | 1 | `POST /eventos/:id/adjuntos` |
| `adjuntoVip` | `models/AdjuntoVip.js` | `adjuntos_vip` | 1 | `POST /clientes-vip/:id/adjuntos` |
| `agendaEmpleado` | `models/AgendaEmpleado.js` | `agenda_empleado` | 7 | `GET /agenda-empleados`, `POST /agenda-empleados`, `GET /agenda-empleados/:id` y 4 más |
| `agendaEvento` | `models/AgendaEvento.js` | `agenda_eventos` | 7 | `GET /agenda-eventos`, `POST /agenda-eventos`, `GET /agenda-eventos/:id` y 4 más |
| `agendaEventoServicio` | `models/AgendaEventoServicio.js` | `agenda_evento_servicio` | 1 | `GET /agenda-eventos/:id/servicios` |
| `bitacora` | `models/Bitacora.js` | `bitacora` | 1 | `GET /usuarios/:id/historial` |
| `campana` | `models/Campana.js` | `campanas` | 6 | `GET /campanas`, `POST /campanas`, `GET /campanas/:id` y 3 más |
| `categoriaCliente` | `models/CategoriaCliente.js` | `categoria_cliente` | 6 | `GET /categorias-clientes`, `POST /categorias-clientes`, `GET /categorias-clientes/:id` y 3 más |
| `categoriaEmpleado` | `models/CategoriaEmpleado.js` | `categoria_empleado` | 5 | `GET /categorias-empleados`, `POST /categorias-empleados`, `GET /categorias-empleados/:id` y 2 más |
| `cliente` | `models/Cliente.js` | `clientes` | 12 | `POST /auth/registro`, `GET /clientes/me`, `PUT /clientes/me` y 9 más |
| `clienteVip` | `models/ClienteVip.js` | `clientes_vip` | 6 | `GET /clientes-vip`, `POST /clientes-vip`, `GET /clientes-vip/:id` y 3 más |
| `codigoQR` | `models/CodigoQR.js` | `codigos_qr` | 4 | `POST /clientes/:id/qr`, `GET /qr`, `PATCH /qr/:id/estado`, `GET /qr/:token/cliente` |
| `codigoVinculacion` | `models/CodigoVinculacion.js` | `codigos_vinculacion` | 2 | `POST /telegram/vinculos`, `POST /telegram/clientes/:id/vinculos` |
| `compra` | `models/Compra.js` | `compras` | 6 | `GET /compras`, `POST /compras`, `GET /compras/:id` y 3 más |
| `configAforo` | `models/ConfigAforo.js` | `config_aforo` | 2 | `GET /configuracion/aforo`, `PUT /configuracion/aforo` |
| `configAlertasStock` | `models/ConfigAlertasStock.js` | `config_alertas_stock` | 3 | `GET /configuracion/alertas-stock`, `PUT /configuracion/alertas-stock`, `POST /configuracion/alertas-stock/enviar-resumen` |
| `configCumpleanos` | `models/ConfigCumpleanos.js` | `config_cumpleanos` | 3 | `GET /configuracion/cumpleanos`, `PUT /configuracion/cumpleanos`, `POST /configuracion/cumpleanos/ejecucion` |
| `configRecordatorio` | `models/ConfigRecordatorio.js` | `config_recordatorios` | 2 | `GET /configuracion/recordatorios-eventos`, `PUT /configuracion/recordatorios-eventos` |
| `detalleCompra` | `models/DetalleCompra.js` | `detalle_compras` | 1 | `GET /compras/:id/detalles` |
| `detallePedido` | `models/DetallePedido.js` | `detalle_pedido` | 1 | `GET /pedidos/:id/detalles` |
| `detalleReserva` | `models/DetalleReserva.js` | `detalle_reserva` | 1 | `GET /reservas/:id/detalles` |
| `detalleVenta` | `models/DetalleVenta.js` | `detalle_ventas` | 1 | `GET /ventas/:id/detalles` |
| `documentoProveedor` | `models/DocumentoProveedor.js` | `documentos_proveedor` | 1 | `POST /proveedores/:id/documentos` |
| `empleado` | `models/Empleado.js` | `empleados` | 6 | `GET /empleados`, `POST /empleados`, `GET /empleados/:id` y 3 más |
| `envio` | `models/Envio.js` | `envios` | 1 | `GET /campanas/metricas` |
| `espacio` | `models/Espacio.js` | `espacios` | 6 | `GET /espacios/disponibles`, `GET /espacios`, `POST /espacios` y 3 más |
| `evento` | `models/Evento.js` | `evento` | 15 | `GET /clientes/me/eventos`, `POST /clientes/me/eventos`, `GET /clientes/me/eventos/:id` y 12 más |
| `eventoServicio` | `models/EventoServicio.js` | `evento_servicios` | 1 | `PUT /clientes/me/eventos/:id/servicios` |
| `fichaServicio` | `models/FichaServicio.js` | `ficha_servicio` | 1 | `PATCH /fichas-tecnicas/:id/servicios/:idServicio` |
| `fichaTecnica` | `models/FichaTecnica.js` | `ficha_tecnica` | 7 | `GET /fichas-tecnicas`, `POST /fichas-tecnicas`, `GET /fichas-tecnicas/:id` y 4 más |
| `ingreso` | `models/Ingreso.js` | `ingresos` | 6 | `GET /ingresos`, `POST /ingresos`, `GET /ingresos/ocupacion` y 3 más |
| `intentoFallido` | `models/IntentoFallido.js` | `intentos_fallidos` | 1 | `GET /ingresos/intentos-fallidos` |
| `listaCliente` | `models/ListaCliente.js` | `lista_cliente` | 3 | `POST /listas/:id/miembros`, `POST /listas/:id/importacion`, `GET /listas/:id/exportacion` |
| `listaDestinatarios` | `models/ListaDestinatarios.js` | `listas_destinatarios` | 5 | `GET /listas`, `POST /listas`, `GET /listas/:id` y 2 más |
| `movimientoInventario` | `models/MovimientoInventario.js` | `movimientos_inventario` | 1 | `GET /productos/:id/movimientos` |
| `movimientoPuntos` | `models/MovimientoPuntos.js` | `movimientos_puntos` | 6 | `GET /clientes/me/puntos`, `GET /puntos/clientes`, `GET /puntos/clientes/:idCliente` y 3 más |
| `nivelVip` | `models/NivelVip.js` | `niveles_vip` | 5 | `GET /niveles-vip`, `POST /niveles-vip`, `GET /niveles-vip/:id` y 2 más |
| `notificacionEvento` | `models/NotificacionEvento.js` | `notificaciones_evento` | 1 | `GET /agenda-eventos/:id/notificaciones` |
| `pedido` | `models/Pedido.js` | `pedidos` | 12 | `GET /clientes/me/pedidos`, `POST /clientes/me/pedidos`, `GET /clientes/me/pedidos/:id` y 9 más |
| `permiso` | `models/Permiso.js` | `permisos` | 5 | `GET /permisos`, `POST /permisos`, `GET /permisos/modulos` y 2 más |
| `plantillaMensaje` | `models/PlantillaMensaje.js` | `plantillas_mensaje` | 7 | `GET /plantillas`, `POST /plantillas`, `GET /plantillas/:id` y 4 más |
| `producto` | `models/Producto.js` | `productos` | 10 | `GET /productos`, `POST /productos`, `GET /productos/alertas` y 7 más |
| `proveedor` | `models/Proveedor.js` | `proveedores` | 6 | `GET /proveedores`, `POST /proveedores`, `GET /proveedores/:id` y 3 más |
| `recompensa` | `models/Recompensa.js` | `recompensas` | 4 | `GET /puntos/recompensas`, `GET /puntos/recompensas/:id`, `POST /puntos/recompensas`, `PUT /puntos/recompensas/:id` |
| `reglaPuntos` | `models/ReglaPuntos.js` | `reglas_puntos` | 3 | `GET /puntos/reglas`, `POST /puntos/reglas`, `PUT /puntos/reglas/:id` |
| `reserva` | `models/Reserva.js` | `reservas` | 10 | `GET /clientes/me/reservas`, `POST /clientes/me/reservas`, `PATCH /clientes/me/reservas/:id/cancelacion` y 7 más |
| `rol` | `models/Rol.js` | `roles` | 5 | `GET /roles`, `POST /roles`, `GET /roles/:id` y 2 más |
| `rolPermiso` | `models/RolPermiso.js` | `rol_permiso` | 2 | `GET /roles/:id/permisos`, `PUT /roles/:id/permisos` |
| `servicio` | `models/Servicio.js` | `servicios` | 8 | `GET /servicios`, `POST /servicios`, `GET /servicios/:id` y 5 más |
| `suscripcionCliente` | `models/SuscripcionCliente.js` | `suscripciones_cliente` | 3 | `GET /clientes/me/suscripciones`, `PUT /clientes/me/suscripciones`, `POST /suscripciones/baja` |
| `tematica` | `models/Tematica.js` | `tematicas` | 3 | `GET /tematicas`, `POST /tematicas`, `GET /indicadores/top-tematicas` |
| `tokenRecuperacion` | `models/TokenRecuperacion.js` | `tokens_recuperacion` | 2 | `POST /auth/recuperar`, `POST /auth/restablecer` |
| `tokenRevocado` | `models/TokenRevocado.js` | `tokens_revocados` | 1 | `POST /auth/logout` |
| `usuario` | `models/Usuario.js` | `usuarios` | 9 | `GET /usuarios`, `POST /usuarios`, `PATCH /usuarios/estado` y 6 más |
| `venta` | `models/Venta.js` | `ventas` | 9 | `GET /ventas`, `POST /ventas`, `POST /ventas/comprobantes` y 6 más |
| `vinculoTelegram` | `models/VinculoTelegram.js` | `vinculos_telegram` | 3 | `GET /telegram/estado`, `GET /telegram/vinculos/me`, `DELETE /telegram/vinculos/me` |

En `config/app.js` quedan también, como infraestructura (igual que Swagger), el índice `GET /api/v1` y la salud `GET /api/v1/salud`. Los indicadores comparten los ayudantes de `utils/indicadores.js` (rango de fechas, orden y mensaje).

---

## 3. Documentación de pruebas por spec (Postman, Newman y Swagger)

### 3.1 Resumen: cómo se cumple

| Requisito | Cómo se cumple | Dónde |
|---|---|---|
| **Postman por carpeta** | Colección con **22 carpetas**: `000` (preparación y tokens) y una por cada spec, de `001` a `021`. Los reportes de cada módulo están en la carpeta de su spec | `docs/postman/discoteca.postman_collection.json` |
| **Éxito + error** | Los **251 endpoints** tienen al menos un caso **[EXITO]** y uno **[ERROR]**: **527 peticiones** (275 de éxito y 252 de error) | misma colección |
| **Newman** | `npm run test:api` ejecuta toda la colección contra la API real: **527 peticiones, 2 099 aserciones, 0 fallas** | `docs/postman/reporte-newman.xml` (JUnit) |
| **Swagger** | OpenAPI 3.0.3 con las **251 operaciones**, cada una con su respuesta de éxito y de error documentadas y agrupadas en 22 etiquetas (una por spec) | <http://localhost:3000/api/v1/docs> y `/api/v1/openapi.json` (`docs/api/openapi.json`) |
| **Siempre al día** | La colección y el OpenAPI se generan desde la lista **real** de rutas de Express. El generador **falla** si un endpoint no tiene caso de éxito y de error, o si un caso apunta a una ruta inexistente | `npm run docs:api` |

### 3.2 Carpetas de la colección

| Carpeta | Peticiones | Éxito | Error | Endpoints | Códigos de error probados |
|---|---|---|---|---|---|
| 000 Preparación (tokens y salud) | 7 | 5 | 2 | 4 | 404 |
| 001 Roles y permisos | 24 | 12 | 12 | 12 | 400, 401, 403, 404, 409, 422 |
| 002 Gestión de usuarios | 16 | 8 | 8 | 8 | 403, 404, 409, 422 |
| 003 Gestión de acceso | 15 | 7 | 8 | 7 | 401, 403, 422 |
| 004 Proveedores | 15 | 8 | 7 | 7 | 403, 404, 422 |
| 005 Productos y existencias | 29 | 15 | 14 | 14 | 401, 403, 404, 409, 422 |
| 006 Compras | 16 | 8 | 8 | 8 | 404, 409, 422 |
| 007 Clientes | 37 | 20 | 17 | 17 | 401, 403, 404, 409, 422 |
| 008 Clientes VIP | 25 | 13 | 12 | 12 | 401, 403, 404, 409, 422 |
| 009 Control de entradas | 25 | 13 | 12 | 13 | 401, 403, 404, 409, 422 |
| 010 Servicios | 14 | 7 | 7 | 7 | 401, 404, 422 |
| 011 Empleados | 23 | 12 | 11 | 11 | 401, 403, 404, 409, 422 |
| 012 Agenda de empleados | 12 | 6 | 6 | 6 | 404, 409, 422 |
| 013 Reservas | 37 | 20 | 17 | 17 | 401, 403, 404, 409, 422 |
| 014 Eventos y fichas técnicas | 42 | 23 | 19 | 19 | 401, 403, 404, 409, 422 |
| 015 Agenda de eventos y fiestas privadas | 37 | 19 | 18 | 19 | 403, 404, 422 |
| 016 Pedidos | 25 | 13 | 12 | 12 | 403, 404, 409, 422 |
| 017 Ventas | 21 | 11 | 10 | 10 | 403, 404, 409, 422 |
| 018 Notificaciones (Telegram) | 66 | 34 | 32 | 32 | 401, 403, 404, 409, 422 |
| 019 Programa de puntos | 26 | 13 | 13 | 13 | 403, 404, 409, 422 |
| 020 Medición y desempeño | 12 | 6 | 6 | 6 | 403, 422 |
| 021 Integración API externa Telegram | 3 | 2 | 1 | 1 | 403 (los 502, 503 y 504 se prueban en `tests/telegramApi.test.js`) |
| **Total** | **527** | **275** | **252** | **251** | |

Unos pocos endpoints tienen el éxito en una carpeta y el error en otra, porque las carpetas se ejecutan en orden. Por ejemplo, el login exitoso está en `000` porque genera los tokens, y sus errores están en `003`.

### 3.3 Qué verifica cada petición

Cada petición se llama `[EXITO 201] POST /ventas` o `[ERROR 409] POST /pedidos - Sin existencia suficiente -> 409` y comprueba:

1. **El código HTTP** esperado.
2. **El tiempo de respuesta**: menos de 3 s.
3. **El sobre**: `ok` es `true` en éxito y `false` en error.
4. **El contenido**: en éxito, que estén `mensaje` y `datos`; en error, que `error.codigo` y `error.mensaje` sean texto.
5. **Las variables**: los ids que se crean (`idCliente`, `idVenta`, `idPedido`…) se guardan para encadenar las peticiones siguientes.

Las fechas (`{{hoy}}`, `{{dia30}}`…) y un sufijo único (`{{sufijo}}`) se calculan antes de cada petición, así que la colección no caduca. Los tokens de Administrador, Empleado y Cliente los obtiene la carpeta `000` al iniciar sesión.

### 3.4 Ejecutar con Newman (automático)

```bash
npm run test:api
```

El comando hace todo:
1. Regenera la colección y el OpenAPI desde las rutas reales.
2. Recrea la base de pruebas `DB_NAME_TEST` con los datos semilla.
3. Siembra los dos tokens que en producción llegan por correo (ver 3.5).
4. Levanta la API en un puerto libre. Usa un Telegram **simulado**: la prueba real es `npm run telegram:probar`.
5. Corre Newman.

Resultado esperado:

```
│                requests │               527 │                0 │
│              assertions │              2099 │                0 │
Newman: 527 peticiones, 2099 aserciones, 0 fallas.
```

Deja `docs/postman/reporte-newman.xml` (JUnit, para CI o para el evaluador) y `reporte-newman.json`. Sale con código 1 si falla alguna aserción.

### 3.5 Ejecutar a mano en Postman

#### Paso 1. Preparar la API

```bash
cd BACKEND
npm run db:reset      # recrea la base DB_NAME con su estructura y los datos semilla
npm run dev           # deja la API en http://localhost:3000/api/v1
```

La colección espera los datos semilla. Si la base ya se usó, algunos casos fallan porque los registros que crean ya existen (409) o cambiaron de estado.

#### Paso 2. Importar la colección y el environment

1. En Postman pulse **Import** y elija los dos archivos:
   - `docs/postman/discoteca.postman_collection.json`
   - `docs/postman/local.postman_environment.json`
2. Arriba a la derecha, elija el environment **Discoteca local** (`baseUrl` = `http://localhost:3000/api/v1`).

#### Paso 3. Obtener los tokens (carpeta `000`)

Ejecute siempre primero la carpeta **`000 Preparacion (tokens y salud)`**: clic derecho sobre ella y **Run folder**, o **Send** en cada petición. Sus tres logins guardan `tokenAdmin`, `tokenEmpleado` y `tokenCliente` en las variables de la colección, y el resto de las peticiones ya los usan solas. No hace falta copiar tokens a mano.

| Usuario | Clave | Variable que se guarda |
|---|---|---|
| `admin` | `Discoteca2026*` | `tokenAdmin` |
| `empleado` | `Discoteca2026*` | `tokenEmpleado` |
| `cliente` | `Discoteca2026*` | `tokenCliente` |

El token dura `JWT_EXPIRES_IN` (8 h por defecto). Si una petición responde 401, vuelva a ejecutar la carpeta `000`.

#### Paso 4. Probar los endpoints

Elija una de dos formas:

**A. Toda la colección de una vez.** Clic derecho sobre la colección → **Run collection**. Deje el orden como está y pulse **Run**. Al terminar, el Runner muestra cuántas aserciones pasaron y cuántas fallaron en cada petición.

**B. Petición por petición.** Abra las carpetas en orden numérico (`000`, `001`, `002`… `021`) y pulse **Send** en cada petición, de arriba abajo. En cada una revise:

1. **El nombre de la petición**, que dice el resultado esperado: `[EXITO 200]`, `[EXITO 201]`, `[ERROR 404]`, `[ERROR 422]`…
2. **El código HTTP**, arriba a la derecha de la respuesta. Debe coincidir con el del nombre.
3. **La pestaña Body**: en éxito, `{ "ok": true, "mensaje": …, "datos": … }`; en error, `{ "ok": false, "error": { "codigo", "mensaje", "detalles" } }`.
4. **La pestaña Test Results**: todas las aserciones en verde.

Respete el orden. Las rutas con variables como `{{idRol}}`, `{{idCliente}}` o `{{idVenta}}` usan el id que guardó la petición `POST` que creó ese registro, más arriba en la misma carpeta. Si una URL sale con la variable vacía, ejecute antes el `POST` correspondiente. Los valores guardados se ven en la colección → pestaña **Variables**.

#### Paso 5. Los dos tokens que llegan por correo

Dos casos necesitan un token que, en producción, llega por correo. Con `SMTP_HOST` vacío, los correos se escriben en la consola donde corre `npm run dev`:

- **`tokenRecuperacion`** (carpeta 003, `POST /auth/restablecer`): haga `POST /auth/recuperar` con `{ "usuario": "admin2@discoteca.local" }`. Copie el valor de `token=` del enlace que aparece en la consola y péguelo en la variable `tokenRecuperacion` del environment.
- **`tokenBaja`** (carpeta 018, `POST /suscripciones/baja`): envíe una campaña a un cliente sin Telegram. En la consola aparece el correo de respaldo con el enlace `…/baja?token=…`; copie ese valor en `tokenBaja`.

Sin esos dos valores, solo fallan esos dos casos. Newman (3.4) los siembra solo.

#### Paso 6. Telegram (carpetas 018 y 021)

Con `TELEGRAM_BOT_TOKEN` en el `.env`, estas carpetas llaman al bot real. Sin el token, los casos que dependen de Telegram responden 503 (Telegram sin configurar). Para probar Telegram sin bot real use `npm run test:api`, que lo simula.

#### Paso 7. Repetir la prueba

Antes de cada ronda completa vuelva al paso 1 (`npm run db:reset`): hay casos que cambian o desactivan los datos semilla.

#### Prueba rápida de los GET

Para comprobar solo las consultas, basta con un token. Haga `POST /auth/login` con `{ "usuario": "admin", "contrasena": "Discoteca2026*" }`, copie `datos.token` y póngalo en **Authorization → Bearer Token**. Para las rutas `/clientes/me/...` inicie sesión con `cliente`. En las rutas con `:id`, use un id que exista en los datos semilla (por ejemplo `1`). Todas las rutas van precedidas de `http://localhost:3000/api/v1`.

| Módulo | Endpoints GET |
|---|---|
| Públicos (sin token) | `/`, `/salud`, `/cartelera` |
| Roles y permisos | `/roles`, `/roles/:id`, `/roles/:id/permisos`, `/permisos`, `/permisos/modulos`, `/permisos/:id` |
| Usuarios y acceso | `/usuarios`, `/usuarios/:id`, `/usuarios/:id/historial`, `/auth/sesion`, `/auth/accesos` |
| Proveedores | `/proveedores`, `/proveedores/:id` |
| Productos | `/productos`, `/productos/alertas`, `/productos/:id`, `/productos/:id/movimientos` |
| Compras | `/compras`, `/compras/:id` |
| Clientes | `/categorias-clientes`, `/categorias-clientes/:id`, `/clientes`, `/clientes/:id` |
| Cliente autenticado (token de cliente) | `/clientes/me`, `/clientes/me/qr`, `/clientes/me/puntos`, `/clientes/me/suscripciones`, `/clientes/me/reservas`, `/clientes/me/eventos`, `/clientes/me/eventos/:id`, `/clientes/me/pedidos`, `/clientes/me/pedidos/:id` |
| Clientes VIP | `/clientes-vip`, `/clientes-vip/:id`, `/niveles-vip`, `/niveles-vip/:id` |
| Control de entradas | `/ingresos`, `/ingresos/ocupacion`, `/qr`, `/qr/:token/cliente` |
| Servicios | `/servicios`, `/servicios/:id` |
| Empleados | `/categorias-empleados`, `/categorias-empleados/:id`, `/empleados`, `/empleados/:id` |
| Agenda de empleados | `/agenda-empleados`, `/agenda-empleados/:id` |
| Reservas | `/espacios`, `/espacios/disponibles`, `/espacios/:id`, `/reservas`, `/reservas/:id` |
| Eventos | `/eventos`, `/eventos/:id`, `/eventos/:id/asistentes`, `/fichas-tecnicas`, `/fichas-tecnicas/:id`, `/tematicas` |
| Agenda de eventos | `/agenda-eventos`, `/agenda-eventos/:id`, `/agenda-eventos/:id/notificaciones` |
| Pedidos | `/pedidos`, `/pedidos/:id` |
| Ventas | `/ventas`, `/ventas/:id`, `/ventas/:id/comprobante` |
| Notificaciones | `/telegram/estado`, `/telegram/vinculos/me`, `/campanas`, `/campanas/metricas`, `/campanas/:id`, `/plantillas`, `/plantillas/:id`, `/listas`, `/listas/:id`, `/listas/:id/exportacion` |
| Puntos | `/puntos/reglas`, `/puntos/recompensas`, `/puntos/recompensas/:id`, `/puntos/clientes`, `/puntos/clientes/:idCliente`, `/puntos/clientes/:idCliente/movimientos` |
| Indicadores | `/indicadores/top-clientes`, `/indicadores/servicios-solicitados`, `/indicadores/programacion-servicios`, `/indicadores/ventas-mensuales`, `/indicadores/top-tematicas`, `/indicadores/tematicos-vs-privadas` |
| Configuración | `/configuracion/alertas-stock`, `/configuracion/aforo`, `/configuracion/recordatorios-eventos`, `/configuracion/cumpleanos` |
| Reportes | `/reportes/usuarios`, `/reportes/proveedores`, `/reportes/inventario`, `/reportes/compras`, `/reportes/clientes`, `/reportes/clientes-vip`, `/reportes/ingresos`, `/reportes/servicios`, `/reportes/empleados`, `/reportes/agenda-empleados`, `/reportes/reservas`, `/reportes/eventos`, `/reportes/fichas-tecnicas`, `/reportes/agenda-eventos`, `/reportes/pedidos`, `/reportes/ventas`, `/reportes/puntos` |

Una respuesta correcta trae HTTP 200 y `"ok": true`. Un 401 indica que falta el token o que venció; un 403, que el rol del token no tiene permiso para esa ruta.

### 3.6 Swagger / OpenAPI

- **Swagger UI**: <http://localhost:3000/api/v1/docs>. Pulse **Authorize**, pegue el token de `POST /auth/login` y pruebe cualquier endpoint desde el navegador.
- **Especificación**: `GET /api/v1/openapi.json` (archivo `docs/api/openapi.json`).
- **Contenido**: cada operación trae su etiqueta (la spec), los parámetros de ruta, un cuerpo de ejemplo tomado del caso de éxito y sus respuestas de éxito y de error, con los esquemas `SobreExito` y `SobreError`. Las rutas públicas (login, cartelera, baja, salud) se marcan sin seguridad.

### 3.7 Cómo se mantiene al día

| Archivo | Qué hace |
|---|---|
| `docs/api/rutas.js` | Lee de Express, en tiempo de ejecución, la lista real de endpoints (método + ruta) |
| `docs/api/casos.js` | Los casos de prueba de cada spec: método, ruta, rol, cuerpo, código esperado y variables a guardar |
| `docs/api/generar.js` | Cruza ambos y escribe la colección, el environment y el `openapi.json`. **Falla** si falta cobertura |
| `scripts/newman.js` | Ejecuta la colección con Newman contra la API real |

**Al agregar un endpoint:** escriba en `docs/api/casos.js` su caso de éxito y su caso de error y ejecute `npm run docs:api` (o `npm run test:api`). Si se olvida, el generador lo informa:

```
Endpoints SIN caso de exito:
  DELETE /api/v1/listas/:id
```

### 3.8 Otras pruebas

| Herramienta | Qué cubre | Comando |
|---|---|---|
| **Jest + Supertest** | Cada escenario de aceptación de las specs: un archivo por spec y una `describe` por historia de usuario (HU-xx), con reglas de negocio, concurrencia y casos límite | `npm test` (23 archivos, 411 pruebas) |
| **Prueba en vivo de Telegram** | La API externa real: estado con caché, vinculación, aviso, campaña con foto y botón de baja | `npm run telegram:probar` |
