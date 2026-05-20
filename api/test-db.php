<?php
/**
 * Test rapido de conexion a la base de datos.
 * Acceder via: https://soykio.cyluk.com/api/test-db.php
 */

require_once __DIR__ . '/config.php';

header('Content-Type: application/json; charset=utf-8');

try {
    $stmt = $pdo->query('SELECT 1 as test');
    $row = $stmt->fetch();
    echo json_encode([
        'success' => true,
        'message' => 'Conexion a base de datos exitosa',
        'data' => $row,
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Error de conexion',
        'detail' => $e->getMessage(),
    ]);
}
