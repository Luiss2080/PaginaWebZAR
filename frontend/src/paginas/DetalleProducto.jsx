import { useParams } from 'react-router-dom';
import { useCategorias, useProducto, useProductos } from '../servicios/hooks';
import { useSeo } from '../utils/seo';
import { tituloPagina } from '../datos/tienda';
import { zonaDe } from '../utils/look';
import Breadcrumbs from '../componentes/ui/Breadcrumbs';
import CompraProducto from '../componentes/producto/CompraProducto';
import ProductoCard from '../componentes/ui/ProductoCard';
import NoEncontrado from './NoEncontrado';

/** Lo que se lleva CON la prenda: otras zonas de su categoría y algún accesorio. */
function paraCombinar(producto, productos) {
  const zona = zonaDe(producto);
  const otros = productos.filter((item) => item.id !== producto.id);
  const deOtraZona = otros.filter(
    (item) => item.categoria === producto.categoria && zonaDe(item) !== zona && zona !== 'complemento',
  );
  const accesorios = otros.filter((item) => item.categoria === 'accesorios');
  return [...deOtraZona.slice(0, 2), ...accesorios].slice(0, 4);
}

export default function DetalleProducto() {
  const { id } = useParams();
  const { producto, cargando } = useProducto(id);
  const { productos } = useProductos({});
  const categorias = useCategorias();

  useSeo(tituloPagina(producto?.nombre ?? 'Prenda'), producto?.descripcion);

  if (cargando) return <CargandoDetalle />;
  if (!producto) return <NoEncontrado />;

  const categoria = categorias.find((cat) => cat.slug === producto.categoria);
  const combinan = paraCombinar(producto, productos);

  return (
    <div className="contenedor pb-28">
      <Breadcrumbs
        items={[
          { label: 'Inicio', to: '/' },
          { label: categoria?.nombre ?? 'Catálogo', to: `/catalogo?categoria=${producto.categoria}` },
          { label: producto.nombre },
        ]}
      />

      <div className="grid gap-10 lg:grid-cols-[1.45fr_1fr] lg:gap-16 xl:gap-24">
        <div className="-mx-5 flex snap-x snap-mandatory gap-2 overflow-x-auto [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-3">
          {producto.imagenes.map((imagen, indice) => (
            <img
              key={imagen}
              src={imagen}
              alt={indice === 0 ? producto.nombre : `Detalle de ${producto.nombre.toLowerCase()}`}
              className="aspect-[3/4] w-[88%] flex-none snap-center bg-gris object-cover sm:w-full"
            />
          ))}
        </div>
        <CompraProducto key={producto.id} producto={producto} />
      </div>

      {combinan.length > 0 && (
        <section className="pt-24 lg:pt-36">
          <h2 className="titulo-seccion">Llévalo con</h2>
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
            {combinan.map((item) => <ProductoCard key={item.id} producto={item} />)}
          </div>
        </section>
      )}
    </div>
  );
}

function CargandoDetalle() {
  return (
    <div className="contenedor grid animate-pulse gap-10 py-16 lg:grid-cols-[1.45fr_1fr]">
      <div className="aspect-[3/2] bg-gris" />
      <div className="space-y-4">
        <div className="h-12 w-3/4 bg-gris" />
        <div className="h-7 w-1/4 bg-gris" />
        <div className="h-24 bg-gris" />
      </div>
    </div>
  );
}
