import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const SUAVE = [0.22, 1, 0.36, 1];
const entrada = (orden) => ({
  initial: { opacity: 0, y: 26 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.65, delay: orden * 0.09, ease: SUAVE },
});
const CLASES = ['boton-primario', 'boton-secundario'];

/** Portada de página: texto, dos acciones y notas a un lado; fotografía al otro. */
export default function PortadaPagina({ titulo, texto, acciones, notas = [], imagen, alt }) {
  return (
    <section className="grid lg:min-h-[min(700px,calc(100svh-112px))] lg:grid-cols-[1.02fr_1fr]">
      <div className="flex flex-col justify-center px-5 py-12 sm:px-8 lg:py-14 lg:pl-12 lg:pr-16 xl:pl-[max(3rem,calc((100vw-1520px)/2+3rem))]">
        <motion.h1 {...entrada(0)} className="font-titulo text-[clamp(2.7rem,5.2vw,5.6rem)] leading-none tracking-[-0.03em]">
          {titulo}
        </motion.h1>
        <motion.p {...entrada(1)} className="mt-6 max-w-lg text-lg leading-relaxed sm:text-xl">{texto}</motion.p>
        <motion.div {...entrada(2)} className="mt-8 flex flex-col gap-3 sm:flex-row">
          {acciones.map(([destino, rotulo], indice) => {
            if (typeof destino === 'function') {
              return <button key={rotulo} type="button" onClick={destino} className={CLASES[indice]}>{rotulo}</button>;
            }
            return destino.startsWith('#') ? (
              <a key={rotulo} href={destino} className={CLASES[indice]}>{rotulo}</a>
            ) : (
              <Link key={rotulo} to={destino} className={CLASES[indice]}>{rotulo}</Link>
            );
          })}
        </motion.div>
        <motion.ul {...entrada(3)} className="mt-10 flex flex-col gap-3">
          {notas.map(([Icono, nota]) => (
            <li key={nota} className="flex items-center gap-2.5">
              <Icono size={19} strokeWidth={1.6} aria-hidden="true" /> {nota}
            </li>
          ))}
        </motion.ul>
      </div>
      <div className="relative min-h-[96vw] overflow-hidden bg-gris sm:min-h-[70vw] lg:min-h-0">
        <motion.img
          src={imagen}
          alt={alt}
          initial={{ scale: 1.08 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.6, ease: SUAVE }}
          className="absolute inset-0 h-full w-full object-cover object-[50%_30%]"
        />
      </div>
    </section>
  );
}
