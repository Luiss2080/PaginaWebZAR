# Validación — Spec 007 (Transformación editorial)

Fecha: 2026-12-24. Entorno: `npm run dev` con el catálogo local, Chrome.

| Qué | Método | Resultado |
|---|---|---|
| Portada, catálogo, ficha, lookbook, tallas y envíos a 1440 y 390 px | Navegador automatizado | Sin desborde, sin imágenes rotas, un solo título principal, sin errores de consola |
| Añadir sin talla avisa; con talla abre el carrito | Navegador | Cumple |
| Registro, pago y pedido visible en «Mis pedidos» | Navegador | Cumple |
| Búsqueda sin tildes (`pantalon`) y filtro por prenda | Navegador | Cumple (4 resultados; de 13 a 4) |
| Buscador de talla con 90/72/98 cm | Navegador | Talla M, equivalente a la 38 |

```
npm test      -> 48/48
npm run lint  -> sin avisos
npm run build -> verde
```

## No comprobado
- `npm run test:api`: necesita PHP con la base `multishop_db`.

## Antes de publicar
- Reemplazar el correo de ejemplo `hola@zar.example` en `frontend/src/datos/tienda.js`.
