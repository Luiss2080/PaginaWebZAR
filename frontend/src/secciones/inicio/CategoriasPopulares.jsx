import { Link } from 'react-router-dom';
import { useCategorias } from '../../servicios/hooks';

const foto = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1100&h=1100&q=80`;

// Cada letra del nombre abre una categoría; el punto final guarda los accesorios.
const VENTANAS = {
  mujer: { signo: 'Z', imagen: foto('1483985988355-763728e1935b') },
  hombre: { signo: 'A', imagen: foto('1487222477894-8943e31ef7b2') },
  ninos: { signo: 'R', imagen: foto('1518831959646-742c3a14ebf7') },
  accesorios: { signo: '.', imagen: foto('1590874103328-eac38a683ce7') },
};

export default function CategoriasPopulares() {
  const categorias = useCategorias();
  const conVentana = categorias.filter((categoria) => VENTANAS[categoria.slug]);
  const resto = categorias.filter((categoria) => !VENTANAS[categoria.slug]);

  return (
    <section aria-labelledby="titulo-categorias" className="overflow-hidden pt-20 lg:pt-32">
      <div className="contenedor flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <h2 id="titulo-categorias" className="titulo-seccion">Entra por una letra</h2>
        <p className="max-w-sm text-lg">Tres letras y un punto: una puerta para cada parte de la tienda.</p>
      </div>

      <ul className="mt-8 flex justify-center gap-[0.5vw] lg:mt-4">
        {conVentana.map((categoria) => {
          const { signo, imagen } = VENTANAS[categoria.slug];
          return (
            <li key={categoria.slug} className="flex flex-col items-center">
              <Link
                to={`/catalogo?categoria=${categoria.slug}`}
                className="group flex flex-col items-center"
              >
                <span
                  aria-hidden="true"
                  className="letra-ventana block text-[35vw] font-black sm:text-[39vw] leading-[0.98]"
                  style={{ backgroundImage: `url(${imagen})` }}
                >
                  {signo}
                </span>
                <span className="text-[13px] font-medium underline-offset-8 group-hover:underline sm:text-xl lg:-mt-[2vw]">
                  {categoria.nombre}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      {resto.length > 0 && (
        <ul className="contenedor mt-10 flex flex-wrap justify-center gap-3">
          {resto.map((categoria) => (
            <li key={categoria.slug}>
              <Link to={`/catalogo?categoria=${categoria.slug}`} className="opcion">
                {categoria.nombre}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
