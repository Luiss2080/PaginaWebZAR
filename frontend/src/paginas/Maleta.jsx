import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Layers, Luggage, RotateCcw } from 'lucide-react';
import { useCarrito } from '../contextos/contextos';
import { TIENDA, tituloPagina } from '../datos/tienda';
import { useProductos } from '../servicios/hooks';
import { formatearPrecio } from '../utils/formato';
import { totalLook } from '../utils/look';
import { prepararMaleta } from '../utils/maleta';
import { useSeo } from '../utils/seo';
import Aparecer from '../componentes/ui/Aparecer';
import PortadaPagina from '../componentes/ui/PortadaPagina';

const PARA = [['mujer', 'Mujer'], ['hombre', 'Hombre'], ['ninos', 'Niños']];
const CLIMAS = [['frio', 'Frío'], ['templado', 'Templado'], ['calor', 'Calor']];
const CONSEJOS = [
  ['Enrolla el punto', 'Jerséis y camisetas ocupan menos y llegan con menos marcas.'],
  ['Lo pesado, puesto', 'Viaja con el abrigo y el zapato más grande: no gastan sitio.'],
  ['Una paleta', 'Con dos colores de base, casi todo combina con todo.'],
  ['Deja hueco', 'Un cuarto de la maleta vacío a la ida es sitio a la vuelta.'],
];

export default function Maleta() {
  useSeo(tituloPagina('Maleta de viaje'), 'Dinos los días y el clima y te proponemos una maleta con prendas que combinan.');
  const { productos, cargando } = useProductos({});
  const { agregar } = useCarrito();
  const [viaje, setViaje] = useState({ dias: 5, clima: 'templado', para: 'mujer' });
  const [quitadas, setQuitadas] = useState([]);
  const [tallas, setTallas] = useState({});
  const [aviso, setAviso] = useState('');

  const maleta = useMemo(() => prepararMaleta(productos, viaje), [productos, viaje]);
  const piezas = maleta.piezas.filter((pieza) => !quitadas.includes(pieza.id));
  const tallaDe = (pieza) => tallas[pieza.id] ?? (pieza.tallas.length === 1 ? pieza.tallas[0] : '');
  const cambiar = (dato) => {
    setViaje((previo) => ({ ...previo, ...dato }));
    setQuitadas([]);
    setAviso('');
  };

  const llevar = async () => {
    const faltan = piezas.filter((pieza) => !tallaDe(pieza)).length;
    if (faltan) {
      setAviso(faltan === 1 ? 'Falta elegir la talla de una prenda.' : `Falta elegir la talla de ${faltan} prendas.`);
      return;
    }
    setAviso('');
    for (const pieza of piezas) {
      // En serie: con la API cada respuesta trae el carrito completo y no deben pisarse.
      await agregar(pieza, { talla: tallaDe(pieza), color: pieza.colores[0]?.nombre ?? 'Única', cantidad: 1 });
    }
  };

  const grupo = (etiqueta, opciones, clave) => (
    <fieldset>
      <legend className="mb-3 text-lg">{etiqueta}</legend>
      <div className="grid grid-cols-3 gap-2">
        {opciones.map(([valor, texto]) => (
          <button key={valor} type="button" aria-pressed={viaje[clave] === valor} onClick={() => cambiar({ [clave]: valor })} className="opcion !px-2">{texto}</button>
        ))}
      </div>
    </fieldset>
  );

  return (
    <>
      <PortadaPagina
        titulo="Menos maleta, más viaje"
        texto="Dinos cuántos días te vas y qué tiempo hará. Te proponemos pocas prendas que se combinan entre ellas."
        imagen="https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1400&q=80"
        alt="Mochila azul marino sobre un fondo liso"
        acciones={[['#preparar', 'Preparar la maleta'], ['/catalogo', 'Ver el catálogo']]}
        notas={[[Luggage, 'Pensada para equipaje de mano'], [Layers, 'Te decimos cuántos conjuntos salen'], [RotateCcw, `${TIENDA.diasDevolucion} días para devolver lo que no uses`]]}
      />

      <section id="preparar" className="scroll-mt-16 bg-gris py-16 lg:py-24">
        <div className="contenedor grid gap-12 lg:grid-cols-[1fr_1.9fr] lg:gap-20">
          <div className="space-y-8 self-start lg:sticky lg:top-28">
            <h2 className="titulo-seccion">Tu viaje</h2>
            {grupo('¿Para quién?', PARA, 'para')}
            {grupo('¿Qué tiempo hará?', CLIMAS, 'clima')}
            <label className="block">
              <span className="flex items-baseline justify-between text-lg">Días <span className="font-titulo text-4xl">{viaje.dias}</span></span>
              <input type="range" min="2" max="14" value={viaje.dias} onChange={(evento) => cambiar({ dias: Number(evento.target.value) })} className="mt-3 w-full cursor-pointer accent-tinta" />
            </label>
          </div>

          <div>
            <p role="status" className="font-titulo text-3xl leading-tight sm:text-4xl">
              {cargando ? 'Preparando…' : `${maleta.piezas.length} prendas, ${maleta.conjuntos} conjuntos distintos`}
            </p>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              <AnimatePresence mode="popLayout" initial={false}>
                {piezas.map((pieza) => (
                  <motion.li
                    key={pieza.id}
                    layout
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="flex gap-4 bg-blanco"
                  >
                    <Link to={`/producto/${pieza.id}`} className="w-28 flex-none overflow-hidden">
                      <img src={pieza.imagenes[0]} alt={pieza.nombre} loading="lazy" className="h-full w-full object-cover" />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col py-4 pr-4">
                      <p className="leading-snug">{pieza.nombre}</p>
                      <p className="mt-0.5 text-gris-medio">{formatearPrecio(pieza.precio)}</p>
                      <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                        {pieza.tallas.length > 1 ? (
                          <select
                            aria-label={`Talla de ${pieza.nombre}`}
                            value={tallaDe(pieza)}
                            onChange={(evento) => { setTallas((previas) => ({ ...previas, [pieza.id]: evento.target.value })); setAviso(''); }}
                            className="min-h-10 border border-borde bg-blanco px-2"
                          >
                            <option value="">Talla</option>
                            {pieza.tallas.map((talla) => <option key={talla}>{talla}</option>)}
                          </select>
                        ) : <span className="text-gris-medio">Talla única</span>}
                        <button type="button" onClick={() => setQuitadas((previas) => [...previas, pieza.id])} aria-label={`Quitar ${pieza.nombre}`} className="min-h-10 underline underline-offset-4">Quitar</button>
                      </div>
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            {quitadas.length > 0 && <button type="button" onClick={() => setQuitadas([])} className="enlace mt-6">Devolver las prendas quitadas</button>}
            <div className="mt-8 flex flex-col gap-4 bg-tinta p-6 text-blanco sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <p className="font-titulo text-4xl">{formatearPrecio(totalLook(piezas))}</p>
              <div className="sm:text-right">
                <button type="button" onClick={llevar} disabled={!piezas.length} className="inline-flex min-h-13 w-full items-center justify-center bg-blanco px-8 text-lg font-medium text-tinta transition hover:bg-arena disabled:opacity-50 sm:w-auto">Añadir al carrito</button>
                <p role="alert" className="min-h-6 pt-2 text-blanco/80">{aviso}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="contenedor grid gap-12 py-20 lg:grid-cols-[1fr_1.9fr] lg:gap-20 lg:py-28">
        <h2 className="titulo-seccion">Antes de cerrarla</h2>
        <dl className="grid gap-x-14 gap-y-10 sm:grid-cols-2">
          {CONSEJOS.map(([titulo, texto], indice) => (
            <Aparecer key={titulo} orden={indice}>
              <dt className="font-titulo text-3xl">{titulo}</dt>
              <dd className="mt-2 text-lg leading-relaxed">{texto}</dd>
            </Aparecer>
          ))}
        </dl>
      </section>
    </>
  );
}
