import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useCarrito } from '../../contextos/contextos';
import { useTienda } from '../../servicios/useTienda';
import { formatearPrecio } from '../../utils/formato';

/** Alterna el aviso de envío, que responde al carrito, con los anuncios vigentes del panel. */
export default function Topbar() {
  const { subtotal } = useCarrito();
  const { anuncios, zonas, diasDevolucion } = useTienda();
  const [turno, setTurno] = useState(0);
  const [quieto, setQuieto] = useState(false);
  const { gratisDesde } = zonas[0];
  const falta = gratisDesde === null ? null : Math.max(0, gratisDesde - subtotal);
  const envio = falta === null ? `Entregas en ${zonas[0].plazo}`
    : subtotal === 0 ? `Envío gratis desde ${formatearPrecio(gratisDesde)}`
      : falta > 0 ? `Te faltan ${formatearPrecio(falta)} para el envío gratis` : 'Tu pedido ya tiene envío gratis';
  const mensajes = [{ id: 'envio', texto: envio }, ...anuncios];
  const actual = mensajes[turno % mensajes.length];

  useEffect(() => {
    if (mensajes.length < 2 || quieto) return undefined;
    const reloj = setInterval(() => setTurno((n) => n + 1), 5000);
    return () => clearInterval(reloj);
  }, [mensajes.length, quieto]);

  return (
    <div className="bg-tinta text-blanco" onMouseEnter={() => setQuieto(true)} onMouseLeave={() => setQuieto(false)} onFocus={() => setQuieto(true)} onBlur={() => setQuieto(false)}>
      <div className="contenedor flex items-center justify-center gap-10 py-2 text-center text-sm">
        <span className="relative block min-h-5 overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={actual.id} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} transition={{ duration: 0.25 }} className="block">
              {actual.enlace ? <Link to={actual.enlace} className="underline-offset-4 hover:underline">{actual.texto}</Link> : actual.texto}
            </motion.span>
          </AnimatePresence>
        </span>
        <span className="hidden md:inline">{diasDevolucion} días para devolver</span>
      </div>
    </div>
  );
}
