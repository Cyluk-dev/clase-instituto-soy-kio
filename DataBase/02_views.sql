USE soykio;

CREATE OR REPLACE VIEW vw_programas_ciclos_cursos AS
SELECT
  p.programa_id,
  p.codigo AS programa_codigo,
  p.nombre AS programa_nombre,
  ca.ciclo_id,
  ca.numero_ciclo,
  ca.nombre AS ciclo_nombre,
  cc.ciclo_curso_id,
  cc.orden_en_ciclo,
  c.curso_id,
  c.codigo AS curso_codigo,
  c.nombre AS curso_nombre
FROM programas_tecnicos p
INNER JOIN ciclos_academicos ca
  ON ca.programa_id = p.programa_id
INNER JOIN ciclo_cursos cc
  ON cc.ciclo_id = ca.ciclo_id
INNER JOIN cursos c
  ON c.curso_id = cc.curso_id
WHERE p.activo = TRUE
  AND ca.activo = TRUE
  AND c.activo = TRUE;

CREATE OR REPLACE VIEW vw_vacantes_por_seccion AS
SELECT
  sc.seccion_id,
  sc.codigo AS seccion_codigo,
  sc.estado AS seccion_estado,
  sc.monto_matricula,
  p.programa_id,
  p.codigo AS programa_codigo,
  p.nombre AS programa_nombre,
  ca.ciclo_id,
  ca.numero_ciclo,
  ca.nombre AS ciclo_nombre,
  pa.periodo_id,
  pa.codigo AS periodo_codigo,
  pa.nombre AS periodo_nombre,
  s.salon_id,
  s.codigo AS salon_codigo,
  s.nombre AS salon_nombre,
  s.capacidad_maxima,
  COUNT(m.matricula_id) AS vacantes_ocupadas,
  GREATEST(CAST(s.capacidad_maxima AS SIGNED) - CAST(COUNT(m.matricula_id) AS SIGNED), 0) AS vacantes_disponibles
FROM secciones_ciclo sc
INNER JOIN ciclos_academicos ca
  ON ca.ciclo_id = sc.ciclo_id
INNER JOIN programas_tecnicos p
  ON p.programa_id = ca.programa_id
INNER JOIN periodos_academicos pa
  ON pa.periodo_id = sc.periodo_id
INNER JOIN salones s
  ON s.salon_id = sc.salon_id
LEFT JOIN matriculas m
  ON m.seccion_id = sc.seccion_id
  AND m.estado IN ('RESERVADA', 'MATRICULADA')
WHERE sc.estado = 'ABIERTA'
  AND p.activo = TRUE
  AND ca.activo = TRUE
  AND pa.activo = TRUE
  AND s.activo = TRUE
GROUP BY
  sc.seccion_id,
  sc.codigo,
  sc.estado,
  sc.monto_matricula,
  p.programa_id,
  p.codigo,
  p.nombre,
  ca.ciclo_id,
  ca.numero_ciclo,
  ca.nombre,
  pa.periodo_id,
  pa.codigo,
  pa.nombre,
  s.salon_id,
  s.codigo,
  s.nombre,
  s.capacidad_maxima;

CREATE OR REPLACE VIEW vw_horarios_disponibles AS
SELECT
  v.seccion_id,
  v.seccion_codigo,
  v.programa_id,
  v.programa_nombre,
  v.ciclo_id,
  v.numero_ciclo,
  v.ciclo_nombre,
  v.periodo_id,
  v.periodo_nombre,
  v.salon_id,
  v.salon_nombre,
  hs.dia_semana,
  hs.hora_inicio,
  hs.hora_fin,
  v.vacantes_disponibles
FROM vw_vacantes_por_seccion v
INNER JOIN horarios_seccion hs
  ON hs.seccion_id = v.seccion_id
WHERE v.vacantes_disponibles > 0;

CREATE OR REPLACE VIEW vw_historial_academico_estudiante AS
SELECT
  e.estudiante_id,
  e.dni,
  CONCAT(e.nombres, ' ', e.apellidos) AS estudiante,
  p.programa_id,
  p.nombre AS programa_nombre,
  ca.ciclo_id,
  ca.numero_ciclo,
  ca.nombre AS ciclo_nombre,
  c.curso_id,
  c.codigo AS curso_codigo,
  c.nombre AS curso_nombre,
  mc.estado_curso,
  mc.nota_final,
  m.fecha_matricula,
  mc.fecha_cierre
FROM matricula_cursos mc
INNER JOIN matriculas m
  ON m.matricula_id = mc.matricula_id
INNER JOIN estudiantes e
  ON e.estudiante_id = m.estudiante_id
INNER JOIN ciclo_cursos cc
  ON cc.ciclo_curso_id = mc.ciclo_curso_id
INNER JOIN ciclos_academicos ca
  ON ca.ciclo_id = cc.ciclo_id
INNER JOIN programas_tecnicos p
  ON p.programa_id = ca.programa_id
INNER JOIN cursos c
  ON c.curso_id = cc.curso_id;

CREATE OR REPLACE VIEW vw_cursos_aprobados_estudiante AS
SELECT
  estudiante_id,
  dni,
  estudiante,
  programa_id,
  programa_nombre,
  ciclo_id,
  numero_ciclo,
  curso_id,
  curso_codigo,
  curso_nombre,
  nota_final,
  fecha_cierre
FROM vw_historial_academico_estudiante
WHERE estado_curso = 'APROBADO'
  AND nota_final >= 13;

CREATE OR REPLACE VIEW vw_dependencias_cursos AS
SELECT
  c.curso_id,
  c.codigo AS curso_codigo,
  c.nombre AS curso_nombre,
  pr.curso_id AS prerrequisito_id,
  pr.codigo AS prerrequisito_codigo,
  pr.nombre AS prerrequisito_nombre
FROM curso_prerrequisitos cp
INNER JOIN cursos c
  ON c.curso_id = cp.curso_id
INNER JOIN cursos pr
  ON pr.curso_id = cp.curso_prerrequisito_id;

CREATE OR REPLACE VIEW vw_historial_reservas AS
SELECT
  me.matricula_evento_id,
  me.fecha_evento,
  me.detalle,
  m.matricula_id,
  m.estado AS estado_matricula,
  e.estudiante_id,
  e.dni,
  CONCAT(e.nombres, ' ', e.apellidos) AS estudiante,
  p.nombre AS programa_nombre,
  ca.numero_ciclo,
  ca.nombre AS ciclo_nombre,
  pa.nombre AS periodo_nombre,
  s.nombre AS salon_nombre,
  sc.codigo AS seccion_codigo,
  m.monto_total
FROM matricula_eventos me
INNER JOIN matriculas m
  ON m.matricula_id = me.matricula_id
INNER JOIN estudiantes e
  ON e.estudiante_id = m.estudiante_id
INNER JOIN secciones_ciclo sc
  ON sc.seccion_id = m.seccion_id
INNER JOIN ciclos_academicos ca
  ON ca.ciclo_id = sc.ciclo_id
INNER JOIN programas_tecnicos p
  ON p.programa_id = ca.programa_id
INNER JOIN periodos_academicos pa
  ON pa.periodo_id = sc.periodo_id
INNER JOIN salones s
  ON s.salon_id = sc.salon_id
WHERE me.tipo_evento = 'RESERVA_REGISTRADA';

CREATE OR REPLACE VIEW vw_historial_matriculas AS
SELECT
  me.matricula_evento_id,
  me.fecha_evento,
  me.detalle,
  m.matricula_id,
  m.fecha_matricula,
  e.estudiante_id,
  e.dni,
  CONCAT(e.nombres, ' ', e.apellidos) AS estudiante,
  p.nombre AS programa_nombre,
  ca.numero_ciclo,
  ca.nombre AS ciclo_nombre,
  pa.nombre AS periodo_nombre,
  s.nombre AS salon_nombre,
  sc.codigo AS seccion_codigo,
  m.monto_total
FROM matricula_eventos me
INNER JOIN matriculas m
  ON m.matricula_id = me.matricula_id
INNER JOIN estudiantes e
  ON e.estudiante_id = m.estudiante_id
INNER JOIN secciones_ciclo sc
  ON sc.seccion_id = m.seccion_id
INNER JOIN ciclos_academicos ca
  ON ca.ciclo_id = sc.ciclo_id
INNER JOIN programas_tecnicos p
  ON p.programa_id = ca.programa_id
INNER JOIN periodos_academicos pa
  ON pa.periodo_id = sc.periodo_id
INNER JOIN salones s
  ON s.salon_id = sc.salon_id
WHERE me.tipo_evento = 'MATRICULA_CONFIRMADA';

CREATE OR REPLACE VIEW vw_pagos_matricula AS
SELECT
  pg.pago_id,
  pg.matricula_id,
  pg.pasarela,
  pg.stripe_payment_intent_id,
  pg.stripe_checkout_session_id,
  pg.monto,
  pg.moneda,
  pg.estado AS estado_pago,
  pg.mensaje_pasarela,
  pg.fecha_creacion,
  pg.fecha_validacion,
  e.estudiante_id,
  e.dni,
  CONCAT(e.nombres, ' ', e.apellidos) AS estudiante,
  p.nombre AS programa_nombre,
  ca.numero_ciclo,
  ca.nombre AS ciclo_nombre
FROM pagos pg
INNER JOIN matriculas m
  ON m.matricula_id = pg.matricula_id
INNER JOIN estudiantes e
  ON e.estudiante_id = m.estudiante_id
INNER JOIN secciones_ciclo sc
  ON sc.seccion_id = m.seccion_id
INNER JOIN ciclos_academicos ca
  ON ca.ciclo_id = sc.ciclo_id
INNER JOIN programas_tecnicos p
  ON p.programa_id = ca.programa_id;
