import { useState } from 'react';
import { useCarrito } from '../../contextos/contextos';
import { TABLAS } from '../../utils/tallas';
import { calcularDescuento, formatearPrecio } from '../../utils/formato';
import { abrirWhatsapp } from '../../utils/whatsapp';
import LogoWhatsapp from '../atencion/LogoWhatsapp';
import BotonFavorito from '../ui/BotonFavorito';
import SelectorCantidad from '../ui/SelectorCantidad';
import DatosProducto from './DatosProducto';
import ModalTalla from './ModalTalla';

export default function CompraProducto({ producto }) {
  const { agregar } = useCarrito();
  const unica = producto.tallas.length === 1;
  const [talla, setTalla] = useState(unica ? producto.tallas[0] : '');
  const [color, setColor] = useState(producto.colores[0]?.nombre ?? 'Única');
  const [cantidad, setCantidad] = useState(1);
  const [error, setError] = useState('');
  const [modal, setModal] = useState(false);
  const descuento = calcularDescuento(producto.precio, producto.precioAnterior);
  // El buscador solo ayuda si la prenda usa las tallas de la tabla (no números de calzado o vaquero).
  const tabla = TABLAS[producto.categoria];
  const conBuscador = tabla?.filas.some((fila) => producto.tallas.includes(fila.talla));

  const elegirTalla = (valor) => {
    setTalla(valor);
    setError(valor ? '' : 'Esta prenda no se hace en tu talla recomendada.');
  };

  const anadir = () => {
    if (!talla) {
      setError('Elige una talla para añadirla al carrito.');
      return;
    }
    agregar(producto, { talla, color, cantidad });
  };

  return (
    <div className="lg:sticky lg:top-28 lg:self-start">
      <h1 className="font-titulo text-4xl leading-[1.05] tracking-[-0.02em] sm:text-5xl">{producto.nombre}</h1>
      <p className="mt-4 flex flex-wrap items-baseline gap-x-3 text-2xl">
        {formatearPrecio(producto.precio)}
        {descuento > 0 && (
          <>
            <s className="text-lg text-gris-medio">{formatearPrecio(producto.precioAnterior)}</s>
            <span className="text-lg">−{descuento}%</span>
          </>
        )}
      </p>
      <p className="mt-6 max-w-lg text-lg leading-relaxed">{producto.descripcion}</p>

      {producto.colores.length > 0 && (
        <div className="mt-8">
          <p>Color: <strong className="font-medium">{color}</strong></p>
          {producto.colores.length > 1 && (
            <div role="group" aria-label="Color" className="mt-3 flex gap-3">
              {producto.colores.map((opcion) => (
                <button
                  key={opcion.nombre}
                  type="button"
                  onClick={() => setColor(opcion.nombre)}
                  aria-label={opcion.nombre}
                  aria-pressed={color === opcion.nombre}
                  className={`h-11 w-11 rounded-full border border-borde ring-offset-2 ${
                    color === opcion.nombre ? 'ring-2 ring-tinta' : ''
                  }`}
                  style={{ backgroundColor: opcion.hex }}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {unica ? (
        <p className="mt-6">Talla única</p>
      ) : (
        <div className="mt-8">
          <div className="flex items-center justify-between gap-4">
            <p id="etiqueta-talla">Talla{talla && <>: <strong className="font-medium">{talla}</strong></>}</p>
            {conBuscador && (
              <button type="button" onClick={() => setModal(true)} className="enlace">No sé mi talla</button>
            )}
          </div>
          <div role="group" aria-labelledby="etiqueta-talla" className="mt-3 grid grid-cols-5 gap-2">
            {producto.tallas.map((opcion) => (
              <button
                key={opcion}
                type="button"
                onClick={() => elegirTalla(opcion)}
                aria-pressed={talla === opcion}
                className="opcion min-w-0 px-1"
              >
                {opcion}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-8 flex gap-3">
        <SelectorCantidad valor={cantidad} onCambiar={setCantidad} max={10} />
        <button type="button" onClick={anadir} className="boton-primario flex-1">Añadir al carrito</button>
      </div>
      <p role="alert" className="mt-3 min-h-6">{error}</p>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
        <BotonFavorito producto={producto} conEtiqueta className="min-h-11" />
        <button
          type="button"
          onClick={() => abrirWhatsapp(`Hola, quiero consultar por «${producto.nombre}»${talla ? `, talla ${talla}` : ''} (${formatearPrecio(producto.precio)}).`)}
          className="inline-flex min-h-11 items-center gap-2 underline-offset-4 hover:underline"
        >
          <LogoWhatsapp className="h-5 w-5 text-whatsapp" /> Consultar por WhatsApp
        </button>
      </div>

      <DatosProducto producto={producto} />

      {modal && (
        <ModalTalla
          tipo={producto.categoria}
          tallas={producto.tallas}
          cerrar={() => setModal(false)}
          alElegir={elegirTalla}
        />
      )}
    </div>
  );
}
