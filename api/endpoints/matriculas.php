<?php
/**
 * Endpoints para matriculas (CUS03).
 */

declare(strict_types=1);

function handleMatriculas(string $method, string $route, array $body): void
{
    global $pdo;

    // POST /matriculas
    if ($route === 'matriculas' && $method === 'POST') {
        $estudianteId = isset($body['estudiante_id']) ? (int) $body['estudiante_id'] : 0;
        $seccionId    = isset($body['seccion_id']) ? (int) $body['seccion_id'] : 0;

        if ($estudianteId <= 0 || $seccionId <= 0) {
            jsonError(400, 'Datos de matricula invalidos');
        }

        try {
            $pdo->beginTransaction();

            $stmt = $pdo->prepare('SELECT estudiante_id FROM estudiantes WHERE estudiante_id = ?');
            $stmt->execute([$estudianteId]);
            if (!$stmt->fetch()) {
                $pdo->rollBack();
                jsonError(404, 'Estudiante no encontrado');
            }

            $stmt = $pdo->prepare("
                SELECT *
                FROM matriculas
                WHERE estudiante_id = ? AND seccion_id = ?
                FOR UPDATE
            ");
            $stmt->execute([$estudianteId, $seccionId]);
            $existente = $stmt->fetch();

            if ($existente && $existente['estado'] === 'RESERVADA') {
                $pdo->commit();
                jsonResponse(200, [
                    'success'        => true,
                    'message'        => 'Ya tienes una reserva activa para esta seccion. Puedes continuar con el pago.',
                    'estado_reserva' => 'EXISTENTE',
                    'matricula'      => $existente,
                ]);
            }

            if ($existente && $existente['estado'] === 'MATRICULADA') {
                $pdo->commit();
                jsonResponse(200, [
                    'success'        => true,
                    'message'        => 'Ya tienes una matricula confirmada para esta seccion.',
                    'estado_reserva' => 'YA_MATRICULADA',
                    'matricula'      => $existente,
                ]);
            }

            $stmt = $pdo->prepare("
                SELECT
                    sc.seccion_id,
                    sc.ciclo_id,
                    sc.estado,
                    sc.monto_matricula,
                    s.capacidad_maxima
                FROM secciones_ciclo sc
                JOIN salones s ON s.salon_id = sc.salon_id
                WHERE sc.seccion_id = ?
                FOR UPDATE
            ");
            $stmt->execute([$seccionId]);
            $seccion = $stmt->fetch();

            if (!$seccion || $seccion['estado'] !== 'ABIERTA') {
                $pdo->rollBack();
                jsonError(409, 'La seccion no esta disponible');
            }

            $stmt = $pdo->prepare("
                SELECT m.*
                FROM matriculas m
                JOIN secciones_ciclo sc ON sc.seccion_id = m.seccion_id
                WHERE
                    m.estudiante_id = ?
                    AND sc.ciclo_id = ?
                    AND m.estado IN ('RESERVADA', 'MATRICULADA')
                ORDER BY m.fecha_actualizacion DESC, m.matricula_id DESC
                LIMIT 1
                FOR UPDATE
            ");
            $stmt->execute([$estudianteId, (int) $seccion['ciclo_id']]);
            $matriculaMismoCiclo = $stmt->fetch();

            if (
                $matriculaMismoCiclo
                && (int) $matriculaMismoCiclo['seccion_id'] !== $seccionId
                && $matriculaMismoCiclo['estado'] === 'MATRICULADA'
            ) {
                $pdo->commit();
                jsonResponse(200, [
                    'success'        => true,
                    'message'        => 'Ya tienes una matricula confirmada para este ciclo.',
                    'estado_reserva' => 'YA_MATRICULADA',
                    'matricula'      => $matriculaMismoCiclo,
                ]);
            }

            $stmt = $pdo->prepare("
                SELECT COUNT(*) as ocupadas
                FROM matriculas
                WHERE seccion_id = ? AND estado IN ('RESERVADA', 'MATRICULADA')
            ");
            $stmt->execute([$seccionId]);
            $ocupadas = (int) ($stmt->fetch()['ocupadas'] ?? 0);
            $capacidad = (int) $seccion['capacidad_maxima'];
            $montoTotal = (float) $seccion['monto_matricula'];

            if (!$existente && $ocupadas >= $capacidad) {
                $pdo->rollBack();
                jsonError(409, 'No hay vacantes disponibles para esta seccion');
            }

            if (
                $matriculaMismoCiclo
                && (int) $matriculaMismoCiclo['seccion_id'] !== $seccionId
                && $matriculaMismoCiclo['estado'] === 'RESERVADA'
            ) {
                $stmt = $pdo->prepare("
                    UPDATE matriculas
                    SET seccion_id = ?,
                        monto_total = ?,
                        fecha_actualizacion = NOW()
                    WHERE matricula_id = ?
                ");
                $stmt->execute([$seccionId, $montoTotal, (int) $matriculaMismoCiclo['matricula_id']]);
                $matriculaId = (int) $matriculaMismoCiclo['matricula_id'];
                $detalleEvento = 'Reserva cambiada de seccion desde frontend';
                $estadoReserva = 'EXISTENTE';
                $mensaje = 'Actualizamos tu reserva activa a la seccion seleccionada.';
            } elseif ($existente && $existente['estado'] === 'ANULADA') {
                $stmt = $pdo->prepare("
                    UPDATE matriculas
                    SET estado = 'RESERVADA',
                        origen_registro = 'CUS03',
                        quiere_aviso = 0,
                        monto_total = ?,
                        fecha_reserva = NOW(),
                        fecha_matricula = NULL,
                        fecha_actualizacion = NOW()
                    WHERE matricula_id = ?
                ");
                $stmt->execute([$montoTotal, (int) $existente['matricula_id']]);
                $matriculaId = (int) $existente['matricula_id'];
                $detalleEvento = 'Reserva reactivada desde frontend';
                $estadoReserva = 'REACTIVADA';
                $mensaje = 'Matricula reservada correctamente';
            } else {
                $stmt = $pdo->prepare("
                    INSERT INTO matriculas (estudiante_id, seccion_id, estado, origen_registro, monto_total, fecha_reserva)
                    VALUES (?, ?, 'RESERVADA', 'CUS03', ?, NOW())
                ");
                $stmt->execute([$estudianteId, $seccionId, $montoTotal]);
                $matriculaId = (int) $pdo->lastInsertId();
                $detalleEvento = 'Reserva creada desde frontend';
                $estadoReserva = 'CREADA';
                $mensaje = 'Matricula reservada correctamente';
            }

            $stmt = $pdo->prepare("
                INSERT INTO matricula_eventos (matricula_id, tipo_evento, detalle, fecha_evento)
                VALUES (?, 'RESERVA_REGISTRADA', ?, NOW())
            ");
            $stmt->execute([$matriculaId, $detalleEvento]);

            $pdo->commit();

            // Retornar la matricula creada
            $stmt = $pdo->prepare('SELECT * FROM matriculas WHERE matricula_id = ?');
            $stmt->execute([$matriculaId]);
            $matricula = $stmt->fetch();

            jsonResponse(201, [
                'success'        => true,
                'message'        => $mensaje,
                'estado_reserva' => $estadoReserva,
                'matricula'      => $matricula,
            ]);
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }

            if ($e instanceof PDOException && $e->getCode() === '23000') {
                jsonError(409, 'Ya existe una matricula para esta seccion. Recarga e intenta continuar con el pago.');
            }

            jsonError(500, 'Error al crear la reserva', $e->getMessage());
        }
        return;
    }

    // PATCH /matriculas/:id/aviso
    if (preg_match('#^matriculas/(\d+)/aviso$#', $route, $m) && $method === 'PATCH') {
        $matriculaId = (int) $m[1];

        try {
            $pdo->beginTransaction();

            // Obtener datos del estudiante
            $stmt = $pdo->prepare('
                SELECT e.estudiante_id, e.correo, m.seccion_id, m.quiere_aviso
                FROM matriculas m
                JOIN estudiantes e ON m.estudiante_id = e.estudiante_id
                WHERE m.matricula_id = ?
                FOR UPDATE
            ');
            $stmt->execute([$matriculaId]);
            $datos = $stmt->fetch();

            if (!$datos) {
                $pdo->rollBack();
                jsonError(404, 'Matricula no encontrada');
            }

            if ((int) $datos['quiere_aviso'] === 1) {
                $pdo->commit();
                jsonResponse(200, [
                    'success' => true,
                    'message' => 'Aviso ya estaba registrado',
                ]);
            }

            // Actualizar quiere_aviso
            $stmt = $pdo->prepare('UPDATE matriculas SET quiere_aviso = 1 WHERE matricula_id = ?');
            $stmt->execute([$matriculaId]);

            // Insertar notificacion pendiente
            $stmt = $pdo->prepare("
                INSERT INTO notificaciones_estudiante (estudiante_id, matricula_id, canal, asunto, mensaje, estado, fecha_creacion)
                VALUES (?, ?, 'EMAIL', 'Aviso de matricula', 'Te avisaremos sobre el estado de tu matricula.', 'PENDIENTE', NOW())
            ");
            $stmt->execute([$datos['estudiante_id'], $matriculaId]);

            // Registrar evento AVISO_SOLICITADO
            $stmt = $pdo->prepare("
                INSERT INTO matricula_eventos (matricula_id, tipo_evento, detalle, fecha_evento)
                VALUES (?, 'AVISO_SOLICITADO', 'El estudiante solicito ser avisado', NOW())
            ");
            $stmt->execute([$matriculaId]);

            $pdo->commit();

            jsonResponse(200, [
                'success' => true,
                'message' => 'Aviso registrado correctamente',
            ]);
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            jsonError(500, 'Error al registrar aviso', $e->getMessage());
        }
        return;
    }

    // GET /matriculas/:id
    if (preg_match('#^matriculas/(\d+)$#', $route, $m) && $method === 'GET') {
        $matriculaId = (int) $m[1];

        try {
            $stmt = $pdo->prepare('SELECT * FROM matriculas WHERE matricula_id = ?');
            $stmt->execute([$matriculaId]);
            $matricula = $stmt->fetch();

            if (!$matricula) {
                jsonError(404, 'Matricula no encontrada');
            }

            jsonResponse(200, [
                'success' => true,
                'data'    => $matricula,
            ]);
        } catch (PDOException $e) {
            jsonError(500, 'Error al consultar matricula', $e->getMessage());
        }
        return;
    }

    jsonError(404, 'Endpoint no encontrado', $route);
}
