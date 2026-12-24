import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { SlidersHorizontal } from 'lucide-react';
import { useCategorias, useMarcas, useProductos } from '../servicios/hooks';
import { useSeo } from '../utils/seo';
import { ZONAS } from '../datos/zonas';
import { tituloPagina } from '../datos/tienda';
import { zonaDe } from '../utils/look';
import { useFiltrosCatalogo } from '../componentes/catalogo/useFiltrosCatalogo';
import FiltrosActivos from '../componentes/catalogo/FiltrosActivos';
import PanelFiltros from '../componentes/catalogo/PanelFiltros';
import ProductoCard from '../componentes/ui/ProductoCard';
import SkeletonGrilla from '../componentes/ui/SkeletonGrilla';
import EstadoVacio from '../componentes/ui/EstadoVacio';
import Breadcrumbs from '../componentes/ui/Breadcrumbs';

const ordenes = [
  { valor: 'novedad', etiqueta: 'Novedades primero' },
  { valor: 'precio-asc', etiqueta: 'Menor precio' },
  { valor: 'precio-desc', etiqueta: 'Mayor precio' },
];

const nombreDesdeSlug = (slug) =>
  slug.replace(/-/g, ' ').replace(/^zar\b/, 'ZAR').replace(/^\w/, (letra) => letra.toUpperCase());

export default function Catalogo() {
  const [panelAbierto, setPanelAbierto] = useState(false);
  const categorias = useCategorias();
  const marcasApi = useMarcas();
  const nombreMarca = (slug) =>
    marcasApi.find((marca) => marca.slug === slug)?.nombre ?? nombreDesdeSlug(slug);
  const { filtros, etiquetas, actualizar, alternarLista, limpiar } = useFiltrosCatalogo(nombreMarca);

  const { productos, cargando } = useProductos(filtros);
  // Las opciones salen de la categoría abierta, para no ofrecer tallas que no existen en ella.
  const { productos: deCategoria } = useProductos({ categoria: filtros.categoria });

  const opciones = useMemo(() => {
    const colores = new Map();
    deCategoria.forEach((producto) =>
      producto.colores.forEach((color) => colores.set(color.nombre, color.hex)),
    );
    return {
      tallas: [...new Set(deCategoria.flatMap((producto) => producto.tallas))],
      colores: [...colores].map(([nombre, hex]) => ({ nombre, hex })),
      marcas: [...new Set(deCategoria.map((producto) => producto.marca).filter(Boolean))].sort(),
      zonas: ZONAS.filter((zona) => deCategoria.some((producto) => zonaDe(producto) === zona.valor)),
    };
  }, [deCategoria]);

  const categoria = categorias.find((cat) => cat.slug === filtros.categoria);
  const titulo = categoria?.nombre ?? 'Toda la tienda';
  const descripcion =
    categoria?.descripcion ?? 'Mujer, hombre, niños y accesorios en un solo lugar.';
  useSeo(tituloPagina(titulo), descripcion);

  const claseTipo = (activo) =>
    `min-h-11 whitespace-nowrap px-5 text-center transition-colors ${
      activo ? 'bg-tinta text-blanco' : 'bg-gris hover:bg-borde'
    }`;

  return (
    <div className="contenedor pb-28">
      <Breadcrumbs items={[{ label: 'Inicio', to: '/' }, { label: titulo }]} />

      <header className="flex flex-col justify-between gap-5 pt-2 lg:flex-row lg:items-end">
        <h1 className="font-titulo text-[clamp(3.2rem,9vw,8.5rem)] leading-[0.95] tracking-[-0.04em]">{titulo}</h1>
        <p className="max-w-sm text-lg lg:pb-3">{descripcion}</p>
      </header>

      <nav aria-label="Categorías del catálogo" className="-mx-5 mt-8 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
        {opciones.zonas.length > 1 && filtros.categoria ? (
          <>
            <button type="button" aria-pressed={!filtros.zona} onClick={() => actualizar('zona', '')} className={claseTipo(!filtros.zona)}>
              Ver todo
            </button>
            {opciones.zonas.map((zona) => (
              <button
                key={zona.valor}
                type="button"
                aria-pressed={filtros.zona === zona.valor}
                onClick={() => actualizar('zona', zona.valor)}
                className={claseTipo(filtros.zona === zona.valor)}
              >
                {zona.nombre}
              </button>
            ))}
          </>
        ) : (
          categorias.map((cat) => (
            <Link
              key={cat.slug}
              to={`/catalogo?categoria=${cat.slug}`}
              className={`flex items-center ${claseTipo(cat.slug === filtros.categoria)}`}
            >
              {cat.nombre}
            </Link>
          ))
        )}
      </nav>

      <div className="sticky top-16 z-30 mt-6 flex items-center justify-between gap-4 bg-blanco py-3 lg:top-[76px]">
        <button type="button" onClick={() => setPanelAbierto(true)} className="inline-flex min-h-11 items-center gap-2.5 font-medium">
          <SlidersHorizontal size={19} aria-hidden="true" />
          Filtrar{etiquetas.length > 0 && ` (${etiquetas.length})`}
        </button>
        <p aria-live="polite" className="hidden sm:block">
          {cargando ? 'Cargando…' : `${productos.length} ${productos.length === 1 ? 'prenda' : 'prendas'}`}
        </p>
        <label>
          <span className="sr-only">Ordenar por</span>
          <select
            value={filtros.orden}
            onChange={(evento) => actualizar('orden', evento.target.value)}
            className="min-h-11 bg-blanco text-right font-medium"
          >
            {ordenes.map((orden) => (
              <option key={orden.valor} value={orden.valor}>{orden.etiqueta}</option>
            ))}
          </select>
        </label>
      </div>

      <FiltrosActivos etiquetas={etiquetas} limpiar={limpiar} />

      <div className="mt-6">
        {cargando && <SkeletonGrilla cantidad={8} />}
        {!cargando && productos.length === 0 && (
          <EstadoVacio
            titulo="Nada con esos filtros"
            mensaje="Quita alguno de los filtros activos o mira la categoría completa."
          >
            <button type="button" onClick={limpiar} className="boton-primario">Quitar filtros</button>
          </EstadoVacio>
        )}
        {!cargando && productos.length > 0 && (
          <div className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-3 lg:gap-y-14 xl:grid-cols-4">
            {productos.map((producto) => (
              <ProductoCard key={producto.id} producto={producto} />
            ))}
          </div>
        )}
      </div>

      <PanelFiltros
        abierto={panelAbierto}
        cerrar={() => setPanelAbierto(false)}
        filtros={filtros}
        tallas={opciones.tallas}
        colores={opciones.colores}
        marcas={opciones.marcas.map((slug) => ({ slug, nombre: nombreMarca(slug) }))}
        total={productos.length}
        alternarLista={alternarLista}
        actualizar={actualizar}
        limpiar={limpiar}
      />
    </div>
  );
}
