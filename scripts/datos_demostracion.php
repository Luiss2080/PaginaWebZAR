<?php
/**
 * Datos de demostración del panel: clientes, pedidos de los últimos 90 días, reseñas por aprobar, mensajes y campañas y operación diaria.
 * Todo queda marcado (correos @demo.zar.test, nota DEMO) y se retira con --quitar.
 * Uso:  php scripts/datos_demostracion.php [--quitar]
 */

require __DIR__ . '/demostracion_operacion.php';
$config = require __DIR__ . '/../config/database.php';
$dsn = sprintf('mysql:host=%s;dbname=%s;charset=%s', $config['host'], $config['database'], $config['charset']);
$pdo = new PDO($dsn, $config['username'], $config['password'], $config['options']);
require __DIR__ . '/../app/controllers/panel/PanelBase.php';
PanelBase::mismaHora($pdo);
$hacer = function (string $sql, array $valores = []) use ($pdo) {
    $consulta = $pdo->prepare($sql);
    $consulta->execute($valores);
    return $consulta;
};

$pdo->beginTransaction();
$hacer("DELETE FROM order_returns WHERE order_id IN (SELECT id FROM orders WHERE notes = 'DEMO')");
$hacer("DELETE i FROM order_items i JOIN orders o ON o.id = i.order_id WHERE o.notes = 'DEMO'");
$hacer("DELETE FROM orders WHERE notes = 'DEMO'");
$hacer("DELETE FROM reviews WHERE user_id IN (SELECT id FROM users WHERE email LIKE '%@demo.zar.test')");
foreach (['contact_messages', 'subscribers'] as $tabla) $hacer("DELETE FROM $tabla WHERE email LIKE '%@demo.zar.test'");
$hacer("DELETE FROM coupons WHERE description LIKE 'Demostración%'");
$hacer("DELETE FROM announcements WHERE text = 'Nueva temporada: abrigos y punto ya disponibles'");
foreach (['expenses', 'tasks', 'notices'] as $tabla) $hacer("DELETE FROM $tabla WHERE user_name = 'Demostración'");
quitar_operacion($hacer);
$hacer("DELETE FROM settings WHERE name = 'meta_mensual' AND value IN ('', '3500')");
$hacer("DELETE FROM users WHERE email LIKE '%@demo.zar.test' AND id NOT IN (SELECT user_id FROM orders WHERE user_id IS NOT NULL)");
if (in_array('--quitar', $argv, true)) {
    $pdo->commit();
    exit('Datos de demostración retirados' . PHP_EOL);
}

mt_srand(2026);
$personas = [['Lucía', 'Herrero'], ['Marcos', 'Vidal'], ['Elena', 'Prats'], ['Javier', 'Soto'], ['Nuria', 'Campos'], ['Pablo', 'Reyes'], ['Irene', 'Luna'], ['Sergio', 'Mora'], ['Carla', 'Ibáñez']];
$clientes = [];
foreach ($personas as $i => [$nombre, $apellido]) {
    $correo = strtolower(strtr($nombre, ['í' => 'i', 'á' => 'a'])) . '@demo.zar.test';
    $hacer('INSERT INTO users (email, password, first_name, last_name, phone, is_active, created_at) VALUES (?, ?, ?, ?, ?, 1, NOW() - INTERVAL ? DAY)',
        [$correo, password_hash(bin2hex(random_bytes(12)), PASSWORD_DEFAULT), $nombre, $apellido, '600 000 1' . sprintf('%02d', $i), 95 - $i * 8]);
    $clientes[] = [(int)$pdo->lastInsertId(), "$nombre $apellido", $correo];
}
$prendas = $pdo->query('SELECT p.id, COALESCE(p.sale_price, p.price) AS precio, v.size, v.color_name FROM products p JOIN product_variants v ON v.product_id = p.id WHERE p.is_active = 1')->fetchAll();
$ciudades = [['Madrid', '28004'], ['Valencia', '46002'], ['Sevilla', '41001'], ['Bilbao', '48009'], ['Zaragoza', '50003']];

for ($n = 0; $n < 64; $n++) {
    $hace = (int)round(89 * (1 - sqrt(mt_rand(0, 1000) / 1000)));
    [$cliente, $nombre] = $clientes[min(8, (int)floor(9 * (mt_rand(0, 1000) / 1001) ** 1.4))];
    $estado = $hace <= 1 ? 'pending' : ($hace <= 4 ? ['processing', 'shipped', 'pending'][$n % 3] : ($n % 11 === 0 ? 'cancelled' : 'delivered'));
    $lineas = [];
    for ($k = mt_rand(1, 3); $k > 0; $k--) $lineas[] = [$prendas[array_rand($prendas)], mt_rand(1, 10) > 8 ? 2 : 1];
    $subtotal = array_sum(array_map(fn($l) => $l[0]['precio'] * $l[1], $lineas));
    $envio = $subtotal >= 30 ? 0 : 3.95;
    [$ciudad, $postal] = $ciudades[$cliente % 5];
    $direccion = json_encode(['nombre' => $nombre, 'direccion' => 'Calle de ejemplo, ' . (10 + $n), 'ciudad' => $ciudad, 'codigoPostal' => $postal, 'pais' => 'España', 'zona' => 'Península'], JSON_UNESCAPED_UNICODE);
    $momento = date('Y-m-d H:i:s', strtotime("-$hace days -" . mt_rand(0, 600) . ' minutes'));
    $hacer('INSERT INTO orders (user_id, order_number, status, total_amount, shipping_amount, billing_address, shipping_address, payment_method, payment_status, notes, cancel_reason, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [$cliente, sprintf('ZR-D%s-%03d', date('ymd', strtotime($momento)), $n + 1), $estado, $subtotal + $envio, $envio, $direccion, $direccion,
        ['tarjeta', 'tarjeta', 'paypal', 'contra-reembolso'][$n % 4], in_array($estado, ['pending', 'cancelled'], true) ? 'pending' : 'paid', 'DEMO', $estado === 'cancelled' ? 'El cliente cambió de talla' : null, $momento, $momento]);
    $pedido = (int)$pdo->lastInsertId();
    foreach ($lineas as [$p, $cantidad]) {
        $hacer('INSERT INTO order_items (order_id, product_id, quantity, price, total, size, color_name) VALUES (?, ?, ?, ?, ?, ?, ?)', [$pedido, $p['id'], $cantidad, $p['precio'], $p['precio'] * $cantidad, $p['size'], $p['color_name']]);
    }
    if ($estado === 'delivered' && $n % 13 === 1) $hacer('INSERT INTO order_returns (order_id, user_id, reason, detail) VALUES (?, ?, ?, ?)', [$pedido, $cliente, 'No me queda bien', 'Me gustaría una talla más.']);
}
// Las opiniones de muestra quedan sin aprobar: no se publican en la tienda.
foreach ([[0, 'abrigo-de-pano-con-cinturon', 5, 'Cae muy bien', 'El paño tiene peso y no se arruga. Pedí mi talla de siempre.'], [2, 'vestido-camisero-vaquero', 4, 'Buen vestido', 'Ajusta en la cintura, conviene probar una talla más.'], [4, 'cazadora-bomber', 5, null, 'Abriga de verdad y el bolsillo interior es muy práctico.'], [6, 'mochila-urbana', 3, 'Correcta', 'Cómoda, aunque el color es algo más claro que en la foto.']] as [$c, $prenda, $nota, $titulo, $texto]) {
    $prenda = $hacer('SELECT id FROM products WHERE slug = ?', [$prenda])->fetchColumn();
    if ($prenda) $hacer('INSERT INTO reviews (product_id, user_id, author, rating, title, body) VALUES (?, ?, ?, ?, ?, ?)', [$prenda, $clientes[$c][0], $clientes[$c][1], $nota, $titulo, $texto]);
}
foreach ([[1, 'Una talla', 'Mido 1,78 y dudo entre la M y la L de la americana negra. ¿Cuál recomiendan?', 'new'], [3, 'Un pedido', '¿Puedo cambiar la dirección de entrega antes de que salga?', 'new'], [5, 'Otra cosa', '¿Tienen previsto traer más colores del bolso trenzado?', 'read']] as [$c, $asunto, $texto, $estado]) {
    $hacer('INSERT INTO contact_messages (name, email, subject, body, status) VALUES (?, ?, ?, ?, ?)', [$clientes[$c][1], $clientes[$c][2], $asunto, $texto, $estado]);
}
foreach ([0, 2, 4, 6, 7] as $c) $hacer('INSERT INTO subscribers (email) VALUES (?)', [$clientes[$c][2]]);
$hacer("INSERT IGNORE INTO coupons (code, description, type, value, min_amount, max_uses, ends_at) VALUES ('BIENVENIDA10', 'Demostración: primera compra', 'percent', 10, 40, 200, CURDATE() + INTERVAL 60 DAY), ('ENVIOZAR', 'Demostración: envío sin costo', 'shipping', 0, 0, NULL, NULL), ('OTONO15', 'Demostración: campaña cerrada', 'amount', 15, 90, 50, CURDATE() - INTERVAL 12 DAY)");
$hacer("INSERT INTO announcements (text, link) VALUES ('Nueva temporada: abrigos y punto ya disponibles', '/novedades')");

$gasto = [['Alquiler del local', 'alquiler', 480, 5, 'Inmobiliaria Salamanca'], ['Sueldos', 'sueldos', 1150, 28, null], ['Luz e internet', 'servicios', 92.4, 12, null],
    ['Anuncios en redes', 'publicidad', 60, 18, null], ['Bolsas y etiquetas', 'insumos', 38.5, 20, 'Imprenta Chamberí']];
foreach ([2, 1, 0] as $atras) {
    foreach ($gasto as [$concepto, $rubro, $importe, $numero, $proveedor]) {
        $dia = date('Y-m-', strtotime(date('Y-m-01') . " -$atras months")) . sprintf('%02d', $numero);
        $hacer("INSERT INTO expenses (concept, category, amount, due_on, vendor, is_paid, user_name) VALUES (?, ?, ?, ?, ?, ?, 'Demostración')",
            [$concepto, $rubro, $importe, $dia, $proveedor, $dia < date('Y-m-d', strtotime('-6 days')) ? 1 : 0]);
    }
}
$equipo = $hacer("SELECT id FROM users WHERE role <> 'customer' AND is_active = 1 ORDER BY id")->fetchAll(PDO::FETCH_COLUMN);
foreach ([['Contar las existencias del almacén', 'alta', 0, 'pendiente'], ['Fotografiar la nueva temporada', 'media', 3, 'en_curso'], ['Responder las devoluciones', 'alta', 1, 'pendiente'],
    ['Cambiar el escaparate', 'baja', 9, 'pendiente'], ['Revisar la guía de tallas', 'media', -4, 'hecha']] as $n => [$titulo, $prioridad, $dias, $estado]) {
    $hacer("INSERT INTO tasks (title, priority, status, due_on, assignee_id, user_name) VALUES (?, ?, ?, CURDATE() + INTERVAL ? DAY, ?, 'Demostración')", [$titulo, $prioridad, $estado, $dias, $equipo[$n % count($equipo)]]);
}
$hacer("INSERT INTO notices (title, body, is_pinned, user_name) VALUES ('Horario de fin de año', 'El 31 cerramos a las 14:00. El 1 de enero no abrimos.', 1, 'Demostración'),
    ('Cambios por talla', 'Antes de aprobar un cambio, comprueba que la talla pedida esté en el inventario.', 0, 'Demostración')");
cargar_operacion($hacer, $pdo, $equipo, $clientes);
// La meta solo se propone: si ya hay una, se respeta.
$hacer("INSERT IGNORE INTO settings (name, value) VALUES ('meta_mensual', '3500')");
$pdo->commit();
echo 'Datos de demostración cargados: 64 pedidos y 9 clientes' . PHP_EOL;
