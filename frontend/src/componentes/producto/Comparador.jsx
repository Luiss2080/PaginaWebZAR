import { AnimatePresence, motion } from 'framer-motion';
import { Link, useLocation } from 'react-router-dom';
import { Scale, X } from 'lucide-react';
import { useProductos } from '../../servicios/hooks';
import { alternarComparar, TOPE_COMPARAR, useLista } from '../../servicios/useLista';

export function BotonComparar({ id, className = '' }) {
  const ids = useLista('zar-comparar');
  const puesta = ids.includes(id);
  const llena = !puesta && ids.length >= TOPE_COMPARAR;
  return (
    <button type="button" aria-pressed={puesta} disabled={llena} onClick={() => alternarComparar(id)} className={`inline-flex min-h-11 items-center gap-2 underline-offset-4 hover:underline disabled:opacity-50 ${className}`}>
      <Scale size={19} strokeWidth={1.6} />{puesta ? 'En el comparador' : llena ? `Máximo ${TOPE_COMPARAR} prendas` : 'Comparar'}
    </button>
  );
}

/** Barra inferior con las prendas elegidas; desaparece dentro del propio comparador. */
export function BarraComparar() {
  const ids = useLista('zar-comparar');
  const { pathname } = useLocation();
  const { productos } = useProductos({});
  const prendas = ids.map((id) => productos.find((p) => p.id === id)).filter(Boolean);
  return (
    <AnimatePresence>
      {prendas.length > 0 && pathname !== '/comparar' && pathname !== '/checkout' && (
        <motion.aside aria-label="Comparador" initial={{ y: '110%' }} animate={{ y: 0 }} exit={{ y: '110%' }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }} className="fixed bottom-0 left-0 z-40 flex max-w-[calc(100vw-5.5rem)] items-center gap-3 bg-tinta p-3 text-blanco">
          <ul className="flex gap-2">
            {prendas.map((p) => <li key={p.id} className="relative"><img src={p.imagenes[0]} alt={p.nombre} className="h-14 w-11 object-cover" /><button type="button" aria-label={`Quitar ${p.nombre}`} onClick={() => alternarComparar(p.id)} className="absolute -right-1.5 -top-1.5 rounded-full bg-blanco p-1 text-tinta"><X size={12} /></button></li>)}
          </ul>
          <Link to="/comparar" className="inline-flex min-h-11 items-center justify-center bg-blanco px-4 text-center font-medium text-tinta hover:bg-arena">{prendas.length === 1 ? 'Añade otra' : `Comparar ${prendas.length}`}</Link>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
