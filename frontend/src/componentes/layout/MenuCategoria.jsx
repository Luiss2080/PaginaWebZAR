import { Link } from 'react-router-dom';
import { ZONAS } from '../../datos/zonas';

/** Panel que se abre bajo una categoría: tipos de prenda a la izquierda, foto a la derecha. */
export default function MenuCategoria({ categoria, alNavegar }) {
  const base = `/catalogo?categoria=${categoria.slug}`;
  const zonas = categoria.slug === 'accesorios' ? [] : ZONAS;

  return (
    <div className="panel-superior absolute inset-x-0 top-full border-b border-borde bg-blanco">
      <div className="contenedor grid grid-cols-[1fr_1fr_1.2fr] items-center gap-12 py-10">
        <div>
          <p className="font-titulo text-5xl tracking-[-0.02em]">{categoria.nombre}</p>
          <p className="mt-4 max-w-xs text-gris-medio">{categoria.descripcion}</p>
        </div>
        <ul className="flex flex-col gap-3 text-lg">
          <li>
            <Link to={base} onClick={alNavegar} className="hover:underline hover:underline-offset-4">
              Ver todo
            </Link>
          </li>
          {zonas.map((zona) => (
            <li key={zona.valor}>
              <Link
                to={`${base}&zona=${zona.valor}`}
                onClick={alNavegar}
                className="hover:underline hover:underline-offset-4"
              >
                {zona.nombre}
              </Link>
            </li>
          ))}
          <li>
            <Link to="/pagina/tallas" onClick={alNavegar} className="hover:underline hover:underline-offset-4">
              Encontrar mi talla
            </Link>
          </li>
        </ul>
        <Link to={base} onClick={alNavegar} className="block h-56 overflow-hidden bg-gris">
          <img src={categoria.imagen} alt="" className="h-full w-full object-cover object-[50%_25%] transition-transform duration-700 ease-salida hover:scale-105" />
        </Link>
      </div>
    </div>
  );
}
