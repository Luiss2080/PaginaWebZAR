# Validación — Spec 011

Fecha: 2026-12-26. Entorno: versión compilada, PHP y MySQL locales, Chrome.

| Qué | Método | Resultado |
|---|---|---|
| Caja: abrir, mover, gasto, arqueo con diferencia y cierre | Navegador y `pruebas_panel.mjs` | Cumple |
| Apartado: señal, abono, entrega, anulación con y sin devolución | Navegador (sin la entrega) y `pruebas_panel.mjs` | Cumple; las existencias vuelven a su número |
| Compra: borrador, pedida y recibida en el inventario | Navegador y `pruebas_panel.mjs` | Cumple |
| Libro igual al resultado del balance | `pruebas_panel.mjs` | Cumple |
| Movimiento, proveedor, documento, incidencia y reunión con acta | Navegador y `pruebas_panel.mjs` | Cumple |
| Nota y etiqueta de cliente, desbloqueo de una cuenta | Navegador (sin el desbloqueo) y `pruebas_panel.mjs` | Cumple |
| 48 pantallas del panel | Navegador, 1440 y 390 px | Sin desborde ni errores de consola |
| Panel y API de la tienda | `pruebas_panel.mjs` y `pruebas_api.mjs` | 43/43 y 19/19 |
| Interfaz | `npm test`, `npm run lint` y `npm run build` | 71/71, sin avisos, compila |

Se corrigió que PHP y la base usaran horas distintas: por la noche «hoy» no era el mismo día en ambos.

## No comprobado
- Impresión de recibos en papel ni mensajes de WhatsApp reales.
