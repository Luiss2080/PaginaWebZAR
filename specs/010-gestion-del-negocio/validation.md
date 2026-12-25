# Validación — Spec 010

Fecha: 2026-12-25. Entorno: versión compilada, PHP y MySQL locales, Chrome.

| Qué | Método | Resultado |
|---|---|---|
| Venta en mostrador por talla y color, con cambio y recibo | Navegador, 1440 px | Cumple |
| Tarea arrastrada de etapa y movida con su botón | Navegador, 1440 px | Cumple |
| Permiso retirado al encargado y devuelto | Navegador y API | Cumple |
| Tarea nueva desde un día de la agenda | Navegador | La fecha llega cargada |
| Inicio, mostrador, tablero, agenda, balance y permisos | Navegador, 1440 y 390 px | Sin desborde ni errores de consola |
| Gastos, cierres, tareas, comunicados, mostrador, permisos y meta | `node scripts/pruebas_panel.mjs` | 31/31 |

## No comprobado
- Impresión del recibo en papel.
