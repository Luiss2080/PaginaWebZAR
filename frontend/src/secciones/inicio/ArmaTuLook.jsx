import { useState } from 'react';
import { useProductos } from '../../servicios/hooks';
import { useCarrito } from '../../contextos/contextos';
import { piezasParaLook, siguienteIndice, totalLook } from '../../utils/look';
import { formatearPrecio } from '../../utils/formato';
import PiezaLook from './PiezaLook';

const PARTES = [
  ['superior', 'Arriba'],
  ['inferior', 'Abajo'],
  ['complemento', 'Complemento'],
];
const GENEROS = [
  ['mujer', 'Mujer'],
  ['hombre', 'Hombre'],
];
const INICIO = { superior: 0, inferior: 0, complemento: 0 };

export default function ArmaTuLook() {
  const { productos, cargando } = useProductos({});
  const { agregar } = useCarrito();
  const [genero, setGenero] = useState('mujer');
  const [indices, setIndices] = useState(INICIO);
  const [tallas, setTallas] = useState({});
  const [aviso, setAviso] = useState('');

  const opciones = piezasParaLook(productos, genero);
  const partes = PARTES.filter(([zona]) => opciones[zona].length > 0);
  const elegidas = partes.map(([zona]) => opciones[zona][indices[zona] % opciones[zona].length]);
  const tallaDe = (pieza) => tallas[pieza.id] ?? (pieza.tallas.length === 1 ? pieza.tallas[0] : '');

  if (cargando || partes.length < 2) return null;

  const cambiarGenero = (valor) => {
    setGenero(valor);
    setIndices(INICIO);
    setAviso('');
  };

  const mover = (zona, paso) => {
    setIndices((previos) => ({
      ...previos,
      [zona]: siguienteIndice(previos[zona], paso, opciones[zona].length),
    }));
    setAviso('');
  };

  const anadirConjunto = async () => {
    const sinTalla = elegidas.filter((pieza) => !tallaDe(pieza));
    if (sinTalla.length > 0) {
      setAviso(`Falta la talla de: ${sinTalla.map((pieza) => pieza.nombre.toLowerCase()).join(', ')}.`);
      return;
    }
    setAviso('');
    for (const pieza of elegidas) {
      // En serie: con la API cada respuesta trae el carrito completo y no deben pisarse.
      await agregar(pieza, {
        talla: tallaDe(pieza),
        color: pieza.colores[0]?.nombre ?? 'Única',
        cantidad: 1,
      });
    }
  };

  return (
    <section id="arma-tu-look" className="mt-28 scroll-mt-16 bg-tinta py-20 text-blanco lg:mt-44 lg:py-28">
      <div className="contenedor">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <h2 className="titulo-seccion">Arma tu conjunto</h2>
            <p className="mt-5 max-w-xl text-lg text-blanco/80">
              Cambia cada pieza con las flechas, elige las tallas y llévatelo entero.
            </p>
          </div>
          <div role="group" aria-label="Para quién" className="grid grid-cols-2 bg-blanco/10 p-1">
            {GENEROS.map(([valor, texto]) => (
              <button
                key={valor}
                type="button"
                aria-pressed={genero === valor}
                onClick={() => cambiarGenero(valor)}
                className={`min-h-11 px-8 text-center transition-colors ${
                  genero === valor ? 'bg-blanco text-tinta' : 'hover:bg-blanco/10'
                }`}
              >
                {texto}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-12 grid gap-10 sm:grid-cols-3 sm:gap-4 lg:gap-6">
          {partes.map(([zona, nombre], posicion) => (
            <PiezaLook
              key={zona}
              nombre={nombre}
              pieza={elegidas[posicion]}
              cuantas={opciones[zona].length}
              talla={tallaDe(elegidas[posicion])}
              alMover={(paso) => mover(zona, paso)}
              alElegirTalla={(talla) => {
                setTallas((previas) => ({ ...previas, [elegidas[posicion].id]: talla }));
                setAviso('');
              }}
            />
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <p aria-live="polite" className="font-titulo text-4xl tracking-[-0.02em] lg:text-5xl">
            {formatearPrecio(totalLook(elegidas))}
          </p>
          <div className="flex flex-col gap-3 sm:items-end">
            <button
              type="button"
              onClick={anadirConjunto}
              className="inline-flex min-h-14 items-center justify-center bg-blanco px-9 text-lg font-medium text-tinta transition hover:bg-gris active:scale-[0.98]"
            >
              Añadir las {elegidas.length} piezas
            </button>
            <p role="alert" className="min-h-6 text-blanco/80">{aviso}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
