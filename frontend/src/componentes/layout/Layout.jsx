import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Topbar from './Topbar';
import Header from './Header';
import Footer from './Footer';
import DrawerCarrito from '../ui/DrawerCarrito';
import PanelBusqueda from '../ui/PanelBusqueda';
import Atencion from '../atencion/Atencion';
import { suscribirRespaldo } from '../../servicios/api';

export default function Layout() {
  const { pathname, search, hash } = useLocation();
  const categoria = new URLSearchParams(search).get('categoria');
  const [respaldo, setRespaldo] = useState(false);

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      return undefined;
    }
    // La sección puede esperar al catálogo: se busca durante un momento y se desiste.
    let intentos = 0;
    const reloj = setInterval(() => {
      const destino = document.getElementById(hash.slice(1));
      intentos += 1;
      if (destino) destino.scrollIntoView();
      if (destino || intentos > 20) clearInterval(reloj);
    }, 100);
    return () => clearInterval(reloj);
  }, [pathname, categoria, hash]);

  useEffect(() => suscribirRespaldo(() => setRespaldo(true)), []);

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:bg-tinta focus:px-5 focus:py-3 focus:text-blanco"
      >
        Saltar al contenido
      </a>
      <Topbar />
      <Header />
      {respaldo && (
        <p className="bg-gris px-4 py-2 text-center">
          Mostrando el catálogo local porque el servidor no responde.
        </p>
      )}
      <main id="contenido" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <DrawerCarrito />
      <PanelBusqueda />
      <Atencion />
    </div>
  );
}
