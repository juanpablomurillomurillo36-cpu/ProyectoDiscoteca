# Tareas (interfaz): Fundamentos del frontend

**Rama**: `000-fundamentos-frontend` · Todas completadas.

## Fase 1 — Estructura

- [X] F-001 Estructura Atomic Design en `src/` y hoja única `assets/css/estilos.css`.
- [X] F-002 Tokens de diseño (`assets/css/variables.css`) y base (`assets/css/base.css`).
- [X] F-003 `.env.example`, `scripts/generar-env.mjs` y `src/config.js`.

## Fase 2 — Núcleo

- [X] F-004 `src/services/api.js`: token, sobre de la API, `ErrorApi`, 401 → login, tiempo agotado.
- [X] F-005 `src/services/sesion.service.js`: login, logout, perfil y permisos.
- [X] F-006 Plantillas panel, autenticación, pública y contenido.
- [X] F-007 Parciales: menú lateral, barra superior, modal, notificación, cabecera y pie públicos.

## Fase 3 — Componentes

- [X] F-008 [P] Átomos: botón, campo, etiqueta, ícono, insignia, enlace, logo, título, dato, cargador, casilla, código QR.
- [X] F-009 [P] Moléculas: campo de formulario, buscador, aviso, estados de carga, paginador, tarjeta de dato, detalle, grupo de botones, barra de progreso.
- [X] F-010 [P] Organismos: tabla de datos, formulario, modal, pestañas, líneas de detalle, tarjeta, comprobante, cartelera, campos del cliente, vínculo con Telegram.

## Fase 4 — Verificación y entrega

- [X] F-011 Vitrinas por nivel en `src/pages/vitrina/`.
- [X] F-012 Reenvío de los enlaces de correo (`restablecer.html`, `baja`).
- [X] F-013 Revisión automática de todas las páginas y capturas en `docs/capturas/`.
- [X] F-014 `docs/pruebas-interfaz.md`, `docs/escenarios-error.md`, `README.md` y `CAMBIOS.md`.

## Fase 5 — Ajustes del equipo (2026-12-05)

- [X] T000-001 Menú lateral: abrir y cerrar secciones al presionar; modo plano con 10 enlaces o menos (`organisms/menu-lateral`).
- [X] T000-002 Barra superior: botón de cuenta con iniciales y menú desplegable con «Mi cuenta» y «Cerrar sesión» (`organisms/barra-superior`).
- [X] T000-003 Plantilla panel: mostrar solo el código del motivo cuando el sistema no carga.
- [X] T000-004 Regenerar vitrinas y capturas.
- [X] T000-005 Recorrido en navegador con Live Server y backend de pruebas; capturas actualizadas.
