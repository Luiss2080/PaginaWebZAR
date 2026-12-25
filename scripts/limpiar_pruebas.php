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
    OR detail LIKE 'PRUEBAPANEL%' OR (action IN ('desbloquear', 'ingreso_fallido') AND detail = 'encargado@zar.test') OR (entity = 'balance' AND detail = '2020-02')");
$pdo->exec("DELETE a FROM audit_log a LEFT JOIN expenses g ON g.id = a.entity_id WHERE a.entity = 'gastos' AND g.id IS NULL");
$pdo->exec("DELETE a FROM audit_log a LEFT JOIN tasks t ON t.id = a.entity_id WHERE a.entity = 'tareas' AND t.id IS NULL");
// Operación diaria (scripts/pruebas_operacion.mjs): apartados y compras devuelven lo que movieron en el inventario.
$deApartado = "JOIN layaways a ON a.customer = 'PRUEBA-API' AND m.order_id IS NULL AND m.reason IN (CONCAT('Apartado A-', a.id), CONCAT('Apartado A-', a.id, ' anulado'))";
$deCompra = "JOIN purchases c ON c.vendor LIKE 'PRUEBAPANEL%' AND m.reason = CONCAT('Compra C-', c.id)";
foreach ([$deApartado, $deCompra] as $union) {
    $pdo->exec("UPDATE product_variants v JOIN (SELECT m.variant_id, SUM(m.quantity) AS cambio FROM stock_movements m $union GROUP BY m.variant_id) x ON x.variant_id = v.id SET v.stock = v.stock - x.cambio");
    $pdo->exec("DELETE m FROM stock_movements m $union");
}
$pdo->exec("DELETE e FROM ledger_entries e JOIN layaways a ON a.customer = 'PRUEBA-API' AND e.concept = CONCAT('Señal retenida del apartado A-', a.id)");
$propias = [
    'caja' => ['cash_shifts', "id IN (SELECT shift_id FROM cash_movements WHERE reason LIKE 'PRUEBAPANEL%')"], 'apartados' => ['layaways', "customer = 'PRUEBA-API'"], 'compras' => ['purchases', "vendor LIKE 'PRUEBAPANEL%'"],
    'movimientos' => ['ledger_entries', "concept LIKE 'PRUEBAPANEL%'"], 'gastos' => ['expenses', "concept LIKE 'PRUEBAPANEL%' OR concept LIKE 'Incidencia: PRUEBAPANEL%'"], 'tareas' => ['tasks', "title LIKE 'PRUEBAPANEL%'"],
    'proveedores' => ['vendors', "name LIKE 'PRUEBAPANEL%'"], 'documentos' => ['documents', "title LIKE 'PRUEBAPANEL%'"], 'incidencias' => ['incidents', "title LIKE 'PRUEBAPANEL%'"], 'reuniones' => ['meetings', "title LIKE 'PRUEBAPANEL%'"],
];
foreach ($propias as $modulo => [$tabla, $donde]) {
    $pdo->exec("DELETE FROM audit_log WHERE entity = '$modulo' AND entity_id IN (SELECT id FROM $tabla WHERE $donde)");
    $pdo->exec("DELETE FROM $tabla WHERE $donde");
}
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
