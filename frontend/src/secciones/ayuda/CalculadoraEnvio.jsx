import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCarrito } from '../../contextos/contextos';
import {
  calcularEnvio,
  faltaParaEnvioGratis,
  formatearPrecio,
  MINIMO_ENVIO_GRATIS,
} from '../../utils/formato';

const TOPE = 60;

export default function CalculadoraEnvio() {
  const { subtotal } = useCarrito();
  const [importe, setImporte] = useState(() => Math.min(TOPE, Math.round(subtotal) || 20));
  const envio = calcularEnvio(importe);
  const falta = faltaParaEnvioGratis(importe);

  return (
    <div>
      <label htmlFor="importe-envio" className="flex items-baseline justify-between gap-4 text-lg">
        Importe de tu compra
        <span className="font-titulo text-4xl">{formatearPrecio(importe)}</span>
      </label>
      <input
        id="importe-envio"
        type="range"
        min="5"
        max={TOPE}
        value={importe}
        onChange={(evento) => setImporte(Number(evento.target.value))}
        className="mt-6 h-11 w-full cursor-pointer accent-tinta"
      />

      <div aria-live="polite" className="mt-6 flex flex-wrap items-center justify-between gap-5 bg-tinta px-6 py-6 text-blanco">
        <div>
          <p className="font-titulo text-4xl">
            {envio === 0 ? 'Envío gratis' : `Envío: ${formatearPrecio(envio)}`}
          </p>
          <p className="mt-2 text-blanco/80">
            {falta > 0
              ? `Con ${formatearPrecio(falta)} más no pagarías envío.`
              : `Desde ${formatearPrecio(MINIMO_ENVIO_GRATIS)} lo pagamos nosotros.`}
          </p>
        </div>
        {falta > 0 && (
          <Link
            to={`/catalogo?max=${Math.max(15, Math.ceil(falta) + 5)}&orden=precio-asc`}
            className="inline-flex min-h-12 items-center bg-blanco px-6 font-medium text-tinta hover:bg-gris"
          >
            Ver prendas para completar
          </Link>
        )}
      </div>
    </div>
  );
}
