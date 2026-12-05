# Plan de implementación (interfaz): Fundamentos del frontend

**Rama**: `000-fundamentos-frontend` · **Fecha**: 2026-12-04 · **Spec**: [spec.md](spec.md)

## Contexto técnico

- **Lenguaje**: HTML5, CSS3, JavaScript ES2020 con módulos ES nativos.
- **Configuración**: `FRONTEND/.env` → `node scripts/generar-env.mjs` → `src/env.js` (lo lee `src/config.js`). Variables: `API_URL`, `TIEMPO_ESPERA_MS`, `LIMITE_PAGINA`, `NOMBRE_APP`.
- **Servidor**: cualquier servidor estático en el puerto 5500 (coincide con `APP_URL` del backend para los enlaces de correo).

## Verificación de la constitución

| Principio | Cumple | Cómo |
|---|---|---|
| III. Seguridad | Sí | JWT en `sessionStorage`; 401 limpia la sesión; nada de secretos en `.env` del cliente. |
| V. Frontend vanilla | Sí | Sin dependencias; `textContent`; `<dialog>`; responsive 360–1920 px. |
| Anexo frontend | Sí | Atomic Design; JS limitado a rellenar nodos existentes. |

## Estructura

```text
FRONTEND/
├── index.html                  # lleva a la portada pública
├── restablecer.html, baja.html, baja/index.html   # reenvían los enlaces de los correos
├── assets/{css,img,js}         # estilos globales, sprite de íconos, reenvío
├── scripts/generar-env.mjs     # .env → src/env.js
└── src/
    ├── config.js · env.js
    ├── services/api.js         # único cliente HTTP (token, sobre, ErrorApi, 401)
    ├── services/*.service.js   # un servicio por recurso
    ├── atoms/ molecules/ organisms/ templates/
    └── pages/<modulo>/<pagina>.{html,js}  ·  pages/vitrina/
```

## Piezas clave

- `templates/plantilla-panel/plantilla-panel.js` → `montarPanel({ permiso, titulo })`: verifica la sesión (GET /auth/sesion) y el permiso de la página (si falta, «Acceso denegado»); incluye parciales; oculta menú y botones sin permiso; `esRolCliente` separa el portal del cliente.
- `templates/plantilla-contenido/plantilla-contenido.js` → `bloqueDeDatos`, `conectarCatalogo`, `montarReporte`, `cambiarEstado`.
- `organisms/tabla-datos/tabla-datos.js` → `TablaDatos` (filtros, orden, paginación y estados).
- `organisms/formulario/formulario.js` → `conectarFormulario` (validación, 422 por campo).
- `organisms/modal/modal.js` → `confirmar`, `dialogoFormulario`.

## Ajustes del 2026-12-05

Pedido del equipo (17 puntos); ver `FRONTEND/CAMBIOS.md` [1.2.0].

**Componentes nuevos o ampliados**

- `src/organisms/barra-superior/` (menú de cuenta)

**Endpoints que se agregan o cambian**

- `GET /salud` (código del fallo cuando el panel no carga)

**Decisiones**

- El menú responde al clic y no al paso del mouse: funciona igual con ratón, teclado y pantalla táctil.
- El límite de 10 pantallas para el menú plano vive en `menu-lateral.js` (`LIMITE_PLANO`).
