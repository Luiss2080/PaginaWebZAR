import { motion } from 'framer-motion';

/** Entrada corta al llegar a la vista. `orden` escalona elementos hermanos.
 * El margen superior cuenta como visto lo que ya quedó arriba al pasar rápido. */
export default function Aparecer({ children, orden = 0, className = '', como = 'div' }) {
  const Etiqueta = motion[como];
  return (
    <Etiqueta
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '100000px 0px -60px 0px' }}
      transition={{ duration: 0.55, delay: orden * 0.07, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Etiqueta>
  );
}
