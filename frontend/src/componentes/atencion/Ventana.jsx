import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, X } from 'lucide-react';

const SUAVE = [0.22, 1, 0.36, 1];

/** Marco común de las ventanas de atención. */
export default function Ventana({ nombre, detalle, avatar, lado, alCerrar, acciones, pie, children }) {
  const caja = useRef(null);
  const cerrar = useRef(alCerrar);
  useEffect(() => { cerrar.current = alCerrar; });

  // Escape o un clic fuera la cierran; el foco vuelve a donde estaba.
  useEffect(() => {
    const previo = document.activeElement;
    caja.current?.querySelector('input')?.focus({ preventScroll: true });
    const tecla = (evento) => evento.key === 'Escape' && cerrar.current();
    const fuera = (evento) => !caja.current?.contains(evento.target) && cerrar.current();
    document.addEventListener('keydown', tecla);
    document.addEventListener('mousedown', fuera);
    return () => {
      document.removeEventListener('keydown', tecla);
      document.removeEventListener('mousedown', fuera);
      previo?.focus?.({ preventScroll: true });
    };
  }, []);

  return (
    <motion.section
      ref={caja}
      role="dialog"
      aria-label={nombre}
      initial={{ opacity: 0, y: 32, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 24, scale: 0.96, transition: { duration: 0.16 } }}
      transition={{ duration: 0.36, ease: SUAVE }}
      style={{ transformOrigin: lado === 'izquierda' ? 'bottom left' : 'bottom right' }}
      className={`fixed bottom-2 z-[52] flex h-[min(620px,calc(100dvh-1rem))] w-[calc(100vw-1rem)] flex-col bg-blanco shadow-[0_24px_70px_rgb(20_18_16/0.28)] sm:bottom-6 sm:h-[min(620px,calc(100dvh-9rem))] sm:w-[390px] ${
        lado === 'izquierda' ? 'left-2 sm:left-6' : 'right-2 sm:right-6'
      }`}
    >
      <header className="flex flex-none items-center gap-3 border-b border-borde px-4 py-3.5">
        {avatar}
        <div className="min-w-0 flex-1">
          <h2 className="text-2xl leading-tight">{nombre}</h2>
          <p className="truncate text-sm text-gris-medio">{detalle}</p>
        </div>
        {acciones}
        <button type="button" onClick={alCerrar} aria-label="Cerrar" className="p-2 transition-transform duration-300 hover:rotate-90">
          <X size={21} strokeWidth={1.6} />
        </button>
      </header>
      {children}
      {pie}
    </motion.section>
  );
}

export function Burbuja({ mia = false, orden = 0, className = '', children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: orden * 0.06, ease: SUAVE }}
      className={`${mia ? 'ml-auto max-w-[85%] bg-tinta text-blanco' : 'max-w-[92%] bg-blanco'} w-fit break-words px-4 py-3 leading-relaxed ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function Escribiendo() {
  return (
    <div role="status" aria-label="Escribiendo" className="flex w-fit gap-1.5 bg-blanco px-4 py-4">
      {[0, 1, 2].map((punto) => (
        <motion.span
          key={punto}
          animate={{ opacity: [0.25, 1, 0.25] }}
          transition={{ duration: 1, repeat: Infinity, delay: punto * 0.16 }}
          className="h-2 w-2 rounded-full bg-tinta"
        />
      ))}
    </div>
  );
}

export function Redactar({ valor, alCambiar, alEnviar, etiqueta, boton, verde = false }) {
  return (
    <form
      onSubmit={(evento) => {
        evento.preventDefault();
        if (valor.trim()) alEnviar(valor);
      }}
      className="flex flex-none items-center gap-2 border-t border-borde p-3"
    >
      <input
        type="text"
        value={valor}
        onChange={(evento) => alCambiar(evento.target.value)}
        placeholder={etiqueta}
        aria-label={etiqueta}
        autoComplete="off"
        className="campo !py-2.5"
      />
      <button
        type="submit"
        disabled={!valor.trim()}
        aria-label={boton}
        title={boton}
        className={`flex h-[46px] w-[46px] flex-none items-center justify-center text-blanco transition enabled:hover:scale-105 disabled:bg-gris disabled:text-gris-medio ${verde ? 'bg-whatsapp' : 'bg-tinta'}`}
      >
        <ArrowRight size={20} strokeWidth={1.6} />
      </button>
    </form>
  );
}
