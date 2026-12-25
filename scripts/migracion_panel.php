<?php
/**
 * Migración 009 — Panel de gestión. Aditiva e idempotente: no borra ni altera datos existentes.
 * Uso:  php scripts/migracion_panel.php
 */

$config = require __DIR__ . '/../config/database.php';
$dsn = sprintf('mysql:host=%s;dbname=%s;charset=%s', $config['host'], $config['database'], $config['charset']);
$pdo = new PDO($dsn, $config['username'], $config['password'], $config['options']);

$tablas = [
    'coupons' => "id INT AUTO_INCREMENT PRIMARY KEY, code VARCHAR(40) NOT NULL UNIQUE, description VARCHAR(255) NULL,
        type ENUM('percent','amount','shipping') NOT NULL DEFAULT 'percent', value DECIMAL(10,2) NOT NULL DEFAULT 0,
        min_amount DECIMAL(10,2) NOT NULL DEFAULT 0, max_uses INT NULL, used_count INT NOT NULL DEFAULT 0,
        starts_at DATE NULL, ends_at DATE NULL, is_active TINYINT(1) NOT NULL DEFAULT 1",
    'reviews' => "id INT AUTO_INCREMENT PRIMARY KEY, product_id INT NOT NULL, user_id INT NULL, author VARCHAR(120) NOT NULL,
        rating TINYINT NOT NULL, title VARCHAR(150) NULL, body TEXT NULL,
        status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending', reply TEXT NULL,
        UNIQUE KEY uq_review (product_id, user_id), INDEX (status),
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL",
    'order_returns' => "id INT AUTO_INCREMENT PRIMARY KEY, order_id INT NOT NULL, user_id INT NULL, reason VARCHAR(80) NOT NULL,
        detail TEXT NULL, status ENUM('requested','approved','received','refunded','rejected') NOT NULL DEFAULT 'requested',
        resolution TEXT NULL, INDEX (status), FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL",
    'contact_messages' => "id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(120) NOT NULL, email VARCHAR(255) NOT NULL,
        subject VARCHAR(150) NOT NULL, body TEXT NOT NULL,
        status ENUM('new','read','answered','archived') NOT NULL DEFAULT 'new', internal_note TEXT NULL, INDEX (status)",
    'subscribers' => "id INT AUTO_INCREMENT PRIMARY KEY, email VARCHAR(255) NOT NULL UNIQUE, is_active TINYINT(1) NOT NULL DEFAULT 1",
    'announcements' => "id INT AUTO_INCREMENT PRIMARY KEY, text VARCHAR(160) NOT NULL, link VARCHAR(255) NULL,
        starts_at DATE NULL, ends_at DATE NULL, is_active TINYINT(1) NOT NULL DEFAULT 1",
    'shipping_zones' => "id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(120) NOT NULL, country VARCHAR(100) NOT NULL,
        cost DECIMAL(10,2) NOT NULL DEFAULT 0, free_from DECIMAL(10,2) NULL, eta VARCHAR(80) NULL,
        is_active TINYINT(1) NOT NULL DEFAULT 1",
    'stock_movements' => "id INT AUTO_INCREMENT PRIMARY KEY, product_id INT NOT NULL, variant_id INT NOT NULL,
        type ENUM('in','out','adjust','sale','return') NOT NULL, quantity INT NOT NULL, stock_after INT NOT NULL,
        reason VARCHAR(255) NULL, order_id INT NULL, user_name VARCHAR(200) NULL, INDEX (order_id), INDEX (variant_id),
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
        FOREIGN KEY (variant_id) REFERENCES product_variants(id) ON DELETE CASCADE",
    'audit_log' => "id INT AUTO_INCREMENT PRIMARY KEY, user_id INT NULL, user_name VARCHAR(200) NOT NULL, action VARCHAR(60) NOT NULL,
        entity VARCHAR(60) NOT NULL, entity_id INT NULL, detail VARCHAR(500) NULL, INDEX (entity, entity_id), INDEX (created_at)",
];
foreach ($tablas as $nombre => $columnas) {
    [$definicion, $claves] = array_pad(preg_split('/,\s*(?=(?:UNIQUE KEY|INDEX|FOREIGN KEY))/', $columnas, 2), 2, '');
    $pdo->exec("CREATE TABLE IF NOT EXISTS $nombre ($definicion, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP" . ($claves ? ", $claves" : '') . ')
        ENGINE=InnoDB DEFAULT CHARSET=utf8mb4');
}
$pdo->exec('CREATE TABLE IF NOT EXISTS settings (name VARCHAR(80) PRIMARY KEY, value TEXT NULL) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4');

$columnas = [
    'users' => ['role' => "ENUM('customer','manager','admin') NOT NULL DEFAULT 'customer'", 'last_login_at' => 'TIMESTAMP NULL'],
    'orders' => ['coupon_code' => 'VARCHAR(40) NULL', 'cancel_reason' => 'VARCHAR(255) NULL', 'tracking_code' => 'VARCHAR(80) NULL'],
    'order_items' => ['size' => 'VARCHAR(20) NULL', 'color_name' => 'VARCHAR(50) NULL'],
];
$existe = $pdo->prepare('SELECT COUNT(*) FROM information_schema.columns
    WHERE table_schema = DATABASE() AND table_name = ? AND column_name = ?');
foreach ($columnas as $tabla => $nuevas) {
    foreach ($nuevas as $columna => $tipo) {
        $existe->execute([$tabla, $columna]);
        if (!$existe->fetchColumn()) {
            $pdo->exec("ALTER TABLE $tabla ADD COLUMN $columna $tipo");
            echo "Añadida $tabla.$columna" . PHP_EOL;
        }
    }
}

$equipo = [['admin@zar.test', 'Clara', 'Montes', 'admin'], ['encargado@zar.test', 'Diego', 'Rivas', 'manager']];
$alta = $pdo->prepare('INSERT IGNORE INTO users (email, password, first_name, last_name, is_active, role) VALUES (?, ?, ?, ?, 1, ?)');
foreach ($equipo as [$correo, $nombre, $apellido, $rol]) {
    $alta->execute([$correo, password_hash('panel1234', PASSWORD_DEFAULT), $nombre, $apellido, $rol]);
}

$ajustes = ['tienda_nombre' => 'ZAR', 'tienda_horario' => 'Lunes a viernes, de 9:00 a 18:00', 'dias_devolucion' => '30',
    'stock_minimo' => '4', 'whatsapp' => '59175522261'];
$fijar = $pdo->prepare('INSERT IGNORE INTO settings (name, value) VALUES (?, ?)');
foreach ($ajustes as $clave => $valor) $fijar->execute([$clave, $valor]);

if (!$pdo->query('SELECT COUNT(*) FROM shipping_zones')->fetchColumn()) {
    $pdo->exec("INSERT INTO shipping_zones (name, country, cost, free_from, eta) VALUES
        ('Península', 'España', 3.95, 30, '2 a 3 días'), ('Baleares', 'España', 5.95, 60, '3 a 5 días'),
        ('Canarias', 'España', 9.95, 100, '5 a 8 días'), ('Portugal', 'Portugal', 5.95, 60, '3 a 5 días')");
}
echo 'Panel listo. Acceso local de demostración: admin@zar.test / panel1234' . PHP_EOL;
