<?php
/**
 * Endpoints para el dashboard administrativo (CUS04).
 */

declare(strict_types=1);

function handleAdmin(string $method, string $route): void
{
    global $pdo;

    if ($method !== 'GET') {
        jsonError(405, 'Metodo no permitido');
    }

    // GET /admin/reservas
    if ($route === 'admin/reservas') {
        try {
            $stmt = $pdo->query('
                SELECT
                    matricula_id,
                    estudiante_id,
                    estudiante as estudiante_nombre,
                    dni as estudiante_dni,
                    seccion_codigo,
                    ciclo_nombre,
                    programa_nombre,
                    fecha_evento as fecha_reserva,
                    estado_matricula as estado,
                    monto_total
                FROM vw_historial_reservas
                ORDER BY fecha_evento DESC
            ');
            $reservas = $stmt->fetchAll();

            jsonResponse(200, [
                'success' => true,
                'data'    => $reservas,
            ]);
        } catch (PDOException $e) {
            jsonError(500, 'Error al consultar reservas', $e->getMessage());
        }
        return;
    }

    // GET /admin/matriculas
    if ($route === 'admin/matriculas') {
        try {
            $stmt = $pdo->query("
                SELECT
                    matricula_id,
                    estudiante_id,
                    estudiante as estudiante_nombre,
                    dni as estudiante_dni,
                    seccion_codigo,
                    ciclo_nombre,
                    programa_nombre,
                    fecha_matricula,
                    fecha_matricula as fecha_pago,
                    'MATRICULADA' as estado,
                    monto_total,
                    NULL as pago_estado
                FROM vw_historial_matriculas
                ORDER BY fecha_matricula DESC
            ");
            $matriculas = $stmt->fetchAll();

            jsonResponse(200, [
                'success' => true,
                'data'    => $matriculas,
            ]);
        } catch (PDOException $e) {
            jsonError(500, 'Error al consultar matriculas', $e->getMessage());
        }
        return;
    }

    jsonError(404, 'Endpoint no encontrado', $route);
}
