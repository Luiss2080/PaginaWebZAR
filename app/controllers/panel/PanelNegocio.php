<?php
/** Balance, cierres de mes, agenda y lo que el inicio muestra además de las ventas. */
trait PanelNegocio {

    private const ES_MES = '/^\d{4}-(0[1-9]|1[0-2])$/';

    private function balance(?string $pedido): array {
        $actual = (int)date('Y');
        $anio = ctype_digit((string)$pedido) && $pedido >= 2020 && $pedido <= $actual ? (int)$pedido : $actual;
        $rango = ["$anio-01-01", ($anio + 1) . '-01-01'];
        $porMes = fn($sql) => array_column($this->filas($sql, $rango), 'total', 'mes');
        $ventas = $porMes("SELECT DATE_FORMAT(created_at, '%Y-%m') AS mes, SUM(total_amount) AS total FROM orders
            WHERE payment_status = 'paid' AND status <> 'cancelled' AND created_at >= ? AND created_at < ? GROUP BY 1");
        $gastos = $porMes("SELECT DATE_FORMAT(due_on, '%Y-%m') AS mes, SUM(amount) AS total FROM expenses WHERE is_paid = 1 AND due_on >= ? AND due_on < ? GROUP BY 1");
        $compras = $porMes("SELECT DATE_FORMAT(p.received_on, '%Y-%m') AS mes, SUM(i.quantity * i.cost) AS total FROM purchases p JOIN purchase_items i ON i.purchase_id = p.id
            WHERE p.status = 'recibida' AND p.received_on >= ? AND p.received_on < ? GROUP BY 1");
        $otros = $porMes("SELECT DATE_FORMAT(entry_on, '%Y-%m') AS mes, SUM(IF(type = 'ingreso', amount, -amount)) AS total FROM ledger_entries WHERE is_void = 0 AND entry_on >= ? AND entry_on < ? GROUP BY 1");
        $cierres = array_column($this->filas('SELECT month, sales, purchases, expenses, other, user_name FROM monthly_closings WHERE month LIKE ?', ["$anio-%"]), null, 'month');
        $meses = array_map(function ($n) use ($anio, $ventas, $compras, $gastos, $otros, $cierres) {
            $mes = sprintf('%d-%02d', $anio, $n);
            $cierre = $cierres[$mes] ?? null;
            // Un mes cerrado muestra lo que se guardó al cerrarlo.
            $entra = (float)($cierre['sales'] ?? $ventas[$mes] ?? 0);
            $sale = (float)($cierre['expenses'] ?? $gastos[$mes] ?? 0);
            $compra = (float)($cierre['purchases'] ?? $compras[$mes] ?? 0);
            $otro = (float)($cierre['other'] ?? $otros[$mes] ?? 0);
            return ['mes' => $mes, 'ventas' => $entra, 'compras' => $compra, 'gastos' => $sale, 'otros' => $otro, 'resultado' => round($entra - $compra - $sale + $otro, 2),
                'cerrado' => $cierre !== null, 'cerrado_por' => $cierre['user_name'] ?? null, 'cerrable' => $cierre === null && $mes < date('Y-m')];
        }, range(1, 12));
        $rubros = $this->filas('SELECT category AS nombre, SUM(amount) AS importe FROM expenses WHERE is_paid = 1 AND due_on >= ? AND due_on < ? GROUP BY 1 ORDER BY 2 DESC', $rango);
        return ['anio' => $anio, 'actual' => $actual, 'hoy' => date('Y-m'), 'meses' => $meses, 'rubros' => $rubros];
    }

    /** Cierra o reabre un mes y devuelve el balance de ese año ya al día. */
    private function cambiarCierre(): never {
        $mes = (string)$this->dato('mes');
        $reabrir = !empty($this->cuerpo['reabrir']);
        if (!preg_match(self::ES_MES, $mes) || $mes >= date('Y-m') || $mes < '2020-01') $this->error('Solo se cierra un mes terminado', 422);
        $anio = substr($mes, 0, 4);
        $fila = $this->balance($anio)['meses'][(int)substr($mes, 5) - 1];
        if ($fila['cerrado'] !== $reabrir) $this->error($reabrir ? 'Ese mes no está cerrado' : 'Ese mes ya está cerrado', 409);
        if ($reabrir) $this->ejecutar('DELETE FROM monthly_closings WHERE month = ?', [$mes]);
        else $this->ejecutar('INSERT INTO monthly_closings (month, sales, purchases, expenses, other, user_name) VALUES (?, ?, ?, ?, ?, ?)', [$mes, $fila['ventas'], $fila['compras'], $fila['gastos'], $fila['otros'], $this->yo['nombre']]);
        $this->auditar($reabrir ? 'reabrir' : 'cerrar', 'balance', null, $mes);
        $this->responder($this->balance($anio));
    }

    private function agenda(): array {
        $mes = preg_match(self::ES_MES, (string)($_GET['mes'] ?? '')) ? $_GET['mes'] : date('Y-m');
        $vigencia = fn($tabla, $texto, $columna, $verbo) => "SELECT id, $columna AS dia, CONCAT('$verbo ', $texto) AS titulo, '' AS estado FROM $tabla WHERE is_active = 1 AND $columna";
        $fuentes = [
            'tareas' => ['SELECT id, due_on AS dia, title AS titulo, status AS estado FROM tasks WHERE due_on'],
            'gastos' => ["SELECT id, due_on AS dia, concept AS titulo, IF(is_paid, 'pagado', IF(due_on < CURDATE(), 'vencido', 'por_pagar')) AS estado FROM expenses WHERE due_on"],
            'reuniones' => ["SELECT id, held_on AS dia, CONCAT(held_at, ' ', title) AS titulo, status AS estado FROM meetings WHERE held_on"],
            'documentos' => ["SELECT id, due_on AS dia, CONCAT('Vence ', title) AS titulo, '' AS estado FROM documents WHERE due_on"],
            'apartados' => ["SELECT id, due_on AS dia, CONCAT('Límite de ', customer) AS titulo, '' AS estado FROM layaways WHERE status = 'activo' AND due_on"],
            'compras' => ["SELECT id, expected_on AS dia, CONCAT('Llega de ', vendor) AS titulo, '' AS estado FROM purchases WHERE status = 'pedida' AND expected_on"],
            'cupones' => [$vigencia('coupons', 'code', 'starts_at', 'Empieza'), $vigencia('coupons', 'code', 'ends_at', 'Termina')],
            'anuncios' => [$vigencia('announcements', 'text', 'starts_at', 'Empieza'), $vigencia('announcements', 'text', 'ends_at', 'Termina')],
        ];
        $eventos = [];
        foreach ($fuentes as $modulo => $consultas) {
            if (!$this->puedeVer($modulo)) continue;
            foreach ($consultas as $sql) {
                foreach ($this->filas("$sql BETWEEN ? AND LAST_DAY(?)", ["$mes-01", "$mes-01"]) as $fila) $eventos[] = $fila + ['modulo' => $modulo];
            }
        }
        usort($eventos, fn($a, $b) => $a['dia'] <=> $b['dia']);
        return ['mes' => $mes, 'hoy' => date('Y-m-d'), 'eventos' => $eventos];
    }

    private function delDia(): array {
        return [
            'hoy' => date('Y-m-d'),
            'meta' => (float)$this->valor("SELECT value FROM settings WHERE name = 'meta_mensual'"),
            'vendido' => (float)$this->valor("SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE status <> 'cancelled' AND created_at >= ?", [date('Y-m-01')]),
            'tareas' => $this->puedeVer('tareas') ? $this->filas("SELECT id, title AS titulo, priority AS prioridad, due_on AS vence FROM tasks
                WHERE status <> 'hecha' ORDER BY COALESCE(due_on, '9999-12-31'), id LIMIT 5") : [],
            'comunicados' => $this->puedeVer('comunicados') ? $this->filas('SELECT id, title AS titulo, body AS texto, user_name AS persona, created_at AS fecha
                FROM notices ORDER BY is_pinned DESC, id DESC LIMIT 2') : [],
            'caja' => $this->puedeVer('caja') ? $this->cajaAbierta() : null,
            'reunion' => $this->puedeVer('reuniones') ? $this->una("SELECT id, title AS titulo, held_on AS dia, held_at AS hora, place AS lugar FROM meetings WHERE status = 'programada' AND held_on >= CURDATE() ORDER BY held_on, held_at LIMIT 1") : null,
        ];
    }
}
