<?php
/** Gastos, tareas y comunicados: sus definiciones y sus acciones. */
trait PanelGestion {

    private const RUBROS = ['alquiler', 'sueldos', 'servicios', 'publicidad', 'transporte', 'insumos', 'impuestos', 'otros'];
    private const ESTADOS_TAREA = ['pendiente', 'en_curso', 'hecha'];

    private static function gestion(string $clave): ?array {
        return [
            'gastos' => [
                'tabla' => 'expenses', 'nombre' => 'gasto', 'desde' => 'expenses t', 'autor' => true,
                'select' => 't.id, t.concept AS concepto, t.category AS rubro, t.amount AS importe, t.due_on AS dia, t.is_paid AS pagado, t.vendor AS proveedor, t.note AS nota, t.user_name AS persona, t.created_at AS fecha',
                'estado' => "CASE WHEN t.is_paid = 1 THEN 'pagado' WHEN t.due_on < CURDATE() THEN 'vencido' ELSE 'por_pagar' END",
                'buscar' => ['t.concept', 't.vendor', 't.note'], 'filtros' => ['rubro' => 't.category', 'proveedor' => 't.vendor'], 'fecha' => 't.due_on',
                'orden' => ['dia' => 't.due_on', 'importe' => 't.amount', 'concepto' => 't.concept'], 'borrar' => 'fila',
                'campos' => ['concepto' => ['concept', 'texto', true, 160], 'rubro' => ['category', 'lista', true, self::RUBROS], 'importe' => ['amount', 'decimal', true],
                    'dia' => ['due_on', 'fecha', true], 'proveedor' => ['vendor', 'texto', false, 160], 'pagado' => ['is_paid', 'si', false], 'nota' => ['note', 'largo', false]],
            ],
            'tareas' => [
                'tabla' => 'tasks', 'nombre' => 'tarea', 'desde' => 'tasks t LEFT JOIN users u ON u.id = t.assignee_id', 'autor' => true,
                'select' => "t.id, t.title AS titulo, t.detail AS detalle, t.priority AS prioridad, t.due_on AS vence, t.assignee_id AS responsable_id,
                    TRIM(CONCAT(u.first_name, ' ', u.last_name)) AS responsable, t.user_name AS persona, t.created_at AS fecha",
                'estado' => 't.status', 'buscar' => ['t.title', 't.detail', 'u.first_name', 'u.last_name'],
                'filtros' => ['prioridad' => 't.priority', 'responsable' => 't.assignee_id'], 'fecha' => 't.due_on',
                'orden' => ['vence' => "COALESCE(t.due_on, '9999-12-31')", 'titulo' => 't.title', 'fecha' => 't.created_at'], 'borrar' => 'fila',
                'campos' => ['titulo' => ['title', 'texto', true, 160], 'prioridad' => ['priority', 'lista', true, ['alta', 'media', 'baja']], 'vence' => ['due_on', 'fecha', false],
                    'responsable_id' => ['assignee_id', 'entero', false], 'detalle' => ['detail', 'largo', false]],
            ],
            'comunicados' => [
                'tabla' => 'notices', 'nombre' => 'comunicado', 'desde' => 'notices t', 'autor' => true,
                'select' => 't.id, t.title AS titulo, t.body AS texto, t.is_pinned AS fijado, t.user_name AS persona, t.created_at AS fecha',
                'estado' => "IF(t.is_pinned, 'fijado', 'publicado')", 'buscar' => ['t.title', 't.body', 't.user_name'], 'filtros' => [], 'fecha' => 't.created_at',
                'orden' => ['fecha' => 't.created_at', 'titulo' => 't.title'], 'borrar' => 'fila',
                'campos' => ['titulo' => ['title', 'texto', true, 160], 'texto' => ['body', 'largo', true], 'fijado' => ['is_pinned', 'si', false]],
            ],
        ][$clave] ?? null;
    }

    /** Un mes cerrado no admite cambios en sus gastos. */
    private function protegerMes(string $recurso, array $fila): void {
        if ($recurso === 'gastos' && $this->mesCerrado($fila['dia'])) $this->error('Ese mes ya está cerrado', 409);
    }

    private function mesCerrado(string $dia): bool {
        return (bool)$this->valor('SELECT month FROM monthly_closings WHERE month = ?', [substr($dia, 0, 7)]);
    }

    private function reglasGestion(string $recurso, array $c): array {
        $e = [];
        if ($recurso === 'gastos') {
            if (isset($c['amount']) && $c['amount'] <= 0) $e['importe'] = 'Escribe un importe mayor que 0';
            if (isset($c['due_on']) && $this->mesCerrado($c['due_on'])) $e['dia'] = 'Ese mes ya está cerrado';
        }
        if ($recurso === 'tareas' && !empty($c['assignee_id']) && !$this->valor("SELECT id FROM users WHERE id = ? AND role <> 'customer' AND is_active = 1", [$c['assignee_id']])) {
            $e['responsable_id'] = 'Elige a alguien del equipo';
        }
        return $e;
    }

    private function pagarGasto(int $id, array $fila): string {
        $this->protegerMes('gastos', $fila);
        if ($fila['pagado']) $this->error('Ese gasto ya está pagado', 409);
        $this->ejecutar('UPDATE expenses SET is_paid = 1 WHERE id = ?', [$id]);
        return 'por_pagar > pagado';
    }

    private function repetirGasto(array $fila): string {
        $dia = self::unMesDespues($fila['dia']);
        if ($this->valor('SELECT id FROM expenses WHERE concept = ? AND due_on = ?', [$fila['concepto'], $dia])) $this->error("Ya está cargado para el $dia", 409);
        $this->ejecutar('INSERT INTO expenses (concept, category, amount, due_on, vendor, note, user_name) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [$fila['concepto'], $fila['rubro'], $fila['importe'], $dia, $fila['proveedor'], $fila['nota'], $this->yo['nombre']]);
        return "Cargado para el $dia";
    }

    /** Mismo día del mes siguiente; si no existe, el último de ese mes. */
    private static function unMesDespues(string $dia): string {
        $siguiente = date('Y-m', strtotime(substr($dia, 0, 7) . '-01 +1 month'));
        return $siguiente . '-' . min(substr($dia, 8, 2), date('t', strtotime("$siguiente-01")));
    }

    private function moverTarea(int $id, string $actual): string {
        $nuevo = $this->dato('estado');
        if (!in_array($nuevo, self::ESTADOS_TAREA, true) || $nuevo === $actual) $this->error('Estado no válido', 422);
        $this->ejecutar('UPDATE tasks SET status = ? WHERE id = ?', [$nuevo, $id]);
        return "$actual > $nuevo";
    }
}
