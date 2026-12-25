<?php
/**
 * Migración 010 — Gestión del negocio. Aditiva e idempotente: no borra ni altera datos existentes.
 * Uso:  php scripts/migracion_gestion.php   (después de scripts/migracion_panel.php)
 */

$config = require __DIR__ . '/../config/database.php';
$dsn = sprintf('mysql:host=%s;dbname=%s;charset=%s', $config['host'], $config['database'], $config['charset']);
$pdo = new PDO($dsn, $config['username'], $config['password'], $config['options']);

$fechas = 'created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP';
$tablas = [
    'expenses' => "id INT AUTO_INCREMENT PRIMARY KEY, concept VARCHAR(160) NOT NULL, category VARCHAR(30) NOT NULL,
        amount DECIMAL(10,2) NOT NULL, due_on DATE NOT NULL, vendor VARCHAR(160) NULL, is_paid TINYINT(1) NOT NULL DEFAULT 0,
        note TEXT NULL, user_name VARCHAR(200) NOT NULL, $fechas, INDEX (due_on)",
    'monthly_closings' => "month CHAR(7) PRIMARY KEY, sales DECIMAL(12,2) NOT NULL, expenses DECIMAL(12,2) NOT NULL,
        user_name VARCHAR(200) NOT NULL, $fechas",
    'tasks' => "id INT AUTO_INCREMENT PRIMARY KEY, title VARCHAR(160) NOT NULL, detail TEXT NULL,
        priority ENUM('alta','media','baja') NOT NULL DEFAULT 'media', status ENUM('pendiente','en_curso','hecha') NOT NULL DEFAULT 'pendiente',
        due_on DATE NULL, assignee_id INT NULL, user_name VARCHAR(200) NOT NULL, $fechas, INDEX (status), INDEX (due_on),
        FOREIGN KEY (assignee_id) REFERENCES users(id) ON DELETE SET NULL",
    'notices' => "id INT AUTO_INCREMENT PRIMARY KEY, title VARCHAR(160) NOT NULL, body TEXT NOT NULL,
        is_pinned TINYINT(1) NOT NULL DEFAULT 0, user_name VARCHAR(200) NOT NULL, $fechas",
    'role_permissions' => 'module VARCHAR(40) PRIMARY KEY, can_view TINYINT(1) NOT NULL DEFAULT 1, can_edit TINYINT(1) NOT NULL DEFAULT 1',
];
foreach ($tablas as $nombre => $columnas) $pdo->exec("CREATE TABLE IF NOT EXISTS $nombre ($columnas) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

$columna = $pdo->prepare('SELECT is_nullable FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = \'orders\' AND column_name = ?');
$leer = function (string $nombre) use ($columna) { $columna->execute([$nombre]); return $columna->fetchColumn(); };
if (!$leer('channel')) $pdo->exec("ALTER TABLE orders ADD COLUMN channel ENUM('web','mostrador') NOT NULL DEFAULT 'web'");
if (!$leer('counter_name')) $pdo->exec('ALTER TABLE orders ADD COLUMN counter_name VARCHAR(200) NULL');
// Una venta en mostrador no tiene cuenta de cliente.
if ($leer('user_id') === 'NO') $pdo->exec('ALTER TABLE orders MODIFY user_id INT NULL');

echo 'Gestión lista: gastos, cierres, tareas, comunicados, permisos y mostrador' . PHP_EOL;
