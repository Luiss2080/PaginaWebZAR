<?php
/**
 * Migración 011 — Operación diaria. Aditiva e idempotente: no borra ni altera datos existentes.
 * Uso:  php scripts/migracion_operacion.php   (después de scripts/migracion_gestion.php)
 */

$config = require __DIR__ . '/../config/database.php';
$dsn = sprintf('mysql:host=%s;dbname=%s;charset=%s', $config['host'], $config['database'], $config['charset']);
$pdo = new PDO($dsn, $config['username'], $config['password'], $config['options']);

$id = 'id INT AUTO_INCREMENT PRIMARY KEY';
$autor = 'user_name VARCHAR(200) NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP';
$linea = 'product_id INT NOT NULL, variant_id INT NOT NULL, name VARCHAR(255) NOT NULL, size VARCHAR(20) NOT NULL, color_name VARCHAR(50) NOT NULL, quantity INT NOT NULL';
$tablas = [
    // open_slot vale 1 solo mientras el turno está abierto: la base impide que haya dos.
    'cash_shifts' => "$id, opening DECIMAL(10,2) NOT NULL, expected DECIMAL(10,2) NULL, counted DECIMAL(10,2) NULL, note TEXT NULL, closed_at DATETIME NULL, closed_by VARCHAR(200) NULL,
        open_slot TINYINT GENERATED ALWAYS AS (IF(closed_at IS NULL, 1, NULL)) STORED, $autor, UNIQUE KEY una_abierta (open_slot)",
    'cash_movements' => "$id, shift_id INT NOT NULL, type ENUM('entrada','retiro','gasto') NOT NULL, amount DECIMAL(10,2) NOT NULL, reason VARCHAR(200) NOT NULL, $autor,
        FOREIGN KEY (shift_id) REFERENCES cash_shifts(id) ON DELETE CASCADE",
    'layaways' => "$id, customer VARCHAR(120) NOT NULL, phone VARCHAR(30) NOT NULL, total DECIMAL(10,2) NOT NULL, due_on DATE NOT NULL,
        status ENUM('activo','entregado','cancelado') NOT NULL DEFAULT 'activo', cancel_reason VARCHAR(250) NULL, order_id INT NULL, $autor, INDEX (status, due_on)",
    'layaway_items' => "$id, layaway_id INT NOT NULL, $linea, price DECIMAL(10,2) NOT NULL, total DECIMAL(10,2) NOT NULL, FOREIGN KEY (layaway_id) REFERENCES layaways(id) ON DELETE CASCADE",
    'layaway_payments' => "$id, layaway_id INT NOT NULL, amount DECIMAL(10,2) NOT NULL, method VARCHAR(20) NOT NULL, shift_id INT NULL, $autor, INDEX (shift_id), FOREIGN KEY (layaway_id) REFERENCES layaways(id) ON DELETE CASCADE",
    'ledger_entries' => "$id, type ENUM('ingreso','egreso') NOT NULL, concept VARCHAR(160) NOT NULL, category VARCHAR(30) NOT NULL, amount DECIMAL(10,2) NOT NULL, entry_on DATE NOT NULL,
        note TEXT NULL, is_void TINYINT(1) NOT NULL DEFAULT 0, void_reason VARCHAR(250) NULL, $autor, INDEX (entry_on)",
    'vendors' => "$id, name VARCHAR(160) NOT NULL UNIQUE, category VARCHAR(30) NOT NULL, contact VARCHAR(120) NULL, phone VARCHAR(30) NULL, email VARCHAR(180) NULL, address VARCHAR(255) NULL,
        note TEXT NULL, is_active TINYINT(1) NOT NULL DEFAULT 1, $autor",
    'purchases' => "$id, vendor VARCHAR(160) NOT NULL, expected_on DATE NULL, status ENUM('borrador','pedida','recibida','cancelada') NOT NULL DEFAULT 'borrador', note TEXT NULL,
        received_on DATE NULL, cancel_reason VARCHAR(250) NULL, $autor, INDEX (status), INDEX (received_on)",
    'purchase_items' => "$id, purchase_id INT NOT NULL, $linea, cost DECIMAL(10,2) NOT NULL, UNIQUE KEY (purchase_id, variant_id), FOREIGN KEY (purchase_id) REFERENCES purchases(id) ON DELETE CASCADE",
    'documents' => "$id, title VARCHAR(160) NOT NULL, type VARCHAR(20) NOT NULL, number VARCHAR(80) NULL, holder VARCHAR(160) NULL, issued_on DATE NULL, due_on DATE NULL, link VARCHAR(1000) NULL, note TEXT NULL, $autor, INDEX (due_on)",
    'incidents' => "$id, title VARCHAR(160) NOT NULL, type VARCHAR(20) NOT NULL, priority ENUM('alta','media','baja') NOT NULL DEFAULT 'media', detail TEXT NULL, assignee_id INT NULL,
        status ENUM('abierta','en_curso','resuelta','descartada') NOT NULL DEFAULT 'abierta', solution TEXT NULL, cost DECIMAL(10,2) NOT NULL DEFAULT 0, solved_at DATETIME NULL, $autor, INDEX (status),
        FOREIGN KEY (assignee_id) REFERENCES users(id) ON DELETE SET NULL",
    'meetings' => "$id, title VARCHAR(160) NOT NULL, held_on DATE NOT NULL, held_at CHAR(5) NOT NULL, place VARCHAR(160) NULL, topics TEXT NULL, minutes TEXT NULL, cancel_reason VARCHAR(250) NULL,
        status ENUM('programada','realizada','suspendida') NOT NULL DEFAULT 'programada', $autor, INDEX (held_on)",
    'meeting_attendees' => 'meeting_id INT NOT NULL, user_id INT NOT NULL, PRIMARY KEY (meeting_id, user_id), FOREIGN KEY (meeting_id) REFERENCES meetings(id) ON DELETE CASCADE, FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE',
    'customer_notes' => 'user_id INT PRIMARY KEY, note TEXT NULL, tag VARCHAR(20) NULL, FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE',
];
foreach ($tablas as $nombre => $columnas) $pdo->exec("CREATE TABLE IF NOT EXISTS $nombre ($columnas) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

$existe = $pdo->prepare('SELECT 1 FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = ? AND column_name = ?');
$nuevas = [['tasks', 'meeting_id', 'INT NULL'], ['orders', 'shift_id', 'INT NULL'], ['monthly_closings', 'purchases', 'DECIMAL(12,2) NOT NULL DEFAULT 0'], ['monthly_closings', 'other', 'DECIMAL(12,2) NOT NULL DEFAULT 0']];
foreach ($nuevas as [$tabla, $columna, $tipo]) {
    $existe->execute([$tabla, $columna]);
    if (!$existe->fetchColumn()) $pdo->exec("ALTER TABLE $tabla ADD COLUMN $columna $tipo");
}

echo 'Operación lista: caja, apartados, movimientos, proveedores, compras, documentos, incidencias y reuniones' . PHP_EOL;
