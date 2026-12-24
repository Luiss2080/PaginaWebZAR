import { Link } from 'react-router-dom';
import { useProductos } from '../../servicios/hooks';
import Aparecer from '../../componentes/ui/Aparecer';
import ProductoCard from '../../componentes/ui/ProductoCard';
import SkeletonGrilla from '../../componentes/ui/SkeletonGrilla';

export default function LanzamientosDestacados() {
  const { productos, cargando } = useProductos({});
  const novedades = productos.filter((producto) => producto.novedad).slice(0, 7);
  const [principal, ...resto] = novedades;

  return (
    <section className="contenedor pt-24 lg:pt-40">
      <Aparecer className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <h2 className="titulo-seccion">Acaba de llegar</h2>
        <Link to="/catalogo?orden=novedad" className="enlace">Ver todo lo nuevo</Link>
      </Aparecer>

      <div className="mt-10 lg:mt-14">
        {cargando && <SkeletonGrilla cantidad={4} />}
        {!cargando && principal && (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-5 lg:gap-x-6">
            <Aparecer className="col-span-2 lg:row-span-2">
              <ProductoCard producto={principal} grande />
            </Aparecer>
            {resto.map((producto, indice) => (
              <Aparecer key={producto.id} orden={indice % 3}>
                <ProductoCard producto={producto} />
              </Aparecer>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
