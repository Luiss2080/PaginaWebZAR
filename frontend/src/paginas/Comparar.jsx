import { Link } from 'react-router-dom';
import { tituloPagina } from '../datos/tienda';
import { useProductos } from '../servicios/hooks';
import { alternarComparar, useLista } from '../servicios/useLista';
import { formatearPrecio } from '../utils/formato';
import { useSeo } from '../utils/seo';
import Aparecer from '../componentes/ui/Aparecer';
import EstadoVacio from '../componentes/ui/EstadoVacio';

const FILAS = [
  ['Precio', (p) => formatearPrecio(p.precio)],
  ['Composición', (p) => p.composicion || 'Consúltanos'],
  ['Tallas', (p) => p.tallas.join(', ')],
  ['Colores', (p) => p.colores.map((c) => c.nombre).join(', ')],
  ['Rebaja', (p) => (p.precioAnterior ? `${formatearPrecio(p.precioAnterior - p.precio)} menos` : 'Sin rebaja')],
  ['Cómo es', (p) => p.descripcion],
];

export default function Comparar() {
  useSeo(tituloPagina('Comparar prendas'), 'Pon hasta tres prendas lado a lado.');
  const ids = useLista('zar-comparar');
  const { productos, cargando } = useProductos({});
  const prendas = ids.map((id) => productos.find((p) => p.id === id)).filter(Boolean);
  if (cargando) return <div className="min-h-[70vh]" />;
  if (!prendas.length) return <EstadoVacio nivel="h1" titulo="Compara antes de elegir" mensaje="Abre una prenda y pulsa «Comparar». Puedes poner hasta tres lado a lado."><Link to="/catalogo" className="boton-primario">Ir al catálogo</Link></EstadoVacio>;
  const barata = Math.min(...prendas.map((p) => p.precio));
  return (
    <div className="contenedor pb-28 pt-12 lg:pt-16">
      <h1 className="font-titulo text-[clamp(2.8rem,8vw,7rem)] leading-[0.98] tracking-[-0.035em]">Lado a lado</h1>
      <div className="-mx-5 mt-10 overflow-x-auto px-5 [scrollbar-width:thin]">
        <table className="w-full min-w-[640px] table-fixed text-left align-top">
          <caption className="sr-only">Comparación de prendas</caption>
          <thead><tr>
            <th scope="col" className="w-28 sm:w-40"><span className="sr-only">Dato</span></th>
            {prendas.map((p, i) => (
              <th key={p.id} scope="col" className="p-2 align-top font-normal">
                <Aparecer orden={i}>
                  <Link to={`/producto/${p.id}`} className="group block overflow-hidden bg-gris"><img src={p.imagenes[0]} alt="" className="aspect-[3/4] w-full object-cover transition-transform duration-700 group-hover:scale-105" /></Link>
                  <Link to={`/producto/${p.id}`} className="mt-4 block font-titulo text-2xl leading-tight hover:underline">{p.nombre}</Link>
                  <button type="button" onClick={() => alternarComparar(p.id)} className="mt-2 min-h-11 text-gris-medio underline underline-offset-4 hover:text-tinta">Quitar</button>
                </Aparecer>
              </th>
            ))}
          </tr></thead>
          <tbody>
            {FILAS.map(([dato, leer], i) => (
              <tr key={dato} className={i % 2 ? '' : 'bg-gris'}>
                <th scope="row" className="p-4 align-top font-medium">{dato}</th>
                {prendas.map((p) => <td key={p.id} className="p-4 align-top">{leer(p)}{dato === 'Precio' && prendas.length > 1 && p.precio === barata && <span className="ml-2 inline-block bg-arena px-2 py-0.5 text-[15px]">La más económica</span>}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {prendas.length < 3 && <Link to="/catalogo" className="boton-secundario mt-10">Añadir otra prenda</Link>}
    </div>
  );
}
