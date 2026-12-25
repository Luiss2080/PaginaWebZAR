import { lazy, Suspense } from 'react';
import { MotionConfig } from 'framer-motion';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from './componentes/layout/Layout';
import Inicio from './paginas/Inicio';
import Catalogo from './paginas/Catalogo';
import DetalleProducto from './paginas/DetalleProducto';
import Favoritos from './paginas/Favoritos';
import Login from './paginas/Login';
import Registro from './paginas/Registro';
import Estatica from './paginas/Estatica';
import NoEncontrado from './paginas/NoEncontrado';
import Checkout from './paginas/Checkout';
import Pedidos from './paginas/Pedidos';
import Seguimiento from './paginas/Seguimiento';
import Rebajas from './paginas/Rebajas';
import Comparar from './paginas/Comparar';
import Lookbook from './paginas/Lookbook';
import Novedades from './paginas/Novedades';
import Colecciones from './paginas/Colecciones';
import Coleccion from './paginas/Coleccion';
import Maleta from './paginas/Maleta';
import Cuidados from './paginas/Cuidados';
import Nosotros from './paginas/Nosotros';
import Cuenta from './paginas/Cuenta';
import CuentaProveedor from './contextos/CuentaProveedor';
import FavoritosProveedor from './contextos/FavoritosProveedor';
import CarritoProveedor from './contextos/CarritoProveedor';
import BusquedaProveedor from './contextos/BusquedaProveedor';

// El panel se descarga solo cuando alguien del equipo entra.
const Panel = lazy(() => import('./panel/Entrada'));

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
    <BrowserRouter>
      <CuentaProveedor>
        <FavoritosProveedor>
          <CarritoProveedor>
            <BusquedaProveedor>
              <Routes>
                <Route path="panel/*" element={<Suspense fallback={null}><Panel /></Suspense>} />
                <Route element={<Layout />}>
                  <Route index element={<Inicio />} />
                  <Route path="catalogo" element={<Catalogo />} />
                  <Route path="producto/:id" element={<DetalleProducto />} />
                  <Route path="lookbook" element={<Lookbook />} />
                  <Route path="novedades" element={<Novedades />} />
                  <Route path="colecciones" element={<Colecciones />} />
                  <Route path="colecciones/:slug" element={<Coleccion />} />
                  <Route path="maleta" element={<Maleta />} />
                  <Route path="cuidados" element={<Cuidados />} />
                  <Route path="nosotros" element={<Nosotros />} />
                  <Route path="cuenta" element={<Cuenta />} />
                  <Route path="favoritos" element={<Favoritos />} />
                  <Route path="checkout" element={<Checkout />} />
                  <Route path="pedidos" element={<Pedidos />} />
                  <Route path="seguimiento" element={<Seguimiento />} />
                  <Route path="rebajas" element={<Rebajas />} />
                  <Route path="comparar" element={<Comparar />} />
                  <Route path="login" element={<Login />} />
                  <Route path="registro" element={<Registro />} />
                  <Route path="pagina/:slug" element={<Estatica />} />
                  <Route path="*" element={<NoEncontrado />} />
                </Route>
              </Routes>
            </BusquedaProveedor>
          </CarritoProveedor>
        </FavoritosProveedor>
      </CuentaProveedor>
    </BrowserRouter>
    </MotionConfig>
  );
}
