import { useEffect, useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { Outlet, useLocation } from 'react-router-dom';
import Topbar from './Topbar';
import Header from './Header';
import Footer from './Footer';
import DrawerCarrito from '../ui/DrawerCarrito';
import PanelBusqueda from '../ui/PanelBusqueda';
import Atencion from '../atencion/Atencion';
import { BarraComparar } from '../producto/Comparador';
import { suscribirRespaldo } from '../../servicios/api';

export default function Layout() {
  const { pathname, search, hash } = useLocation();
  const categoria = new URLSearchParams(search).get('categoria');
  const { scrollYProgress } = useScroll();
  const avance = useSpring(scrollYProgress, { stiffness: 160, damping: 30 });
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
      <motion.span aria-hidden="true" style={{ scaleX: avance }} className="pointer-events-none fixed inset-x-0 top-0 z-[54] h-[3px] origin-left bg-vino" />
      <Topbar />
      <Header />
      {respaldo && (
        <p className="bg-gris px-4 py-2 text-center">
          Mostrando el catálogo local porque el servidor no responde.
        </p>
      )}
      <motion.main
        key={pathname}
        id="contenido"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="flex-1"
      >
        <Outlet />
      </motion.main>
      <Footer />
      <DrawerCarrito />
      <PanelBusqueda />
      <BarraComparar />
      <Atencion />
    </div>
  );
}
