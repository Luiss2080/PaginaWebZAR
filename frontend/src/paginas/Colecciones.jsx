import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { COLECCIONES } from '../datos/colecciones';
import { tituloPagina } from '../datos/tienda';
import { useProductos } from '../servicios/hooks';
import { formatearPrecio } from '../utils/formato';
import { useSeo } from '../utils/seo';

/** Los nombres son el índice: al señalar uno, la fotografía de al lado cambia. */
export default function Colecciones() {
  const [activa, setActiva] = useState(0);
  const { productos } = useProductos({});
  useSeo(tituloPagina('Colecciones'), 'Cuatro formas de combinar la tienda: blanco y negro, tonos tierra, denim y para una cena.');

  const datosDe = ({ prendas }) => {
    const suyas = productos.filter((producto) => prendas.includes(producto.slug));
    return suyas.length > 0 && `${suyas.length} prendas desde ${formatearPrecio(Math.min(...suyas.map((p) => p.precio)))}`;
  };
  const coleccion = COLECCIONES[activa];

  return (
    <div className="grid lg:min-h-[calc(100svh-112px)] lg:grid-cols-[1.15fr_1fr]">
      <div className="flex flex-col justify-center px-5 py-14 sm:px-8 lg:pb-28 lg:pt-10 lg:pl-12 lg:pr-10 xl:pl-[max(3rem,calc((100vw-1520px)/2+3rem))]">
        <h1 className="text-lg font-normal sm:text-xl">
          <span className="font-cuerpo">Cuatro colecciones, un mismo armario</span>
        </h1>
        <ul className="mt-8 lg:mt-12">
          {COLECCIONES.map((item, indice) => (
            <motion.li
              key={item.slug}
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.55, delay: indice * 0.08, ease: [0.22, 1, 0.36, 1] }}
            >
              <Link
                to={`/colecciones/${item.slug}`}
                onMouseEnter={() => setActiva(indice)}
                onFocus={() => setActiva(indice)}
                className="group block py-4 lg:py-3.5"
              >
                <img src={item.imagen} alt="" className="mb-4 aspect-[4/3] w-full object-cover object-[50%_30%] lg:hidden" />
                <span className={`block font-titulo text-[clamp(2.6rem,5vw,5rem)] leading-none tracking-[-0.035em] transition-[opacity,translate] duration-500 ease-salida lg:group-hover:translate-x-4 ${indice === activa ? '' : 'lg:opacity-35'}`}>
                  {item.nombre}
                </span>
                <span className="mt-2 block text-lg text-gris-medio">{datosDe(item) || ' '}</span>
              </Link>
            </motion.li>
          ))}
        </ul>
      </div>

      <div className="sticky top-[76px] hidden h-[calc(100svh-76px)] overflow-hidden bg-gris lg:block">
        <AnimatePresence>
          <motion.img
            key={coleccion.slug}
            src={coleccion.imagen}
            alt={coleccion.alt}
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 h-full w-full object-cover object-[50%_30%]"
          />
        </AnimatePresence>
        <p className="absolute bottom-0 left-0 max-w-md bg-blanco p-6 pr-10 text-lg leading-relaxed">{coleccion.texto}</p>
      </div>
    </div>
  );
}
