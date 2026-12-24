import { AnimatePresence, motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Trash2, X } from 'lucide-react';
import { useCarrito } from '../../contextos/contextos';
import { useOverlayAccesible } from '../../servicios/accesibilidad';
import { faltaParaEnvioGratis, formatearPrecio, MINIMO_ENVIO_GRATIS } from '../../utils/formato';
import SelectorCantidad from './SelectorCantidad';
import EstadoVacio from './EstadoVacio';

export default function DrawerCarrito() {
  const { lineas, abierto, cerrar, cambiarCantidad, quitar, vaciar, subtotal, totalUnidades } =
    useCarrito();
  const contenedorRef = useOverlayAccesible(abierto, cerrar);

  const falta = faltaParaEnvioGratis(subtotal);

  return (
    <AnimatePresence>
      {abierto && (
    <motion.div
      key="carrito"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-[60]"
      role="dialog"
      aria-modal="true"
      aria-label="Carrito de compra"
    >
      <button
        type="button"
        aria-label="Cerrar carrito"
        onClick={cerrar}
        className="absolute inset-0 h-full w-full cursor-default bg-tinta/50"
      />

      <motion.aside
        ref={contenedorRef}
        tabIndex={-1}
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
        className="absolute right-0 top-0 flex h-full w-full max-w-lg flex-col bg-blanco outline-none"
      >
        <header className="flex items-center justify-between px-6 py-5">
          <h2 className="font-titulo text-3xl">Carrito ({totalUnidades})</h2>
          <button
            type="button"
            onClick={cerrar}
            aria-label="Cerrar carrito"
            className="p-1 transition-opacity hover:opacity-60"
          >
            <X size={20} />
          </button>
        </header>

        {lineas.length === 0 ? (
          <EstadoVacio
            titulo="Tu carrito está vacío"
            mensaje="Explora la nueva colección y añade tus prendas favoritas."
          >
            <Link to="/catalogo" onClick={cerrar} className="boton-primario">
              Ir al catálogo
            </Link>
          </EstadoVacio>
        ) : (
          <>
            <div className="px-6 pb-4">
              <p aria-live="polite">
                {falta > 0
                  ? `Te faltan ${formatearPrecio(falta)} para el envío gratis`
                  : 'Tu pedido tiene envío gratis'}
              </p>
              <div className="mt-2 h-1.5 overflow-hidden bg-borde" aria-hidden="true">
                <div
                  className="h-full origin-left bg-tinta transition-transform duration-300"
                  style={{ transform: `scaleX(${Math.min(1, subtotal / MINIMO_ENVIO_GRATIS)})` }}
                />
              </div>
            </div>
            <ul className="flex-1 overflow-y-auto px-6">
              <AnimatePresence initial={false}>
              {lineas.map((linea) => (
                <motion.li
                  key={linea.idLinea}
                  layout
                  exit={{ opacity: 0, x: 40 }}
                  transition={{ duration: 0.28 }}
                  className="flex gap-4 py-4"
                >
                  <img
                    src={linea.imagen}
                    alt={linea.nombre}
                    className="h-36 w-28 flex-none bg-gris object-cover"
                  />
                  <div className="flex flex-1 flex-col">
                    <div className="flex justify-between gap-4">
                      <p className="text-lg leading-snug">{linea.nombre}</p>
                      <button
                        type="button"
                        onClick={() => quitar(linea.idLinea)}
                        aria-label={`Quitar ${linea.nombre}`}
                        className="-mr-2 -mt-1 self-start p-2 text-gris-medio transition-colors hover:text-tinta"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                    <p className="mt-1 text-gris-medio">
                      {linea.talla} · {linea.color}
                    </p>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <SelectorCantidad
                        valor={linea.cantidad}
                        onCambiar={(cantidad) => cambiarCantidad(linea.idLinea, cantidad)}
                      />
                      <span className="text-lg">{formatearPrecio(linea.precio * linea.cantidad)}</span>
                    </div>
                  </div>
                </motion.li>
              ))}
              </AnimatePresence>
            </ul>

            <footer className="bg-gris px-6 py-6">
              <div className="flex items-center justify-between text-xl">
                <span>Subtotal</span>
                <span>{formatearPrecio(subtotal)}</span>
              </div>
              <p className="mt-1 text-gris-medio">
                {falta > 0 ? 'El envío se suma en el siguiente paso.' : 'Envío incluido.'}
              </p>
              <Link to="/checkout" onClick={cerrar} className="boton-primario mt-5 w-full">
                Tramitar pedido
              </Link>
              <button
                type="button"
                onClick={vaciar}
                className="mt-3 min-h-11 w-full text-gris-medio transition-colors hover:text-tinta"
              >
                Vaciar carrito
              </button>
            </footer>
          </>
        )}
      </motion.aside>
    </motion.div>
      )}
    </AnimatePresence>
  );
}
