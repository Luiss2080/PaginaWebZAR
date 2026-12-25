import { AnimatePresence, motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { useOverlayAccesible } from '../../servicios/accesibilidad';
import Marca from './Marca';

export default function MenuMovil({ abierto, cerrar, categorias, usuario, totalFavoritos }) {
  const ref = useOverlayAccesible(abierto, cerrar);
  const principales = [
    ['/novedades', 'Novedades'],
    ...categorias.map((categoria) => [`/catalogo?categoria=${categoria.slug}`, categoria.nombre]),
    ['/colecciones', 'Colecciones'],
    ['/lookbook', 'Lookbook'],
    ['/rebajas', 'Rebajas'],
  ];

  return (
    <AnimatePresence>
      {abierto && (
    <motion.div
      key="menu"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label="Menú"
      tabIndex={-1}
      className="fixed inset-0 z-[55] flex flex-col overflow-y-auto bg-blanco outline-none lg:hidden"
    >
      <div className="contenedor flex h-16 flex-none items-center justify-between">
        <Marca alNavegar={cerrar} className="text-3xl" />
        <button type="button" onClick={cerrar} aria-label="Cerrar menú" className="-mr-2 p-2">
          <X size={24} />
        </button>
      </div>

      <nav aria-label="Menú móvil" className="contenedor flex flex-1 flex-col justify-between gap-10 py-6">
        <ul className="flex flex-col gap-1 font-titulo text-[2.35rem] leading-[1.15] tracking-[-0.02em]">
          {principales.map(([ruta, texto], indice) => (
            <motion.li
              key={ruta}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.05 + indice * 0.045, ease: [0.22, 1, 0.36, 1] }}
            >
              <Link to={ruta} onClick={cerrar}>{texto}</Link>
            </motion.li>
          ))}
        </ul>
        <ul className="grid grid-cols-2 gap-x-6 gap-y-4 pb-6 text-base">
          <li><Link to="/favoritos" onClick={cerrar}>Favoritos ({totalFavoritos})</Link></li>
          <li><Link to="/pagina/tallas" onClick={cerrar}>Encontrar mi talla</Link></li>
          <li>
            <Link to={usuario ? '/cuenta' : '/login'} onClick={cerrar}>
              {usuario ? 'Mi cuenta' : 'Iniciar sesión'}
            </Link>
          </li>
          <li><Link to="/seguimiento" onClick={cerrar}>Seguir un pedido</Link></li>
          <li><Link to="/pagina/contacto" onClick={cerrar}>Contacto</Link></li>
          <li><Link to="/maleta" onClick={cerrar}>Maleta de viaje</Link></li>
          <li><Link to="/cuidados" onClick={cerrar}>Cuidado de prendas</Link></li>
        </ul>
      </nav>
    </motion.div>
      )}
    </AnimatePresence>
  );
}
