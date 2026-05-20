<?php
/**
 * Endpoints para pagos y simulacion Stripe (CUS05).
 */

declare(strict_types=1);

function handlePagos(string $method, string $route, array $body): void
{
    global $pdo;

    // GET /pagos/datos
    if ($route === 'pagos/datos' && $method === 'GET') {
        $matriculaId = isset($_GET['matriculaId']) ? (int) $_GET['matriculaId'] : 0;

        if ($matriculaId <= 0) {
            jsonError(400, 'matriculaId requerido');
        }

        try {
            $stmt = $pdo->prepare("
                SELECT
                    m.*,
                    CONCAT(e.nombres, ' ', e.apellidos) as estudiante_nombre,
                    p.stripe_checkout_session_id as ultimo_pago_validado_session_id
                FROM matriculas m
                JOIN estudiantes e ON m.estudiante_id = e.estudiante_id
                LEFT JOIN pagos p
                    ON p.matricula_id = m.matricula_id
                    AND p.estado = 'VALIDADO'
                WHERE m.matricula_id = ?
                ORDER BY p.fecha_validacion DESC, p.fecha_creacion DESC
                LIMIT 1
            ");
            $stmt->execute([$matriculaId]);
            $matricula = $stmt->fetch();

            if (!$matricula) {
                jsonError(404, 'Matricula no encontrada');
            }

            jsonResponse(200, [
                'success' => true,
                'data'    => [
                    'matricula'         => $matricula,
                    'estudiante_nombre'   => $matricula['estudiante_nombre'],
                ],
            ]);
        } catch (PDOException $e) {
            jsonError(500, 'Error al consultar datos de pago', $e->getMessage());
        }
        return;
    }

    // POST /pagos/simular-exito
    if ($route === 'pagos/simular-exito' && $method === 'POST') {
        $matriculaId = isset($body['matricula_id']) ? (int) $body['matricula_id'] : 0;
        simularPago($matriculaId, 'VALIDADO', 'PAGO_VALIDADO');
        return;
    }

    // POST /pagos/simular-rechazo
    if ($route === 'pagos/simular-rechazo' && $method === 'POST') {
        $matriculaId = isset($body['matricula_id']) ? (int) $body['matricula_id'] : 0;
        simularPago($matriculaId, 'RECHAZADO', 'PAGO_RECHAZADO');
        return;
    }

    // POST /pagos/simular-error
    if ($route === 'pagos/simular-error' && $method === 'POST') {
        $matriculaId = isset($body['matricula_id']) ? (int) $body['matricula_id'] : 0;
        simularPago($matriculaId, 'ERROR', 'ERROR_REGISTRADO', true);
        return;
    }

    // GET /pagos/validar
    if ($route === 'pagos/validar' && $method === 'GET') {
        $sessionId = $_GET['session_id'] ?? '';

        if (empty($sessionId)) {
            jsonError(400, 'session_id requerido');
        }

        try {
            // Buscar el pago por session_id (usamos stripe_checkout_session_id)
            $stmt = $pdo->prepare('SELECT * FROM pagos WHERE stripe_checkout_session_id = ?');
            $stmt->execute([$sessionId]);
            $pago = $stmt->fetch();

            if (!$pago) {
                jsonResponse(200, [
                    'success' => true,
                    'data'    => [
                        'valido'    => false,
                        'pago'      => null,
                        'matricula' => null,
                        'mensaje'   => 'No se encontro el pago',
                    ],
                ]);
                return;
            }

            $stmt = $pdo->prepare('SELECT * FROM matriculas WHERE matricula_id = ?');
            $stmt->execute([$pago['matricula_id']]);
            $matricula = $stmt->fetch();

            jsonResponse(200, [
                'success' => true,
                'data'    => [
                    'valido'    => $pago['estado'] === 'VALIDADO',
                    'pago'      => $pago,
                    'matricula' => $matricula,
                    'mensaje'   => $pago['estado'] === 'VALIDADO' ? 'Pago validado' : 'Pago no validado',
                ],
            ]);
        } catch (PDOException $e) {
            jsonError(500, 'Error al validar pago', $e->getMessage());
        }
        return;
    }

    jsonError(404, 'Endpoint no encontrado', $route);
}

/**
 * Funcion compartida para simular pagos.
 */
function simularPago(int $matriculaId, string $estadoPago, string $eventoTipo, bool $registrarError = false): void
{
    global $pdo;

    if ($matriculaId <= 0) {
        jsonError(400, 'matricula_id requerido');
    }

    try {
        $pdo->beginTransaction();

        // Obtener monto de la matricula y bloquearla durante el intento de pago.
        $stmt = $pdo->prepare('SELECT * FROM matriculas WHERE matricula_id = ? FOR UPDATE');
        $stmt->execute([$matriculaId]);
        $matricula = $stmt->fetch();

        if (!$matricula) {
            $pdo->rollBack();
            jsonError(404, 'Matricula no encontrada');
        }

        if ($matricula['estado'] === 'ANULADA') {
            $pdo->rollBack();
            jsonError(409, 'La matricula esta anulada. Vuelve a reservar una seccion.');
        }

        $stmt = $pdo->prepare("
            SELECT *
            FROM pagos
            WHERE matricula_id = ? AND estado = 'VALIDADO'
            ORDER BY fecha_validacion DESC, fecha_creacion DESC
            LIMIT 1
        ");
        $stmt->execute([$matriculaId]);
        $pagoValidado = $stmt->fetch();

        if ($pagoValidado && $estadoPago === 'VALIDADO') {
            if ($matricula['estado'] !== 'MATRICULADA') {
                $stmt = $pdo->prepare("
                    UPDATE matriculas SET estado = 'MATRICULADA', fecha_matricula = COALESCE(fecha_matricula, NOW()), fecha_actualizacion = NOW()
                    WHERE matricula_id = ?
                ");
                $stmt->execute([$matriculaId]);
            }

            $pdo->commit();

            jsonResponse(200, [
                'success'     => true,
                'session_id'  => $pagoValidado['stripe_checkout_session_id'],
                'mensaje'     => 'Pago ya validado previamente',
                'redirigir_a' => '/pago/exito',
            ]);
        }

        if ($matricula['estado'] === 'MATRICULADA' && $estadoPago !== 'VALIDADO') {
            $pdo->rollBack();
            jsonError(409, 'La matricula ya esta confirmada. No se puede registrar un pago fallido.');
        }

        $sessionId = 'sim_' . bin2hex(random_bytes(16));
        $monto = (float) $matricula['monto_total'];

        // Insertar pago
        $stmt = $pdo->prepare("
            INSERT INTO pagos (matricula_id, pasarela, stripe_checkout_session_id, monto, moneda, estado, fecha_creacion, fecha_validacion)
            VALUES (?, 'STRIPE', ?, ?, 'PEN', ?, NOW(), NOW())
        ");
        $stmt->execute([$matriculaId, $sessionId, $monto, $estadoPago]);
        $pagoId = (int) $pdo->lastInsertId();

        // Si es exito, actualizar matricula a MATRICULADA
        if ($estadoPago === 'VALIDADO') {
            $stmt = $pdo->prepare("
                UPDATE matriculas SET estado = 'MATRICULADA', fecha_matricula = NOW(), fecha_actualizacion = NOW()
                WHERE matricula_id = ?
            ");
            $stmt->execute([$matriculaId]);
        }

        // Registrar evento de matricula
        $stmt = $pdo->prepare('
            INSERT INTO matricula_eventos (matricula_id, tipo_evento, detalle, fecha_evento)
            VALUES (?, ?, ?, NOW())
        ');
        $detalle = match ($estadoPago) {
            'VALIDADO'  => "Pago validado. Pago ID: {$pagoId}",
            'RECHAZADO' => "Pago rechazado. Pago ID: {$pagoId}",
            default     => "Error en pasarela. Pago ID: {$pagoId}",
        };
        $stmt->execute([$matriculaId, $eventoTipo, $detalle]);

        if ($estadoPago === 'VALIDADO') {
            $stmt->execute([
                $matriculaId,
                'MATRICULA_CONFIRMADA',
                "Matricula confirmada por pago validado. Pago ID: {$pagoId}",
            ]);
        }

        // Si es error, registrar en errores_sistema
        if ($registrarError) {
            $ticket = bin2hex(random_bytes(18));
            $stmt = $pdo->prepare("
                INSERT INTO errores_sistema (ticket_codigo, caso_uso_codigo, matricula_id, mensaje_usuario, detalle_tecnico, fecha_registro)
                VALUES (?, 'CUS05', ?, 'Error al procesar el pago. Intenta de nuevo.', ?, NOW())
            ");
            $stmt->execute([$ticket, $matriculaId, "Simulacion error pasarela. Session: {$sessionId}"]);
        }

        $pdo->commit();

        jsonResponse(200, [
            'success'     => true,
            'session_id'  => $sessionId,
            'mensaje'     => match ($estadoPago) {
                'VALIDADO'  => 'Pago simulado exitosamente',
                'RECHAZADO' => 'Pago simulado como rechazado',
                default     => 'Error de pasarela simulado',
            },
            'redirigir_a' => $estadoPago === 'VALIDADO' ? '/pago/exito' : '/pago/error',
        ]);
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        jsonError(500, 'Error al simular pago', $e->getMessage());
    }
}
