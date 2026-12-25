<?php
/**
 * Elimina los pedidos creados por las pruebas de integración (Spec 005).
 * Uso: php scripts/limpiar_pruebas.php
 */

$config = require __DIR__ . '/../config/database.php';
$dsn = sprintf('mysql:host=%s;dbname=%s;charset=%s', $config['host'], $config['database'], $config['charset']);
$pdo = new PDO($dsn, $config['username'], $config['password'], $config['options']);

$marca = '%PRUEBA-API%';

// Devuelve a cada variante lo que descontaron los pedidos de prueba.
$devolver = $pdo->prepare('UPDATE product_variants v JOIN (SELECT m.variant_id, SUM(m.quantity) AS cambio FROM stock_movements m
    JOIN orders o ON o.id = m.order_id WHERE o.billing_address LIKE ? GROUP BY m.variant_id) x ON x.variant_id = v.id SET v.stock = v.stock - x.cambio');
$devolver->execute([$marca]);
$pdo->prepare('DELETE m FROM stock_movements m JOIN orders o ON o.id = m.order_id WHERE o.billing_address LIKE ?')->execute([$marca]);
$pdo->prepare('DELETE a FROM audit_log a JOIN orders o ON o.id = a.entity_id WHERE a.entity = \'pedidos\' AND o.billing_address LIKE ?')->execute([$marca]);
// Rastros de scripts/pruebas_panel.mjs en la actividad del panel.
$pdo->exec("DELETE FROM audit_log WHERE detail IN ('PRUEBAPANEL', 'prueba-panel@zar.test') OR (entity = 'mensajes' AND detail = 'Prueba')
    OR detail LIKE 'PRUEBAPANEL%' OR (entity = 'balance' AND detail = '2020-02')");
$pdo->exec("DELETE a FROM audit_log a LEFT JOIN expenses g ON g.id = a.entity_id WHERE a.entity = 'gastos' AND g.id IS NULL");
$pdo->exec("DELETE a FROM audit_log a LEFT JOIN tasks t ON t.id = a.entity_id WHERE a.entity = 'tareas' AND t.id IS NULL");
$pdo->exec('UPDATE products p SET stock_quantity = (SELECT COALESCE(SUM(v.stock), 0) FROM product_variants v WHERE v.product_id = p.id)');

$items = $pdo->prepare(
    'DELETE oi FROM order_items oi
     JOIN orders o ON o.id = oi.order_id
     WHERE o.billing_address LIKE ?'
);
$items->execute([$marca]);

$pedidos = $pdo->prepare('DELETE FROM orders WHERE billing_address LIKE ?');
$pedidos->execute([$marca]);

echo 'Pedidos de prueba eliminados: ' . $pedidos->rowCount() . PHP_EOL;
