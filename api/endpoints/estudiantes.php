<?php
/**
 * Endpoints para estudiantes: historial, prerrequisitos, vacantes (CUS02).
 */

declare(strict_types=1);

function handleEstudiantes(string $method, string $route, array $body = []): void
{
    global $pdo;

    // POST /estudiantes
    if ($route === 'estudiantes' && $method === 'POST') {
        $dni       = trim((string) ($body['dni'] ?? ''));
        $nombres   = trim((string) ($body['nombres'] ?? ''));
        $apellidos = trim((string) ($body['apellidos'] ?? ''));
        $correo    = trim((string) ($body['correo'] ?? ''));
        $telefono  = trim((string) ($body['telefono'] ?? ''));
        $telefono  = $telefono === '' ? null : $telefono;

        if ($dni === '' || $nombres === '' || $apellidos === '' || $correo === '') {
            jsonError(400, 'DNI, nombres, apellidos y correo son obligatorios');
        }

        if (strlen($dni) > 15 || strlen($nombres) > 100 || strlen($apellidos) > 100 || strlen($correo) > 150) {
            jsonError(400, 'Uno o mas campos exceden la longitud permitida');
        }

        if ($telefono !== null && strlen($telefono) > 20) {
            jsonError(400, 'El telefono excede la longitud permitida');
        }

        if (!filter_var($correo, FILTER_VALIDATE_EMAIL)) {
            jsonError(400, 'Correo invalido');
        }

        try {
            $stmt = $pdo->prepare('SELECT estudiante_id FROM estudiantes WHERE dni = ? OR correo = ? LIMIT 1');
            $stmt->execute([$dni, $correo]);
            $existente = $stmt->fetch();

            if ($existente) {
                jsonError(409, 'Ya existe un estudiante registrado con ese DNI o correo');
            }

            $stmt = $pdo->prepare('
                INSERT INTO estudiantes (dni, nombres, apellidos, correo, telefono, fecha_registro)
                VALUES (?, ?, ?, ?, ?, NOW())
            ');
            $stmt->execute([$dni, $nombres, $apellidos, $correo, $telefono]);
            $estudianteId = (int) $pdo->lastInsertId();

            $stmt = $pdo->prepare('SELECT * FROM estudiantes WHERE estudiante_id = ?');
            $stmt->execute([$estudianteId]);
            $estudiante = $stmt->fetch();

            jsonResponse(201, [
                'success'    => true,
                'message'    => 'Estudiante registrado correctamente',
                'estudiante' => $estudiante,
            ]);
        } catch (PDOException $e) {
            if ($e->getCode() === '23000') {
                jsonError(409, 'Ya existe un estudiante registrado con ese DNI o correo');
            }

            jsonError(500, 'Error al registrar estudiante', $e->getMessage());
        }
        return;
    }

    // GET /estudiantes/:id
    if (preg_match('#^estudiantes/(\d+)$#', $route, $m) && $method === 'GET') {
        $estudianteId = (int) $m[1];

        try {
            $stmt = $pdo->prepare('SELECT * FROM estudiantes WHERE estudiante_id = ?');
            $stmt->execute([$estudianteId]);
            $estudiante = $stmt->fetch();

            if (!$estudiante) {
                jsonError(404, 'Estudiante no encontrado');
            }

            jsonResponse(200, [
                'success' => true,
                'data'    => $estudiante,
            ]);
        } catch (PDOException $e) {
            jsonError(500, 'Error al consultar estudiante', $e->getMessage());
        }
        return;
    }

    if ($method !== 'GET') {
        jsonError(405, 'Metodo no permitido');
    }

    // GET /estudiantes/:id/historial
    if (preg_match('#^estudiantes/(\d+)/historial$#', $route, $m)) {
        $estudianteId = (int) $m[1];
        $cicloId = isset($_GET['cicloId']) ? (int) $_GET['cicloId'] : 0;

        if ($cicloId <= 0) {
            jsonError(400, 'cicloId requerido');
        }

        try {
            $stmt = $pdo->prepare('
                SELECT programa_id, numero_ciclo
                FROM ciclos_academicos
                WHERE ciclo_id = ?
            ');
            $stmt->execute([$cicloId]);
            $cicloObjetivo = $stmt->fetch();

            if (!$cicloObjetivo) {
                jsonError(404, 'Ciclo no encontrado');
            }

            // Verificar cursos previos dentro del mismo programa del ciclo objetivo.
            $stmt = $pdo->prepare("
                SELECT
                    cc.curso_id,
                    c.nombre as curso_nombre,
                    c.codigo as curso_codigo,
                    ca.numero_ciclo as ciclo_numero,
                    mc.estado_curso,
                    mc.nota_final
                FROM matricula_cursos mc
                JOIN matriculas m ON mc.matricula_id = m.matricula_id
                JOIN secciones_ciclo sc ON m.seccion_id = sc.seccion_id
                JOIN ciclos_academicos ca ON sc.ciclo_id = ca.ciclo_id
                JOIN ciclo_cursos cc ON mc.ciclo_curso_id = cc.ciclo_curso_id
                JOIN cursos c ON cc.curso_id = c.curso_id
                WHERE
                    m.estudiante_id = ?
                    AND ca.programa_id = ?
                    AND ca.numero_ciclo < ?
                ORDER BY ca.numero_ciclo, c.nombre
            ");
            $stmt->execute([
                $estudianteId,
                (int) $cicloObjetivo['programa_id'],
                (int) $cicloObjetivo['numero_ciclo'],
            ]);
            $cursosPrevios = $stmt->fetchAll();

            $desaprobados = array_filter($cursosPrevios, function ($c) {
                return ($c['nota_final'] !== null && (float)$c['nota_final'] < 13);
            });

            jsonResponse(200, [
                'success' => true,
                'data'    => [
                    'tiene_ciclo_previo'  => count($cursosPrevios) > 0,
                    'cursos_previos'      => $cursosPrevios,
                    'cursos_desaprobados' => array_values($desaprobados),
                    'todos_aprobados'     => count($desaprobados) === 0 && count($cursosPrevios) > 0,
                ],
            ]);
        } catch (PDOException $e) {
            jsonError(500, 'Error al consultar historial', $e->getMessage());
        }
        return;
    }

    // GET /estudiantes/:id/prerrequisitos
    if (preg_match('#^estudiantes/(\d+)/prerrequisitos$#', $route, $m)) {
        $estudianteId = (int) $m[1];
        $cicloId = isset($_GET['cicloId']) ? (int) $_GET['cicloId'] : 0;

        try {
            // Obtener cursos aprobados del estudiante
            $stmt = $pdo->prepare("
                SELECT cc.curso_id
                FROM matricula_cursos mc
                JOIN matriculas m ON mc.matricula_id = m.matricula_id
                JOIN ciclo_cursos cc ON mc.ciclo_curso_id = cc.ciclo_curso_id
                WHERE m.estudiante_id = ? AND mc.estado_curso = 'APROBADO'
            ");
            $stmt->execute([$estudianteId]);
            $aprobados = array_column($stmt->fetchAll(), 'curso_id');
            $aprobadosSet = array_flip($aprobados);

            // Obtener prerrequisitos del ciclo objetivo
            $stmt = $pdo->prepare('
                SELECT cp.curso_id, c.nombre as curso_nombre, c.codigo as curso_codigo,
                       cp.curso_prerrequisito_id, cp_req.nombre as requiere_nombre
                FROM ciclo_cursos cc
                JOIN curso_prerrequisitos cp ON cp.curso_id = cc.curso_id
                JOIN cursos c ON cp.curso_id = c.curso_id
                JOIN cursos cp_req ON cp.curso_prerrequisito_id = cp_req.curso_id
                WHERE cc.ciclo_id = ?
            ');
            $stmt->execute([$cicloId]);
            $prerrequisitos = $stmt->fetchAll();

            $faltantes = [];
            foreach ($prerrequisitos as $p) {
                if (!isset($aprobadosSet[$p['curso_prerrequisito_id']])) {
                    $faltantes[] = [
                        'curso_id'             => (int) $p['curso_id'],
                        'curso_codigo'         => $p['curso_codigo'],
                        'curso_nombre'         => $p['curso_nombre'],
                        'requiere_curso_id'    => (int) $p['curso_prerrequisito_id'],
                        'requiere_curso_nombre'=> $p['requiere_nombre'],
                    ];
                }
            }

            jsonResponse(200, [
                'success' => true,
                'data'    => [
                    'cumple_todos'             => count($faltantes) === 0,
                    'prerrequisitos_faltantes' => $faltantes,
                ],
            ]);
        } catch (PDOException $e) {
            jsonError(500, 'Error al consultar prerrequisitos', $e->getMessage());
        }
        return;
    }

    // GET /secciones/vacantes
    if ($route === 'secciones/vacantes') {
        $cicloId = isset($_GET['cicloId']) ? (int) $_GET['cicloId'] : 0;

        try {
            $stmt = $pdo->prepare("
                SELECT
                    v.seccion_id,
                    v.seccion_codigo,
                    v.salon_nombre,
                    v.capacidad_maxima,
                    v.vacantes_ocupadas as matriculados,
                    v.vacantes_disponibles,
                    v.monto_matricula
                FROM vw_vacantes_por_seccion v
                WHERE v.ciclo_id = ? AND v.seccion_estado = 'ABIERTA'
            ");
            $stmt->execute([$cicloId]);
            $secciones = $stmt->fetchAll();

            jsonResponse(200, [
                'success' => true,
                'data'    => [
                    'hay_vacantes' => count($secciones) > 0,
                    'secciones'    => $secciones,
                ],
            ]);
        } catch (PDOException $e) {
            jsonError(500, 'Error al consultar vacantes', $e->getMessage());
        }
        return;
    }

    jsonError(404, 'Endpoint no encontrado', $route);
}
