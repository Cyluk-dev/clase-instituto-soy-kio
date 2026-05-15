CREATE DATABASE IF NOT EXISTS soykio
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE soykio;

-- Esquema basado en los casos de uso CUS01-CUS05.
-- Las relaciones multivaluadas se separan en tablas propias para mantener 4FN.

CREATE TABLE IF NOT EXISTS estudiantes (
  estudiante_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  dni VARCHAR(15) NOT NULL,
  nombres VARCHAR(100) NOT NULL,
  apellidos VARCHAR(100) NOT NULL,
  correo VARCHAR(150) NOT NULL,
  telefono VARCHAR(20) NULL,
  fecha_registro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (estudiante_id),
  UNIQUE KEY uq_estudiantes_dni (dni),
  UNIQUE KEY uq_estudiantes_correo (correo)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS administrativos (
  administrativo_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  dni VARCHAR(15) NOT NULL,
  nombres VARCHAR(100) NOT NULL,
  apellidos VARCHAR(100) NOT NULL,
  correo VARCHAR(150) NOT NULL,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  PRIMARY KEY (administrativo_id),
  UNIQUE KEY uq_administrativos_dni (dni),
  UNIQUE KEY uq_administrativos_correo (correo)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS programas_tecnicos (
  programa_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  codigo VARCHAR(20) NOT NULL,
  nombre VARCHAR(120) NOT NULL,
  descripcion VARCHAR(500) NULL,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  PRIMARY KEY (programa_id),
  UNIQUE KEY uq_programas_tecnicos_codigo (codigo)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS ciclos_academicos (
  ciclo_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  programa_id BIGINT UNSIGNED NOT NULL,
  numero_ciclo TINYINT UNSIGNED NOT NULL,
  nombre VARCHAR(80) NOT NULL,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  PRIMARY KEY (ciclo_id),
  UNIQUE KEY uq_ciclos_programa_numero (programa_id, numero_ciclo),
  CONSTRAINT fk_ciclos_programa
    FOREIGN KEY (programa_id) REFERENCES programas_tecnicos (programa_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT chk_ciclos_numero CHECK (numero_ciclo > 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS cursos (
  curso_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  codigo VARCHAR(20) NOT NULL,
  nombre VARCHAR(120) NOT NULL,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  PRIMARY KEY (curso_id),
  UNIQUE KEY uq_cursos_codigo (codigo)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS ciclo_cursos (
  ciclo_curso_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  ciclo_id BIGINT UNSIGNED NOT NULL,
  curso_id BIGINT UNSIGNED NOT NULL,
  orden_en_ciclo TINYINT UNSIGNED NOT NULL,
  PRIMARY KEY (ciclo_curso_id),
  UNIQUE KEY uq_ciclo_cursos_ciclo_curso (ciclo_id, curso_id),
  UNIQUE KEY uq_ciclo_cursos_orden (ciclo_id, orden_en_ciclo),
  KEY ix_ciclo_cursos_curso (curso_id),
  CONSTRAINT fk_ciclo_cursos_ciclo
    FOREIGN KEY (ciclo_id) REFERENCES ciclos_academicos (ciclo_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_ciclo_cursos_curso
    FOREIGN KEY (curso_id) REFERENCES cursos (curso_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT chk_ciclo_cursos_orden CHECK (orden_en_ciclo > 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS curso_prerrequisitos (
  curso_id BIGINT UNSIGNED NOT NULL,
  curso_prerrequisito_id BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (curso_id, curso_prerrequisito_id),
  KEY ix_curso_prerrequisitos_requisito (curso_prerrequisito_id),
  CONSTRAINT fk_curso_prerrequisitos_curso
    FOREIGN KEY (curso_id) REFERENCES cursos (curso_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_curso_prerrequisitos_requisito
    FOREIGN KEY (curso_prerrequisito_id) REFERENCES cursos (curso_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT chk_curso_prerrequisitos_distintos CHECK (curso_id <> curso_prerrequisito_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS periodos_academicos (
  periodo_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  codigo VARCHAR(20) NOT NULL,
  nombre VARCHAR(100) NOT NULL,
  fecha_inicio DATE NOT NULL,
  fecha_fin DATE NOT NULL,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  PRIMARY KEY (periodo_id),
  UNIQUE KEY uq_periodos_codigo (codigo),
  CONSTRAINT chk_periodos_fechas CHECK (fecha_fin >= fecha_inicio)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS salones (
  salon_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  codigo VARCHAR(20) NOT NULL,
  nombre VARCHAR(80) NOT NULL,
  capacidad_maxima SMALLINT UNSIGNED NOT NULL,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  PRIMARY KEY (salon_id),
  UNIQUE KEY uq_salones_codigo (codigo),
  CONSTRAINT chk_salones_capacidad CHECK (capacidad_maxima > 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS secciones_ciclo (
  seccion_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  ciclo_id BIGINT UNSIGNED NOT NULL,
  periodo_id BIGINT UNSIGNED NOT NULL,
  salon_id BIGINT UNSIGNED NOT NULL,
  codigo VARCHAR(20) NOT NULL,
  monto_matricula DECIMAL(10,2) NOT NULL,
  estado ENUM('ABIERTA', 'CERRADA') NOT NULL DEFAULT 'ABIERTA',
  fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (seccion_id),
  UNIQUE KEY uq_secciones_ciclo_periodo_codigo (ciclo_id, periodo_id, codigo),
  KEY ix_secciones_periodo (periodo_id),
  KEY ix_secciones_salon (salon_id),
  CONSTRAINT fk_secciones_ciclo
    FOREIGN KEY (ciclo_id) REFERENCES ciclos_academicos (ciclo_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_secciones_periodo
    FOREIGN KEY (periodo_id) REFERENCES periodos_academicos (periodo_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_secciones_salon
    FOREIGN KEY (salon_id) REFERENCES salones (salon_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT chk_secciones_monto CHECK (monto_matricula >= 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS horarios_seccion (
  horario_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  seccion_id BIGINT UNSIGNED NOT NULL,
  dia_semana ENUM('LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES', 'SABADO', 'DOMINGO') NOT NULL,
  hora_inicio TIME NOT NULL,
  hora_fin TIME NOT NULL,
  PRIMARY KEY (horario_id),
  UNIQUE KEY uq_horarios_seccion (seccion_id, dia_semana, hora_inicio, hora_fin),
  CONSTRAINT fk_horarios_seccion
    FOREIGN KEY (seccion_id) REFERENCES secciones_ciclo (seccion_id)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  CONSTRAINT chk_horarios_horas CHECK (hora_fin > hora_inicio)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS matriculas (
  matricula_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  estudiante_id BIGINT UNSIGNED NOT NULL,
  seccion_id BIGINT UNSIGNED NOT NULL,
  estado ENUM('RESERVADA', 'MATRICULADA', 'ANULADA') NOT NULL DEFAULT 'RESERVADA',
  origen_registro ENUM('CUS03', 'CUS05') NOT NULL DEFAULT 'CUS03',
  quiere_aviso BOOLEAN NOT NULL DEFAULT FALSE,
  monto_total DECIMAL(10,2) NOT NULL,
  fecha_reserva DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_matricula DATETIME NULL,
  fecha_actualizacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (matricula_id),
  UNIQUE KEY uq_matriculas_estudiante_seccion (estudiante_id, seccion_id),
  KEY ix_matriculas_seccion_estado (seccion_id, estado),
  CONSTRAINT fk_matriculas_estudiante
    FOREIGN KEY (estudiante_id) REFERENCES estudiantes (estudiante_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_matriculas_seccion
    FOREIGN KEY (seccion_id) REFERENCES secciones_ciclo (seccion_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT chk_matriculas_monto CHECK (monto_total >= 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS matricula_cursos (
  matricula_curso_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  matricula_id BIGINT UNSIGNED NOT NULL,
  ciclo_curso_id BIGINT UNSIGNED NOT NULL,
  estado_curso ENUM('EN_CURSO', 'APROBADO', 'DESAPROBADO', 'RETIRADO') NOT NULL DEFAULT 'EN_CURSO',
  nota_final DECIMAL(4,2) NULL,
  fecha_cierre DATETIME NULL,
  PRIMARY KEY (matricula_curso_id),
  UNIQUE KEY uq_matricula_cursos_matricula_curso (matricula_id, ciclo_curso_id),
  KEY ix_matricula_cursos_ciclo_curso (ciclo_curso_id),
  KEY ix_matricula_cursos_estado (estado_curso),
  CONSTRAINT fk_matricula_cursos_matricula
    FOREIGN KEY (matricula_id) REFERENCES matriculas (matricula_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_matricula_cursos_ciclo_curso
    FOREIGN KEY (ciclo_curso_id) REFERENCES ciclo_cursos (ciclo_curso_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT chk_matricula_cursos_nota CHECK (nota_final IS NULL OR nota_final BETWEEN 0 AND 20)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS matricula_eventos (
  matricula_evento_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  matricula_id BIGINT UNSIGNED NOT NULL,
  tipo_evento ENUM(
    'RESERVA_REGISTRADA',
    'MATRICULA_CONFIRMADA',
    'PAGO_VALIDADO',
    'PAGO_RECHAZADO',
    'AVISO_SOLICITADO',
    'AVISO_ENVIADO',
    'ERROR_REGISTRADO'
  ) NOT NULL,
  detalle VARCHAR(255) NULL,
  fecha_evento DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (matricula_evento_id),
  KEY ix_matricula_eventos_matricula_tipo (matricula_id, tipo_evento),
  CONSTRAINT fk_matricula_eventos_matricula
    FOREIGN KEY (matricula_id) REFERENCES matriculas (matricula_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS pagos (
  pago_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  matricula_id BIGINT UNSIGNED NOT NULL,
  pasarela ENUM('STRIPE') NOT NULL DEFAULT 'STRIPE',
  stripe_payment_intent_id VARCHAR(150) NULL,
  stripe_checkout_session_id VARCHAR(150) NULL,
  monto DECIMAL(10,2) NOT NULL,
  moneda CHAR(3) NOT NULL DEFAULT 'PEN',
  estado ENUM('PENDIENTE', 'VALIDADO', 'RECHAZADO', 'ERROR') NOT NULL DEFAULT 'PENDIENTE',
  mensaje_pasarela VARCHAR(255) NULL,
  fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_validacion DATETIME NULL,
  PRIMARY KEY (pago_id),
  UNIQUE KEY uq_pagos_stripe_payment_intent (stripe_payment_intent_id),
  UNIQUE KEY uq_pagos_stripe_checkout_session (stripe_checkout_session_id),
  KEY ix_pagos_matricula_estado (matricula_id, estado),
  CONSTRAINT fk_pagos_matricula
    FOREIGN KEY (matricula_id) REFERENCES matriculas (matricula_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT chk_pagos_monto CHECK (monto >= 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS notificaciones_estudiante (
  notificacion_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  estudiante_id BIGINT UNSIGNED NOT NULL,
  matricula_id BIGINT UNSIGNED NOT NULL,
  canal ENUM('EMAIL', 'SMS', 'SISTEMA') NOT NULL DEFAULT 'EMAIL',
  asunto VARCHAR(120) NOT NULL,
  mensaje VARCHAR(500) NOT NULL,
  estado ENUM('PENDIENTE', 'ENVIADA', 'FALLIDA') NOT NULL DEFAULT 'PENDIENTE',
  fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_envio DATETIME NULL,
  PRIMARY KEY (notificacion_id),
  KEY ix_notificaciones_estudiante (estudiante_id),
  KEY ix_notificaciones_matricula (matricula_id),
  CONSTRAINT fk_notificaciones_estudiante
    FOREIGN KEY (estudiante_id) REFERENCES estudiantes (estudiante_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_notificaciones_matricula
    FOREIGN KEY (matricula_id) REFERENCES matriculas (matricula_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS encuestas_interes (
  encuesta_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  estudiante_id BIGINT UNSIGNED NOT NULL,
  ciclo_id BIGINT UNSIGNED NOT NULL,
  comentario_general TEXT NULL,
  fecha_respuesta DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (encuesta_id),
  KEY ix_encuestas_estudiante (estudiante_id),
  KEY ix_encuestas_ciclo (ciclo_id),
  CONSTRAINT fk_encuestas_estudiante
    FOREIGN KEY (estudiante_id) REFERENCES estudiantes (estudiante_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_encuestas_ciclo
    FOREIGN KEY (ciclo_id) REFERENCES ciclos_academicos (ciclo_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS encuesta_interes_cursos (
  encuesta_id BIGINT UNSIGNED NOT NULL,
  ciclo_curso_id BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (encuesta_id, ciclo_curso_id),
  KEY ix_encuesta_interes_cursos_curso (ciclo_curso_id),
  CONSTRAINT fk_encuesta_interes_cursos_encuesta
    FOREIGN KEY (encuesta_id) REFERENCES encuestas_interes (encuesta_id)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  CONSTRAINT fk_encuesta_interes_cursos_ciclo_curso
    FOREIGN KEY (ciclo_curso_id) REFERENCES ciclo_cursos (ciclo_curso_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS errores_sistema (
  error_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  ticket_codigo VARCHAR(36) NOT NULL,
  caso_uso_codigo VARCHAR(20) NOT NULL,
  matricula_id BIGINT UNSIGNED NULL,
  mensaje_usuario VARCHAR(255) NOT NULL,
  detalle_tecnico TEXT NULL,
  fecha_registro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (error_id),
  UNIQUE KEY uq_errores_ticket (ticket_codigo),
  KEY ix_errores_matricula (matricula_id),
  CONSTRAINT fk_errores_matricula
    FOREIGN KEY (matricula_id) REFERENCES matriculas (matricula_id)
    ON UPDATE CASCADE
    ON DELETE SET NULL
) ENGINE=InnoDB;
