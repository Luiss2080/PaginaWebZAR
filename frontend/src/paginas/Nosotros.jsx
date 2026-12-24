import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Mail, RotateCcw, Truck } from 'lucide-react';
import { TIENDA, tituloPagina } from '../datos/tienda';
import { useProductos } from '../servicios/hooks';
import { formatearPrecio, MINIMO_ENVIO_GRATIS } from '../utils/formato';
import { useSeo } from '../utils/seo';
import { abrirWhatsapp } from '../utils/whatsapp';
import Aparecer from '../componentes/ui/Aparecer';
import PortadaPagina from '../componentes/ui/PortadaPagina';

const foto = (id, ancho = 1200) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${ancho}&q=80`;
const IDEAS = [
  ['Pocas piezas', 'Preferimos un catálogo corto que se recorre entero a uno infinito que cansa.', '1558769132-cb1aea458c5e', 'Prendas claras colgadas en un perchero'],
  ['Que combinen', 'Cada prenda tiene que ir bien con otras tres de la tienda. Si no, no entra.', '1475180098004-ca77a66827be', 'Mujer con jersey de rombos junto a un lago'],
  ['Que se entiendan', 'Decimos el tejido, cómo se lava y qué talla pedir, antes de comprar.', '1602810318383-e386cc2a3ccf', 'Camisas de algodón dobladas'],
];

export default function Nosotros() {
  useSeo(tituloPagina('Nosotros'), 'ZAR es una tienda de pocas piezas, elegidas para combinar entre sí.');
  const { productos } = useProductos({});
  const composiciones = [...new Set(productos.map((producto) => producto.composicion).filter(Boolean))].slice(0, 12);
  const franja = useRef(null);
  const { scrollYProgress } = useScroll({ target: franja, offset: ['start end', 'end start'] });
  const desplazamiento = useTransform(scrollYProgress, [0, 1], ['-9%', '9%']);

  return (
    <>
      <PortadaPagina
        titulo="Ropa para repetir"
        texto="ZAR es una tienda de moda para mujer, hombre y niños. Pocas prendas, pensadas para llevarse muchas veces y con muchas cosas."
        imagen={foto('1441984904996-e0b6ba687e04', 1400)}
        alt="Tienda con percheros de ropa y luz cálida"
        acciones={[['/colecciones', 'Ver colecciones'], [() => abrirWhatsapp('Hola, quiero saber más sobre ZAR: '), 'Escribirnos']]}
        notas={[[Truck, `Envío gratis desde ${formatearPrecio(MINIMO_ENVIO_GRATIS)}`], [RotateCcw, `${TIENDA.diasDevolucion} días para devolver`], [Mail, TIENDA.horario]]}
      />

      <section className="contenedor space-y-20 py-20 lg:space-y-32 lg:py-32">
        {IDEAS.map(([titulo, texto, imagen, alt], indice) => (
          <Aparecer key={titulo} className={`grid items-center gap-8 lg:grid-cols-2 lg:gap-20 ${indice % 2 ? 'lg:[&>div]:order-first' : ''}`}>
            <img src={foto(imagen)} alt={alt} loading="lazy" className="aspect-[5/4] w-full object-cover" />
            <div>
              <h2 className="titulo-seccion">{titulo}</h2>
              <p className="mt-5 max-w-md text-xl leading-relaxed">{texto}</p>
            </div>
          </Aparecer>
        ))}
      </section>

      <section ref={franja} className="relative h-[70vh] min-h-[420px] overflow-hidden bg-tinta text-blanco">
        <motion.img
          src={foto('1567401893414-76b7b1e5a7a5', 1800)}
          alt=""
          loading="lazy"
          style={{ y: desplazamiento }}
          className="absolute inset-x-0 -top-[10%] h-[120%] w-full object-cover opacity-50"
        />
        <p className="relative mx-auto flex h-full max-w-3xl items-center px-5 text-center font-titulo text-3xl leading-snug sm:text-4xl"><span className="text-balance">
          La prenda más sostenible es la que ya tienes. La segunda, la que vas a llevar cien veces.</span>
        </p>
      </section>

      {composiciones.length > 0 && (
        <section aria-label="De qué están hechas" className="overflow-hidden bg-gris py-14">
          <div className="cinta flex w-max">
            {[0, 1].map((copia) => (
              <ul key={copia} aria-hidden={copia === 1} className="flex flex-none">
                {composiciones.map((texto) => <li key={texto} className="whitespace-nowrap px-8 font-titulo text-4xl lg:text-5xl">{texto}</li>)}
              </ul>
            ))}
          </div>
        </section>
      )}

      <section className="contenedor py-20 text-center lg:py-28">
        <Aparecer>
          <h2 className="titulo-seccion">Empieza por una prenda</h2>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/novedades" className="boton-primario">Ver novedades</Link>
            <Link to="/pagina/tallas" className="boton-secundario">Encontrar mi talla</Link>
          </div>
        </Aparecer>
      </section>
    </>
  );
}
