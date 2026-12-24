import { TEMAS } from '../datos/asistente.js';
import { formatearPrecio } from './formato.js';
import { normalizar } from './texto.js';

// Reglas para consultas cortas. No hay red ni estado: el catálogo llega como argumento.

const TIPOS = [
  [['camiseta'], ['camiseta']],
  [['camisa', 'blusa'], ['camisa ', 'blusa']],
  [['vestido'], ['vestido']],
  [['falda'], ['falda']],
  [['vaquero', 'jean', 'denim'], ['vaquer']],
  [['pantalon'], ['pantalon']],
  [['abrigo', 'gabardina'], ['abrigo', 'impermeable', 'cazadora']],
  [['cazadora', 'chaqueta', 'bomber'], ['cazadora']],
  [['americana', 'blazer', 'traje'], ['americana']],
  [['jersey', 'punto', 'sueter'], ['jersey', 'poncho', 'cardigan']],
  [['sudadera', 'capucha'], ['sudadera']],
  [['bolso', 'mochila'], ['bolso', 'mochila']],
  [['zapato', 'tacon', 'calzado'], ['zapato']],
  [['reloj'], ['reloj']],
  [['cartera'], ['cartera']],
];
const CATEGORIAS = [
  [/\b(mujer|ella|madre|novia|amiga|hermana)\b/, 'mujer'],
  [/\b(hombre|padre|novio|amigo|hermano)\b|para el\b/, 'hombre'],
  [/\b(nin[oa]s?|hij[oa]s?|bebes?|peques?)\b/, 'ninos'],
  [/\b(accesorios?|complementos?)\b/, 'accesorios'],
];
const COLORES = ['negro', 'blanco', 'azul', 'rojo', 'gris', 'crudo', 'camel', 'verde', 'rosa', 'marron', 'naranja', 'amarillo', 'burdeos'];
const contiene = (texto, claves) => claves.some((clave) => texto.includes(clave));

/** "vestido rojo por menos de 60" → { palabras, categoria, color, maximo, rebajadas, novedades }. */
export function leerCriterios(texto) {
  const t = `${normalizar(texto)} `;
  const limite = t.match(/(?:hasta|menos de|maximo|por)\s*(\d{1,4})/) ?? t.match(/(\d{1,4})\s*(?:€|euros?)/);
  return {
    palabras: TIPOS.find(([dichas]) => contiene(t, dichas))?.[1] ?? [],
    categoria: CATEGORIAS.find(([regla]) => regla.test(t))?.[1],
    color: COLORES.find((c) => new RegExp(`\\b${c.replace(/o$/, '[oa]')}s?\\b`).test(t)),
    maximo: limite ? Number(limite[1]) : undefined,
    rebajadas: /rebaj|ofert|descuent|barat/.test(t),
    novedades: /novedad|nuev[oa]|recien/.test(t),
  };
}

const mismoColor = (producto, color) =>
  producto.colores.some(({ nombre }) => new RegExp(`\\b${color.replace(/o$/, '[oa]')}`).test(normalizar(nombre)));

export function buscarPrendas(productos, criterios) {
  const { palabras, categoria, color, maximo, rebajadas, novedades } = criterios;
  return productos.filter(
    (p) =>
      (!palabras.length || contiene(`${normalizar(p.nombre)} `, palabras)) &&
      (!categoria || p.categoria === categoria) &&
      (!color || mismoColor(p, color)) &&
      (!maximo || p.precio <= maximo) &&
      (!rebajadas || p.precioAnterior > p.precio) &&
      (!novedades || p.novedad),
  );
}

export function interpretar(texto) {
  const t = normalizar(texto).trim();
  if (/^(hola|buen|que tal|hey)/.test(t) && t.length < 20) return { tipo: 'saludo' };
  if (/^(gracias|muchas gracias|vale|ok|perfecto|genial)/.test(t)) return { tipo: 'gracias' };
  const criterios = leerCriterios(t);
  const tema = TEMAS.find((x) => contiene(t, x.claves));
  if (tema) return { tipo: 'tema', tema };
  if (criterios.palabras.length || Object.entries(criterios).some(([clave, v]) => clave !== 'palabras' && v)) {
    return { tipo: 'prendas', criterios };
  }
  if (/prenda|ropa|busc|catalogo|comprar/.test(t)) return { tipo: 'guia' };
  return { tipo: 'nada', texto };
}

function destino({ categoria, rebajadas, novedades, palabras }) {
  if (novedades) return ['/novedades', 'Ver todas las novedades'];
  if (palabras.length) return [`/catalogo?q=${encodeURIComponent(palabras[0].trim())}`, 'Ver más en el catálogo'];
  if (categoria) return [`/catalogo?categoria=${categoria}`, 'Ver la categoría'];
  return ['/catalogo', rebajadas ? 'Ver el catálogo' : 'Ver toda la tienda'];
}

function contestarPrendas(criterios, productos) {
  const halladas = buscarPrendas(productos, criterios).sort((a, b) => a.precio - b.precio);
  if (halladas.length) {
    const cuantas = `${halladas.length} ${halladas.length === 1 ? 'prenda' : 'prendas'}`;
    return {
      texto: `He encontrado ${cuantas}${criterios.maximo ? ` hasta ${formatearPrecio(criterios.maximo)}` : ''}.`,
      prendas: halladas.slice(0, 4),
      enlaces: [destino(criterios)],
      opciones: ['Mi talla', 'Envíos'],
    };
  }
  // Sin resultados se retiran color y precio antes de rendirse, y se dice.
  const cercanas =
    criterios.palabras.length || criterios.categoria
      ? buscarPrendas(productos, { ...criterios, color: undefined, maximo: undefined, rebajadas: false, novedades: false })
      : [];
  if (cercanas.length) {
    return {
      texto: 'Con todo eso a la vez no tenemos nada. Esto es lo más parecido:',
      prendas: cercanas.sort((a, b) => a.precio - b.precio).slice(0, 3),
      enlaces: [destino({ ...criterios, novedades: false })],
      opciones: ['Prendas rebajadas'],
    };
  }
  return { texto: 'Ahora mismo no tenemos nada así.', enlaces: [['/catalogo', 'Ver toda la tienda']], opciones: ['Ver novedades', 'Prendas rebajadas'] };
}

/** Respuesta para una intención. `productos` es null si no se pudo leer el catálogo. */
export function responder(intencion, productos) {
  switch (intencion.tipo) {
    case 'saludo':
      return { texto: 'Hola. Dime qué prenda buscas o elige un tema.', opciones: ['Ver novedades', 'Prendas rebajadas', 'Mi talla', 'Envíos'] };
    case 'gracias':
      return { texto: 'A ti. Si necesitas algo más, aquí estoy.', opciones: ['Ver novedades', 'Hablar con una persona'] };
    case 'tema': {
      const { texto, enlaces, opciones, whatsapp } = intencion.tema;
      return { texto, enlaces, opciones, whatsapp };
    }
    case 'guia':
      return { texto: '¿Qué te apetece? Puedes escribirlo con color y precio: «vestido rojo hasta 60».', opciones: ['Vestidos', 'Camisas', 'Vaqueros', 'Abrigos', 'Bolsos', 'Para niños'] };
    case 'prendas':
      return productos
        ? contestarPrendas(intencion.criterios, productos)
        : { texto: 'No he podido leer el catálogo. Prueba de nuevo en un momento.', whatsapp: 'Hola, busco una prenda: ' };
    default:
      return {
        texto: 'Eso no lo sé. Puedo buscar prendas y resolver dudas de tallas, envíos y devoluciones; el resto lo vemos por WhatsApp.',
        opciones: ['Buscar una prenda', 'Mi talla', 'Envíos', 'Devoluciones'],
        whatsapp: `Hola, tengo una consulta: ${intencion.texto ?? ''}`,
      };
  }
}
