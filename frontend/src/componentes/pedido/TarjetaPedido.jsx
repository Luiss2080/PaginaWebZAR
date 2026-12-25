import { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiActiva, pedirDevolucion } from '../../servicios/api';
import { formatearFecha, formatearPrecio } from '../../utils/formato';
import { ESTADOS_DEVOLUCION, ESTADOS_PEDIDO, MOTIVOS_DEVOLUCION } from '../../utils/pedido';
import Recorrido from './Recorrido';

export default function TarjetaPedido({ pedido, repetir, actualizar }) {
  const [abierto, setAbierto] = useState(false);
  const puedeDevolver = apiActiva && pedido.estado === 'delivered' && (!pedido.devolucion || pedido.devolucion === 'rejected');
  return (
    <li className="bg-gris p-5 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><h2 className="font-cuerpo text-lg font-medium">{pedido.numero}</h2><p className="mt-1 text-gris-medio">{formatearFecha(pedido.fecha)}</p></div>
        <p className="font-titulo text-3xl">{formatearPrecio(pedido.total)}</p>
      </div>

      <div className="mt-6">
        {pedido.estado === 'cancelled' ? <p>{ESTADOS_PEDIDO.cancelled}. {pedido.motivo}</p> : <Recorrido estado={pedido.estado} />}
        {pedido.seguimiento && <p className="mt-4">Código de seguimiento: <strong className="font-medium">{pedido.seguimiento}</strong></p>}
        {pedido.devolucion && <p className="mt-4 bg-blanco px-4 py-3"><strong className="font-medium">{ESTADOS_DEVOLUCION[pedido.devolucion]}.</strong> {pedido.resolucion}</p>}
      </div>

      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {pedido.items.map((item, indice) => (
          <li key={indice} className="flex items-center gap-4">
            <img src={item.imagen} alt={item.nombre} loading="lazy" className="h-24 w-[72px] flex-none object-cover" />
            <div className="min-w-0">
              {item.productoId ? <Link to={`/producto/${item.productoId}`} className="underline-offset-4 hover:underline">{item.nombre}</Link> : <p>{item.nombre}</p>}
              <p className="text-[15px] text-gris-medio">{[item.talla, item.color].filter(Boolean).join(', ')}</p>
              <p className="text-[15px]">{item.cantidad} × {formatearPrecio(item.precio)}</p>
            </div>
          </li>
        ))}
      </ul>

      {(pedido.descuento > 0 || pedido.envio > 0) && <p className="mt-5 text-gris-medio">{pedido.descuento > 0 && `Descuento ${pedido.cupon ?? ''}: ${formatearPrecio(pedido.descuento)}. `}{pedido.envio > 0 && `Envío: ${formatearPrecio(pedido.envio)}.`}</p>}

      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" onClick={() => repetir(pedido)} className="boton-primario">Volver a comprar</button>
        {puedeDevolver && <button type="button" aria-expanded={abierto} onClick={() => setAbierto((v) => !v)} className="boton-secundario">Pedir una devolución</button>}
      </div>
      {abierto && puedeDevolver && <Devolucion numero={pedido.numero} alEnviar={() => { setAbierto(false); actualizar(); }} />}
    </li>
  );
}

function Devolucion({ numero, alEnviar }) {
  const [motivo, setMotivo] = useState('');
  const [detalle, setDetalle] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const enviar = async (evento) => {
    evento.preventDefault();
    if (!motivo) { setError('Elige un motivo.'); return; }
    setEnviando(true);
    try {
      await pedirDevolucion({ numero, motivo, detalle });
      alEnviar();
    } catch (fallo) { setError(fallo.message); setEnviando(false); }
  };
  return (
    <form onSubmit={enviar} className="mt-6 bg-blanco p-5 sm:p-7">
      <fieldset><legend className="font-titulo text-2xl">¿Por qué la devuelves?</legend>
        <div className="mt-4 flex flex-wrap gap-2">{MOTIVOS_DEVOLUCION.map((opcion) => <button key={opcion} type="button" aria-pressed={motivo === opcion} onClick={() => { setMotivo(opcion); setError(''); }} className="opcion">{opcion}</button>)}</div>
      </fieldset>
      <label className="mt-5 block">Detalles (opcional)<textarea rows={3} maxLength={1000} value={detalle} onChange={(e) => setDetalle(e.target.value)} className="campo mt-2" /></label>
      {error && <p role="alert" className="mt-3 text-vino">{error}</p>}
      <button type="submit" disabled={enviando} className="boton-primario mt-5 disabled:opacity-50">{enviando ? 'Enviando…' : 'Enviar solicitud'}</button>
    </form>
  );
}
