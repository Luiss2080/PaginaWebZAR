import { Link } from 'react-router-dom';
import BotonFavorito from './BotonFavorito';
import { calcularDescuento, formatearPrecio } from '../../utils/formato';

export default function ProductoCard({ producto, grande = false }) {
  const descuento = calcularDescuento(producto.precio, producto.precioAnterior);
  const [principal, detalle] = producto.imagenes;

  return (
    <article className="group relative">
      <div className="relative aspect-[3/4] overflow-hidden bg-gris">
        <img
          src={principal}
          alt={producto.nombre}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-salida group-hover:scale-105"
        />
        {detalle && (
          <img
            src={detalle}
            alt=""
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />
        )}
        {descuento > 0 && (
          <span className="absolute bottom-0 left-0 bg-vino px-3 py-1.5 text-[15px] font-medium text-blanco">
            −{descuento}%
          </span>
        )}
      </div>

      <BotonFavorito
        producto={producto}
        className="absolute right-2 top-2 z-10 h-10 w-10 justify-center rounded-full bg-blanco"
      />

      <div className={grande ? 'mt-4' : 'mt-3'}>
        <h3 className={`font-cuerpo leading-snug ${grande ? 'text-2xl' : 'text-base sm:text-[17px]'}`}>
          {/* El enlace cubre la tarjeta entera; el favorito queda por encima. */}
          <Link to={`/producto/${producto.id}`} className="underline-offset-4 after:absolute after:inset-0 group-hover:underline">
            {producto.nombre}
          </Link>
        </h3>
        <p className={`mt-1 ${grande ? 'text-xl' : 'text-base'}`}>
          {formatearPrecio(producto.precio)}
          {descuento > 0 && (
            <s className="ml-2 text-gris-medio">{formatearPrecio(producto.precioAnterior)}</s>
          )}
        </p>
        {producto.colores.length > 1 && (
          <p className="mt-1 text-[15px] text-gris-medio">{producto.colores.length} colores</p>
        )}
      </div>
    </article>
  );
}
