import { Link, useParams } from 'react-router-dom';
import { COLECCIONES, buscarColeccion } from '../datos/colecciones';
import { tituloPagina } from '../datos/tienda';
import { useProductos } from '../servicios/hooks';
import { formatearPrecio } from '../utils/formato';
import { totalLook } from '../utils/look';
import { useSeo } from '../utils/seo';
import { abrirWhatsapp } from '../utils/whatsapp';
import Aparecer from '../componentes/ui/Aparecer';
import PortadaPagina from '../componentes/ui/PortadaPagina';
import ProductoCard from '../componentes/ui/ProductoCard';
import NoEncontrado from './NoEncontrado';

export default function Coleccion() {
  const { slug } = useParams();
  const coleccion = buscarColeccion(slug);
  const { productos } = useProductos({});
  useSeo(coleccion && tituloPagina(coleccion.nombre), coleccion?.texto);

  if (!coleccion) return <NoEncontrado />;
  const prendas = coleccion.prendas
    .map((prenda) => productos.find((producto) => producto.slug === prenda))
    .filter(Boolean);
  const siguiente = COLECCIONES[(COLECCIONES.indexOf(coleccion) + 1) % COLECCIONES.length];

  return (
    <div key={slug}>
      <PortadaPagina
        titulo={coleccion.nombre}
        texto={coleccion.texto}
        imagen={coleccion.imagen}
        alt={coleccion.alt}
        acciones={[
          ['#prendas', 'Ver las prendas'],
          [() => abrirWhatsapp(`Hola, tengo una duda sobre la colección «${coleccion.nombre}»: `), 'Pedir consejo'],
        ]}
      />

      <section aria-label="Cómo combinarla" className="bg-gris">
        <ul className="contenedor grid gap-8 py-14 text-center sm:grid-cols-3 lg:py-20">
          {coleccion.claves.map((clave, indice) => (
            <Aparecer key={clave} como="li" orden={indice} className="mx-auto max-w-xs font-titulo text-2xl leading-snug">{clave}</Aparecer>
          ))}
        </ul>
      </section>

      <section id="prendas" className="contenedor scroll-mt-20 py-20 lg:py-28">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <h2 className="titulo-seccion">{prendas.length} prendas</h2>
          {prendas.length > 0 && <p className="text-lg">Todas juntas suman {formatearPrecio(totalLook(prendas))}</p>}
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-4 lg:gap-y-14">
          {prendas.map((producto, indice) => (
            <Aparecer key={producto.id} orden={indice % 4}><ProductoCard producto={producto} /></Aparecer>
          ))}
        </div>
      </section>

      <Link to={`/colecciones/${siguiente.slug}`} className="group relative block h-[60vh] min-h-[380px] overflow-hidden bg-tinta text-blanco">
        <img src={siguiente.imagen} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-[50%_30%] opacity-55 transition-transform duration-1000 ease-salida group-hover:scale-105" />
        <span className="absolute inset-0 flex flex-col items-center justify-center px-5 text-center">
          <span className="text-lg">Siguiente colección</span>
          <span className="mt-2 font-titulo text-[clamp(3rem,8vw,7.5rem)] leading-none tracking-[-0.035em]">{siguiente.nombre}</span>
        </span>
      </Link>
    </div>
  );
}
