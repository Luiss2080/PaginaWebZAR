import { TIENDA } from './tienda.js';
import { COSTO_ENVIO, formatearPrecio, MINIMO_ENVIO_GRATIS } from '../utils/formato.js';

export const NOMBRE_ASISTENTE = 'Vera';

export const SALUDO = {
  texto: `Hola, soy ${NOMBRE_ASISTENTE}. Puedo buscarte una prenda, ayudarte con la talla o contarte cómo va el envío. ¿Qué necesitas?`,
  opciones: ['Buscar una prenda', 'Ver novedades', 'Prendas rebajadas', 'Mi talla', 'Envíos', 'Devoluciones'],
};

/** Temas con respuesta fija. Los importes y plazos salen de la configuración de la tienda. */
export const TEMAS = [
  {
    id: 'devolucion',
    claves: ['devol', 'devuelv', 'cambio', 'cambiar', 'reembolso'],
    texto: `Tienes ${TIENDA.diasDevolucion} días desde que recibes el pedido. La prenda debe volver sin usar y con sus etiquetas; la primera devolución es gratuita.`,
    enlaces: [['/pagina/devoluciones', 'Calcular mi plazo']],
    opciones: ['Mi talla', 'Hablar con una persona'],
  },
  {
    id: 'envio',
    claves: ['envio', 'entrega', 'tarda', 'llega', 'reparto', 'enviar'],
    texto: `El envío es gratis desde ${formatearPrecio(MINIMO_ENVIO_GRATIS)}; por debajo cuesta ${formatearPrecio(COSTO_ENVIO)}. Preparamos en 24 a 48 horas laborables y llega de 2 a 5 días después.`,
    enlaces: [['/pagina/envios', 'Calcular mi envío']],
    opciones: ['Mis pedidos', 'Devoluciones'],
  },
  {
    id: 'pedido',
    claves: ['pedido', 'seguimiento', 'mi compra'],
    texto: 'El estado de cada compra está en Mis pedidos: pendiente, en proceso, enviado o entregado.',
    enlaces: [['/pedidos', 'Ver mis pedidos']],
    opciones: ['Envíos', 'Hablar con una persona'],
  },
  {
    id: 'cuidado',
    claves: ['lavar', 'lavado', 'mancha', 'cuidar', 'cuidado', 'planch', 'encog'],
    texto: 'Depende del tejido. Elige el tuyo y el problema, y te decimos qué hacer.',
    enlaces: [['/cuidados', 'Cuidar una prenda']],
  },
  {
    id: 'maleta',
    claves: ['maleta', 'viaje', 'viajo', 'equipaje'],
    texto: 'Dime los días y el clima y te preparo una maleta con prendas que combinan entre sí.',
    enlaces: [['/maleta', 'Preparar la maleta']],
  },
  {
    id: 'talla',
    claves: ['talla', 'medida', 'me queda', 'numero'],
    texto: 'Con tres medidas en centímetros te decimos la talla. Si estás entre dos, la mayor queda más suelta.',
    enlaces: [['/pagina/tallas', 'Encontrar mi talla']],
    opciones: ['Devoluciones'],
  },
  {
    id: 'pago',
    claves: ['pago', 'pagar', 'tarjeta', 'cobr'],
    texto: 'Esta es una tienda de demostración: el pago es simulado y no se cobra nada.',
    enlaces: [['/pagina/terminos', 'Leer las condiciones']],
  },
  {
    id: 'cuenta',
    claves: ['cuenta', 'registr', 'contrasena', 'sesion'],
    texto: 'Con una cuenta guardas tu talla y consultas tus pedidos.',
    enlaces: [['/cuenta', 'Ir a mi cuenta']],
  },
  {
    id: 'persona',
    claves: ['persona', 'humano', 'whatsapp', 'contacto', 'telefono', 'hablar', 'reclam', 'queja'],
    texto: 'Claro, seguimos por WhatsApp. El mensaje se abre escrito y lo envías tú.',
    whatsapp: 'Hola, necesito ayuda con ZAR: ',
  },
  {
    id: 'nosotros',
    claves: ['quienes sois', 'quienes son', 'sobre zar', 'nosotros'],
    texto: 'ZAR es una tienda de pocas piezas pensadas para combinar entre sí.',
    enlaces: [['/nosotros', 'Conocer ZAR'], ['/colecciones', 'Ver colecciones']],
  },
];
