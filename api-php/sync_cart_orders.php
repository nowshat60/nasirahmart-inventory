<?php
// /api-php/sync_cart_orders.php

header("Content-Type: application/json");
include_once 'db_config.php';

$user_id = isset($_GET['user_id']) ? $_GET['user_id'] : null;

if (!$user_id) {
    echo json_encode(["error" => "User ID is required"]);
    exit;
}

try {

    // Get latest order
    $stmt = $pdo->prepare("
        SELECT id, status, created_at 
        FROM orders 
        WHERE user_id = ? 
        ORDER BY created_at DESC 
        LIMIT 1
    ");
    $stmt->execute([$user_id]);
    $latestOrder = $stmt->fetch(PDO::FETCH_ASSOC);

    // Cart count (mock or real if you have table)
    $cartCount = 0;

    echo json_encode([
        "cartCount" => $cartCount,
        "latestOrder" => $latestOrder ? [
            "id" => $latestOrder['id'],
            "status" => $latestOrder['status'],
            "date" => $latestOrder['created_at']
        ] : null
    ]);

} catch (PDOException $e) {
    echo json_encode([
        "error" => "Database error: " . $e->getMessage()
    ]);
}
?>