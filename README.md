# Ibiza Night Club · Sistema de Gestión Integral para Discoteca

![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql&logoColor=white)
![Jest](https://img.shields.io/badge/Jest-411%20pruebas-C21325?logo=jest&logoColor=white)
![Postman](https://img.shields.io/badge/Newman-2099%20aserciones-FF6C37?logo=postman&logoColor=white)
![Telegram](https://img.shields.io/badge/API%20externa-Telegram%20Bot%20API-26A5E4?logo=telegram&logoColor=white)
![spec-kit](https://img.shields.io/badge/SDD-GitHub%20spec--kit-181717?logo=github)

API REST para administrar una discoteca de Envigado (Antioquia): personal y permisos, inventario y compras, clientes y VIP, control de la puerta con código QR, reservas, eventos, pedidos, ventas, notificaciones por **Telegram**, programa de puntos e indicadores de desempeño.

El proyecto se construyó con **Desarrollo Guiado por Especificaciones (Spec-Driven Development)** usando **GitHub spec-kit**: cada módulo nace como una especificación, se aclara, se planifica, se divide en tareas y solo entonces se programa y se prueba.

| | |
|---|---|
| **Specs implementadas** | 21 (`specs/001` … `specs/021`) |
| **Endpoints REST** | 251 bajo `/api/v1` |
| **Pruebas automáticas** | 411 (Jest + Supertest), una por escenario de aceptación |
| **Pruebas de API** | 527 peticiones y 2 099 aserciones (Postman + Newman), con éxito y error por endpoint |
| **Documentación** | Swagger UI en `/api/v1/docs` (OpenAPI 3.0) |
| **API externa** | Telegram Bot API (bot `@IbizaNightClubBot`) |

---

## Contenido

1. [Funcionalidades](#funcionalidades)
2. [Tecnologías](#tecnologías)
3. [Estructura del repositorio](#estructura-del-repositorio)
4. [Inicio rápido](#inicio-rápido)
5. [Documentación de la API y pruebas](#documentación-de-la-api-y-pruebas)
6. [Cómo se trabajó](#cómo-se-trabajó)
7. [Estado del proyecto](#estado-del-proyecto)

---

## Funcionalidades

| # | Módulo (spec) | Qué permite |
|---|---|---|
| 001 | Roles y permisos | Roles con permisos `modulo.accion` y matriz de asignación |
| 002 | Usuarios | Altas, edición, estados (también por lote) e historial |
| 003 | Acceso | Login con bloqueo por intentos, cierre de sesión con revocación del token, registro de clientes y recuperación de contraseña |
| 004 | Proveedores | Proveedores con documentos y estados (activo, suspendido, inactivo) |
| 005 | Productos y existencias | Catálogo, existencia inicial, ajustes, kardex, límites y alertas de stock |
| 006 | Compras | Compras a proveedores con flujo de estados y entrada a inventario |
| 007 | Clientes | Clientes, categorías, código QR personal y portal «Mi perfil» |
| 008 | Clientes VIP | Niveles con descuentos y multiplicador de puntos; condición VIP |
| 009 | Control de entradas | Ingreso por QR, aforo en tiempo real, salidas y registro rápido en la puerta |
| 010 | Servicios | Servicios contratables (mesas, zona VIP, DJ, decoración…) |
| 011 | Empleados | Empleados, categorías y cuenta de acceso |
| 012 | Agenda de empleados | Turnos sin cruces de horario |
| 013 | Reservas | Espacios, disponibilidad, reservas con consumo mínimo y reservas del cliente |
| 014 | Eventos | Eventos temáticos y fiestas privadas con ficha técnica y temáticas |
| 015 | Agenda de eventos | Actividades, asignación de personal, recordatorios y cartelera pública |
| 016 | Pedidos | Pedidos de mesa y pre-pedidos del cliente ligados a su reserva |
| 017 | Ventas | Ventas de caja, cobro de pedidos, anulación, comprobante y reporte |
| 018 | Notificaciones | Campañas, eventos especiales, cumpleaños, plantillas, listas y bajas **por Telegram**, con correo de respaldo |
| 019 | Programa de puntos | Reglas de acumulación, recompensas, canje y saldo |
| 020 | Medición y desempeño | Top de clientes, servicios, ventas mes a mes, temáticas y comparativos |
| 021 | API externa Telegram | Estado en vivo del bot, caché y errores 502/503/504 |

Cada módulo tiene además su **reporte** (`/api/v1/reportes/...`).

## Tecnologías

| Capa | Herramienta |
|---|---|
| Lenguaje y servidor | Node.js 20+, Express 5 |
| Base de datos | MySQL 8 (`mysql2`, consultas parametrizadas y transacciones) |
| Seguridad | JWT con revocación (`jsonwebtoken`), `bcryptjs`, `helmet`, `cors` |
| Notificaciones | Telegram Bot API (`fetch` nativo) y correo (`nodemailer`) como respaldo |
| Pruebas | Jest + Supertest, Postman + Newman |
| Documentación | OpenAPI 3.0 + Swagger UI (`swagger-ui-express`) |
| Metodología | GitHub spec-kit (Spec-Driven Development) |



## Estructura del repositorio

```
.
├── BACKEND/                API REST (Node.js + Express + MySQL)   → ver BACKEND/README.md
│   ├── index.js            arranque del servidor
│   ├── src/                config, middleware, utils y 58 models / services / controllers / routes (una por tabla)
│   ├── database/           01_schema.sql, 02_datos_prueba.sql, CAMBIOS.md
│   ├── docs/               openapi.json, casos de prueba y colección Postman
│   ├── scripts/            base de datos, Newman, prueba en vivo de Telegram
│   └── tests/              pruebas Jest (un archivo por spec)
├── FRONTEND/               interfaz web (pendiente)
├── specs/                  una carpeta por spec: spec, plan, research, data-model, contracts, quickstart, tasks
├── .specify/               spec-kit: constitución del proyecto, plantillas y scripts
├── .github/skills/         comandos de spec-kit (specify, clarify, plan, tasks, implement, analyze…)
└── SRC/                    insumos: SRS v2.0, historias de usuario y modelo físico original
```

## Inicio rápido

Requisitos: **Node.js 20+** y **MySQL 8** en ejecución.

```bash
git clone https://github.com/juanpablomurillomurillo36-cpu/proyecto_discoteca_repaso.git
cd proyecto_discoteca_repaso/BACKEND
npm install
cp .env.example .env        # en Windows: copy .env.example .env
#   complete DB_USER, DB_PASSWORD, DB_NAME, DB_NAME_TEST y JWT_SECRET
#   (opcional) TELEGRAM_BOT_TOKEN y TELEGRAM_BOT_USERNAME para notificaciones por Telegram
npm run db:reset            # crea la base con su estructura y los datos de prueba
npm run dev                 # http://localhost:3000/api/v1
```

| Para | Abra |
|---|---|
| Comprobar que la API y la base responden | <http://localhost:3000/api/v1/salud> |
| Documentación interactiva | <http://localhost:3000/api/v1/docs> |
| Iniciar sesión | `POST /api/v1/auth/login` con `{ "usuario": "admin", "contrasena": "Discoteca2026*" }` |

Usuarios de prueba (clave `Discoteca2026*`): `admin`, `empleado`, `cliente`, `portero` y `supervisor`.

La guía completa (variables de entorno, problemas comunes, arquitectura y seguridad) está en **[BACKEND/README.md](BACKEND/README.md)**.

## Documentación de la API y pruebas

| Qué | Cómo | Resultado |
|---|---|---|
| Pruebas de cada escenario de las specs | `npm test` | 411 pruebas en 23 archivos: un archivo por spec y una `describe` por historia de usuario |
| Colección Postman con **una carpeta por spec** y casos de **éxito y error** por endpoint | `npm run test:api` (Newman) o importar `BACKEND/docs/postman/` en Postman | 527 peticiones, 2 099 aserciones, 0 fallas. Reporte JUnit en `BACKEND/docs/postman/reporte-newman.xml` |
| Swagger / OpenAPI | `/api/v1/docs` | 251 operaciones agrupadas por spec |
| Prueba en vivo con Telegram | `npm run telegram:probar` | Vinculación, aviso, campaña con foto y baja por botón contra el bot real |

**Probar a mano en Postman:** la guía paso a paso (importar, obtener los tokens, el orden de las carpetas, los tokens que llegan por correo y la lista de todos los GET) está en [BACKEND/README.md, sección 3.5](BACKEND/README.md#35-ejecutar-a-mano-en-postman).

Todas las respuestas usan el mismo sobre (`{ ok, mensaje, datos, meta }` o `{ ok: false, error: { codigo, mensaje, detalles } }`) y códigos HTTP coherentes: 400, 401, 403, 404, 409, 422 y 500, más 502, 503 y 504 cuando falla la API externa.

La colección Postman y el OpenAPI **se generan desde las rutas reales de Express**: si un endpoint queda sin caso de éxito o de error, la generación falla. Así la documentación no se desactualiza.

---

## Cómo se trabajó

### 1. Insumos

El trabajo partió de los documentos de la carpeta [`SRC/`](SRC/):

- **SRS v2.0** (`SRS-Discoteca-v2.0.md`): 20 características, 145 historias de usuario, 207 requerimientos funcionales, requerimientos no funcionales, reglas de negocio (`RN-xx`) y una lista de asuntos pendientes (`TBD-xx`).
- **Historias de usuario** (`historias-usuario-Discoteca.md`), con sus escenarios de aceptación.
- **Modelo físico original** (`schemadatabases.sql`), la base de datos dada por el curso. Ya no está en el repositorio: quedó incorporado en [`BACKEND/database/01_schema.sql`](BACKEND/database/01_schema.sql) con los cambios mínimos de [`CAMBIOS.md`](BACKEND/database/CAMBIOS.md).

### 2. Metodología: Spec-Driven Development con GitHub spec-kit

En lugar de programar directamente desde los documentos, cada característica del SRS se convirtió en una **spec** y siguió el ciclo de spec-kit:

```
/speckit.constitution  →  reglas del proyecto (una sola vez)
        │
/speckit.specify       →  specs/NNN-modulo/spec.md          historias, escenarios, FR, RN, criterios de éxito
        │
/speckit.clarify       →  ## Clarifications en spec.md       se resuelven las dudas (TBD) con el equipo
        │
/speckit.plan          →  plan.md, research.md, data-model.md, contracts/api.md, quickstart.md
        │
/speckit.tasks         →  tasks.md                          tareas ordenadas por historia de usuario
        │
/speckit.implement     →  pruebas + código                  las tareas se marcan [X] al terminarlas
```

- **Constitución** ([`.specify/memory/constitution.md`](.specify/memory/constitution.md), v2.1.0). Son las reglas que toda spec y todo plan deben cumplir: la especificación manda; capas POO con encapsulamiento; seguridad y privacidad por defecto; integridad de datos con las reglas en el servidor; pruebas no negociables; simplicidad. Cada `plan.md` tiene una tabla *Constitution Check* que verifica estos principios.
- **Trazabilidad**: cada requisito de una spec (`FR-001`) cita el requerimiento del SRS del que viene (`RF-VEN-01`). El código y las pruebas citan las historias y reglas que implementan (`HU-120`, `RN-34`). Así se puede ir de una línea de código a la historia de usuario que la justifica.
- **Una spec a la vez**: se avanzó en orden (001 → 021). Cada spec quedó completa antes de pasar a la siguiente: documentos, pruebas en verde y cambios de base de datos documentados.

### 3. Ciclo de cada spec

1. **Especificar**: historias en formato «Como… quiero… para…», escenarios de aceptación «Dado / Cuando / Entonces», requisitos funcionales, reglas de negocio, casos límite y criterios de éxito medibles.
2. **Aclarar**: cada duda (`[NEEDS CLARIFICATION]` o `TBD-xx` del SRS) se decidió con el equipo y quedó registrada como pregunta y respuesta en la sección `## Clarifications` de la spec.
3. **Planificar**: decisiones técnicas con su justificación (`research.md`), modelo de datos, contrato REST de cada endpoint y guía de prueba rápida.
4. **Probar primero**: cada escenario de aceptación se convirtió en una prueba Jest (una `describe` por historia de usuario), con su caso de éxito y su caso de error.
5. **Implementar** modelo → servicio → controlador → ruta, siguiendo las convenciones POO de la constitución.
6. **Verificar** la suite completa (no solo la spec nueva) y, desde que existe la colección, Newman contra la API real.
7. **Documentar los cambios a la base** en `BACKEND/database/CAMBIOS.md`, respetando la regla de **cambio mínimo**: se conservan los nombres del modelo físico original y solo se agrega lo que una spec exige.

### 4. Decisiones del equipo

Los asuntos pendientes del SRS se resolvieron con valores por defecto **configurables**:

| Asunto | Decisión |
|---|---|
| Aforo y cover (TBD-04, TBD-08) | Aforo único de 300 personas con alerta al 90 %; no se cobra cover |
| Niveles VIP (TBD-05) | Plata, Oro, Platino y Diamante, configurables; la condición VIP se asigna manualmente |
| Puntos (TBD-07) | 1 punto por cada $ 1.000 pagados y 10 puntos por ingreso (una vez por noche); sin vencimiento |
| Impuestos (TBD-03) | Precios con impuestos incluidos; comprobante interno, sin factura electrónica DIAN |
| Domicilios (TBD-09) | No hay: los pedidos se consumen en el local |
| Cócteles (TBD-10) | Se venden por unidad, como productos, sin recetas |
| Reportes del «cliente» (TBD-11) | Son para el dueño: los ven el Administrador y el Empleado con permiso |
| Exportaciones | La API entrega JSON; el frontend generará PDF, CSV y Excel |
| Canal de notificaciones | **Telegram Bot API**, con el correo como respaldo, para todos los avisos y todos los roles |
| Alcance de esta entrega | Solo el backend; el frontend queda pendiente |

## 5 Justificación de la API elegida: Telegram Bot API

El enunciado sugería consumir APIs como **Open-Meteo** (clima) o **Last.fm** (música).
Se decidió usar la **Telegram Bot API** por las siguientes razones:

### Interacción bidireccional, no solo lectura
Open-Meteo y Last.fm son APIs de **solo consulta**: se hace una petición GET y se muestra
el resultado. Telegram permite **recibir y enviar** mensajes, lo que obliga a manejar
peticiones GET y POST, procesar actualizaciones (`getUpdates` / webhooks) y responder
según la entrada del usuario. Esto ejercita más conceptos del consumo de APIs REST.

###  Manejo de autenticación con token
Open-Meteo no requiere autenticación. Telegram exige un **token del bot** (obtenido con
@BotFather), lo que permitió practicar el manejo seguro de credenciales
(variables de entorno / archivo `.env` excluido del repositorio).

### Caso de uso real y demostrable
El bot puede probarse desde cualquier celular en tiempo real, lo que facilita la
demostración del proyecto sin necesidad de desplegar un frontend.
[Describe aquí qué hace tu bot: ej. "responde comandos /start, /ayuda y ..."]

###  Extensibilidad
Telegram funciona como **interfaz**, no como fuente de datos. Esto permite integrar
otras APIs dentro del bot más adelante (por ejemplo, un comando `/clima` que consulte
Open-Meteo), así que las ideas sugeridas no se descartan: se pueden incorporar.

###  Documentación y límites de uso
La Bot API es gratuita, está bien documentada (https://core.telegram.org/bots/api)
y sus límites de uso son suficientes para un proyecto académico.

### Comparación resumida

| Criterio                    | Open-Meteo | Last.fm      | Telegram Bot API |
|-----------------------------|------------|--------------|------------------|
| Requiere autenticación      | No         | Sí (API key) | Sí (token)       |
| Tipo de interacción         | Lectura    | Lectura      | Lectura y escritura |
| Métodos HTTP usados         | GET        | GET          | GET y POST       |
| Interacción con el usuario  | No         | No           | Sí, en tiempo real |
| Integrable con otras APIs   | —          | —            | Sí               |

### Desventajas consideradas
- Requiere crear un bot y gestionar un token (más configuración inicial).
- Depende de que el usuario tenga una cuenta de Telegram.
- Con *polling*, el programa debe mantenerse en ejecución para responder.

Se consideró que estas desventajas eran aceptables frente al mayor valor de aprendizaje.

### 6. Herramientas de trabajo

- **GitHub spec-kit**: comandos en [`.github/skills/`](.github/skills/), plantillas y scripts en [`.specify/`](.specify/).
- **Claude Code** (asistente de programación con IA) para redactar specs, planes y tareas, escribir pruebas y código y verificar, siguiendo el ciclo de spec-kit. Las decisiones de alcance y de negocio las tomó el equipo; cada cambio se validó con la suite de pruebas antes de darlo por terminado.
- **Git y GitHub** para el control de versiones (se trabajó sobre la rama `main`).
- **MySQL** para la base de datos, y **Postman y Newman** para probar la API.

---

## Estado del proyecto

- ✅ **Backend completo**: 21 specs implementadas, con sus pruebas y documentación.
- ✅ Pruebas en verde: 411 de Jest y 2 099 aserciones de Newman.
- ✅ Integración con Telegram probada en vivo.
- ⏳ **Frontend** (`FRONTEND/`): pendiente. Las pantallas, gráficas y exportaciones a PDF/CSV quedaron marcadas como tareas `[ ]` en cada `tasks.md`.

#AUTORES 

EMMANUEL VELEZ VILLA-
DYLAN ALEXIS MUÑETON ORREGO- 
JUAN PABLO MURILLO MURILLO
