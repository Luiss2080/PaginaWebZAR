import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatearPrecio } from '../../utils/formato';

const claseFlecha =
  'flex h-12 w-12 items-center justify-center bg-blanco text-tinta transition hover:bg-gris active:scale-95';

export default function PiezaLook({ nombre, pieza, cuantas, talla, alMover, alElegirTalla }) {
  const idTalla = `talla-look-${nombre.toLowerCase()}`;

  return (
    <article>
      <div className="relative aspect-[4/5] overflow-hidden bg-carbon lg:aspect-[10/11]">
        <AnimatePresence initial={false}>
          <motion.img
            key={pieza.id}
            src={pieza.imagenes[0]}
            alt={pieza.nombre}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        </AnimatePresence>
        {cuantas > 1 && (
          <div className="absolute bottom-0 right-0 flex">
            <button
              type="button"
              aria-label={`${nombre}: pieza anterior`}
              onClick={() => alMover(-1)}
              className={claseFlecha}
            >
              <ArrowLeft size={20} />
            </button>
            <button
              type="button"
              aria-label={`${nombre}: pieza siguiente`}
              onClick={() => alMover(1)}
              className={claseFlecha}
            >
              <ArrowRight size={20} />
            </button>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-start justify-between gap-4 sm:min-h-14 sm:flex-col sm:gap-1 lg:flex-row lg:gap-4">
        <h3 className="font-cuerpo text-lg leading-snug">
          <Link to={`/producto/${pieza.id}`} className="underline-offset-4 hover:underline">
            {pieza.nombre}
          </Link>
        </h3>
        <p className="flex-none text-lg">{formatearPrecio(pieza.precio)}</p>
      </div>

      <label htmlFor={idTalla} className="sr-only">Talla de {pieza.nombre}</label>
      <select
        id={idTalla}
        value={talla}
        onChange={(evento) => alElegirTalla(evento.target.value)}
        className="mt-3 h-12 w-full border border-blanco/40 bg-tinta px-4 text-center text-blanco"
      >
        <option value="">Elegir talla</option>
        {pieza.tallas.map((opcion) => (
          <option key={opcion} value={opcion}>{opcion === 'Única' ? 'Talla única' : `Talla ${opcion}`}</option>
        ))}
      </select>
    </article>
  );
}
