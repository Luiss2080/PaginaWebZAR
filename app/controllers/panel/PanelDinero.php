<?php
/** Libro, movimientos manuales y compras a proveedores. El libro no guarda nada: junta lo que ya registró cada módulo. */
trait PanelDinero {

    private const CATEGORIAS_LIBRO = ['aporte', 'prestamo', 'intereses', 'apartados', 'ajuste', 'otros'];
    private const PASOS_COMPRA = ['borrador' => ['pedida', 'cancelada'], 'pedida' => ['recibida', 'cancelada'], 'recibida' => [], 'cancelada' => []];
    // El último dígito del id dice de qué módulo viene cada asiento.
    private const LIBRO = "(SELECT id * 10 + 1 AS id, DATE(created_at) AS dia, 'ingreso' AS tipo, 'pedidos' AS origen, id AS origen_id, CONCAT('Venta ', order_number) AS concepto, counter_name AS detalle, total_amount AS importe
            FROM orders WHERE payment_status = 'paid' AND status <> 'cancelled'
        UNION ALL SELECT p.id * 10 + 2, p.received_on, 'egreso', 'compras', p.id, CONCAT('Compra C-', p.id), p.vendor, SUM(i.quantity * i.cost) FROM purchases p JOIN purchase_items i ON i.purchase_id = p.id WHERE p.status = 'recibida' GROUP BY p.id
        UNION ALL SELECT id * 10 + 3, due_on, 'egreso', 'gastos', id, concept, vendor, amount FROM expenses WHERE is_paid = 1
        UNION ALL SELECT id * 10 + 4, entry_on, type, 'movimientos', id, concept, category, amount FROM ledger_entries WHERE is_void = 0) t";

    private static function modulosDinero(string $clave): ?array {
        $total = '(SELECT COALESCE(SUM(i.quantity * i.cost), 0) FROM purchase_items i WHERE i.purchase_id = t.id)';
        return [
            'libro' => [
                'tabla' => null, 'nombre' => 'asiento', 'desde' => self::LIBRO, 'sumar' => 't.importe', 'select' => 't.id, t.dia, t.origen, t.origen_id, t.concepto, t.detalle, t.importe', 'estado' => 't.tipo',
                'buscar' => ['t.concepto', 't.detalle'], 'filtros' => ['origen' => 't.origen'], 'fecha' => 't.dia', 'orden' => ['dia' => 't.dia', 'importe' => 't.importe', 'concepto' => 't.concepto'],
            ],
            'movimientos' => [
                'tabla' => 'ledger_entries', 'nombre' => 'movimiento', 'desde' => 'ledger_entries t', 'autor' => true, 'sin_edicion' => true,
                'select' => 't.id, t.type AS tipo, t.concept AS concepto, t.category AS categoria, t.amount AS importe, t.entry_on AS dia, t.note AS nota, t.void_reason AS motivo, t.user_name AS persona, t.created_at AS fecha',
                'estado' => "IF(t.is_void, 'anulado', 'vigente')", 'buscar' => ['t.concept', 't.note'], 'filtros' => ['tipo' => 't.type', 'categoria' => 't.category'], 'fecha' => 't.entry_on',
                'orden' => ['dia' => 't.entry_on', 'importe' => 't.amount', 'concepto' => 't.concept'],
                'campos' => ['tipo' => ['type', 'lista', true, ['ingreso', 'egreso']], 'concepto' => ['concept', 'texto', true, 160], 'categoria' => ['category', 'lista', true, self::CATEGORIAS_LIBRO],
                    'importe' => ['amount', 'decimal', true], 'dia' => ['entry_on', 'fecha', true], 'nota' => ['note', 'largo', false]],
            ],
            'compras' => [
                'tabla' => 'purchases', 'nombre' => 'compra', 'desde' => 'purchases t', 'autor' => true,
                'select' => "t.id, CONCAT('C-', t.id) AS numero, t.vendor AS proveedor, t.expected_on AS llega, t.received_on AS recibida_el, t.note AS nota, t.cancel_reason AS motivo, t.user_name AS persona, t.created_at AS fecha,
                    $total AS total, (SELECT COALESCE(SUM(i.quantity), 0) FROM purchase_items i WHERE i.purchase_id = t.id) AS unidades",
                'estado' => 't.status', 'buscar' => ['t.id', 't.vendor', 't.note'], 'filtros' => ['proveedor' => 't.vendor'], 'fecha' => 't.created_at', 'borrar' => 'fila',
                'orden' => ['fecha' => 't.created_at', 'llega' => "COALESCE(t.expected_on, '9999-12-31')", 'total' => 'total', 'proveedor' => 't.vendor'],
                'campos' => ['proveedor' => ['vendor', 'texto', true, 160], 'llega' => ['expected_on', 'fecha', false], 'nota' => ['note', 'largo', false]],
            ],
        ][$clave] ?? null;
    }

    private function relacionDinero(string $recurso, int $id): ?array {
        return $recurso !== 'compras' ? null : ['lineas' => $this->filas('SELECT i.id, i.variant_id AS variante_id, i.product_id AS prenda_id, i.name AS prenda, i.size AS talla, i.color_name AS color, i.quantity AS cantidad, i.cost AS precio,
            i.quantity * i.cost AS total, (SELECT image_url FROM product_images f WHERE f.product_id = i.product_id ORDER BY sort_order, id LIMIT 1) AS imagen FROM purchase_items i WHERE i.purchase_id = ? ORDER BY i.id', [$id])];
    }

    private function accionDinero(string $clave, int $id, array $fila): ?string {
        return match ($clave) {
            'movimientos/anular' => $this->anularMovimiento($id, $fila),
            'compras/linea' => $this->ponerLinea($id, $fila), 'compras/quitar' => $this->quitarLinea($id, $fila), 'compras/estado' => $this->moverCompra($id, $fila),
            default => null,
        };
    }

    private function anularMovimiento(int $id, array $fila): string {
        $motivo = $this->pedir(['motivo' => ['motivo', 'texto', true, 250]], 'Indica por qué se anula')['motivo'];
        if ($fila['estado'] === 'anulado') $this->error('Ese movimiento ya está anulado', 409);
        if ($this->mesCerrado($fila['dia'])) $this->error('Ese mes ya está cerrado', 409);
        $this->ejecutar('UPDATE ledger_entries SET is_void = 1, void_reason = ? WHERE id = ?', [$motivo, $id]);
        return "vigente > anulado. $motivo";
    }

    private function exigirBorrador(array $fila): void {
        if ($fila['estado'] !== 'borrador') $this->error('Solo se cambia una compra en borrador', 409);
    }

    /** Añade una variante a la compra; si ya estaba, reemplaza su cantidad y su costo. */
    private function ponerLinea(int $id, array $fila): string {
        $this->exigirBorrador($fila);
        $c = $this->pedir(['variante_id' => ['variante', 'ref', true, 'product_variants'], 'cantidad' => ['cantidad', 'entero', true], 'costo' => ['costo', 'decimal', true]], propios: [
            'cantidad' => fn($c) => $c['cantidad'] < 1 || $c['cantidad'] > 10000 ? 'Escribe una cantidad entre 1 y 10000' : null, 'costo' => fn($c) => round($c['costo'], 2) <= 0 ? 'Escribe un costo mayor que 0' : null]);
        $v = $this->una('SELECT v.id, v.product_id, p.name, v.size, v.color_name FROM product_variants v JOIN products p ON p.id = v.product_id WHERE v.id = ?', [$c['variante']]);
        $this->ejecutar('INSERT INTO purchase_items (purchase_id, product_id, variant_id, name, size, color_name, quantity, cost) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE quantity = VALUES(quantity), cost = VALUES(cost)',
            [$id, $v['product_id'], $v['id'], $v['name'], $v['size'], $v['color_name'], $c['cantidad'], $c['costo']]);
        return "{$c['cantidad']} × {$v['name']} ({$v['size']}, {$v['color_name']})";
    }

    private function quitarLinea(int $id, array $fila): string {
        $this->exigirBorrador($fila);
        $linea = $this->una('SELECT id, name FROM purchase_items WHERE id = ? AND purchase_id = ?', [(int)$this->dato('linea_id', 0), $id]) ?? $this->error('Esa línea ya no está en la compra', 404);
        $this->ejecutar('DELETE FROM purchase_items WHERE id = ?', [$linea['id']]);
        return $linea['name'];
    }

    private function moverCompra(int $id, array $fila): string {
        $nuevo = $this->dato('estado');
        if (!in_array($nuevo, self::PASOS_COMPRA[$fila['estado']], true)) $this->error('La compra no puede pasar a ese estado', 409);
        $motivo = $nuevo === 'cancelada' ? $this->pedir(['motivo' => ['motivo', 'texto', true, 250]], 'Indica por qué se cancela')['motivo'] : null;
        if ($nuevo === 'pedida' && !$fila['unidades']) $this->error('Añade al menos una prenda antes de pedirla', 409);
        if ($nuevo === 'recibida') {
            foreach ($this->filas('SELECT variant_id, quantity FROM purchase_items WHERE purchase_id = ? ORDER BY variant_id', [$id]) as $l) $this->moverStock((int)$l['variant_id'], (int)$l['quantity'], 'in', "Compra {$fila['numero']}", null);
        }
        $this->ejecutar('UPDATE purchases SET status = ?, cancel_reason = ?, received_on = ? WHERE id = ?', [$nuevo, $motivo, $nuevo === 'recibida' ? date('Y-m-d') : null, $id]);
        return "{$fila['estado']} > $nuevo" . ($motivo ? ". $motivo" : '');
    }
}
