<?php
/**
 * Endpoints para programas academicos (CUS01, CUS01-1).
 */

declare(strict_types=1);

function handleProgramas(string $method, string $route): void
{
    global $pdo;

    if ($method !== 'GET') {
        jsonError(405, 'Metodo no permitido');
    }

    try {
        $stmt = $pdo->query('
            SELECT
                programa_id,
                programa_codigo,
                programa_nombre,
                ciclo_id,
                numero_ciclo as ciclo_numero,
                ciclo_nombre,
                ciclo_curso_id,
                orden_en_ciclo,
                curso_id,
                curso_codigo,
                curso_nombre
            FROM vw_programas_ciclos_cursos
            ORDER BY programa_id, numero_ciclo, orden_en_ciclo
        ');

        $rows = $stmt->fetchAll();

        jsonResponse(200, [
            'success' => true,
            'data'    => $rows,
        ]);
    } catch (PDOException $e) {
        jsonError(500, 'Error al consultar programas', $e->getMessage());
    }
}
