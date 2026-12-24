import { useCarrito } from '../../contextos/contextos';
import { TIENDA } from '../../datos/tienda';
import { faltaParaEnvioGratis, formatearPrecio, MINIMO_ENVIO_GRATIS } from '../../utils/formato';

/** El aviso responde al carrito: dice cuánto falta para el envío gratis. */
export default function Topbar() {
  const { subtotal } = useCarrito();
  const falta = faltaParaEnvioGratis(subtotal);
  const envio =
    subtotal === 0
      ? `Envío gratis desde ${formatearPrecio(MINIMO_ENVIO_GRATIS)}`
      : falta > 0
        ? `Te faltan ${formatearPrecio(falta)} para el envío gratis`
        : 'Tu pedido ya tiene envío gratis';

  return (
    <div className="bg-tinta text-blanco">
      <div className="contenedor flex items-center justify-center gap-10 py-2 text-center text-sm">
        <span aria-live="polite">{envio}</span>
        <span className="hidden sm:inline">{TIENDA.diasDevolucion} días para devolver</span>
      </div>
    </div>
  );
}
