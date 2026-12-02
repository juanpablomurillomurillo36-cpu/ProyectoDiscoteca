# Quickstart: Roles y permisos

Requisitos: Node.js 20 o superior y MySQL 8 encendido.

```bash
cd BACKEND
npm install
cp .env.example .env          # complete DB_USER, DB_PASSWORD y JWT_SECRET
npm run db:reset              # crea la BD DB_NAME con schema + datos semilla (BORRA la existente)
npm run dev                   # http://localhost:3000/api/v1
```

## Obtener un token (hasta que exista el login de la spec 003)

```bash
npm run token -- admin@discoteca.local
```

Envíelo en la cabecera `Authorization: Bearer <token>`. Usuarios semilla: `admin@`, `admin2@`, `empleado@`, `cliente@`, `portero@` y `supervisor@discoteca.local` (clave `Discoteca2026*`).

## Recorrido de los escenarios

```bash
TOKEN=...   # salida de npm run token
# HU-01: registrar Mesero con pedidos.crear y pedidos.ver
curl -X POST localhost:3000/api/v1/roles -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
     -d '{"nombre":"Mesero","descripcion":"Atiende mesas","permisos":[15,16]}'
# HU-02: buscar
curl "localhost:3000/api/v1/roles?q=mese" -H "Authorization: Bearer $TOKEN"
# HU-07: matriz
curl localhost:3000/api/v1/roles/6/permisos -H "Authorization: Bearer $TOKEN"
```

Los ids de los permisos se consultan con `GET /api/v1/permisos?modulo=pedidos`.

## Pruebas automatizadas

```bash
npm test     # recrea DB_NAME_TEST y ejecuta los escenarios HU-01..HU-09
```
