import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useOverlayAccesible } from '../../servicios/accesibilidad';

/** Fotos de la prenda; al pulsar una se abre a pantalla completa. */
export default function Galeria({ imagenes, nombre }) {
  const [abierta, setAbierta] = useState(null);
  return (
    <>
      <div className="-mx-5 flex snap-x snap-mandatory gap-2 overflow-x-auto [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-3">
        {imagenes.map((imagen, indice) => (
          <button key={imagen} type="button" onClick={() => setAbierta(indice)} aria-label={`Ampliar la foto ${indice + 1}`} className="group aspect-[3/4] w-[88%] flex-none cursor-zoom-in snap-center overflow-hidden bg-gris sm:w-full">
            <motion.img src={imagen} alt={indice === 0 ? nombre : `Detalle de ${nombre.toLowerCase()}`} initial={{ scale: 1.08 }} animate={{ scale: 1 }} transition={{ duration: 0.9, delay: indice * 0.1, ease: [0.22, 1, 0.36, 1] }} className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
      <AnimatePresence>{abierta !== null && <Visor imagenes={imagenes} nombre={nombre} indice={abierta} ir={setAbierta} cerrar={() => setAbierta(null)} />}</AnimatePresence>
    </>
  );
}

function Visor({ imagenes, nombre, indice, ir, cerrar }) {
  const ref = useOverlayAccesible(true, cerrar);
  const mover = (paso) => ir((indice + paso + imagenes.length) % imagenes.length);
  const boton = 'absolute grid h-12 w-12 place-items-center bg-blanco transition-colors hover:bg-arena';
  return (
    <motion.div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={`Fotos de ${nombre}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onKeyDown={(e) => { if (e.key === 'ArrowRight') mover(1); if (e.key === 'ArrowLeft') mover(-1); }} className="fixed inset-0 z-[70] grid place-items-center bg-tinta/90 p-4 outline-none">
      <button type="button" aria-label="Cerrar fotos" onClick={cerrar} className="absolute inset-0 cursor-zoom-out" />
      <motion.img key={indice} src={imagenes[indice].replace('w=900&h=1200', 'w=1350&h=1800')} alt={`${nombre}, foto ${indice + 1}`} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35 }} className="pointer-events-none relative max-h-[92vh] max-w-full object-contain" />
      <button type="button" aria-label="Cerrar" onClick={cerrar} className={`${boton} right-4 top-4`}><X size={22} /></button>
      {imagenes.length > 1 && <><button type="button" aria-label="Foto anterior" onClick={() => mover(-1)} className={`${boton} left-4 top-1/2`}><ChevronLeft /></button><button type="button" aria-label="Foto siguiente" onClick={() => mover(1)} className={`${boton} right-4 top-1/2`}><ChevronRight /></button></>}
    </motion.div>
  );
}
