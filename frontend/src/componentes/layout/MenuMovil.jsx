import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { useOverlayAccesible } from '../../servicios/accesibilidad';
import Marca from './Marca';

export default function MenuMovil({ abierto, cerrar, categorias, usuario, totalFavoritos }) {
  const ref = useOverlayAccesible(abierto, cerrar);
  if (!abierto) return null;

  return (
    <div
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
        <ul className="flex flex-col gap-1 font-titulo text-[2.6rem] leading-[1.15] tracking-[-0.02em]">
          <li><Link to="/catalogo" onClick={cerrar}>Novedades</Link></li>
          {categorias.map((categoria) => (
            <li key={categoria.slug}>
              <Link to={`/catalogo?categoria=${categoria.slug}`} onClick={cerrar}>
                {categoria.nombre}
              </Link>
            </li>
          ))}
          <li><Link to="/lookbook" onClick={cerrar}>Lookbook</Link></li>
        </ul>
        <ul className="grid grid-cols-2 gap-x-6 gap-y-4 pb-6 text-base">
          <li><Link to="/favoritos" onClick={cerrar}>Favoritos ({totalFavoritos})</Link></li>
          <li><Link to="/pagina/tallas" onClick={cerrar}>Encontrar mi talla</Link></li>
          <li>
            <Link to={usuario ? '/pedidos' : '/login'} onClick={cerrar}>
              {usuario ? 'Mis pedidos' : 'Iniciar sesión'}
            </Link>
          </li>
          <li><Link to="/pagina/contacto" onClick={cerrar}>Contacto</Link></li>
        </ul>
      </nav>
    </div>
  );
}
