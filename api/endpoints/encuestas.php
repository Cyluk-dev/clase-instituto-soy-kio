<?php
/**
 * Endpoints para encuestas (CUS02-3).
 */

declare(strict_types=1);

function handleEncuestas(string $method, string $route): void
{
    global $pdo;

    // GET /ciclos/:id/cursos-encuesta
    if (preg_match('#^ciclos/(\d+)/cursos-encuesta$#', $route, $m) && $method === 'GET') {
        $cicloId = (int) $m[1];

        try {
            $stmt = $pdo->prepare('
                SELECT
                    cc.ciclo_curso_id,
                    cc.curso_id,
                    c.codigo as curso_codigo,
                    c.nombre as curso_nombre
                FROM ciclo_cursos cc
                JOIN cursos c ON cc.curso_id = c.curso_id
                WHERE cc.ciclo_id = ? AND c.activo = 1
                ORDER BY cc.orden_en_ciclo
            ');
            $stmt->execute([$cicloId]);
            $cursos = $stmt->fetchAll();

            jsonResponse(200, [
                'success' => true,
                'data'    => $cursos,
            ]);
        } catch (PDOException $e) {
            jsonError(500, 'Error al consultar cursos', $e->getMessage());
        }
        return;
    }

    // POST /encuestas
    if ($route === 'encuestas' && $method === 'POST') {
        $input = json_decode(file_get_contents('php://input'), true);
        $estudianteId = isset($input['estudiante_id']) ? (int) $input['estudiante_id'] : 0;
        $cicloId      = isset($input['ciclo_id']) ? (int) $input['ciclo_id'] : 0;
        $comentario   = isset($input['comentario_general']) ? $input['comentario_general'] : null;
        $cursosFav    = isset($input['cursos_favoritos']) && is_array($input['cursos_favoritos']) ? $input['cursos_favoritos'] : [];

        if ($estudianteId <= 0 || $cicloId <= 0) {
            jsonError(400, 'Datos de encuesta invalidos');
        }

        try {
            $pdo->beginTransaction();

            $stmt = $pdo->prepare('
                INSERT INTO encuestas_interes (estudiante_id, ciclo_id, comentario_general, fecha_respuesta)
                VALUES (?, ?, ?, NOW())
            ');
            $stmt->execute([$estudianteId, $cicloId, $comentario]);
            $encuestaId = (int) $pdo->lastInsertId();

            foreach ($cursosFav as $cicloCursoId) {
                $stmt = $pdo->prepare('
                    INSERT INTO encuesta_interes_cursos (encuesta_id, ciclo_curso_id)
                    VALUES (?, ?)
                ');
                $stmt->execute([$encuestaId, (int) $cicloCursoId]);
            }

            $pdo->commit();

            jsonResponse(201, [
                'success'    => true,
                'message'    => 'Encuesta guardada correctamente',
                'encuesta_id'=> $encuestaId,
            ]);
        } catch (PDOException $e) {
            $pdo->rollBack();
            jsonError(500, 'Error al guardar encuesta', $e->getMessage());
        }
        return;
    }

    jsonError(404, 'Endpoint no encontrado', $route);
}
