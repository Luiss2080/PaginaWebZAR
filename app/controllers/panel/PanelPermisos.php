<?php
/** Permisos del rol encargado. Lo que no tiene una fila en `role_permissions` está permitido. */
trait PanelPermisos {

    private const CON_PERMISO = ['informes', 'agenda', 'mostrador', 'pedidos', 'devoluciones', 'zonas', 'prendas', 'inventario', 'categorias', 'marcas',
        'clientes', 'resenas', 'mensajes', 'suscriptores', 'cupones', 'anuncios', 'gastos', 'tareas', 'comunicados',
        'caja', 'apartados', 'libro', 'movimientos', 'compras', 'proveedores', 'documentos', 'incidencias', 'reuniones'];

    private function permisos(): array {
        $puestos = array_column($this->filas('SELECT module, can_view, can_edit FROM role_permissions'), null, 'module');
        return array_map(fn($m) => ['modulo' => $m, 'ver' => (bool)($puestos[$m]['can_view'] ?? 1), 'editar' => (bool)($puestos[$m]['can_edit'] ?? 1)], self::CON_PERMISO);
    }

    /** Listas que el panel usa para el menú; administración no tiene límites. */
    private function limites(string $rol): array {
        $negados = fn($clave) => $rol === 'admin' ? [] : array_values(array_column(array_filter($this->permisos(), fn($p) => !$p[$clave]), 'modulo'));
        return ['sin_ver' => $negados('ver'), 'sin_editar' => $negados('editar')];
    }

    private function puedeVer(string $clave): bool {
        return !in_array($clave, $this->yo['sin_ver'], true);
    }

    private function exigirPermiso(string $clave, bool $escribe): void {
        if (!$this->puedeVer($clave)) $this->error('Tu rol no tiene acceso a esta sección', 403);
        if ($escribe && in_array($clave, $this->yo['sin_editar'], true)) $this->error('Tu rol puede ver esta sección, pero no cambiarla', 403);
    }

    private function guardarPermisos(): never {
        $pedidos = is_array($this->cuerpo['permisos'] ?? null) ? $this->cuerpo['permisos'] : [];
        $validos = array_filter($pedidos, fn($p) => is_array($p) && in_array($p['modulo'] ?? null, self::CON_PERMISO, true));
        if (!$validos) $this->error('No hay permisos para guardar', 422);
        $this->db->beginTransaction();
        foreach ($validos as $p) {
            $ver = !empty($p['ver']) ? 1 : 0;
            $this->ejecutar('INSERT INTO role_permissions (module, can_view, can_edit) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE can_view = VALUES(can_view), can_edit = VALUES(can_edit)',
                [$p['modulo'], $ver, $ver && !empty($p['editar']) ? 1 : 0]);
        }
        $this->auditar('editar', 'permisos', null, 'Permisos del rol encargado');
        $this->db->commit();
        $this->responder($this->permisos());
    }
}
