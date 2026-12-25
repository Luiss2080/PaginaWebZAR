<?php
/** Operación diaria de demostración: la usa scripts/datos_demostracion.php. No toca existencias. */

const AUTOR_DEMO = 'Demostración';

function quitar_operacion(callable $hacer): void {
    // Las líneas, abonos y asistencias se van con su registro.
    foreach (['layaways', 'cash_shifts', 'ledger_entries', 'purchases', 'vendors', 'documents', 'incidents', 'meetings'] as $tabla) $hacer("DELETE FROM $tabla WHERE user_name = ?", [AUTOR_DEMO]);
}

function cargar_operacion(callable $hacer, PDO $pdo, array $equipo, array $clientes): void {
    $dia = fn(int $dias) => date('Y-m-d', strtotime("$dias days"));
    $hora = fn(int $dias, int $hora) => $dia(-$dias) . sprintf(' %02d:00:00', $hora);

    // Un proveedor con el mismo nombre que ya exista se respeta.
    foreach ([['Textiles Galicia', 'prendas', 'Marta Otero', '600 000 201', 'Entrega los martes.'], ['Talleres Lisboa', 'prendas', 'Rui Costa', '600 000 202', null], ['Inmobiliaria Salamanca', 'alquiler', 'Administración', '600 000 203', null], ['Imprenta Chamberí', 'insumos', 'Óscar Rey', '600 000 204', null]] as $p) {
        $hacer('INSERT IGNORE INTO vendors (name, category, contact, phone, note, user_name) VALUES (?, ?, ?, ?, ?, ?)', [...$p, AUTOR_DEMO]);
    }
    foreach ([['Contrato de alquiler', 'contrato', 'AL-2024-118', 'Inmobiliaria Salamanca', 18], ['Licencia de apertura', 'licencia', 'LA-90312', 'Ayuntamiento', 210], ['Seguro del local', 'seguro', 'P-55120', 'Aseguradora', -6], ['Garantía de la impresora', 'garantia', 'G-7781', 'Imprenta Chamberí', 75]] as [$titulo, $tipo, $numero, $titular, $vence]) {
        $hacer('INSERT INTO documents (title, type, number, holder, issued_on, due_on, user_name) VALUES (?, ?, ?, ?, ?, ?, ?)', [$titulo, $tipo, $numero, $titular, $dia(-340), $dia($vence), AUTOR_DEMO]);
    }
    foreach ([['Abrigo con el forro descosido', 'prenda', 'alta', 'Lo trajo una clienta al día siguiente de comprarlo.', 'abierta', null, 0], ['Pedido entregado en otra dirección', 'entrega', 'media', 'El repartidor lo dejó en el edificio de al lado.', 'en_curso', null, 0],
        ['Bombilla fundida en el probador', 'local', 'baja', 'El segundo probador está a oscuras.', 'resuelta', 'Se cambió por una de repuesto.', 6.5]] as $n => [$titulo, $tipo, $prioridad, $detalle, $estado, $solucion, $costo]) {
        $hacer('INSERT INTO incidents (title, type, priority, detail, status, solution, cost, solved_at, assignee_id, user_name) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [$titulo, $tipo, $prioridad, $detalle, $estado, $solucion, $costo, $solucion ? date('Y-m-d H:i:s') : null, $equipo[$n % count($equipo)], AUTOR_DEMO]);
    }
    foreach ([['Preparar las rebajas', 3, '18:30', "Prendas que se rebajan\nCompra a los talleres\nFotos nuevas", null], ['Cierre del mes anterior', -20, '19:00', "Resultado del mes\nCambios por talla", 'Las ventas subieron y bajaron los cambios. Se acuerda medir cada prenda nueva antes de publicarla.']] as [$titulo, $dias, $momento, $temas, $acta]) {
        $hacer('INSERT INTO meetings (title, held_on, held_at, place, topics, minutes, status, user_name) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', [$titulo, $dia($dias), $momento, 'En la tienda', $temas, $acta, $acta ? 'realizada' : 'programada', AUTOR_DEMO]);
        $reunion = (int)$pdo->lastInsertId();
        if ($acta) foreach ($equipo as $persona) $hacer('INSERT INTO meeting_attendees (meeting_id, user_id) VALUES (?, ?)', [$reunion, $persona]);
    }
    foreach ([['Aporte para la temporada', 'ingreso', 'aporte', 1500, -70], ['Cuota del préstamo', 'egreso', 'prestamo', 240, -34], ['Intereses de la cuenta', 'ingreso', 'intereses', 8.4, -9]] as [$concepto, $tipo, $categoria, $importe, $dias]) {
        $hacer('INSERT INTO ledger_entries (concept, type, category, amount, entry_on, user_name) VALUES (?, ?, ?, ?, ?, ?)', [$concepto, $tipo, $categoria, $importe, $dia($dias), AUTOR_DEMO]);
    }

    $variantes = $hacer('SELECT v.id, v.product_id, p.name, v.size, v.color_name, COALESCE(p.sale_price, p.price) AS precio FROM product_variants v JOIN products p ON p.id = v.product_id WHERE p.is_active = 1 ORDER BY p.id, v.id')->fetchAll();
    $una = fn(int $n) => $variantes[($n * 7) % count($variantes)];
    foreach ([['Textiles Galicia', 'recibida', -40, -33, [8, 6, 10]], ['Talleres Lisboa', 'pedida', -4, 5, [12, 8]], ['Textiles Galicia', 'borrador', 0, null, [6]]] as $c => [$proveedor, $estado, $pedida, $llega, $cantidades]) {
        $hacer('INSERT INTO purchases (vendor, status, expected_on, received_on, user_name, created_at) VALUES (?, ?, ?, ?, ?, ?)', [$proveedor, $estado, $llega === null ? null : $dia($llega), $estado === 'recibida' ? $dia($llega) : null, AUTOR_DEMO, $hora(-$pedida, 0)]);
        $compra = (int)$pdo->lastInsertId();
        foreach ($cantidades as $n => $cantidad) {
            $v = $una($c * 3 + $n);
            $hacer('INSERT INTO purchase_items (purchase_id, product_id, variant_id, name, size, color_name, quantity, cost) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', [$compra, $v['product_id'], $v['id'], $v['name'], $v['size'], $v['color_name'], $cantidad, round($v['precio'] * 0.4, 2)]);
        }
    }

    $turno = function (?array $cierre, string $abre, array $movimientos) use ($hacer, $pdo) {
        $hacer('INSERT INTO cash_shifts (opening, expected, counted, note, closed_at, closed_by, user_name, created_at) VALUES (100, ?, ?, ?, ?, ?, ?, ?)', [...($cierre ?? [null, null, null, null, null]), AUTOR_DEMO, $abre]);
        $id = (int)$pdo->lastInsertId();
        foreach ($movimientos as [$tipo, $importe, $motivo, $cuando]) $hacer('INSERT INTO cash_movements (shift_id, type, amount, reason, user_name, created_at) VALUES (?, ?, ?, ?, ?, ?)', [$id, $tipo, $importe, $motivo, AUTOR_DEMO, $cuando]);
    };
    foreach ([[3, 40, 0], [2, 60, -0.5], [1, 50, 0]] as [$hace, $retiro, $diferencia]) {
        $esperado = 100 + 30 - $retiro;
        $turno([$esperado, $esperado + $diferencia, $diferencia ? 'Faltó una moneda al dar el cambio.' : null, $hora($hace, 20), AUTOR_DEMO], $hora($hace, 10),
            [['entrada', 30, 'Cambio para la tarde', $hora($hace, 14)], ['retiro', $retiro, 'Ingreso en el banco', $hora($hace, 19)]]);
    }
    if (!$hacer('SELECT id FROM cash_shifts WHERE closed_at IS NULL')->fetchColumn()) $turno(null, date('Y-m-d H:i:s', time() - 3600), [['entrada', 20, 'Cambio en monedas', date('Y-m-d H:i:s')]]);

    foreach ([[0, 12, [0.4]], [3, -2, [0.3]], [5, 6, [0.5, 0.5]]] as $n => [$c, $vence, $partes]) {
        $v = $una($n + 2);
        $creado = $hora(9 - $n, 16);
        $hacer('INSERT INTO layaways (customer, phone, total, due_on, user_name, created_at) VALUES (?, ?, ?, ?, ?, ?)', [$clientes[$c][1], '600 000 1' . sprintf('%02d', $c), $v['precio'], $dia($vence), AUTOR_DEMO, $creado]);
        $apartado = (int)$pdo->lastInsertId();
        $hacer('INSERT INTO layaway_items (layaway_id, product_id, variant_id, name, size, color_name, quantity, price, total) VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)', [$apartado, $v['product_id'], $v['id'], $v['name'], $v['size'], $v['color_name'], $v['precio'], $v['precio']]);
        $queda = (float)$v['precio'];
        foreach ($partes as $i => $parte) {
            $importe = $i ? $queda : round($v['precio'] * $parte, 2);
            $queda = round($queda - $importe, 2);
            $hacer('INSERT INTO layaway_payments (layaway_id, amount, method, user_name, created_at) VALUES (?, ?, ?, ?, ?)', [$apartado, $importe, $i ? 'tarjeta' : 'efectivo', AUTOR_DEMO, $hora(9 - $n - $i * 3, 16)]);
        }
    }
}
