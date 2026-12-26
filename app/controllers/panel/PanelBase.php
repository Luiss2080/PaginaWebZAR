<?php
/** Utilidades comunes del panel: base de datos, respuestas, validación y auditoría. */
abstract class PanelBase {

    protected PDO $db;
    protected array $cuerpo;
    protected ?array $yo = null;

    public function __construct(PDO $db, array $cuerpo) {
        $this->db = $db;
        $this->cuerpo = $cuerpo;
        self::mismaHora($db);
    }

    /** PHP usa la hora de la base: si no, «hoy» cambiaría de día antes en uno que en otro. */
    public static function mismaHora(PDO $db): void {
        $horas = (float)$db->query('SELECT TIMESTAMPDIFF(MINUTE, UTC_TIMESTAMP(), NOW()) / 60')->fetchColumn();
        if ($horas === round($horas)) date_default_timezone_set('Etc/GMT' . sprintf('%+d', -$horas));
    }

    protected function filas(string $sql, array $parametros = []): array {
        $consulta = $this->db->prepare($sql);
        $consulta->execute($parametros);
        return array_map([$this, 'numeros'], $consulta->fetchAll());
    }

    protected function una(string $sql, array $parametros = []): ?array {
        return $this->filas($sql, $parametros)[0] ?? null;
    }

    protected function valor(string $sql, array $parametros = []) {
        $consulta = $this->db->prepare($sql);
        $consulta->execute($parametros);
        return $consulta->fetchColumn();
    }

    protected function ejecutar(string $sql, array $parametros = []): int {
        $consulta = $this->db->prepare($sql);
        $consulta->execute($parametros);
        return $consulta->rowCount();
    }

    /** MySQL entrega los decimales como texto: se convierten para que el panel pueda sumarlos. */
    private function numeros(array $fila): array {
        foreach ($fila as $clave => $valor) {
            if (is_string($valor) && preg_match('/^(total|precio|precio_oferta|importe|costo|valor|minimo|gratis_desde|gastado|subtotal|envio|descuento|unidades|prendas|stock|fondo|ventas|abonos|entradas|retiros|esperado|contado|diferencia|abonado|saldo|pagado|debe)$/', $clave) && is_numeric($valor)) {
                $fila[$clave] = $valor + 0;
            }
        }
        return $fila;
    }

    public function responder($datos, int $codigo = 200): never {
        http_response_code($codigo);
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
        echo json_encode($datos, JSON_UNESCAPED_UNICODE);
        exit;
    }

    protected function error(string $mensaje, int $codigo = 400, array $campos = []): never {
        $this->responder(['error' => $mensaje, 'campos' => (object)$campos], $codigo);
    }

    protected function dato(string $clave, $defecto = '') {
        $valor = $this->cuerpo[$clave] ?? $defecto;
        return is_string($valor) ? trim($valor) : $valor;
    }

    protected function auditar(string $accion, string $entidad, ?int $id, string $detalle = ''): void {
        $this->ejecutar(
            'INSERT INTO audit_log (user_id, user_name, action, entity, entity_id, detail) VALUES (?, ?, ?, ?, ?, ?)',
            [$this->yo['id'] ?? null, $this->yo['nombre'] ?? 'Sistema', $accion, $entidad, $id, mb_substr($detalle, 0, 500)]
        );
    }

    /** Rango de fechas pedido, con los últimos 30 días por defecto. */
    protected function rango(): array {
        $dia = fn($v) => is_string($v) && preg_match('/^\d{4}-\d{2}-\d{2}$/', $v) ? $v : null;
        $hasta = $dia($_GET['hasta'] ?? null) ?? date('Y-m-d');
        $desde = $dia($_GET['desde'] ?? null) ?? date('Y-m-d', strtotime($hasta . ' -29 days'));
        return $desde <= $hasta ? [$desde, $hasta] : [$hasta, $desde];
    }
}
