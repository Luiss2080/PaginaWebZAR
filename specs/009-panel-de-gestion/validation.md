# Validación — Spec 009 (Panel de gestión)

Fecha: 2026-12-25. Entorno: versión compilada, PHP 8, MySQL local y Chrome.

| Qué | Método | Resultado |
|---|---|---|
| Módulos del panel a 1440 px | Navegador automatizado | Sin desborde ni imágenes rotas |
| Ctrl+K, crear y eliminar una marca | Navegador | Cumple |
| El encargado no accede a Equipo | Navegador y API | Cumple |
| Inicio, rebajas, comparar, pago y contacto a 390 px | Navegador | Sin desborde ni imágenes rotas |
| Catálogo sin API | Navegador, con la API cortada | 36 prendas del catálogo local |

```
npm test                  -> 68/68
npm run lint              -> sin avisos
npm run build             -> verde
scripts/pruebas_api.mjs   -> 19/19
scripts/pruebas_panel.mjs -> 24/24
```

## No comprobado
- Compras simultáneas en ZAR con una prueba propia; el orden de bloqueo se corrigió por lectura del código.
- Pago con sesión iniciada a 390 px. Cobros, correo y WhatsApp reales.
