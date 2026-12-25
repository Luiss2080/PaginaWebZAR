import { useState } from 'react';
import { Link } from 'react-router-dom';
import { tituloPagina } from '../datos/tienda';
import { useCategorias, useProductos } from '../servicios/hooks';
import { calcularDescuento, formatearPrecio } from '../utils/formato';
import { useSeo } from '../utils/seo';
import Aparecer from '../componentes/ui/Aparecer';
import ProductoCard from '../componentes/ui/ProductoCard';
import SkeletonGrilla from '../componentes/ui/SkeletonGrilla';

const ORDENES = { descuento: 'Mayor rebaja', ahorro: 'Más ahorro', precio: 'Menor precio' };
const rebaja = (p) => calcularDescuento(p.precio, p.precioAnterior);

export default function Rebajas() {
  useSeo(tituloPagina('Rebajas'), 'Prendas rebajadas de mujer, hombre, niños y accesorios.');
  const { productos, cargando } = useProductos({});
  const categorias = useCategorias();
  const [categoria, setCategoria] = useState('');
  const [orden, setOrden] = useState('descuento');
  const todas = productos.filter((p) => rebaja(p) > 0);
  const mayor = [...todas].sort((a, b) => rebaja(b) - rebaja(a))[0];
  const visibles = todas.filter((p) => !categoria || p.categoria === categoria).sort({ descuento: (a, b) => rebaja(b) - rebaja(a), ahorro: (a, b) => (b.precioAnterior - b.precio) - (a.precioAnterior - a.precio), precio: (a, b) => a.precio - b.precio }[orden]);
  const conRebaja = categorias.filter((c) => todas.some((p) => p.categoria === c.slug));

  return (
    <>
      <section className="grid bg-vino text-blanco lg:min-h-[70vh] lg:grid-cols-2">
        <div className="flex flex-col justify-center px-5 py-16 sm:px-12 lg:px-16">
          <h1 className="font-titulo text-[clamp(3.4rem,10vw,9rem)] leading-[0.92] tracking-[-0.04em]">{mayor ? `Hasta −${rebaja(mayor)}%` : 'Rebajas'}</h1>
          <p className="mt-6 max-w-md text-lg">{todas.length} {todas.length === 1 ? 'prenda rebajada' : 'prendas rebajadas'} mientras queden tallas.</p>
          {mayor && <Link to={`/producto/${mayor.id}`} className="mt-8 inline-flex min-h-12 w-fit items-center bg-blanco px-7 font-medium text-tinta hover:bg-arena">Ver la mayor rebaja</Link>}
        </div>
        {mayor && <Link to={`/producto/${mayor.id}`} className="group relative block min-h-[420px] overflow-hidden"><img src={mayor.imagenes[0]} alt={mayor.nombre} className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105" /><span className="absolute bottom-0 left-0 bg-blanco px-6 py-4 text-tinta"><span className="block font-titulo text-2xl">{mayor.nombre}</span>{formatearPrecio(mayor.precio)} <s className="ml-2 text-gris-medio">{formatearPrecio(mayor.precioAnterior)}</s></span></Link>}
      </section>
      <div className="contenedor pb-28 pt-14">
        <div className="flex flex-wrap justify-between gap-5">
          <div role="group" aria-label="Categoría" className="flex flex-wrap gap-2">{[{ slug: '', nombre: 'Todo' }, ...conRebaja].map((c) => <button key={c.slug} type="button" aria-pressed={categoria === c.slug} onClick={() => setCategoria(c.slug)} className="opcion">{c.nombre}</button>)}</div>
          <div role="group" aria-label="Orden" className="flex flex-wrap gap-2">{Object.entries(ORDENES).map(([clave, texto]) => <button key={clave} type="button" aria-pressed={orden === clave} onClick={() => setOrden(clave)} className="opcion">{texto}</button>)}</div>
        </div>
        {cargando ? <div className="mt-12"><SkeletonGrilla cantidad={8} /></div> : (
          <div key={categoria + orden} className="mt-12 grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-6">{visibles.map((p, i) => <Aparecer key={p.id} orden={i % 4}><ProductoCard producto={p} /></Aparecer>)}</div>
        )}
      </div>
    </>
  );
}
