<!--
Sync Impact Report
- Versión: 2.1.0 → 2.2.0 (MENOR, 2026-12-04): el Principio V adopta Atomic Design para el frontend
  (src/{atoms,molecules,organisms,templates,pages,services}) y se agrega el anexo «Reglas del JavaScript
  del frontend»: el JS solo rellena nodos ya maquetados (textContent, value, src, href, clases de estado,
  hidden, disabled, checked, aria-*), no construye componentes (solo <template> + cloneNode o parciales
  .html fijos), solo services/*.js llama a fetch, sin datos simulados y sin mostrar ni registrar el JWT.
  Specs de interfaz en FRONTEND/specs/NNN-modulo, paralelas a las del backend. Estructura del repositorio actualizada.
- Versión: 2.0.0 → 2.1.0 (MENOR, 2026-11-28): códigos 502/503/504 para fallas de la API externa (spec 021);
  el sobre conserva `datos` como traducción de `data` del sobre estándar {ok, data, meta, error};
  documentación de pruebas por spec en Postman (carpeta por spec, éxito + error) ejecutada con Newman
  (`npm run test:api`) y OpenAPI/Swagger UI en `/api/v1/docs`, generados desde las rutas reales.
- Versión: 1.0.0 → 2.0.0 (MAYOR: se redefine el Principio II)
- Principio II: la organización por `modules/` + `repositories` se reemplaza por POO con encapsulamiento
  (models / services / controllers / routes), según el proyecto de referencia del curso (persona-api).
  El sobre de respuesta pasa a `{ ok, mensaje, datos, meta, error: { codigo, mensaje, detalles } }`.
- Principio IV: se adopta "mínimo cambio" sobre el modelo físico existente (`schemadatabases.sql`):
  se conservan los nombres de columnas y solo se agrega lo que una spec exija, documentado en `BACKEND/database/CAMBIOS.md`.
- Restricciones tecnológicas: estructura del repositorio y scripts de base de datos actualizados.
- Plantillas revisadas: plan-template.md y tasks-template.md (sin cambios; el plan aplica este Constitution Check).
- Pendientes: ninguno
-->

# Constitución del proyecto Sistema de Gestión Integral para Discoteca (Discoteca (Envigado))

Esta constitución fija los principios no negociables con los que se especifica, planifica e implementa el sistema usando GitHub spec-kit (Spec-Driven Development). Ubicación esperada en el repositorio: `.specify/memory/constitution.md`. Toda `plan.md`, `tasks.md` e implementación debe pasar la verificación de esta constitución (*Constitution Check*); `/speckit.analyze` reporta cualquier violación como CRÍTICA.

## Principios fundamentales (Core Principles)

### I. La especificación manda (Spec-Driven)

- Ningún código se escribe sin una spec aprobada en `specs/NNN-modulo/spec.md`. Las specs derivan del SRS v2.0 (`SRS-Discoteca-v2.0.md`) y de `historias-usuario-Discoteca.md`, que son la fuente de verdad de requerimientos.
- Toda ambigüedad se marca `[NEEDS CLARIFICATION: …]` y se resuelve con `/speckit.clarify` y con el Product Owner (instructor). Está prohibido inventar reglas de negocio, campos o estados que no estén en la spec.
- La trazabilidad es obligatoria: los IDs `HU-`, `RF-`, `RN-` y `FR-` aparecen en `plan.md`, `tasks.md`, en el nombre de las pruebas y en los mensajes de commit.
- Si la implementación revela un error de requerimientos, primero se corrige la spec (y el SRS), después el código.

### II. Monolito en capas con POO y encapsulamiento

- El sistema es **una sola aplicación Node.js + Express** (monolito) que expone una API REST bajo `/api/v1` y sirve el frontend estático. Un solo despliegue, una sola base de datos MySQL.
- Programación orientada a objetos con **encapsulamiento**: las clases usan campos privados (`#campo`) expuestos solo por `get`/`set` y métodos de dominio. Organización por capas: `routes → controllers → services → models`, más `config/`, `middleware/` y `utils/`.
  - **models/**: una clase por entidad, sin SQL. Expone `static desdeFila(fila)` (BD → objeto), `static desdeJSON(datos)` (petición → objeto), `aFilaBaseDatos()` (objeto → columnas) y `toJSON()` (objeto → API en camelCase). Las reglas propias de la entidad (p. ej. `estaActivo()`, `activar()`) viven aquí.
  - **services/**: una clase por recurso exportada como instancia única. Normaliza y valida la entrada (`ColectorErrores`), aplica las reglas de negocio (`RN-`), ejecuta SQL parametrizado mediante `config/database.js` y devuelve modelos. Lanza `AppError` ante cualquier error esperado.
  - **controllers/**: una clase por recurso; cada método se envuelve en `capturarAsync`, lee la petición, llama al servicio y responde con `utils/respuesta.js`. Sin SQL ni reglas de negocio.
  - **routes/**: declaran ruta, método, middlewares de validación de parámetros y el permiso exigido.
- Diseño REST: recursos en plural y kebab-case (`/api/v1/<recursos>`, `/api/v1/<recursos>/:id`), verbos HTTP con su semántica (GET consulta, POST crea → 201, PUT/PATCH actualiza → 200, DELETE elimina → 204). Las acciones de estado usan `PATCH /<recursos>/:id/estado`.
- Respuesta uniforme. Éxito: `{ "ok": true, "mensaje": "…", "datos": …, "meta": { "total", "pagina", "limite", "devueltos", "totalPaginas", "hayPaginaSiguiente", "hayPaginaAnterior" } }` (`meta` solo en listados). Error: `{ "ok": false, "error": { "codigo", "mensaje", "detalles": [{ "campo", "mensaje" }] } }`. Códigos: 400 petición mal formada, 401 sin token o token inválido, 403 sin permiso, 404 no existe, 409 conflicto (duplicado, estado inválido, regla de negocio), 422 validación de campos, 500 error interno (sin trazas al cliente), y para la API externa (Telegram, spec 021): 502 respuesta de error o inválida, 503 no configurada o inalcanzable, 504 tiempo agotado (`error.codigo` `API_EXTERNA_ERROR`, `API_EXTERNA_NO_DISPONIBLE`, `API_EXTERNA_TIEMPO_AGOTADO`).
- El sobre es el estándar `{ ok, data, meta, error }` con los nombres en español del proyecto: `datos` = `data` (más `mensaje` legible para el usuario). Se mantiene así en toda la API por decisión del equipo (2026-11-28); los clientes deben leer `datos`.
- Listados siempre paginados: `?page` (desde 1) y `?limit` (por defecto 10, máximo 100), búsqueda `?q` y filtros explícitos de la spec.
- La eliminación es **lógica** (cambio de `estado`) cuando la entidad tiene historia o relaciones; la física solo en tablas intermedias o cuando la spec lo diga.

### III. Seguridad y privacidad por defecto

- Autenticación con JWT (Bearer) emitido al iniciar sesión, con expiración configurable (por defecto 8 h) y secreto en variables de entorno. Contraseñas con bcrypt (costo ≥ 10); nunca se devuelven ni se registran en bitácoras.
- Autorización por **roles y permisos** con política de denegación por defecto: cada endpoint declara el permiso que exige mediante un middleware. Roles del sistema: Administrador, Empleado, Cliente.
- Toda entrada se valida en el servidor (express-validator, Joi o Zod) aunque el frontend también valide. Consultas SQL siempre parametrizadas.
- `helmet`, `cors` restringido a los orígenes configurados, límite de intentos de inicio de sesión, `.env` fuera del repositorio y `.env.example` documentado.
- Datos personales tratados según la **Ley 1581 de 2012** (Habeas Data): aviso de privacidad y autorización en los formularios que capturan datos personales, mínimo dato necesario y acceso restringido por rol.

### IV. Integridad de datos y reglas de negocio en el servidor

- MySQL 8 (InnoDB, `utf8mb4`), acceso con `mysql2/promise` y pool de conexiones, **sin ORM**. Nombres en `snake_case`, PK `id_<entidad>`, FK con integridad referencial y `UNIQUE` para los campos que la spec declara únicos.
- **Mínimo cambio sobre el modelo físico**: `BACKEND/database/01_schema.sql` (derivado de `schemadatabases.sql`) es la base. Se conservan los nombres de tablas y columnas existentes (p. ej. `nombre_rol`, `fecha_creacion`); el modelo de la API traduce a los nombres de la spec. Solo se agregan columnas o tablas cuando una spec las exige y no existe equivalente; cada cambio queda en `BACKEND/database/CAMBIOS.md` con la spec y el `FR-`/`RN-` que lo justifica.
- Bitácora única `bitacora` para la auditoría de RNF-SEG-07 (usuario, fecha y hora, módulo, acción, entidad, valores anterior y nuevo), compartida por todos los módulos.
- Las operaciones que tocan varias tablas (encabezado + detalle, movimiento + saldo, etc.) se ejecutan en una **transacción**.
- Fechas y horas en ISO-8601 con zona `America/Bogota`; la hora del servidor es la fuente de verdad para registros de tiempo. Valores monetarios en pesos colombianos (COP) con `DECIMAL(12,2)`.
- Cada regla de negocio `RN-` tiene al menos una prueba que demuestra que se cumple y una que demuestra que se rechaza su violación (409 o 422).

### V. Frontend vanilla, accesible y responsive

- HTML5 + CSS3 + JavaScript ES2020 con módulos ES. **Sin frameworks, sin librerías, sin npm ni bundlers** en el frontend.
- Estructura Atomic Design: `FRONTEND/src/{atoms,molecules,organisms,templates,pages,services}` + `assets/`; cada componente con su `.html` y su `.css`, y un `.js` solo si tiene comportamiento (sin código muerto). Un único cliente `fetch` en `src/services/api.js` agrega el token, interpreta el sobre de respuesta y redirige al inicio de sesión ante 401; solo `src/services/*.js` lo usa.
- El JavaScript **no construye componentes**: solo rellena nodos ya maquetados y clona `<template>` escritos en el HTML (o incluye parciales `.html` fijos). Ver el anexo «Reglas del JavaScript del frontend».
- El JWT vive en `sessionStorage`; nunca se escribe en el HTML ni en la consola. Sin datos simulados: solo la API propia.
- Datos del usuario siempre con `textContent` (nunca `innerHTML` con datos externos). Confirmaciones con `<dialog>`. Validación en línea con mensajes junto al campo y mapeo de errores 409/422 del backend a los campos.
- Responsive de 360 a 1920 px, navegable con teclado, etiquetas `<label>` asociadas, foco visible y contraste mínimo 4.5:1 (WCAG 2.1 AA básico).
- Menú y rutas según los permisos del usuario autenticado; ocultar una opción no reemplaza la verificación del backend.

### VI. Pruebas y verificabilidad (no negociable)

- Cada escenario de aceptación de una spec se convierte en al menos una prueba: colección Postman/Insomnia (ejecutable con Newman) o pruebas automatizadas de API (p. ej. Jest + Supertest), con caso de éxito y caso de error.
- Documentación de pruebas por spec: `BACKEND/docs/postman/discoteca.postman_collection.json` tiene una carpeta por spec y, para **cada endpoint**, al menos un caso de éxito y uno de error con aserciones sobre el código HTTP y el sobre. La generan `docs/api/casos.js` + `docs/api/generar.js` (`npm run docs:api`) desde las rutas reales de Express y fallan si un endpoint queda sin cubrir; `npm run test:api` la ejecuta con Newman contra la API real y deja el reporte JUnit. La misma fuente genera `docs/api/openapi.json` (Swagger UI en `/api/v1/docs`).
- Datos semilla (`database/seed.sql`) con al menos 5 registros realistas por recurso y un usuario por rol.
- `tasks.md` ordena las pruebas antes o junto con la implementación de cada historia; una historia no está terminada si sus escenarios no pasan.

### VII. Simplicidad e incrementos verticales

- Cada spec se entrega como una rebanada vertical (base de datos + API + pantalla) desplegable y demostrable en la Sprint Review; primero las historias P1, luego P2 y P3.
- Sin abstracciones prematuras ni dependencias innecesarias. Dependencias de backend permitidas: `express`, `mysql2`, `dotenv`, `bcrypt`/`bcryptjs`, `jsonwebtoken`, `helmet`, `cors`, una librería de validación y, opcionalmente, `morgan` y `nodemailer`. Cualquier otra se justifica en `plan.md` (*Complexity Tracking*).

### Anexo — Reglas del JavaScript del frontend

| Permitido | Prohibido |
|---|---|
| `textContent`, `value`, `src`, `href` | `innerHTML` con HTML armado o datos externos |
| Clases de estado con `classList` (`esta-cargando`, variantes de insignia) | Asignar `className` completo, `style` o `dataset`/`data-*` |
| `hidden`, `disabled`, `checked`, `setCustomValidity`, `aria-*` | Cambiar `type`, `required`, `min`, `max` o `role` desde JS |
| `<template>` + `cloneNode`, parciales `.html` fijos | `document.createElement` para armar componentes; frameworks |
| `fetch` solo en `src/services/*.js` | Datos simulados, otro backend, JWT en el HTML o en la consola |

## Restricciones tecnológicas

| Capa | Decisión |
|---|---|
| Backend | Node.js 20 LTS o superior + Express 5, POO con encapsulamiento por capas, CommonJS |
| Base de datos | MySQL 8.x, scripts `BACKEND/database/01_schema.sql` + `02_datos_prueba.sql`, ejecutables con `npm run db:reset`; cambios documentados en `BACKEND/database/CAMBIOS.md` |
| Frontend | HTML5, CSS3, JavaScript vanilla (ES2020, módulos ES), servido como estático por Express en producción |
| Autenticación | JWT + bcrypt, permisos por rol |
| Pruebas | Jest + Supertest (`npm test`), Postman + Newman (`npm run test:api`), OpenAPI/Swagger UI (`/api/v1/docs`) |
| Control de versiones | Git + GitHub, una rama por spec (`NNN-modulo`), Pull Request revisado por otro integrante |
| Configuración | Variables de entorno (`PORT`, `DB_*`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CORS_ORIGIN`, `APP_URL`, `SMTP_*`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_BOT_USERNAME`, `TELEGRAM_POLLING_SEGUNDOS`). Notificaciones: Telegram Bot API con `fetch` nativo y respaldo por correo (spec 018) |

Estructura sugerida del repositorio:

```
/
├── .specify/memory/constitution.md
├── specs/NNN-modulo/{spec.md, plan.md, tasks.md}
├── SRC/                      # SRS, historias de usuario y modelo físico original
├── BACKEND/
│   ├── src/index.js          # ciclo de vida del servidor
│   ├── src/config/{env.js, database.js, app.js}
│   ├── src/models/<Entidad>.js
│   ├── src/services/<recurso>.service.js
│   ├── src/controllers/<recurso>.controller.js
│   ├── src/routes/{index.js, <recurso>.routes.js}
│   ├── src/middleware/{errorHandler.js, logger.js, validarParametros.js, autenticacion.js}
│   ├── src/utils/{AppError.js, respuesta.js, mensajes.js, constants.js, validadores.js, formato.js, fechas.js}
│   ├── database/{01_schema.sql, 02_datos_prueba.sql, CAMBIOS.md}
│   ├── scripts/              # utilidades de desarrollo (reset de BD, token de prueba)
│   ├── tests/                # Jest + Supertest
│   ├── .env.example
│   └── README.md
└── FRONTEND/
    ├── index.html, restablecer.html, baja.html   # entrada y reenvío de enlaces de correo
    ├── assets/{css,img,js}
    ├── scripts/generar-env.mjs                  # .env → src/env.js
    ├── src/{config.js, atoms, molecules, organisms, templates, pages, services}
    ├── specs/NNN-modulo/{spec.md, plan.md, tasks.md}   # specs de interfaz
    └── docs/{pruebas-interfaz.md, escenarios-error.md, capturas/}
```

## Contexto del dominio — Discoteca (Envigado)

Módulos (una spec por módulo):

| Spec | Módulo | Código RF |
|---|---|---|
| `001-roles-permisos` | Roles y permisos | ROL |
| `002-gestion-usuarios` | Gestión de usuarios | USR |
| `003-gestion-acceso` | Gestión de acceso | ACC |
| `004-proveedores` | Proveedores | PRV |
| `005-productos-existencias` | Productos y existencias | PRD |
| `006-compras` | Compras | COM |
| `007-clientes` | Clientes y categorías de clientes | CLI |
| `008-clientes-vip` | Clientes VIP | VIP |
| `009-control-entradas` | Control de entradas | ING |
| `010-servicios` | Servicios | SER |
| `011-empleados` | Empleados y categorías de empleados | EMP |
| `012-agenda-empleados` | Agenda de empleados | AGE |
| `013-reservas` | Reservas | RES |
| `014-eventos` | Eventos y fichas técnicas | EVE |
| `015-agenda-eventos` | Agenda de eventos | AGV |
| `016-pedidos` | Pedidos | PED |
| `017-ventas` | Ventas | VEN |
| `018-notificaciones` | Notificaciones | NOT |
| `019-programa-puntos` | Programa de puntos | PUN |
| `020-desempeno` | Medición y desempeño | DES |

Reglas transversales del dominio:

- Solo personas mayores de 18 años se registran como clientes, ingresan y compran; el sistema lo valida con la fecha de nacimiento.
- El aforo autorizado nunca se supera: cada ingreso valida la ocupación actual (ingresos menos salidas de la noche).
- Las existencias nunca quedan negativas: las compras recibidas suman, las ventas restan y las anulaciones revierten, siempre dentro de una transacción con su movimiento de inventario.
- Los puntos se acumulan solo por ventas pagadas e ingresos registrados, se revierten si la venta se anula y un canje nunca deja saldo negativo.
- El código QR del cliente codifica un identificador opaco; las campañas promocionales solo se envían a clientes con autorización vigente y sin baja.
- Los registros con transacciones asociadas no se eliminan físicamente: se inactivan o anulan con motivo, usuario y fecha. Solo se eliminan reservas pendientes o canceladas.

## Flujo de desarrollo y calidad

- Marco SCRUM con sprints de 2 semanas. Product Owner: instructor; el equipo prioriza el Sprint Backlog a partir de las historias P1 de las specs.
- Flujo spec-kit por módulo: `/speckit.clarify` → `/speckit.plan` → `/speckit.tasks` → `/speckit.analyze` → `/speckit.implement`. El *Constitution Check* del plan debe pasar antes de generar tareas.
- Commits con Conventional Commits y trazabilidad: `feat(<modulo>): <descripción> [HU-xx][RF-XXX-yy]`. Ramas cortas, PR con revisión de al menos otro integrante y sin secretos.
- **Definición de Terminado**: escenarios de aceptación en verde; validación en servidor y cliente; reglas de negocio probadas; pantalla responsive y accesible; README y colección de pruebas actualizados; desplegado en el entorno de demostración.

## Gobernanza

- Esta constitución prevalece sobre cualquier otra práctica del equipo. Un `plan.md` que la contradiga debe justificar la excepción en *Complexity Tracking* y contar con la aprobación del Product Owner.
- Las enmiendas se hacen por Pull Request que actualice este archivo, el *Sync Impact Report* y la versión: MAYOR si se elimina o redefine un principio, MENOR si se agrega uno, PARCHE para aclaraciones.
- `/speckit.analyze` y la revisión de código verifican el cumplimiento en cada spec.

**Version**: 2.2.0 | **Ratified**: 2026-11-21 | **Last Amended**: 2026-12-04
