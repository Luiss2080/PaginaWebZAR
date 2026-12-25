import { motion } from 'framer-motion';
import { ESTADOS_PEDIDO, PASOS, pasosHechos } from '../../utils/pedido';

/** Barra de cuatro pasos que se llena hasta donde va el pedido. */
export default function Recorrido({ estado }) {
  const hechos = pasosHechos(estado);
  return (
    <div>
      <div className="h-1.5 bg-borde" aria-hidden="true">
        <motion.div className="h-full origin-left bg-tinta" initial={{ scaleX: 0 }} whileInView={{ scaleX: hechos / PASOS.length }} viewport={{ once: true }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} />
      </div>
      <ol className="mt-3 grid grid-cols-4 gap-2 text-center text-[13px] sm:text-[15px]">
        {PASOS.map((paso, indice) => (
          <li key={paso} aria-current={indice === hechos - 1 ? 'step' : undefined} className={indice < hechos ? 'font-medium' : 'text-gris-medio'}>{ESTADOS_PEDIDO[paso]}</li>
        ))}
      </ol>
    </div>
  );
}
