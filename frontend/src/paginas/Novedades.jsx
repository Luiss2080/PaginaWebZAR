import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { tituloPagina } from '../datos/tienda';
import { useCategorias, useProductos } from '../servicios/hooks';
import { formatearPrecio } from '../utils/formato';
import { useSeo } from '../utils/seo';
import Aparecer from '../componentes/ui/Aparecer';
import ProductoCard from '../componentes/ui/ProductoCard';
import SkeletonGrilla from '../componentes/ui/SkeletonGrilla';

export default function Novedades() {
  const [categoria, setCategoria] = useState('');
  const { productos, cargando } = useProductos({ orden: 'novedad' });
  const categorias = useCategorias();
  useSeo(tituloPagina('Novedades'), 'Lo último en llegar a la tienda, por categoría.');

  const nuevas = productos.filter((producto) => producto.novedad);
  const [primera, segunda, ...resto] = nuevas.filter((producto) => !categoria || producto.categoria === categoria);
  const opciones = categorias.filter((cat) => nuevas.some((producto) => producto.categoria === cat.slug));

  return (
    <div className="pb-28">
      <header className="contenedor flex flex-col justify-between gap-8 pb-10 pt-12 lg:flex-row lg:items-end lg:pt-16">
        <div>
          <h1 className="font-titulo text-[clamp(3rem,9vw,8.5rem)] leading-[0.95] tracking-[-0.04em]">Recién llegado</h1>
          <p className="mt-8 max-w-xl text-lg sm:text-xl">
            {cargando ? 'Cargando las prendas nuevas…' : `${nuevas.length} prendas nuevas en la tienda. Lo que se agota no siempre vuelve.`}
          </p>
        </div>
        <div role="group" aria-label="Categoría" className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          <button type="button" aria-pressed={!categoria} onClick={() => setCategoria('')} className="opcion">Todo</button>
          {opciones.map((cat) => (
            <button key={cat.slug} type="button" aria-pressed={categoria === cat.slug} onClick={() => setCategoria(cat.slug)} className="opcion">
              {cat.nombre}
            </button>
          ))}
        </div>
      </header>

      {cargando ? <div className="contenedor"><SkeletonGrilla cantidad={8} /></div> : (
        <AnimatePresence mode="wait">
          <motion.div key={categoria} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>
            <div className="grid lg:grid-cols-2">
              {[primera, segunda].filter(Boolean).map((producto, indice) => (
                <Link
                  key={producto.id}
                  to={`/producto/${producto.id}`}
                  className={`group flex flex-col ${indice ? 'bg-arena lg:flex-col-reverse' : 'bg-gris'} ${segunda ? '' : 'lg:col-span-2 lg:flex-row'}`}
                >
                  <span className={`block overflow-hidden ${segunda ? 'aspect-[4/5]' : 'aspect-[4/5] lg:w-1/2'}`}>
                    <img src={producto.imagenes[0].replace(/w=900&h=1200/, 'w=1400&h=1750')} alt={producto.nombre} className="h-full w-full object-cover transition-transform duration-1000 ease-salida group-hover:scale-105" />
                  </span>
                  <span className="flex flex-1 flex-col justify-center px-5 py-10 sm:px-12 lg:py-14">
                    <span className="font-titulo text-4xl leading-tight tracking-[-0.02em] lg:text-5xl">{producto.nombre}</span>
                    <span className="mt-4 max-w-md text-lg leading-relaxed">{producto.descripcion}</span>
                    <span className="mt-6 flex items-center gap-6 text-xl">
                      {formatearPrecio(producto.precio)}
                      <span className="enlace group-hover:underline-offset-[10px]">Ver la prenda</span>
                    </span>
                  </span>
                </Link>
              ))}
            </div>
            <div className="contenedor grid grid-cols-2 gap-x-3 gap-y-10 pt-16 sm:gap-x-5 lg:grid-cols-4 lg:gap-y-14">
              {resto.map((producto, indice) => (
                <Aparecer key={producto.id} orden={indice % 4}><ProductoCard producto={producto} /></Aparecer>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      )}

      <section className="contenedor pt-24 text-center lg:pt-32">
        <Aparecer>
          <h2 className="titulo-seccion">¿Con qué te lo pones?</h2>
          <p className="mx-auto mt-5 max-w-lg text-lg">Cada colección reúne prendas nuevas y de siempre que combinan entre sí.</p>
          <Link to="/colecciones" className="boton-primario mt-8">Ver colecciones</Link>
        </Aparecer>
      </section>
    </div>
  );
}
