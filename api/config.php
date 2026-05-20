<?php
/**
 * Configuracion de conexion a la base de datos MySQL (Hostinger).
 * Usa PDO con PHP 8.2.
 * NOTA: No usa putenv/getenv porque puede estar deshabilitado en hosting compartido.
 */

declare(strict_types=1);

/**
 * Lee el archivo .env y retorna un array asociativo.
 * Compatible con hosting compartido (no requiere putenv).
 */
function parseEnvFile(string $file): array
{
    $vars = [];
    if (!file_exists($file)) {
        return $vars;
    }
    $lines = file($file, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        $line = trim($line);
        if ($line === '' || str_starts_with($line, '#')) {
            continue;
        }
        $pos = strpos($line, '=');
        if ($pos === false) {
            continue;
        }
        $key = trim(substr($line, 0, $pos));
        $value = trim(substr($line, $pos + 1));
        if ($key !== '') {
            $vars[$key] = $value;
        }
    }
    return $vars;
}

// Cargar variables desde .env
$env = parseEnvFile(__DIR__ . '/.env');

$host = $env['DB_HOST'] ?? 'localhost';
$port = $env['DB_PORT'] ?? '3306';
$db   = $env['DB_NAME'] ?? '';
$user = $env['DB_USER'] ?? '';
$pass = $env['DB_PASSWORD'] ?? '';

// Debug: solo para verificar que leyo el .env (quitar en produccion)
// error_log("DB_HOST={$host}, DB_USER={$user}");

$dsn = "mysql:host={$host};port={$port};dbname={$db};charset=utf8mb4";

try {
    $pdo = new PDO($dsn, $user, $pass, [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode([
        'success' => false,
        'message' => 'Error de conexion a la base de datos',
        'detail'  => $e->getMessage(),
    ]);
    exit;
}
