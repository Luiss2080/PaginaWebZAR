# Spec 011 — Operación diaria

## Contexto y objetivo
Comparado módulo por módulo con Primero de Junio, al panel le faltan la caja, el libro contable, los apartados con
abonos, los proveedores y sus compras, los documentos con vencimiento, las incidencias y las reuniones con acta.

## Requisitos funcionales (EARS)
- RF-127: Solo puede haber una caja abierta. MIENTRAS lo esté, las ventas en efectivo, los abonos, las entradas y los retiros cuentan para ese turno.
- RF-128: CUANDO se cierra la caja, EL SISTEMA guarda lo esperado, lo contado y la diferencia. SI hay diferencia, ENTONCES exige una nota. Un turno cerrado no se modifica.
- RF-129: Un gasto pagado desde la caja se registra a la vez como salida de efectivo y como gasto pagado.
- RF-130: Una venta del mostrador se puede apartar con una señal y una fecha límite. Las prendas salen del inventario al apartarse.
- RF-131: Un apartado solo se entrega saldado y entonces pasa a ser un pedido pagado. SI se anula, ENTONCES las prendas vuelven y la señal se devuelve por caja o queda como ingreso.
- RF-132: EL libro reúne ventas cobradas, compras recibidas, gastos pagados y movimientos manuales, y coincide con el balance.
- RF-133: Un movimiento manual no se edita ni se elimina: se anula con motivo.
- RF-134: Los proveedores tienen ficha con sus compras, gastos y documentos.
- RF-135: Una compra pasa de borrador a pedida y a recibida. CUANDO se recibe, EL SISTEMA suma cada variante al inventario.
- RF-136: Los documentos avisan 30 días antes de vencer y se renuevan conservando el historial.
- RF-137: Las incidencias tienen prioridad, responsable, seguimiento y solución; su costo puede cargarse como gasto.
- RF-138: Las reuniones registran temas, asistencia, acuerdos y acta. Cada acuerdo es una tarea. Una reunión realizada no se modifica.
- RF-139: La ficha de cliente admite nota interna y etiqueta; la de una cuenta muestra actividad y tareas, y permite desbloquearla.
- RF-140: La agenda y los avisos incluyen documentos, reuniones, apartados, compras e incidencias.
- RF-141: Informes nuevos: ventas por hora, por día de la semana, gastos por rubro y compras por proveedor.

## Decisiones
- Una compra cuenta en el balance el día en que se recibe.
- Un mes cerrado guarda también sus compras y otros movimientos.

## No funcionales
- Los de las specs 009 y 010: sin dependencias nuevas, migración aditiva e idempotente, archivos de menos de 300 líneas.

## Fuera de alcance
- Sanciones, flota, paraderos y afiliaciones: no corresponden a una tienda de ropa.
- Facturación fiscal y subida de archivos: un documento guarda el enlace a su copia.
