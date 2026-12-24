import { TIENDA } from './tienda';
import { COSTO_ENVIO, formatearPrecio, MINIMO_ENVIO_GRATIS } from '../utils/formato';

/** Contenido de las páginas de ayuda. `herramienta` indica qué pieza interactiva la acompaña. */
export const PAGINAS_AYUDA = {
  envios: {
    titulo: 'Envíos',
    entrada: 'Cuánto cuesta, cuánto tarda y qué pasa mientras llega.',
    herramienta: 'envio',
    apartados: [
      ['Preparación', 'Entre 24 y 48 horas laborables desde que confirmas el pedido.'],
      ['Entrega', 'De 2 a 5 días laborables después de prepararlo, en la dirección que indiques.'],
      ['Costo', `Gratis desde ${formatearPrecio(MINIMO_ENVIO_GRATIS)}. Por debajo de ese importe, ${formatearPrecio(COSTO_ENVIO)}.`],
      ['Estado', 'Lo consultas en Mis pedidos: pendiente, en proceso, enviado o entregado.'],
    ],
  },
  devoluciones: {
    titulo: 'Devoluciones',
    entrada: `Tienes ${TIENDA.diasDevolucion} días desde que recibes el pedido.`,
    herramienta: 'devolucion',
    apartados: [
      ['Condiciones', 'La prenda sin usar, con sus etiquetas y, si puede ser, en su embalaje.'],
      ['Primera devolución', 'Es gratuita en cada pedido. Agrupa las prendas que quieras devolver.'],
      ['Cómo pedirla', 'Escríbenos con el número de pedido y te decimos cómo enviarla.'],
      ['Reembolso', 'En el mismo método de pago, en un máximo de 14 días.'],
    ],
  },
  tallas: {
    titulo: 'Tu talla',
    entrada: 'Una cinta métrica, tres medidas y listo.',
    herramienta: 'talla',
    apartados: [
      ['Entre dos tallas', 'Elige la mayor si te gusta la ropa suelta; la menor, si va por debajo de otra.'],
      ['Ropa ya amplia', 'Si la descripción dice “amplio”, el patrón ya tiene holgura: pide la tuya.'],
      ['Niños', 'Guíate por la estatura antes que por la edad.'],
      ['Mide sobre la piel', 'O sobre ropa fina, sin apretar la cinta.'],
    ],
  },
  contacto: {
    titulo: 'Contacto',
    entrada: `Respondemos ${TIENDA.horario.charAt(0).toLowerCase()}${TIENDA.horario.slice(1)}.`,
    herramienta: 'contacto',
    apartados: [
      ['Sobre un pedido', 'Incluye el número, lo encuentras en Mis pedidos.'],
      ['Sobre una talla', 'Dinos tu estatura, la prenda y cómo te gusta llevarla.'],
      ['Sobre un defecto', 'Adjunta una foto de la prenda y otra de la etiqueta.'],
    ],
  },
  terminos: {
    titulo: 'Términos',
    entrada: 'Qué es este sitio y qué no.',
    apartados: [
      ['Demostración', 'Este sitio es una demostración técnica con fines educativos. No se procesan pagos reales ni se envían pedidos.'],
      ['Precios', 'Los precios y la disponibilidad son orientativos y pueden cambiar sin aviso.'],
      ['Fotografías', 'Las imágenes proceden de Unsplash y muestran prendas parecidas a las descritas.'],
      ['Uso', 'Al usar el sitio aceptas estas condiciones.'],
    ],
  },
  privacidad: {
    titulo: 'Privacidad',
    entrada: 'Qué guardamos y dónde.',
    apartados: [
      ['En tu navegador', 'El carrito, los favoritos y la sesión se guardan en el almacenamiento local de tu navegador. Puedes borrarlos cuando quieras.'],
      ['Con el servidor activo', 'La cuenta, el carrito y los pedidos se guardan en la base de datos de la tienda, con la contraseña cifrada.'],
      ['Terceros', 'No compartimos tus datos. Las fotografías y las tipografías se cargan desde Unsplash y Google Fonts.'],
    ],
  },
};
