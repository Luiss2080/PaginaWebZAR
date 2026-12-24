import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { RotateCcw, Ruler, Truck } from 'lucide-react';
import { TIENDA } from '../../datos/tienda';
import { formatearPrecio, MINIMO_ENVIO_GRATIS } from '../../utils/formato';

const foto = (id, ancho, alto) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${ancho}&h=${alto}&q=80`;

const garantias = [
  { icono: Truck, texto: `Envío gratis desde ${formatearPrecio(MINIMO_ENVIO_GRATIS)}` },
  { icono: RotateCcw, texto: `${TIENDA.diasDevolucion} días para devolver` },
  { icono: Ruler, texto: 'Tu talla en tres medidas' },
];

const entrada = (orden) => ({
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay: orden * 0.09, ease: [0.22, 1, 0.36, 1] },
});

export default function BannerPrincipal() {
  return (
    <section className="grid lg:min-h-[calc(100svh-112px)] lg:grid-cols-[1.02fr_1fr]">
      <div className="flex flex-col justify-center px-5 py-14 sm:px-8 lg:py-16 lg:pl-12 lg:pr-16 xl:pl-[max(3rem,calc((100vw-1520px)/2+3rem))]">
        <motion.h1
          {...entrada(0)}
          className="font-titulo text-[clamp(2.9rem,5.9vw,6.4rem)] leading-[0.98] tracking-[-0.035em]"
        >
          Ropa que vas a repetir
        </motion.h1>
        <motion.p {...entrada(1)} className="mt-7 max-w-lg text-lg leading-relaxed sm:text-xl">
          Abrigos, denim y básicos para mujer, hombre y niños. Pocas piezas, elegidas para
          combinar entre sí durante todo el año.
        </motion.p>
        <motion.div {...entrada(2)} className="mt-9 flex flex-col gap-3 sm:flex-row">
          <Link to="/novedades" className="boton-primario">Ver novedades</Link>
          <a href="#arma-tu-look" className="boton-secundario">Armar un conjunto</a>
        </motion.div>
        <motion.ul {...entrada(3)} className="mt-12 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-x-8">
          {garantias.map(({ icono: Icono, texto }) => (
            <li key={texto} className="flex items-center gap-2.5">
              <Icono size={19} strokeWidth={1.6} aria-hidden="true" />
              {texto}
            </li>
          ))}
        </motion.ul>
      </div>

      <div className="relative min-h-[118vw] overflow-hidden bg-gris sm:min-h-[90vw] lg:min-h-0">
        <motion.img
          src={foto('1539109136881-3be0616acf4b', 1300, 1600)}
          alt="Mujer con abrigo azul y falda a juego delante de una catedral"
          fetchPriority="high"
          initial={{ scale: 1.08 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 h-full w-full object-cover object-[50%_30%]"
        />
      </div>
    </section>
  );
}
