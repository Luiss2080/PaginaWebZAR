import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { TIENDA } from '../../datos/tienda';
import { COSTO_ENVIO, formatearPrecio, MINIMO_ENVIO_GRATIS } from '../../utils/formato';

const PREGUNTAS = [
  {
    pregunta: '¿Cómo sé qué talla pedir?',
    respuesta: 'Mide pecho, cintura y cadera con una cinta. El buscador te dice la talla y en qué zona quedará más suelta.',
    enlace: ['/pagina/tallas', 'Encontrar mi talla'],
  },
  {
    pregunta: '¿Cuánto cuesta el envío?',
    respuesta: `Nada si compras ${formatearPrecio(MINIMO_ENVIO_GRATIS)} o más. Por debajo, ${formatearPrecio(COSTO_ENVIO)}. Llega entre 2 y 5 días laborables después de prepararlo.`,
    enlace: ['/pagina/envios', 'Calcular mi envío'],
  },
  {
    pregunta: '¿Y si no me queda bien?',
    respuesta: `Tienes ${TIENDA.diasDevolucion} días desde que lo recibes. La primera devolución de cada pedido es gratuita.`,
    enlace: ['/pagina/devoluciones', 'Ver mi plazo'],
  },
  {
    pregunta: '¿Necesito una cuenta para comprar?',
    respuesta: 'Para mirar, guardar favoritos y llenar el carrito, no. Para confirmar el pedido, sí: así puedes consultarlo después.',
    enlace: ['/registro', 'Crear cuenta'],
  },
];

export default function Preguntas() {
  return (
    <section className="contenedor grid gap-10 py-24 lg:grid-cols-[1fr_1.5fr] lg:gap-20 lg:py-40">
      <h2 className="titulo-seccion">Antes de comprar</h2>
      <div className="flex flex-col gap-3">
        {PREGUNTAS.map(({ pregunta, respuesta, enlace: [ruta, texto] }, indice) => (
          <details key={pregunta} name="preguntas" open={indice === 0} className="group bg-gris open:bg-tinta open:text-blanco">
            <summary className="flex list-none items-center justify-between gap-6 px-6 py-5 text-lg font-medium sm:px-8 sm:text-xl [&::-webkit-details-marker]:hidden">
              {pregunta}
              <Plus size={22} aria-hidden="true" className="flex-none transition-transform duration-200 group-open:rotate-45" />
            </summary>
            <div className="px-6 pb-7 sm:px-8">
              <p className="max-w-xl text-lg leading-relaxed">{respuesta}</p>
              <Link to={ruta} className="enlace mt-4">{texto}</Link>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
