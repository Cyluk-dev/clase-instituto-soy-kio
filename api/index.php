<?php
/**
 * InstitutoSoyKio API - Backend PHP 8.2
 * Entry point y router principal.
 */

declare(strict_types=1);

// CORS headers para permitir peticiones del frontend
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PATCH, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json; charset=utf-8');

// Manejar preflight OPTIONS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

require_once __DIR__ . '/config.php';

/**
 * Envia una respuesta JSON estandarizada.
 */
function jsonResponse(int $status, array $data): void
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

/**
 * Envia un error JSON.
 */
function jsonError(int $status, string $message, ?string $detail = null): void
{
    jsonResponse($status, [
        'success' => false,
        'message' => $message,
        'detail'  => $detail,
    ]);
}

// Obtener la ruta solicitada (sin query string)
$requestUri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$basePath = dirname($_SERVER['SCRIPT_NAME']);
$route = str_replace($basePath, '', $requestUri);
$route = trim($route, '/');
$route = preg_replace('#^api/#', '', $route); // Quitar prefijo /api/ si existe

// Obtener metodo HTTP
$method = strtoupper($_SERVER['REQUEST_METHOD']);

// Body JSON para POST/PATCH
$inputJson = file_get_contents('php://input');
$body = $inputJson ? json_decode($inputJson, true) : [];

// Router simple basado en prefijos de ruta
try {
    if (str_starts_with($route, 'vistas/programas-ciclos-cursos')) {
        require_once __DIR__ . '/endpoints/programas.php';
        handleProgramas($method, $route);
    } elseif (str_starts_with($route, 'estudiantes')) {
        require_once __DIR__ . '/endpoints/estudiantes.php';
        handleEstudiantes($method, $route, $body);
    } elseif (str_starts_with($route, 'secciones/vacantes')) {
        require_once __DIR__ . '/endpoints/estudiantes.php';
        handleEstudiantes($method, $route);
    } elseif (str_starts_with($route, 'ciclos')) {
        require_once __DIR__ . '/endpoints/encuestas.php';
        handleEncuestas($method, $route);
    } elseif (str_starts_with($route, 'encuestas')) {
        require_once __DIR__ . '/endpoints/encuestas.php';
        handleEncuestas($method, $route);
    } elseif (str_starts_with($route, 'matriculas')) {
        require_once __DIR__ . '/endpoints/matriculas.php';
        handleMatriculas($method, $route, $body);
    } elseif (str_starts_with($route, 'pagos')) {
        require_once __DIR__ . '/endpoints/pagos.php';
        handlePagos($method, $route, $body);
    } elseif (str_starts_with($route, 'admin')) {
        require_once __DIR__ . '/endpoints/admin.php';
        handleAdmin($method, $route);
    } else {
        jsonError(404, 'Endpoint no encontrado', $route);
    }
} catch (Exception $e) {
    error_log('API Error: ' . $e->getMessage());
    jsonError(500, 'Error interno del servidor', $e->getMessage());
}
