import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageSquare } from 'lucide-react';
import LogoWhatsapp from './LogoWhatsapp';
import { useAsistente } from './useAsistente';
import VentanaAsistente from './VentanaAsistente';
import VentanaWhatsapp from './VentanaWhatsapp';

const rotulo =
  'pointer-events-none absolute top-1/2 hidden -translate-y-1/2 whitespace-nowrap bg-blanco px-4 py-2 text-[15px] text-tinta opacity-0 shadow-[0_8px_30px_rgb(20_18_16/0.16)] transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 sm:block';

/** Asistente y WhatsApp en toda la tienda. La charla se conserva al cambiar de página. */
export default function Atencion() {
  const [abierta, setAbierta] = useState(null);
  const [borrador, setBorrador] = useState('');
  const charla = useAsistente();
  const cerrar = () => setAbierta(null);

  useEffect(() => {
    const whatsapp = ({ detail }) => {
      if (detail?.mensaje) setBorrador(detail.mensaje);
      setAbierta('whatsapp');
    };
    const asistente = () => setAbierta('asistente');
    window.addEventListener('zar:whatsapp', whatsapp);
    window.addEventListener('zar:asistente', asistente);
    return () => {
      window.removeEventListener('zar:whatsapp', whatsapp);
      window.removeEventListener('zar:asistente', asistente);
    };
  }, []);

  return (
    <>
      <AnimatePresence>
        {abierta === 'asistente' && <VentanaAsistente key="asistente" charla={charla} alCerrar={cerrar} />}
        {abierta === 'whatsapp' && <VentanaWhatsapp key="whatsapp" borrador={borrador} setBorrador={setBorrador} alCerrar={cerrar} />}
        {abierta !== 'asistente' && (
          <Boton key="b-asistente" lado="left-3 sm:left-6" color="bg-tinta" etiqueta="Abrir el asistente" alPulsar={() => setAbierta('asistente')}>
            <MessageSquare size={25} strokeWidth={1.5} aria-hidden="true" />
            <span aria-hidden="true" className={`${rotulo} left-full ml-3`}>¿Buscas algo? Pregúntale a Vera</span>
          </Boton>
        )}
        {abierta !== 'whatsapp' && (
          <Boton key="b-whatsapp" lado="right-3 sm:right-6" color="bg-whatsapp" etiqueta="Escribir por WhatsApp" alPulsar={() => setAbierta('whatsapp')}>
            <span aria-hidden="true" className="onda absolute inset-0 rounded-full border-2 border-whatsapp" />
            <LogoWhatsapp className="h-8 w-8 transition-transform duration-300 group-hover:rotate-12" />
            <span aria-hidden="true" className={`${rotulo} right-full mr-3`}>Escríbenos por WhatsApp</span>
          </Boton>
        )}
      </AnimatePresence>
    </>
  );
}

function Boton({ lado, color, etiqueta, alPulsar, children }) {
  return (
    <motion.button
      type="button"
      aria-label={etiqueta}
      onClick={alPulsar}
      initial={{ opacity: 0, scale: 0.6 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.6 }}
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.94 }}
      transition={{ duration: 0.22 }}
      className={`group fixed bottom-3 z-40 flex h-14 w-14 items-center justify-center rounded-full text-blanco ring-2 ring-blanco/80 shadow-[0_12px_34px_rgb(20_18_16/0.3)] sm:bottom-6 sm:h-16 sm:w-16 ${lado} ${color}`}
    >
      {children}
    </motion.button>
  );
}
