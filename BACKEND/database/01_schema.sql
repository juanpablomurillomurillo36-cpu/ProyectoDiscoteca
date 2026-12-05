-- MySQL Workbench Forward Engineering

SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0;
SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0;
SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION';

-- -----------------------------------------------------
-- Schema: la BD la crea scripts/db.js (DB_NAME). En Workbench ejecute antes: CREATE DATABASE discoteca; USE discoteca;
-- -----------------------------------------------------

-- -----------------------------------------------------
-- Table `evento`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `evento` (
  `id_evento` INT(11) NOT NULL AUTO_INCREMENT,
  `nombre` VARCHAR(150) NOT NULL,
  `tematica` VARCHAR(150) NULL,
  `fecha` DATE NOT NULL,
  `hora_inicio` TIME NULL,
  `hora_fin` TIME NULL,
  -- [014-eventos] FR-007: se agrega 'solicitado' (fiestas privadas por confirmar)
  `estado` ENUM('solicitado', 'programado', 'en_curso', 'finalizado', 'cancelado') NOT NULL,
  -- [014-eventos] FR-001 / FR-002 / FR-008: codigo, tipo, fin, ubicacion, capacidad, imagen, cliente, motivo y fechas
  `codigo` VARCHAR(12) NULL,
  `tipo` ENUM('tematico', 'fiesta_privada') NOT NULL DEFAULT 'tematico',
  `descripcion` VARCHAR(1000) NULL,
  `ubicacion` VARCHAR(80) NULL,
  `fecha_fin` DATE NULL,
  `capacidad_maxima` INT(11) NULL,
  `imagen_url` VARCHAR(255) NULL,
  `id_cliente` INT(11) NULL,
  `motivo_cancelacion` VARCHAR(200) NULL,
  `fecha_creacion` DATETIME NULL,
  `fecha_actualizacion` DATETIME NULL,
  PRIMARY KEY (`id_evento`),
  CONSTRAINT `fk_evento_clientes1`
    FOREIGN KEY (`id_cliente`)
    REFERENCES `clientes` (`id_cliente`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE UNIQUE INDEX `codigo_UNIQUE` ON `evento` (`codigo` ASC);


-- -----------------------------------------------------
-- Table `adjuntos_evento`
-- [014-eventos] FR-003: presentaciones y archivos (referencia; PDF, PPTX, JPG o PNG hasta 10 MB)
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `adjuntos_evento` (
  `id_adjunto` INT(11) NOT NULL AUTO_INCREMENT,
  `id_evento` INT(11) NOT NULL,
  `url` VARCHAR(255) NOT NULL,
  `nombre` VARCHAR(120) NOT NULL,
  `formato` ENUM('pdf', 'pptx', 'jpg', 'png') NOT NULL,
  `tamano_bytes` INT(11) NOT NULL,
  `fecha_carga` DATETIME NOT NULL,
  PRIMARY KEY (`id_adjunto`),
  CONSTRAINT `fk_adjuntos_evento_evento1`
    FOREIGN KEY (`id_evento`)
    REFERENCES `evento` (`id_evento`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;


-- -----------------------------------------------------
-- Table `tematicas`
-- [014-eventos] FR-010 / FR-011: catalogo de tematicas de las fichas tecnicas
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `tematicas` (
  `id_tematica` INT(11) NOT NULL AUTO_INCREMENT,
  `nombre` VARCHAR(60) NOT NULL,
  `estado` ENUM('activo', 'inactivo') NOT NULL,
  `fecha_creacion` DATETIME NOT NULL,
  PRIMARY KEY (`id_tematica`))
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE UNIQUE INDEX `nombre_UNIQUE` ON `tematicas` (`nombre` ASC);


-- -----------------------------------------------------
-- Table `ficha_tecnica`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `ficha_tecnica` (
  `id_ficha_tecnica` INT(11) NOT NULL AUTO_INCREMENT,
  `id_evento` INT(11) NOT NULL,
  `tematica` VARCHAR(150) NULL,
  `franja_horaria` VARCHAR(60) NULL,
  `cantidad_invitados` INT(11) NOT NULL,
  -- [014-eventos] FR-010: observaciones de hasta 500 caracteres
  `observaciones` VARCHAR(500) NULL,
  -- [014-eventos] FR-010 / FR-014: tematica del catalogo, franja con fecha y hora, estado y fechas.
  -- `tematica` y `franja_horaria` se conservan como copia legible.
  `id_tematica` INT(11) NULL,
  `franja_inicio` DATETIME NULL,
  `franja_fin` DATETIME NULL,
  `estado` ENUM('pendiente', 'en_proceso', 'completado', 'cancelado') NOT NULL DEFAULT 'pendiente',
  `fecha_creacion` DATETIME NULL,
  `fecha_actualizacion` DATETIME NULL,
  PRIMARY KEY (`id_ficha_tecnica`),
  CONSTRAINT `fk_ficha_tecnica_evento`
    FOREIGN KEY (`id_evento`)
    REFERENCES `evento` (`id_evento`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_ficha_tecnica_tematicas1`
    FOREIGN KEY (`id_tematica`)
    REFERENCES `tematicas` (`id_tematica`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE UNIQUE INDEX `id_evento_UNIQUE` ON `ficha_tecnica` (`id_evento` ASC);


-- -----------------------------------------------------
-- Table `servicios`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `servicios` (
  `id_servicio` INT(11) NOT NULL AUTO_INCREMENT,
  `nombre` VARCHAR(120) NOT NULL,
  -- [010-servicios] FR-001: descripcion de hasta 500 caracteres
  `descripcion` VARCHAR(500) NULL,
  `precio` DECIMAL(10,2) NOT NULL,
  `estado` ENUM('activo', 'inactivo') NOT NULL,
  -- [010-servicios] FR-001 / FR-004: categoria, imagen y fechas
  `categoria` ENUM('alquiler_espacio', 'servicio_adicional') NOT NULL,
  `imagen_url` VARCHAR(255) NULL,
  `fecha_creacion` DATETIME NOT NULL,
  `fecha_actualizacion` DATETIME NULL,
  PRIMARY KEY (`id_servicio`))
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE UNIQUE INDEX `nombre_UNIQUE` ON `servicios` (`nombre` ASC);


-- -----------------------------------------------------
-- Table `ficha_servicio`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `ficha_servicio` (
  `id_ficha_tecnica` INT(11) NOT NULL,
  `id_servicio` INT(11) NOT NULL,
  `cantidad_requerida` INT(11) NOT NULL,
  -- [014-eventos] FR-015 / RN-25: servicio confirmado (la ficha solo se completa con todos registrados)
  `registrado` TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id_ficha_tecnica`, `id_servicio`),
  CONSTRAINT `fk_ficha_servicio_ficha_tecnica1`
    FOREIGN KEY (`id_ficha_tecnica`)
    REFERENCES `ficha_tecnica` (`id_ficha_tecnica`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_ficha_servicio_servicios1`
    FOREIGN KEY (`id_servicio`)
    REFERENCES `servicios` (`id_servicio`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;


-- -----------------------------------------------------
-- Table `agenda_eventos`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `agenda_eventos` (
  `id_agenda_evento` INT(11) NOT NULL AUTO_INCREMENT,
  `id_evento` INT(11) NOT NULL,
  `fecha` DATE NOT NULL,
  `hora` TIME NOT NULL,
  -- [015-agenda-eventos] FR-001: descripcion de hasta 500
  `descripcion` VARCHAR(500) NULL,
  -- [015-agenda-eventos] RN-29: se agrega 'en_progreso' (programada = pendiente de la spec)
  `estado` ENUM('programada', 'en_progreso', 'completada', 'cancelada') NOT NULL,
  -- [015-agenda-eventos] FR-001 / FR-003: titulo, tipo, ubicacion, fin (dia siguiente si hora_fin <= hora) y auditoria
  `titulo` VARCHAR(80) NULL,
  `tipo` ENUM('reunion', 'montaje', 'plazo', 'presentacion', 'otro') NOT NULL DEFAULT 'otro',
  `ubicacion` VARCHAR(80) NULL,
  `hora_fin` TIME NULL,
  `id_usuario_actualiza` INT(11) NULL,
  -- 2026-12-05: quien la creo (sin agenda_eventos.todas solo se ven las propias o asignadas)
  `id_usuario_crea` INT(11) NULL,
  `fecha_creacion` DATETIME NULL,
  `fecha_actualizacion` DATETIME NULL,
  PRIMARY KEY (`id_agenda_evento`),
  CONSTRAINT `fk_agenda_eventos_evento1`
    FOREIGN KEY (`id_evento`)
    REFERENCES `evento` (`id_evento`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;


-- -----------------------------------------------------
-- Table `agenda_evento_servicio`
-- [015-agenda-eventos] FR-005: servicios asociados a la actividad
-- (los empleados asignados son filas de agenda_empleado con id_agenda_evento, FR-006)
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `agenda_evento_servicio` (
  `id_agenda_evento` INT(11) NOT NULL,
  `id_servicio` INT(11) NOT NULL,
  PRIMARY KEY (`id_agenda_evento`, `id_servicio`),
  CONSTRAINT `fk_agenda_evento_servicio_agenda1`
    FOREIGN KEY (`id_agenda_evento`)
    REFERENCES `agenda_eventos` (`id_agenda_evento`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_agenda_evento_servicio_servicio1`
    FOREIGN KEY (`id_servicio`)
    REFERENCES `servicios` (`id_servicio`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;


-- -----------------------------------------------------
-- Table `config_recordatorios`
-- [015-agenda-eventos] FR-008 / FR-009: antelacion y plantilla por tipo de actividad (24 h por defecto)
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `config_recordatorios` (
  `tipo` ENUM('reunion', 'montaje', 'plazo', 'presentacion', 'otro') NOT NULL,
  `horas_antelacion` INT(11) NOT NULL DEFAULT 24,
  `plantilla` VARCHAR(500) NOT NULL,
  `fecha_actualizacion` DATETIME NULL,
  PRIMARY KEY (`tipo`))
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;


-- -----------------------------------------------------
-- Table `notificaciones_evento`
-- [015-agenda-eventos] FR-008 / FR-009: cada recordatorio enviado o fallido con su motivo
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `notificaciones_evento` (
  `id_notificacion` INT(11) NOT NULL AUTO_INCREMENT,
  `id_agenda_evento` INT(11) NOT NULL,
  `destinatario` VARCHAR(120) NOT NULL,
  `canal` VARCHAR(20) NULL,
  `programada_para` DATETIME NOT NULL,
  `enviada_en` DATETIME NULL,
  `estado` ENUM('pendiente', 'enviada', 'fallida') NOT NULL,
  `error` VARCHAR(200) NULL,
  PRIMARY KEY (`id_notificacion`),
  CONSTRAINT `fk_notificaciones_evento_agenda1`
    FOREIGN KEY (`id_agenda_evento`)
    REFERENCES `agenda_eventos` (`id_agenda_evento`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE UNIQUE INDEX `actividad_destinatario_UNIQUE` ON `notificaciones_evento` (`id_agenda_evento` ASC, `destinatario` ASC);


-- -----------------------------------------------------
-- Table `evento_servicios`
-- [015-agenda-eventos] FR-010 / FR-015: servicios que el cliente pide para su fiesta privada
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `evento_servicios` (
  `id_evento` INT(11) NOT NULL,
  `id_servicio` INT(11) NOT NULL,
  `cantidad` INT(11) NOT NULL,
  `precio_unitario` DECIMAL(10,2) NOT NULL,
  PRIMARY KEY (`id_evento`, `id_servicio`),
  CONSTRAINT `fk_evento_servicios_evento1`
    FOREIGN KEY (`id_evento`)
    REFERENCES `evento` (`id_evento`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_evento_servicios_servicio1`
    FOREIGN KEY (`id_servicio`)
    REFERENCES `servicios` (`id_servicio`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;


-- -----------------------------------------------------
-- Table `categoria_empleado`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `categoria_empleado` (
  `id_categoria_empleado` INT(11) NOT NULL AUTO_INCREMENT,
  -- [011-empleados] FR-001: era ENUM('DJ','mesero','ingreso','administrativo'); HU-67 registra nombres nuevos (p. ej. Bartender)
  `nombre` VARCHAR(50) NOT NULL,
  `descripcion` VARCHAR(255) NULL,
  `estado` ENUM('activo', 'inactivo') NOT NULL,
  -- [011-empleados] FR-003 / FR-004: fechas
  `fecha_creacion` DATETIME NOT NULL,
  `fecha_actualizacion` DATETIME NULL,
  PRIMARY KEY (`id_categoria_empleado`))
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE UNIQUE INDEX `nombre_UNIQUE` ON `categoria_empleado` (`nombre` ASC);


-- -----------------------------------------------------
-- Table `empleados`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `empleados` (
  `id_empleado` INT NOT NULL AUTO_INCREMENT,
  `id_categoria_empleado` INT(11) NOT NULL,
  `primer_nombre` VARCHAR(45) NOT NULL,
  `segundo_nombre` VARCHAR(45) NULL,
  `primer_apellido` VARCHAR(45) NOT NULL,
  `segundo_apellido` VARCHAR(45) NULL,
  `documento` VARCHAR(30) NOT NULL,
  `telefono` VARCHAR(20) NULL,
  `email` VARCHAR(120) NULL,
  `estado` ENUM('activo', 'inactivo') NOT NULL,
  -- [011-empleados] FR-005 / FR-006 / RNF-PRI-01: documento, nacimiento, direccion, ingreso, usuario, autorizacion y fechas
  `tipo_documento` ENUM('CC', 'CE', 'PPT') NOT NULL DEFAULT 'CC',
  `fecha_nacimiento` DATE NOT NULL,
  `direccion` VARCHAR(120) NULL,
  `fecha_ingreso` DATE NOT NULL,
  `id_usuario` INT(11) NULL,
  `acepta_datos` TINYINT(1) NOT NULL DEFAULT 0,
  `fecha_creacion` DATETIME NOT NULL,
  `fecha_actualizacion` DATETIME NULL,
  PRIMARY KEY (`id_empleado`),
  CONSTRAINT `fk_empleados_categoria_empleado1`
    FOREIGN KEY (`id_categoria_empleado`)
    REFERENCES `categoria_empleado` (`id_categoria_empleado`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_empleados_usuarios1`
    FOREIGN KEY (`id_usuario`)
    REFERENCES `usuarios` (`id_usuario`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE UNIQUE INDEX `documento_UNIQUE` ON `empleados` (`documento` ASC);
CREATE UNIQUE INDEX `id_usuario_UNIQUE` ON `empleados` (`id_usuario` ASC);


-- -----------------------------------------------------
-- Table `agenda_empleado`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `agenda_empleado` (
  `id_agenda_empleado` INT(11) NOT NULL AUTO_INCREMENT,
  `id_empleados` INT(11) NOT NULL,
  `id_servicios` INT(11) NULL,
  `id_evento` INT(11) NULL,
  `fecha` DATE NOT NULL,
  `hora_inicio` TIME NOT NULL,
  `hora_fin` TIME NULL,
  `estado` ENUM('programada', 'completada', 'cancelada') NOT NULL,
  -- [012-agenda-empleados] FR-001 / FR-006: titulo, descripcion, actividad de evento (015) y fechas.
  -- Si hora_fin <= hora_inicio el turno termina el dia siguiente (caso limite: cruza la medianoche).
  `titulo` VARCHAR(80) NULL,
  `descripcion` VARCHAR(300) NULL,
  `id_agenda_evento` INT(11) NULL,
  `fecha_creacion` DATETIME NULL,
  `fecha_actualizacion` DATETIME NULL,
  PRIMARY KEY (`id_agenda_empleado`),
  CONSTRAINT `fk_agenda_empleado_empleados1`
    FOREIGN KEY (`id_empleados`)
    REFERENCES `empleados` (`id_empleado`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_agenda_empleado_servicios1`
    FOREIGN KEY (`id_servicios`)
    REFERENCES `servicios` (`id_servicio`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_agenda_empleado_evento1`
    FOREIGN KEY (`id_evento`)
    REFERENCES `evento` (`id_evento`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_agenda_empleado_agenda_eventos1`
    FOREIGN KEY (`id_agenda_evento`)
    REFERENCES `agenda_eventos` (`id_agenda_evento`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE INDEX `empleado_fecha_IDX` ON `agenda_empleado` (`id_empleados` ASC, `fecha` ASC);


-- -----------------------------------------------------
-- Table `categoria_cliente`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `categoria_cliente` (
  `id_categoria_cliente` INT(11) NOT NULL AUTO_INCREMENT,
  `nombre` VARCHAR(60) NOT NULL,
  `descripcion` VARCHAR(255) NULL,
  `estado` ENUM('activo', 'inactivo') NOT NULL,
  -- [007-clientes] FR-001 / FR-003: fechas de creacion y actualizacion
  `fecha_creacion` DATETIME NOT NULL,
  `fecha_actualizacion` DATETIME NULL,
  PRIMARY KEY (`id_categoria_cliente`))
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- [007-clientes] FR-001: nombre unico
CREATE UNIQUE INDEX `nombre_UNIQUE` ON `categoria_cliente` (`nombre` ASC);


-- -----------------------------------------------------
-- Table `clientes`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `clientes` (
  `id_cliente` INT(11) NOT NULL AUTO_INCREMENT,
  `id_categoria_cliente` INT(11) NOT NULL,
  `primer_nombre` VARCHAR(45) NOT NULL,
  `segundo_nombre` VARCHAR(45) NULL,
  `primer_apellido` VARCHAR(45) NOT NULL,
  `segundo_apellido` VARCHAR(45) NULL,
  `documento` VARCHAR(30) NOT NULL,
  `telefono` VARCHAR(20) NULL,
  `email` VARCHAR(120) NULL,
  `fecha_nacimiento` DATE NULL,
  `es_vip` TINYINT(1) NOT NULL,
  `estado` ENUM('activo', 'inactivo') NOT NULL,
  `puntos_acumulados` INT(11) NULL,
  -- [019-programa-puntos] FR-004: fecha de la ultima actualizacion del saldo
  `fecha_actualizacion_puntos` DATETIME NULL,
  -- [007-clientes] FR-005 / FR-012 / FR-013: cuenta, documento, contacto y autorizaciones (Ley 1581)
  `id_usuario` INT(11) NULL,
  `tipo_documento` ENUM('CC', 'CE', 'PAS', 'PPT') NOT NULL DEFAULT 'CC',
  `direccion` VARCHAR(120) NULL,
  `ciudad` VARCHAR(60) NULL,
  -- 2026-12-05: lugar real segun la DIVIPOLA del DANE (src/data/divipola.json); ciudad = nombre del municipio
  `departamento` VARCHAR(80) NULL,
  `codigo_municipio` CHAR(5) NULL,
  `genero` VARCHAR(20) NULL,
  `acepta_datos` TINYINT(1) NOT NULL DEFAULT 0,
  `acepta_promociones` TINYINT(1) NOT NULL DEFAULT 0,
  `fecha_creacion` DATETIME NOT NULL,
  `fecha_actualizacion` DATETIME NULL,
  PRIMARY KEY (`id_cliente`),
  CONSTRAINT `fk_clientes_categoria_cliente1`
    FOREIGN KEY (`id_categoria_cliente`)
    REFERENCES `categoria_cliente` (`id_categoria_cliente`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_clientes_usuarios1`
    FOREIGN KEY (`id_usuario`)
    REFERENCES `usuarios` (`id_usuario`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE UNIQUE INDEX `documento_UNIQUE` ON `clientes` (`documento` ASC);

-- [007-clientes] el correo es unico si existe; una cuenta de usuario corresponde a un solo cliente
CREATE UNIQUE INDEX `email_UNIQUE` ON `clientes` (`email` ASC);
CREATE UNIQUE INDEX `id_usuario_UNIQUE` ON `clientes` (`id_usuario` ASC);


-- -----------------------------------------------------
-- Table `codigos_qr`
-- [007-clientes] FR-007 / [009-control-entradas] FR-003, FR-004, RN-16: credencial del cliente.
-- El token es un identificador opaco y aleatorio (constitucion: reglas del dominio).
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `codigos_qr` (
  `id_qr` INT(11) NOT NULL AUTO_INCREMENT,
  `id_cliente` INT(11) NOT NULL,
  `token` CHAR(32) NOT NULL,
  `estado` ENUM('activo', 'inactivo') NOT NULL,
  `generado_en` DATETIME NOT NULL,
  `desactivado_en` DATETIME NULL,
  PRIMARY KEY (`id_qr`),
  CONSTRAINT `fk_codigos_qr_clientes1`
    FOREIGN KEY (`id_cliente`)
    REFERENCES `clientes` (`id_cliente`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE UNIQUE INDEX `token_UNIQUE` ON `codigos_qr` (`token` ASC);
CREATE INDEX `cliente_estado_IDX` ON `codigos_qr` (`id_cliente` ASC, `estado` ASC);


-- -----------------------------------------------------
-- Table `niveles_vip`
-- [008-clientes-vip] FR-007 / FR-008: niveles y beneficios (TBD-05: configurables)
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `niveles_vip` (
  `id_nivel` INT(11) NOT NULL AUTO_INCREMENT,
  `nombre` VARCHAR(30) NOT NULL,
  `descuento_reservas` DECIMAL(5,2) NOT NULL DEFAULT 0,
  `descuento_consumo` DECIMAL(5,2) NOT NULL DEFAULT 0,
  `multiplicador_puntos` DECIMAL(4,2) NOT NULL DEFAULT 1,
  `acceso_prioritario` TINYINT(1) NOT NULL DEFAULT 0,
  `beneficios` VARCHAR(500) NULL,
  `estado` ENUM('activo', 'inactivo') NOT NULL,
  `fecha_creacion` DATETIME NOT NULL,
  `fecha_actualizacion` DATETIME NULL,
  PRIMARY KEY (`id_nivel`))
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE UNIQUE INDEX `nombre_UNIQUE` ON `niveles_vip` (`nombre` ASC);


-- -----------------------------------------------------
-- Table `clientes_vip`
-- [008-clientes-vip] FR-001 / RN-14: una sola condicion VIP por cliente
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `clientes_vip` (
  `id_cliente_vip` INT(11) NOT NULL AUTO_INCREMENT,
  `id_cliente` INT(11) NOT NULL,
  `id_nivel` INT(11) NOT NULL,
  `fecha_inicio` DATE NOT NULL,
  `fecha_fin` DATE NULL,
  `estado` ENUM('activo', 'inactivo') NOT NULL,
  `motivo_estado` VARCHAR(200) NULL,
  `observaciones` VARCHAR(300) NULL,
  `fecha_creacion` DATETIME NOT NULL,
  `fecha_actualizacion` DATETIME NULL,
  PRIMARY KEY (`id_cliente_vip`),
  CONSTRAINT `fk_clientes_vip_clientes1`
    FOREIGN KEY (`id_cliente`)
    REFERENCES `clientes` (`id_cliente`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_clientes_vip_niveles_vip1`
    FOREIGN KEY (`id_nivel`)
    REFERENCES `niveles_vip` (`id_nivel`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE UNIQUE INDEX `id_cliente_UNIQUE` ON `clientes_vip` (`id_cliente` ASC);


-- -----------------------------------------------------
-- Table `adjuntos_vip`
-- [008-clientes-vip] FR-001: documentos de la condicion VIP (referencia al archivo)
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `adjuntos_vip` (
  `id_adjunto` INT(11) NOT NULL AUTO_INCREMENT,
  `id_cliente_vip` INT(11) NOT NULL,
  `url` VARCHAR(255) NOT NULL,
  `nombre` VARCHAR(120) NOT NULL,
  `formato` ENUM('pdf', 'jpg', 'png') NOT NULL,
  `tamano_bytes` INT(11) NOT NULL,
  `fecha_carga` DATETIME NOT NULL,
  PRIMARY KEY (`id_adjunto`),
  CONSTRAINT `fk_adjuntos_vip_clientes_vip1`
    FOREIGN KEY (`id_cliente_vip`)
    REFERENCES `clientes_vip` (`id_cliente_vip`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;


-- -----------------------------------------------------
-- Table `reservas`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `reservas` (
  `id_reserva` INT(11) NOT NULL AUTO_INCREMENT,
  `id_cliente` INT(11) NOT NULL,
  `tipo_espacio` ENUM('vip', 'mesa') NOT NULL,
  `fecha` DATE NOT NULL,
  `hora` TIME NOT NULL,
  `descuento` DECIMAL(12,2) NOT NULL,
  -- [013-reservas] RN-23: se agrega 'cumplida'
  `estado` ENUM('pendiente', 'confirmada', 'cancelada', 'cumplida') NOT NULL,
  -- [013-reservas] FR-002: codigo unico de la reserva (se reutiliza la columna existente)
  `codigo_qr` VARCHAR(45) NULL,
  -- [013-reservas] FR-002 / FR-006: espacio, hora de fin, personas, origen, observaciones y fechas
  `id_espacio` INT(11) NULL,
  `hora_fin` TIME NULL,
  `numero_personas` TINYINT NOT NULL DEFAULT 1,
  `origen` ENUM('interno', 'cliente') NOT NULL DEFAULT 'interno',
  `observaciones` VARCHAR(300) NULL,
  `id_usuario` INT(11) NULL,
  `fecha_creacion` DATETIME NULL,
  `fecha_actualizacion` DATETIME NULL,
  PRIMARY KEY (`id_reserva`),
  CONSTRAINT `fk_reservas_clientes1`
    FOREIGN KEY (`id_cliente`)
    REFERENCES `clientes` (`id_cliente`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_reservas_espacios1`
    FOREIGN KEY (`id_espacio`)
    REFERENCES `espacios` (`id_espacio`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE UNIQUE INDEX `codigo_qr_UNIQUE` ON `reservas` (`codigo_qr` ASC);
CREATE INDEX `espacio_fecha_IDX` ON `reservas` (`id_espacio` ASC, `fecha` ASC);


-- -----------------------------------------------------
-- Table `espacios`
-- [013-reservas] FR-001: mesas y salas VIP reservables
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `espacios` (
  `id_espacio` INT(11) NOT NULL AUTO_INCREMENT,
  `nombre` VARCHAR(40) NOT NULL,
  `tipo` ENUM('mesa', 'sala_vip') NOT NULL,
  `zona` VARCHAR(40) NULL,
  `capacidad` TINYINT NOT NULL,
  `consumo_minimo` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `precio_reserva` DECIMAL(12,2) NOT NULL DEFAULT 0 COMMENT '2026-12-05: valor de reservar el espacio',
  `estado` ENUM('activo', 'inactivo') NOT NULL,
  `fecha_creacion` DATETIME NOT NULL,
  `fecha_actualizacion` DATETIME NULL,
  PRIMARY KEY (`id_espacio`))
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE UNIQUE INDEX `nombre_UNIQUE` ON `espacios` (`nombre` ASC);


-- -----------------------------------------------------
-- Table `detalle_reserva`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `detalle_reserva` (
  `id_detalle_reserva` INT(11) NOT NULL AUTO_INCREMENT,
  `id_reserva` INT(11) NOT NULL,
  `id_servicio` INT(11) NOT NULL,
  `cantidad` INT(11) NOT NULL,
  `precio_unitario` DECIMAL(10,2) NOT NULL,
  `subtotal` DECIMAL(12,2) GENERATED ALWAYS AS (cantidad * precio_unitario) VIRTUAL,
  -- [013-reservas] FR-004: % de descuento del nivel VIP aplicado a la linea
  `descuento` DECIMAL(5,2) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id_detalle_reserva`),
  CONSTRAINT `fk_detalle_reserva_servicios1`
    FOREIGN KEY (`id_servicio`)
    REFERENCES `servicios` (`id_servicio`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_detalle_reserva_reservas1`
    FOREIGN KEY (`id_reserva`)
    REFERENCES `reservas` (`id_reserva`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;


-- -----------------------------------------------------
-- Table `roles`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `roles` (
  `id_rol` INT(11) NOT NULL AUTO_INCREMENT,
  `nombre_rol` VARCHAR(50) NOT NULL,
  `descripcion` VARCHAR(255) NULL,
  `estado` ENUM('activo', 'inactivo') NOT NULL,
  `fecha_creacion` DATETIME NOT NULL,
  -- [001-roles-permisos] RN-01/RN-04: marca los roles base (Administrador, Empleado, Cliente)
  `es_base` TINYINT(1) NOT NULL DEFAULT 0,
  -- [001-roles-permisos] FR-002: fecha de modificacion
  `fecha_actualizacion` DATETIME NULL,
  PRIMARY KEY (`id_rol`))
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE UNIQUE INDEX `nombre_rol_UNIQUE` ON `roles` (`nombre_rol` ASC);


-- -----------------------------------------------------
-- Table `usuarios`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `usuarios` (
  `id_usuario` INT(11) NOT NULL AUTO_INCREMENT,
  `id_rol` INT(11) NOT NULL,
  `primer_nombre` VARCHAR(45) NOT NULL,
  `segundo_nombre` VARCHAR(45) NULL,
  `primer_apellido` VARCHAR(45) NOT NULL,
  `segundo_apellido` VARCHAR(45) NULL,
  `email` VARCHAR(120) NOT NULL,
  `contrasena_hash` VARCHAR(255) NOT NULL,
  `telefono` VARCHAR(20) NULL,
  `estado` ENUM('activo', 'inactivo') NOT NULL,
  `fecha_creacion` DATETIME NOT NULL,
  -- [002-gestion-usuarios] FR-001 / RN-05: nombre de usuario unico y no modificable
  `nombre_usuario` VARCHAR(30) NOT NULL,
  -- [002-gestion-usuarios] FR-003: fecha y hora de la ultima actualizacion
  `fecha_actualizacion` DATETIME NULL,
  -- [003-gestion-acceso] FR-002 / RN-06: intentos fallidos consecutivos y bloqueo de 15 minutos
  `intentos_fallidos` INT(11) NOT NULL DEFAULT 0,
  `bloqueado_hasta` DATETIME NULL,
  PRIMARY KEY (`id_usuario`),
  CONSTRAINT `fk_usuarios_roles1`
    FOREIGN KEY (`id_rol`)
    REFERENCES `roles` (`id_rol`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE UNIQUE INDEX `email_UNIQUE` ON `usuarios` (`email` ASC);

CREATE UNIQUE INDEX `nombre_usuario_UNIQUE` ON `usuarios` (`nombre_usuario` ASC);


-- -----------------------------------------------------
-- Table `personas_ingreso`  (2026-12-05: registro rapido en puerta, sin cuenta ni ficha de cliente)
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `personas_ingreso` (
  `id_persona` INT(11) NOT NULL AUTO_INCREMENT,
  `tipo_documento` ENUM('CC', 'CE', 'PAS', 'PPT') NOT NULL DEFAULT 'CC',
  `documento` VARCHAR(15) NOT NULL,
  `primer_nombre` VARCHAR(45) NOT NULL,
  `primer_apellido` VARCHAR(45) NOT NULL,
  `fecha_nacimiento` DATE NOT NULL,
  `telefono` VARCHAR(20) NULL,
  `acepta_datos` TINYINT(1) NOT NULL DEFAULT 0,
  -- cliente al que pasaron sus ingresos al crear la cuenta (NULL mientras no tenga cuenta)
  `id_cliente` INT(11) NULL,
  `fecha_creacion` DATETIME NOT NULL,
  PRIMARY KEY (`id_persona`),
  CONSTRAINT `fk_personas_ingreso_clientes1`
    FOREIGN KEY (`id_cliente`)
    REFERENCES `clientes` (`id_cliente`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE UNIQUE INDEX `documento_UNIQUE` ON `personas_ingreso` (`documento` ASC);


-- -----------------------------------------------------
-- Table `ingresos`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `ingresos` (
  `id_ingreso` INT(11) NOT NULL AUTO_INCREMENT,
  -- 2026-12-05: el ingreso es de un cliente o de una persona del registro rapido (sin cuenta);
  -- cuando esa persona crea su cuenta o la registran como cliente, sus ingresos pasan al cliente.
  `id_cliente` INT(11) NULL,
  `id_persona` INT(11) NULL,
  `id_reserva` INT(11) NULL,
  `fecha` DATE NOT NULL,
  `hora` TIME NOT NULL,
  `puerta_acceso` VARCHAR(30) NOT NULL,
  `tipo_dispositivo` VARCHAR(50) NULL,
  `validado_por` INT(11) NULL,
  `estado` ENUM('valido', 'rechazado') NOT NULL,
  -- [009-control-entradas] FR-006 / FR-008 / FR-013: entrada o salida, noche, metodo y prioridad
  `tipo` ENUM('entrada', 'salida') NOT NULL DEFAULT 'entrada',
  `noche_operacion` DATE NOT NULL,
  `metodo` ENUM('qr', 'manual') NOT NULL DEFAULT 'qr',
  `prioritario` TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id_ingreso`),
  CONSTRAINT `fk_ingresos_clientes1`
    FOREIGN KEY (`id_cliente`)
    REFERENCES `clientes` (`id_cliente`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_ingresos_personas1`
    FOREIGN KEY (`id_persona`)
    REFERENCES `personas_ingreso` (`id_persona`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_ingresos_reservas1`
    FOREIGN KEY (`id_reserva`)
    REFERENCES `reservas` (`id_reserva`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_ingresos_usuarios1`
    FOREIGN KEY (`validado_por`)
    REFERENCES `usuarios` (`id_usuario`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE INDEX `noche_cliente_IDX` ON `ingresos` (`noche_operacion` ASC, `id_cliente` ASC);


-- -----------------------------------------------------
-- Table `intentos_fallidos`
-- [009-control-entradas] FR-007: ingresos denegados con su motivo
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `intentos_fallidos` (
  `id_intento` INT(11) NOT NULL AUTO_INCREMENT,
  `token_leido` VARCHAR(64) NULL,
  `id_cliente` INT(11) NULL,
  `motivo` ENUM('qr_invalido', 'qr_inactivo', 'cliente_inactivo', 'menor_edad', 'aforo_completo', 'ya_adentro') NOT NULL,
  `metodo` ENUM('qr', 'manual') NOT NULL,
  `puerta` VARCHAR(30) NULL,
  `tipo_dispositivo` VARCHAR(30) NULL,
  `noche_operacion` DATE NOT NULL,
  `id_usuario` INT(11) NULL,
  `fecha_hora` DATETIME NOT NULL,
  PRIMARY KEY (`id_intento`),
  CONSTRAINT `fk_intentos_fallidos_usuarios1`
    FOREIGN KEY (`id_usuario`)
    REFERENCES `usuarios` (`id_usuario`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;


-- -----------------------------------------------------
-- Table `config_aforo`
-- [009-control-entradas] FR-012 / RNF-SAF-02 (TBD-04: configurable, una fila id 1)
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `config_aforo` (
  `id_config` INT(11) NOT NULL,
  `aforo_maximo` INT(11) NOT NULL,
  `umbral_alerta` TINYINT NOT NULL DEFAULT 90,
  `fecha_actualizacion` DATETIME NULL,
  PRIMARY KEY (`id_config`))
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;


-- -----------------------------------------------------
-- Table `ventas`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `ventas` (
  `id_venta` INT(11) NOT NULL AUTO_INCREMENT,
  -- [017-ventas] FR-001: NULL = consumidor final
  `id_cliente` INT(11) NULL,
  `fecha_venta` DATETIME NOT NULL,
  `total` DECIMAL(12,2) NOT NULL,
  -- [017-ventas] se agrega 'mixto'
  `metodo_pago` ENUM('efectivo', 'tarjeta', 'transferencia', 'mixto') NOT NULL,
  `comprobante_no` VARCHAR(30) NULL,
  `estado` ENUM('pendiente', 'pagada', 'anulada') NOT NULL,
  `puntos` INT(11) NULL,
  -- [017-ventas] FR-001 / FR-004 / FR-008 / RN-33: pedido, cajero, desglose, anulacion y control de existencias
  `id_pedido` INT(11) NULL,
  `id_usuario` INT(11) NULL,
  `subtotal` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `descuento` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `impuesto` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `motivo_anulacion` VARCHAR(200) NULL,
  `existencias_descontadas` TINYINT(1) NOT NULL DEFAULT 0,
  `fecha_actualizacion` DATETIME NULL,
  PRIMARY KEY (`id_venta`),
  CONSTRAINT `fk_ventas_clientes1`
    FOREIGN KEY (`id_cliente`)
    REFERENCES `clientes` (`id_cliente`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_ventas_pedidos1`
    FOREIGN KEY (`id_pedido`)
    REFERENCES `pedidos` (`id_pedido`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_ventas_usuarios1`
    FOREIGN KEY (`id_usuario`)
    REFERENCES `usuarios` (`id_usuario`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE UNIQUE INDEX `comprobante_no_UNIQUE` ON `ventas` (`comprobante_no` ASC);


-- -----------------------------------------------------
-- Table `productos`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `productos` (
  `id_producto` INT(11) NOT NULL AUTO_INCREMENT,
  `nombre` VARCHAR(120) NOT NULL,
  `descripcion` VARCHAR(255) NULL,
  `precio_venta` DECIMAL(10,2) NOT NULL,
  `stock_actual` INT(11) NOT NULL,
  `stock_minimo` INT(11) NOT NULL,
  `stock_maximo` INT(11) NOT NULL,
  -- [005-productos-existencias] FR-008 / RN-09: se agrega 'agotado'
  `estado` ENUM('activo', 'inactivo', 'agotado') NOT NULL,
  -- [005-productos-existencias] FR-001: codigo unico, tipo, unidad, costo promedio, alcohol y fechas
  `codigo` VARCHAR(20) NOT NULL,
  `tipo` ENUM('licor', 'cerveza', 'coctel', 'bebida_sin_alcohol', 'snack', 'insumo') NOT NULL,
  `unidad` VARCHAR(20) NOT NULL DEFAULT 'unidad',
  `costo_promedio` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `contiene_alcohol` TINYINT(1) NOT NULL DEFAULT 0,
  `fecha_creacion` DATETIME NOT NULL,
  `fecha_actualizacion` DATETIME NULL,
  PRIMARY KEY (`id_producto`))
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE UNIQUE INDEX `codigo_UNIQUE` ON `productos` (`codigo` ASC);


-- -----------------------------------------------------
-- Table `movimientos_inventario`
-- [005-productos-existencias] FR-002 / FR-005 / RN-08: kardex; todo cambio de existencia genera un movimiento.
-- cantidad con signo: positiva = entrada, negativa = salida.
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `movimientos_inventario` (
  `id_movimiento` INT(11) NOT NULL AUTO_INCREMENT,
  `id_producto` INT(11) NOT NULL,
  `tipo` ENUM('inicial', 'compra', 'venta', 'pedido', 'ajuste_entrada', 'ajuste_salida', 'anulacion') NOT NULL,
  `cantidad` INT(11) NOT NULL,
  `stock_resultante` INT(11) NOT NULL,
  `motivo` VARCHAR(200) NULL,
  `documento_ref` VARCHAR(30) NULL,
  `fecha_referencia` DATE NULL,
  `id_usuario` INT(11) NULL,
  `fecha` DATETIME NOT NULL,
  PRIMARY KEY (`id_movimiento`),
  CONSTRAINT `fk_movimientos_inventario_productos1`
    FOREIGN KEY (`id_producto`)
    REFERENCES `productos` (`id_producto`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_movimientos_inventario_usuarios1`
    FOREIGN KEY (`id_usuario`)
    REFERENCES `usuarios` (`id_usuario`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE INDEX `producto_fecha_IDX` ON `movimientos_inventario` (`id_producto` ASC, `fecha` ASC);


-- -----------------------------------------------------
-- Table `config_alertas_stock`
-- [005-productos-existencias] FR-010 / FR-011: destinatarios y frecuencia (una sola fila, id 1)
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `config_alertas_stock` (
  `id_config` INT(11) NOT NULL,
  `correos` VARCHAR(500) NOT NULL,
  `frecuencia` ENUM('inmediata', 'diaria', 'semanal') NOT NULL,
  `activa` TINYINT(1) NOT NULL DEFAULT 1,
  `ultimo_envio` DATETIME NULL,
  `fecha_actualizacion` DATETIME NULL,
  PRIMARY KEY (`id_config`))
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;


-- -----------------------------------------------------
-- Table `detalle_ventas`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `detalle_ventas` (
  `id_detalle_venta` INT(11) NOT NULL AUTO_INCREMENT,
  `id_venta` INT(11) NOT NULL,
  -- [017-ventas] FR-001: la linea es un producto o un servicio
  `id_producto` INT(11) NULL,
  `cantidad` INT(11) NOT NULL,
  `precio_unitario` DECIMAL(10,2) NOT NULL,
  `subtotal` DECIMAL(12,2) GENERATED ALWAYS AS (cantidad * precio_unitario) VIRTUAL,
  `id_servicio` INT(11) NULL,
  -- [017-ventas] FR-002: descuento de la linea (monto: VIP + manual)
  `descuento` DECIMAL(12,2) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id_detalle_venta`),
  CONSTRAINT `fk_detalle_ventas_ventas1`
    FOREIGN KEY (`id_venta`)
    REFERENCES `ventas` (`id_venta`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_detalle_ventas_productos1`
    FOREIGN KEY (`id_producto`)
    REFERENCES `productos` (`id_producto`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;


-- -----------------------------------------------------
-- Table `proveedores`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `proveedores` (
  `id_proveedor` INT(11) NOT NULL AUTO_INCREMENT,
  `nombre` VARCHAR(120) NOT NULL,
  `nit` VARCHAR(30) NULL,
  `telefono` VARCHAR(20) NULL,
  `email` VARCHAR(120) NULL,
  `direccion` VARCHAR(200) NULL,
  -- [004-proveedores] FR-005: se agrega 'suspendido'
  `estado` ENUM('activo', 'inactivo', 'suspendido') NOT NULL,
  -- [004-proveedores] FR-001: tipo de documento, contacto, tipo de producto y fechas
  `tipo_documento` ENUM('NIT', 'CC', 'CE') NOT NULL DEFAULT 'NIT',
  `nombre_contacto` VARCHAR(80) NULL,
  `tipo_producto` VARCHAR(60) NULL,
  `fecha_creacion` DATETIME NOT NULL,
  `fecha_actualizacion` DATETIME NULL,
  PRIMARY KEY (`id_proveedor`))
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE UNIQUE INDEX `nit_UNIQUE` ON `proveedores` (`nit` ASC);


-- -----------------------------------------------------
-- Table `documentos_proveedor`
-- [004-proveedores] FR-002: soportes del proveedor (se guarda la referencia; el archivo vive en el almacenamiento externo)
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `documentos_proveedor` (
  `id_documento` INT(11) NOT NULL AUTO_INCREMENT,
  `id_proveedor` INT(11) NOT NULL,
  `tipo` ENUM('RUT', 'camara_comercio', 'contrato', 'certificacion', 'otro') NOT NULL,
  `url` VARCHAR(255) NOT NULL,
  `nombre_archivo` VARCHAR(150) NOT NULL,
  `formato` ENUM('pdf', 'jpg', 'png') NOT NULL,
  `tamano_bytes` INT(11) NOT NULL,
  `id_usuario` INT(11) NULL,
  `fecha_carga` DATETIME NOT NULL,
  PRIMARY KEY (`id_documento`),
  CONSTRAINT `fk_documentos_proveedor_proveedores1`
    FOREIGN KEY (`id_proveedor`)
    REFERENCES `proveedores` (`id_proveedor`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_documentos_proveedor_usuarios1`
    FOREIGN KEY (`id_usuario`)
    REFERENCES `usuarios` (`id_usuario`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;


-- -----------------------------------------------------
-- Table `compras`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `compras` (
  `id_compra` INT(11) NOT NULL AUTO_INCREMENT,
  `id_proveedor` INT(11) NOT NULL,
  `fecha_compra` DATETIME NOT NULL,
  `total` DECIMAL(12,2) NOT NULL,
  -- [006-compras] RN-10: flujo pendiente -> aprobada -> pagada -> recibida | anulada ('confirmada' no tenia datos)
  `estado` ENUM('pendiente', 'aprobada', 'pagada', 'recibida', 'anulada') NOT NULL,
  -- [006-compras] FR-001: numero consecutivo, descripcion, usuario y fechas
  `numero` VARCHAR(20) NULL,
  `descripcion` VARCHAR(300) NULL,
  `id_usuario` INT(11) NULL,
  `fecha_creacion` DATETIME NOT NULL,
  `fecha_actualizacion` DATETIME NULL,
  PRIMARY KEY (`id_compra`),
  CONSTRAINT `fk_compras_proveedores1`
    FOREIGN KEY (`id_proveedor`)
    REFERENCES `proveedores` (`id_proveedor`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_compras_usuarios1`
    FOREIGN KEY (`id_usuario`)
    REFERENCES `usuarios` (`id_usuario`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE UNIQUE INDEX `numero_UNIQUE` ON `compras` (`numero` ASC);


-- -----------------------------------------------------
-- Table `adjuntos_compra`
-- [006-compras] FR-002: facturas y soportes (referencia al archivo)
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `adjuntos_compra` (
  `id_adjunto` INT(11) NOT NULL AUTO_INCREMENT,
  `id_compra` INT(11) NOT NULL,
  `url` VARCHAR(255) NOT NULL,
  `nombre` VARCHAR(120) NOT NULL,
  `formato` ENUM('pdf', 'jpg', 'png') NOT NULL,
  `tamano_bytes` INT(11) NOT NULL,
  `id_usuario` INT(11) NULL,
  `fecha_carga` DATETIME NOT NULL,
  PRIMARY KEY (`id_adjunto`),
  CONSTRAINT `fk_adjuntos_compra_compras1`
    FOREIGN KEY (`id_compra`)
    REFERENCES `compras` (`id_compra`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;


-- -----------------------------------------------------
-- Table `detalle_compras`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `detalle_compras` (
  `id_detalle_compra` INT(11) NOT NULL AUTO_INCREMENT,
  `id_compra` INT(11) NOT NULL,
  `id_producto` INT(11) NOT NULL,
  `cantidad` INT(11) NOT NULL,
  `precio_unitario` DECIMAL(10,2) NOT NULL,
  `subtotal` DECIMAL(12,2) GENERATED ALWAYS AS (cantidad * precio_unitario) VIRTUAL,
  PRIMARY KEY (`id_detalle_compra`),
  CONSTRAINT `fk_detalle_compras_compras1`
    FOREIGN KEY (`id_compra`)
    REFERENCES `compras` (`id_compra`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_detalle_compras_productos1`
    FOREIGN KEY (`id_producto`)
    REFERENCES `productos` (`id_producto`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;


-- -----------------------------------------------------
-- Table `permisos`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `permisos` (
  `id_permiso` INT(11) NOT NULL AUTO_INCREMENT,
  `nombre_permiso` VARCHAR(80) NOT NULL,
  `descripcion` VARCHAR(255) NULL,
  `estado` ENUM('activo', 'inactivo') NOT NULL,
  -- [001-roles-permisos] FR-008/FR-009: modulo (prefijo de modulo.accion) y fecha de creacion
  `modulo` VARCHAR(40) NOT NULL,
  `fecha_creacion` DATETIME NOT NULL,
  -- 2026-12-05: 'accion' = cosa que se puede hacer (modulo.accion, la revisa el backend);
  -- 'paquete' = permiso creado por el administrador que agrupa acciones (tabla permiso_accion).
  `tipo` ENUM('accion', 'paquete') NOT NULL DEFAULT 'accion',
  PRIMARY KEY (`id_permiso`))
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE UNIQUE INDEX `nombre_permiso_UNIQUE` ON `permisos` (`nombre_permiso` ASC);

CREATE INDEX `modulo_IDX` ON `permisos` (`modulo` ASC);


-- -----------------------------------------------------
-- Table `rol_permiso`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `rol_permiso` (
  `permisos_id_permisos` INT(11) NOT NULL,
  `roles_id_rol` INT(11) NOT NULL,
  PRIMARY KEY (`roles_id_rol`, `permisos_id_permisos`),
  CONSTRAINT `fk_permisos_has_roles_permisos1`
    FOREIGN KEY (`permisos_id_permisos`)
    REFERENCES `permisos` (`id_permiso`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_permisos_has_roles_roles1`
    FOREIGN KEY (`roles_id_rol`)
    REFERENCES `roles` (`id_rol`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;


-- -----------------------------------------------------
-- Table `permiso_accion`  (2026-12-05: acciones que concede un permiso tipo paquete)
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `permiso_accion` (
  `id_permiso` INT(11) NOT NULL,
  `id_accion` INT(11) NOT NULL,
  PRIMARY KEY (`id_permiso`, `id_accion`),
  CONSTRAINT `fk_permiso_accion_paquete`
    FOREIGN KEY (`id_permiso`)
    REFERENCES `permisos` (`id_permiso`)
    ON DELETE CASCADE
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_permiso_accion_accion`
    FOREIGN KEY (`id_accion`)
    REFERENCES `permisos` (`id_permiso`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE INDEX `fk_permiso_accion_accion_idx` ON `permiso_accion` (`id_accion` ASC);


-- -----------------------------------------------------
-- Table `accesos`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `accesos` (
  `id_acceso` INT(11) NOT NULL AUTO_INCREMENT,
  -- [003-gestion-acceso] FR-003: NULL cuando el usuario ingresado no existe
  `id_usuario` INT(11) NULL,
  `tipo_accion` ENUM('login', 'logout', 'registro', 'edicion_perfil', 'recuperar_password', 'restablecer_password') NOT NULL,
  `fecha_hora` DATETIME NOT NULL,
  `ip_origen` VARCHAR(45) NULL,
  `resultado` ENUM('exitoso', 'fallido') NOT NULL,
  -- [003-gestion-acceso] FR-003 / FR-009: lo que escribio la persona y el tipo de dispositivo
  `usuario_ingresado` VARCHAR(120) NULL,
  `tipo_dispositivo` VARCHAR(30) NULL,
  PRIMARY KEY (`id_acceso`),
  CONSTRAINT `fk_accesos_usuarios1`
    FOREIGN KEY (`id_usuario`)
    REFERENCES `usuarios` (`id_usuario`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;


CREATE INDEX `fecha_hora_IDX` ON `accesos` (`fecha_hora` ASC);


-- -----------------------------------------------------
-- Table `tokens_recuperacion`
-- [003-gestion-acceso] FR-005 / FR-006 / RN-06: enlace de un solo uso, vence en 30 minutos.
-- Se guarda solo el hash SHA-256 del token, nunca el token.
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `tokens_recuperacion` (
  `id_token` INT(11) NOT NULL AUTO_INCREMENT,
  `id_usuario` INT(11) NOT NULL,
  `token_hash` CHAR(64) NOT NULL,
  `expira_en` DATETIME NOT NULL,
  `usado` TINYINT(1) NOT NULL DEFAULT 0,
  `fecha_creacion` DATETIME NOT NULL,
  PRIMARY KEY (`id_token`),
  CONSTRAINT `fk_tokens_recuperacion_usuarios1`
    FOREIGN KEY (`id_usuario`)
    REFERENCES `usuarios` (`id_usuario`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE UNIQUE INDEX `token_hash_UNIQUE` ON `tokens_recuperacion` (`token_hash` ASC);


-- -----------------------------------------------------
-- Table `tokens_revocados`
-- [003-gestion-acceso] FR-008 / RNF-SEG-03: el cierre de sesion invalida el JWT en el servidor.
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `tokens_revocados` (
  `jti` CHAR(36) NOT NULL,
  `id_usuario` INT(11) NOT NULL,
  `expira_en` DATETIME NOT NULL,
  `fecha_revocacion` DATETIME NOT NULL,
  PRIMARY KEY (`jti`),
  CONSTRAINT `fk_tokens_revocados_usuarios1`
    FOREIGN KEY (`id_usuario`)
    REFERENCES `usuarios` (`id_usuario`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;


-- -----------------------------------------------------
-- Table `pedidos`
-- [016-pedidos] FR-001 / RN-31: pedido de consumo en el local (TBD-09: sin domicilios)
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `pedidos` (
  `id_pedido` INT(11) NOT NULL AUTO_INCREMENT,
  `numero` VARCHAR(12) NULL,
  `fecha_hora` DATETIME NOT NULL,
  `id_cliente` INT(11) NULL,
  `fecha_asociacion_cliente` DATETIME NULL,
  `id_espacio` INT(11) NULL,
  `id_reserva` INT(11) NULL,
  `ubicacion` VARCHAR(40) NOT NULL,
  `id_empleado` INT(11) NULL,
  `metodo_pago_previsto` ENUM('efectivo', 'tarjeta', 'transferencia') NOT NULL,
  `total` DECIMAL(14,2) NOT NULL DEFAULT 0,
  `estado` ENUM('pendiente_confirmacion', 'en_preparacion', 'entregado', 'cancelado', 'pagado') NOT NULL,
  `origen` ENUM('interno', 'cliente') NOT NULL DEFAULT 'interno',
  `fecha_entrega` DATETIME NULL,
  `id_usuario` INT(11) NULL,
  `fecha_actualizacion` DATETIME NULL,
  PRIMARY KEY (`id_pedido`),
  CONSTRAINT `fk_pedidos_clientes1` FOREIGN KEY (`id_cliente`) REFERENCES `clientes` (`id_cliente`) ON DELETE NO ACTION ON UPDATE NO ACTION,
  CONSTRAINT `fk_pedidos_espacios1` FOREIGN KEY (`id_espacio`) REFERENCES `espacios` (`id_espacio`) ON DELETE NO ACTION ON UPDATE NO ACTION,
  CONSTRAINT `fk_pedidos_reservas1` FOREIGN KEY (`id_reserva`) REFERENCES `reservas` (`id_reserva`) ON DELETE NO ACTION ON UPDATE NO ACTION,
  CONSTRAINT `fk_pedidos_empleados1` FOREIGN KEY (`id_empleado`) REFERENCES `empleados` (`id_empleado`) ON DELETE NO ACTION ON UPDATE NO ACTION,
  CONSTRAINT `fk_pedidos_usuarios1` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`) ON DELETE NO ACTION ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE UNIQUE INDEX `numero_UNIQUE` ON `pedidos` (`numero` ASC);
CREATE INDEX `estado_fecha_IDX` ON `pedidos` (`estado` ASC, `fecha_hora` ASC);


-- -----------------------------------------------------
-- Table `detalle_pedido`
-- [016-pedidos] FR-001: cada linea es un producto o un servicio
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `detalle_pedido` (
  `id_detalle` INT(11) NOT NULL AUTO_INCREMENT,
  `id_pedido` INT(11) NOT NULL,
  `id_producto` INT(11) NULL,
  `id_servicio` INT(11) NULL,
  `cantidad` INT(11) NOT NULL,
  `precio_unitario` DECIMAL(12,2) NOT NULL,
  `subtotal` DECIMAL(14,2) GENERATED ALWAYS AS (cantidad * precio_unitario) VIRTUAL,
  PRIMARY KEY (`id_detalle`),
  CONSTRAINT `fk_detalle_pedido_pedidos1` FOREIGN KEY (`id_pedido`) REFERENCES `pedidos` (`id_pedido`) ON DELETE NO ACTION ON UPDATE NO ACTION,
  CONSTRAINT `fk_detalle_pedido_productos1` FOREIGN KEY (`id_producto`) REFERENCES `productos` (`id_producto`) ON DELETE NO ACTION ON UPDATE NO ACTION,
  CONSTRAINT `fk_detalle_pedido_servicios1` FOREIGN KEY (`id_servicio`) REFERENCES `servicios` (`id_servicio`) ON DELETE NO ACTION ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;


-- -----------------------------------------------------
-- Table `bitacora`
-- [001-roles-permisos] RNF-SEG-07 / FR-014: auditoria transversal
-- (usuario, fecha y hora, modulo, accion, entidad, valores anterior y nuevo).
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `bitacora` (
  `id_bitacora` INT(11) NOT NULL AUTO_INCREMENT,
  `id_usuario` INT(11) NULL,
  `fecha_hora` DATETIME NOT NULL,
  `modulo` VARCHAR(40) NOT NULL,
  `accion` VARCHAR(60) NOT NULL,
  `entidad` VARCHAR(60) NOT NULL,
  `id_entidad` INT(11) NULL,
  `valor_anterior` JSON NULL,
  `valor_nuevo` JSON NULL,
  PRIMARY KEY (`id_bitacora`),
  CONSTRAINT `fk_bitacora_usuarios1`
    FOREIGN KEY (`id_usuario`)
    REFERENCES `usuarios` (`id_usuario`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE INDEX `entidad_IDX` ON `bitacora` (`entidad` ASC, `id_entidad` ASC);


-- =====================================================
-- [018-notificaciones] Telegram Bot API con respaldo por correo (RN-36..RN-38b)
-- =====================================================

-- -----------------------------------------------------
-- Table `vinculos_telegram`  (VinculoTelegram · FR-000, FR-002)
-- titular 'usuario' = cualquiera con cuenta (cliente, empleado, administrador);
-- 'cliente' = cliente sin cuenta, vinculado desde el mostrador.
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `vinculos_telegram` (
  `id_vinculo` INT(11) NOT NULL AUTO_INCREMENT,
  `tipo_titular` ENUM('usuario', 'cliente') NOT NULL,
  `id_titular` INT(11) NOT NULL,
  `chat_id` BIGINT NOT NULL,
  `usuario_telegram` VARCHAR(64) NULL,
  `estado` ENUM('activo', 'inactivo') NOT NULL DEFAULT 'activo',
  `motivo_estado` VARCHAR(120) NULL,
  `vinculado_en` DATETIME NOT NULL,
  `desvinculado_en` DATETIME NULL,
  PRIMARY KEY (`id_vinculo`))
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE INDEX `titular_IDX` ON `vinculos_telegram` (`tipo_titular` ASC, `id_titular` ASC, `estado` ASC);
CREATE INDEX `chat_IDX` ON `vinculos_telegram` (`chat_id` ASC, `estado` ASC);

-- -----------------------------------------------------
-- Table `codigos_vinculacion`  (CodigoVinculacion · FR-000: un solo uso, 30 minutos)
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `codigos_vinculacion` (
  `id_codigo` INT(11) NOT NULL AUTO_INCREMENT,
  `tipo_titular` ENUM('usuario', 'cliente') NOT NULL,
  `id_titular` INT(11) NOT NULL,
  `codigo_hash` CHAR(64) NOT NULL,
  `expira_en` DATETIME NOT NULL,
  `usado` TINYINT(1) NOT NULL DEFAULT 0,
  `fecha_creacion` DATETIME NOT NULL,
  PRIMARY KEY (`id_codigo`))
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE UNIQUE INDEX `codigo_hash_UNIQUE` ON `codigos_vinculacion` (`codigo_hash` ASC);

-- -----------------------------------------------------
-- Table `plantillas_mensaje`  (Plantilla · FR-007, FR-008)
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `plantillas_mensaje` (
  `id_plantilla` INT(11) NOT NULL AUTO_INCREMENT,
  `nombre` VARCHAR(80) NOT NULL,
  `tipo` ENUM('promocion', 'evento', 'cumpleanos', 'general') NOT NULL,
  `titulo` VARCHAR(120) NOT NULL,
  `cuerpo` TEXT NOT NULL,
  `estado` ENUM('activo', 'inactivo') NOT NULL DEFAULT 'activo',
  `fecha_creacion` DATETIME NOT NULL,
  `fecha_actualizacion` DATETIME NULL,
  PRIMARY KEY (`id_plantilla`))
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE UNIQUE INDEX `plantilla_nombre_UNIQUE` ON `plantillas_mensaje` (`nombre` ASC);

-- -----------------------------------------------------
-- Table `listas_destinatarios`  (ListaDestinatarios · FR-010)
-- criterios: { categoria, nivelVip, soloVip, ciudad, codigoMunicipio, genero, mesNacimiento }
-- 2026-12-05: automatica = 1 la mantiene el sistema (todos los suscritos, por genero,
-- por ciudad y por mes de cumpleanos); clave_automatica la identifica al sincronizar.
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `listas_destinatarios` (
  `id_lista` INT(11) NOT NULL AUTO_INCREMENT,
  `nombre` VARCHAR(80) NOT NULL,
  `tipo_notificacion` ENUM('promocion', 'evento', 'cumpleanos', 'general') NOT NULL,
  `criterios` JSON NULL,
  `automatica` TINYINT(1) NOT NULL DEFAULT 0,
  `clave_automatica` VARCHAR(40) NULL,
  `fecha_creacion` DATETIME NOT NULL,
  `fecha_actualizacion` DATETIME NULL,
  PRIMARY KEY (`id_lista`))
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE UNIQUE INDEX `lista_nombre_UNIQUE` ON `listas_destinatarios` (`nombre` ASC);
CREATE UNIQUE INDEX `lista_clave_automatica_UNIQUE` ON `listas_destinatarios` (`clave_automatica` ASC);

-- -----------------------------------------------------
-- Table `lista_cliente`  (ListaCliente · FR-010, FR-011: miembros manuales)
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `lista_cliente` (
  `id_lista` INT(11) NOT NULL,
  `id_cliente` INT(11) NOT NULL,
  `fecha_agregado` DATETIME NOT NULL,
  PRIMARY KEY (`id_lista`, `id_cliente`),
  CONSTRAINT `fk_lista_cliente_listas1`
    FOREIGN KEY (`id_lista`)
    REFERENCES `listas_destinatarios` (`id_lista`)
    ON DELETE CASCADE
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_lista_cliente_clientes1`
    FOREIGN KEY (`id_cliente`)
    REFERENCES `clientes` (`id_cliente`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- -----------------------------------------------------
-- Table `campanas`  (Campana + AdjuntoCampana como imagen_url / video_url · FR-001, FR-004)
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `campanas` (
  `id_campana` INT(11) NOT NULL AUTO_INCREMENT,
  `tipo` ENUM('promocion', 'evento') NOT NULL,
  `titulo` VARCHAR(120) NOT NULL,
  `cuerpo` TEXT NOT NULL,
  `id_plantilla` INT(11) NULL,
  `id_lista` INT(11) NULL,
  `id_evento` INT(11) NULL,
  `imagen_url` VARCHAR(500) NULL,
  `video_url` VARCHAR(500) NULL,
  `programada_para` DATETIME NOT NULL,
  `recurrencia` ENUM('ninguna', 'diaria', 'semanal', 'mensual') NOT NULL DEFAULT 'ninguna',
  `estado` ENUM('programada', 'enviando', 'enviada', 'pausada', 'cancelada') NOT NULL DEFAULT 'programada',
  `ultimo_envio` DATETIME NULL,
  `envios_realizados` INT(11) NOT NULL DEFAULT 0,
  `id_usuario` INT(11) NULL,
  `fecha_creacion` DATETIME NOT NULL,
  `fecha_actualizacion` DATETIME NULL,
  PRIMARY KEY (`id_campana`),
  CONSTRAINT `fk_campanas_plantillas1`
    FOREIGN KEY (`id_plantilla`)
    REFERENCES `plantillas_mensaje` (`id_plantilla`)
    ON DELETE SET NULL
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_campanas_listas1`
    FOREIGN KEY (`id_lista`)
    REFERENCES `listas_destinatarios` (`id_lista`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_campanas_evento1`
    FOREIGN KEY (`id_evento`)
    REFERENCES `evento` (`id_evento`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_campanas_usuarios1`
    FOREIGN KEY (`id_usuario`)
    REFERENCES `usuarios` (`id_usuario`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE INDEX `estado_programada_IDX` ON `campanas` (`estado` ASC, `programada_para` ASC);

-- -----------------------------------------------------
-- Table `envios`  (Envio · FR-002, FR-006, FR-009, FR-013)
-- id_campana NULL = cumpleanos, prueba de plantilla o aviso del sistema.
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `envios` (
  `id_envio` INT(11) NOT NULL AUTO_INCREMENT,
  `id_campana` INT(11) NULL,
  `tipo` ENUM('promocion', 'evento', 'cumpleanos', 'sistema', 'prueba') NOT NULL,
  `id_cliente` INT(11) NULL,
  `destino` VARCHAR(160) NULL,
  `canal` ENUM('telegram', 'correo') NULL,
  `id_mensaje_telegram` BIGINT NULL,
  `estado` ENUM('pendiente', 'enviado', 'fallido', 'omitido') NOT NULL,
  `motivo` VARCHAR(200) NULL,
  `asunto` VARCHAR(160) NULL,
  `fecha` DATETIME NOT NULL,
  PRIMARY KEY (`id_envio`),
  CONSTRAINT `fk_envios_campanas1`
    FOREIGN KEY (`id_campana`)
    REFERENCES `campanas` (`id_campana`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_envios_clientes1`
    FOREIGN KEY (`id_cliente`)
    REFERENCES `clientes` (`id_cliente`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE INDEX `envio_campana_IDX` ON `envios` (`id_campana` ASC);
CREATE INDEX `envio_tipo_fecha_IDX` ON `envios` (`tipo` ASC, `fecha` ASC);

-- -----------------------------------------------------
-- Table `suscripciones_cliente`  (FR-003, FR-012: baja por tipo; sin fila = suscrito)
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `suscripciones_cliente` (
  `id_cliente` INT(11) NOT NULL,
  `tipo` ENUM('promocion', 'evento', 'cumpleanos') NOT NULL,
  `suscrito` TINYINT(1) NOT NULL,
  `origen` ENUM('telegram', 'correo', 'perfil') NOT NULL,
  `fecha_actualizacion` DATETIME NOT NULL,
  PRIMARY KEY (`id_cliente`, `tipo`),
  CONSTRAINT `fk_suscripciones_clientes1`
    FOREIGN KEY (`id_cliente`)
    REFERENCES `clientes` (`id_cliente`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- -----------------------------------------------------
-- Table `config_cumpleanos`  (FR-005: una sola fila)
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `config_cumpleanos` (
  `id_config` TINYINT NOT NULL,
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  `hora` TIME NOT NULL DEFAULT '10:00:00',
  `id_plantilla` INT(11) NULL,
  `cupon` VARCHAR(40) NULL,
  `beneficio` VARCHAR(120) NULL,
  `ultimo_proceso` DATE NULL,
  `fecha_actualizacion` DATETIME NULL,
  PRIMARY KEY (`id_config`),
  CONSTRAINT `fk_config_cumpleanos_plantillas1`
    FOREIGN KEY (`id_plantilla`)
    REFERENCES `plantillas_mensaje` (`id_plantilla`)
    ON DELETE SET NULL
    ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;


-- =====================================================
-- [019-programa-puntos] Reglas, recompensas y kardex de puntos (RN-38, RN-39)
-- El saldo sigue en `clientes.puntos_acumulados` (007) y siempre es la suma del kardex (SC-001).
-- =====================================================

-- -----------------------------------------------------
-- Table `reglas_puntos`  (ReglaPuntos · FR-001)
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `reglas_puntos` (
  `id_regla` INT(11) NOT NULL AUTO_INCREMENT,
  `tipo` ENUM('por_valor', 'por_producto', 'por_servicio', 'por_ingreso') NOT NULL,
  `id_producto` INT(11) NULL,
  `id_servicio` INT(11) NULL,
  `valor_base` DECIMAL(12,2) NULL,
  `puntos` INT(11) NOT NULL,
  `estado` ENUM('activa', 'inactiva') NOT NULL DEFAULT 'activa',
  `fecha_creacion` DATETIME NOT NULL,
  `fecha_actualizacion` DATETIME NULL,
  PRIMARY KEY (`id_regla`),
  CONSTRAINT `fk_reglas_puntos_productos1`
    FOREIGN KEY (`id_producto`)
    REFERENCES `productos` (`id_producto`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_reglas_puntos_servicios1`
    FOREIGN KEY (`id_servicio`)
    REFERENCES `servicios` (`id_servicio`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- -----------------------------------------------------
-- Table `recompensas`  (Recompensa · FR-002)
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `recompensas` (
  `id_recompensa` INT(11) NOT NULL AUTO_INCREMENT,
  `nombre` VARCHAR(80) NOT NULL,
  `descripcion` VARCHAR(255) NULL,
  `tipo` ENUM('descuento', 'producto_gratis', 'entrada_gratis') NOT NULL,
  `puntos_requeridos` INT(11) NOT NULL,
  `id_producto` INT(11) NULL,
  `valor_descuento` DECIMAL(12,2) NULL,
  `stock` INT(11) NULL,
  `estado` ENUM('activa', 'inactiva') NOT NULL DEFAULT 'activa',
  `fecha_creacion` DATETIME NOT NULL,
  `fecha_actualizacion` DATETIME NULL,
  PRIMARY KEY (`id_recompensa`),
  CONSTRAINT `fk_recompensas_productos1`
    FOREIGN KEY (`id_producto`)
    REFERENCES `productos` (`id_producto`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE UNIQUE INDEX `recompensa_nombre_UNIQUE` ON `recompensas` (`nombre` ASC);

-- -----------------------------------------------------
-- Table `movimientos_puntos`  (MovimientoPuntos · FR-004, FR-005, FR-008)
-- noche_ingreso: UNIQUE con el cliente -> puntos por ingreso una sola vez por noche (HU-136 esc. 2)
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `movimientos_puntos` (
  `id_movimiento` INT(11) NOT NULL AUTO_INCREMENT,
  `id_cliente` INT(11) NOT NULL,
  `tipo` ENUM('acumulacion', 'canje', 'reversion', 'ajuste') NOT NULL,
  `puntos` INT(11) NOT NULL,
  `saldo_resultante` INT(11) NOT NULL,
  `descripcion` VARCHAR(200) NULL,
  `id_venta` INT(11) NULL,
  `id_ingreso` INT(11) NULL,
  `noche_ingreso` DATE NULL,
  `id_recompensa` INT(11) NULL,
  `id_usuario` INT(11) NULL,
  `fecha` DATETIME NOT NULL,
  PRIMARY KEY (`id_movimiento`),
  CONSTRAINT `fk_movimientos_puntos_clientes1`
    FOREIGN KEY (`id_cliente`)
    REFERENCES `clientes` (`id_cliente`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_movimientos_puntos_ventas1`
    FOREIGN KEY (`id_venta`)
    REFERENCES `ventas` (`id_venta`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_movimientos_puntos_recompensas1`
    FOREIGN KEY (`id_recompensa`)
    REFERENCES `recompensas` (`id_recompensa`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_movimientos_puntos_usuarios1`
    FOREIGN KEY (`id_usuario`)
    REFERENCES `usuarios` (`id_usuario`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE INDEX `movimiento_cliente_fecha_IDX` ON `movimientos_puntos` (`id_cliente` ASC, `fecha` ASC);
CREATE UNIQUE INDEX `cliente_noche_ingreso_UNIQUE` ON `movimientos_puntos` (`id_cliente` ASC, `noche_ingreso` ASC);


SET SQL_MODE=@OLD_SQL_MODE;
SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS;
SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS;