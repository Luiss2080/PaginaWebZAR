import { Link } from 'react-router-dom';
import { CAPITULOS } from '../datos/lookbook';
import { tituloPagina } from '../datos/tienda';
import { useProductos } from '../servicios/hooks';
import { useSeo } from '../utils/seo';
import Capitulo from '../secciones/Capitulo';

export default function Lookbook() {
  const { productos } = useProductos({});
  useSeo(tituloPagina('Lookbook'), 'Tres días y un mismo armario: oficina, sábado y lluvia, con cada prenda enlazada.');

  const prendasDe = (slugs) =>
    slugs.map((slug) => productos.find((producto) => producto.slug === slug)).filter(Boolean);

  return (
    <div className="pb-28">
      <header className="contenedor pt-14 lg:pt-20">
        <h1 className="font-titulo text-[clamp(3rem,10.5vw,10.5rem)] leading-[0.92] tracking-[-0.045em]">
          Un armario, tres días
        </h1>
        <div className="mt-8 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <p className="max-w-lg text-lg leading-relaxed sm:text-xl">
            La misma tienda vista de lunes a domingo. Todo lo que aparece debajo de cada capítulo se
            puede comprar.
          </p>
          <nav aria-label="Capítulos" className="flex flex-wrap gap-2">
            {CAPITULOS.map((capitulo) => (
              <a key={capitulo.id} href={`#${capitulo.id}`} className="opcion">{capitulo.titulo}</a>
            ))}
          </nav>
        </div>
      </header>

      {CAPITULOS.map((capitulo, indice) => (
        <Capitulo
          key={capitulo.id}
          capitulo={capitulo}
          prendas={prendasDe(capitulo.prendas)}
          invertido={indice % 2 === 1}
        />
      ))}

      <div className="contenedor flex flex-col items-start gap-6 pt-28 lg:pt-40">
        <h2 className="titulo-seccion">Ahora, el tuyo</h2>
        <Link to="/#arma-tu-look" className="boton-primario">Armar mi conjunto</Link>
      </div>
    </div>
  );
}
