import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Menu, Search, ShoppingBag } from 'lucide-react';
import { useCategorias } from '../../servicios/hooks';
import { useBusqueda, useCarrito, useCuenta, useFavoritos } from '../../contextos/contextos';
import Marca from './Marca';
import MenuCategoria from './MenuCategoria';
import MenuCuenta from './MenuCuenta';
import MenuMovil from './MenuMovil';

export default function Header() {
  const categorias = useCategorias();
  const { abrir: abrirBusqueda } = useBusqueda();
  const { totalUnidades, abrir: abrirCarrito } = useCarrito();
  const { total: totalFavoritos } = useFavoritos();
  const { usuario, cerrarSesion } = useCuenta();
  const [menuMovil, setMenuMovil] = useState(false);
  const [activa, setActiva] = useState(null);

  const [bajo, setBajo] = useState(false);

  useEffect(() => {
    const mirar = () => setBajo(window.scrollY > 40);
    window.addEventListener('scroll', mirar, { passive: true });
    return () => window.removeEventListener('scroll', mirar);
  }, []);

  const cerrarPanel = () => setActiva(null);
  const categoriaActiva = categorias.find((categoria) => categoria.slug === activa);

  return (
    <>
      <header
        className={`sticky top-0 z-50 bg-blanco transition-shadow duration-300 ${bajo ? 'shadow-[0_1px_0_var(--color-borde)]' : ''}`}
        onMouseLeave={cerrarPanel}
        onKeyDown={(evento) => evento.key === 'Escape' && cerrarPanel()}
        onBlur={(evento) => !evento.currentTarget.contains(evento.relatedTarget) && cerrarPanel()}
      >
        <div className="contenedor grid h-16 grid-cols-[1fr_auto_1fr] items-center gap-4 lg:h-[76px]">
          <div className="flex items-center">
            <button
              type="button"
              className="-ml-2 p-2 lg:hidden"
              aria-label="Abrir menú"
              aria-expanded={menuMovil}
              onClick={() => setMenuMovil(true)}
            >
              <Menu size={23} strokeWidth={1.6} />
            </button>
            <nav aria-label="Categorías" className="hidden items-center gap-7 lg:flex">
              {categorias.map((categoria) => (
                <Link
                  key={categoria.slug}
                  to={`/catalogo?categoria=${categoria.slug}`}
                  onMouseEnter={() => setActiva(categoria.slug)}
                  onFocus={() => setActiva(categoria.slug)}
                  onClick={cerrarPanel}
                  className={`subraya py-6 text-base ${activa === categoria.slug ? 'subraya-activa' : ''}`}
                >
                  {categoria.nombre}
                </Link>
              ))}
              <Link
                to="/lookbook"
                onMouseEnter={cerrarPanel}
                className="subraya py-6 text-base"
              >
                Lookbook
              </Link>
              <Link
                to="/rebajas"
                onMouseEnter={cerrarPanel}
                className="subraya py-6 text-base text-vino"
              >
                Rebajas
              </Link>
              <Link
                to="/colecciones"
                onMouseEnter={cerrarPanel}
                className="subraya hidden py-6 text-base 2xl:block"
              >
                Colecciones
              </Link>
            </nav>
          </div>

          <Marca alNavegar={cerrarPanel} className="text-[2rem] lg:text-[2.6rem]" />

          <div className="flex items-center justify-end gap-1 sm:gap-2" onMouseEnter={cerrarPanel}>
            <button
              type="button"
              aria-label="Buscar"
              onClick={abrirBusqueda}
              className="p-2 transition-opacity hover:opacity-60"
            >
              <Search size={21} strokeWidth={1.6} />
            </button>
            <MenuCuenta usuario={usuario} cerrarSesion={cerrarSesion} />
            <Link
              to="/favoritos"
              aria-label={`Favoritos (${totalFavoritos})`}
              className="relative hidden p-2 transition-opacity hover:opacity-60 sm:block"
            >
              <Heart size={21} strokeWidth={1.6} />
              {totalFavoritos > 0 && <Contador valor={totalFavoritos} />}
            </Link>
            <button
              type="button"
              aria-label={`Carrito (${totalUnidades})`}
              onClick={abrirCarrito}
              className="relative -mr-2 p-2 transition-opacity hover:opacity-60"
            >
              <ShoppingBag size={21} strokeWidth={1.6} />
              {totalUnidades > 0 && <Contador key={totalUnidades} valor={totalUnidades} />}
            </button>
          </div>
        </div>

        {categoriaActiva && (
          <div className="hidden lg:block">
            <MenuCategoria categoria={categoriaActiva} alNavegar={cerrarPanel} />
          </div>
        )}
      </header>

      <MenuMovil
        abierto={menuMovil}
        cerrar={() => setMenuMovil(false)}
        categorias={categorias}
        usuario={usuario}
        totalFavoritos={totalFavoritos}
      />
    </>
  );
}

function Contador({ valor }) {
  return (
    <span
      aria-live="polite"
      className="latido absolute right-0 top-0 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-tinta px-1 text-[11px] font-medium text-blanco"
    >
      {valor}
    </span>
  );
}
