/**
 * routes/botTelegram.routes.js  ->  /api/v1/telegram/bot
 * ---------------------------------------------------------------------
 * Spec 022: administracion del bot de Telegram desde la aplicacion. No es una
 * tabla: el perfil y los comandos viven en Telegram (Bot API). Solo el permiso
 * telegram.administrar (Administrador).
 */

const express = require('express');
const c = require('../controllers/botTelegram.controller');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { exigirCuerpo } = require('../middleware/validarParametros');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const admin = [autenticar, exigirPermiso(P.TELEGRAM_ADMINISTRAR)];

router.get('/', ...admin, c.perfil); // HU-149
router.put('/', ...admin, exigirCuerpo, c.actualizarPerfil); // HU-149
router.put('/comandos', ...admin, exigirCuerpo, c.actualizarComandos); // HU-150
router.patch('/polling', ...admin, exigirCuerpo, c.cambiarPolling); // HU-152
router.post('/mensajes', ...admin, exigirCuerpo, c.enviarPrueba); // HU-153

module.exports = router;
