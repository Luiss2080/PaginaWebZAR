# Spec 010 — Gestión del negocio

## Contexto y objetivo
El panel administra ventas y catálogo, pero no el día a día del local: gastos, resultado del mes, trabajo del
equipo ni ventas presenciales. Esta iteración los añade con la misma estructura del sistema Primero de Junio.

## Requisitos funcionales (EARS)
- RF-116: EL PANEL registra gastos con rubro, importe, fecha y proveedor; se marcan como pagados y se repiten al mes siguiente.
- RF-117: EL balance muestra por mes lo cobrado, lo gastado y el resultado, con gráfico, reparto por rubro y descarga.
- RF-118: CUANDO administración cierra un mes terminado, EL SISTEMA guarda sus cifras y bloquea sus gastos hasta que se reabra.
- RF-119: EL PANEL registra tareas con responsable, prioridad, vencimiento y estado.
- RF-120: Los comunicados internos aparecen en el inicio; los fijados van primero.
- RF-121: EL tablero muestra pedidos y tareas por etapa y solo permite los pasos válidos, arrastrando o con botón.
- RF-122: LA agenda reúne por mes tareas, gastos, cupones y anuncios.
- RF-123: CUANDO se vende en el mostrador, EL SERVIDOR calcula el total, descuenta la variante y deja un recibo imprimible.
- RF-124: Administración decide qué ve y qué cambia el rol encargado; EL SERVIDOR lo aplica en cada petición.
- RF-125: EL centro de avisos agrupa lo que espera respuesta con acceso a cada registro.
- RF-126: EL inicio muestra el avance de la meta mensual, las próximas tareas y los comunicados.

## Decisiones
- `orders.user_id` admite vacío: una venta presencial no tiene cuenta. El nombre opcional va en `orders.counter_name`.
- Balance, permisos, equipo, auditoría y ajustes son solo de administración.

## No funcionales
- Sin dependencias nuevas; migración aditiva e idempotente; archivos de menos de 300 líneas; importes calculados en el servidor.

## Fuera de alcance
- Facturación fiscal, caja con arqueo y cobros reales con tarjeta.
