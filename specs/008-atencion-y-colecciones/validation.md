# Validación — Spec 008 (Atención y colecciones)

Fecha: 2026-12-24. Entorno: `npm run dev` con el catálogo local, Chrome.

| Qué | Método | Resultado |
|---|---|---|
| Páginas nuevas a 1440 y 390 px | Navegador automatizado | Sin desborde, sin imágenes rotas, un solo título principal, sin errores de consola |
| Asistente: prenda, envío y consulta sin sentido | Navegador, 1440 y 390 | Responde con prendas y precio; si no entiende ofrece WhatsApp |
| WhatsApp: tema, edición y enlace | Navegador, con la apertura sustituida | Número y texto correctos |
| Maleta: avisa si falta talla y añade todas las prendas | Navegador | 9 de 9 en el carrito |
| Cuenta: guarda la talla y abre el catálogo filtrado | Navegador | Cumple |

```
npm test      -> 59/59
npm run lint  -> sin avisos
npm run build -> verde
```

## No comprobado
- Envío real de un mensaje por WhatsApp.
- `npm run test:api`: necesita PHP con la base `multishop_db`.
