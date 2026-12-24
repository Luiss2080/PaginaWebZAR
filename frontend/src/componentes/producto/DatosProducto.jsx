import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { TIENDA } from '../../datos/tienda';
import { TEJIDOS } from '../../datos/tejidos';
import { normalizar } from '../../utils/texto';
import { COSTO_ENVIO, formatearPrecio, MINIMO_ENVIO_GRATIS } from '../../utils/formato';

function Apartado({ titulo, children, abierto }) {
  return (
    <details open={abierto} className="group bg-gris">
      <summary className="flex list-none items-center justify-between px-5 py-4 text-lg font-medium [&::-webkit-details-marker]:hidden">
        {titulo}
        <Plus size={20} aria-hidden="true" className="transition-transform duration-200 group-open:rotate-45" />
      </summary>
      <div className="px-5 pb-6 leading-relaxed">{children}</div>
    </details>
  );
}

export default function DatosProducto({ producto }) {
  const composicion = producto.composicion ?? '';
  const tejido = TEJIDOS.find(({ nombre }) => normalizar(composicion).includes(normalizar(nombre)));

  return (
    <div className="mt-10 flex flex-col gap-2">
      {composicion && (
        <Apartado titulo="Tejido y cuidados" abierto>
          <p>{composicion}.</p>
          {tejido && (
            <ul className="mt-3 list-disc space-y-1 pl-5">
              {tejido.cuidados.map((cuidado) => <li key={cuidado}>{cuidado}</li>)}
            </ul>
          )}
        </Apartado>
      )}
      <Apartado titulo="Envío y devolución">
        <p>
          Envío gratis desde {formatearPrecio(MINIMO_ENVIO_GRATIS)}; por debajo cuesta{' '}
          {formatearPrecio(COSTO_ENVIO)}. Tienes {TIENDA.diasDevolucion} días para devolver.
        </p>
        <Link to="/pagina/devoluciones" className="enlace mt-3">Cómo se devuelve</Link>
      </Apartado>
    </div>
  );
}
