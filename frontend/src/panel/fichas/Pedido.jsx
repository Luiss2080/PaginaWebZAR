import { Link } from 'react-router-dom';
import { usePanel } from '../contexto';
import { dinero } from '../formato';
import Icono from '../piezas/Icono';

const PASOS_PEDIDO = { processing: 'Preparar', shipped: 'Marcar enviado', delivered: 'Marcar entregado', cancelled: 'Anular' };
const PASOS_DEVOLUCION = { approved: 'Aprobar', received: 'Marcar recibida', refunded: 'Reembolsar', rejected: 'Rechazar' };
const RUTA = ['pending', 'processing', 'shipped', 'delivered'];

export function Lineas({ lineas, ruta = 'prendas' }) {
  const { raiz } = usePanel();
  return (
    <ul className="grid gap-4">
      {lineas.map((l, i) => (
        <li key={i} className="flex items-center gap-4">
          {l.imagen && <img src={l.imagen} alt="" className="h-20 w-[60px] flex-none object-cover" />}
          <p className="min-w-0 flex-1"><Link to={`${raiz}/${ruta}/${l.prenda_id}`} className="font-semibold hover:underline">{l.prenda ?? 'Prenda retirada'}</Link><small className="block text-[color:var(--p-gris)]">{[l.talla && `Talla ${l.talla}`, l.color, `${l.cantidad} × ${dinero(l.precio)}`].filter(Boolean).join(' · ')}</small></p>
          <b className="font-semibold">{dinero(l.total)}</b>
        </li>
      ))}
    </ul>
  );
}

export function FichaPedido({ registro, relacionados: { lineas, extra, pasos }, accion }) {
  const { raiz, confirmar, estados } = usePanel();
  const direccion = leerDireccion(extra.direccion);
  const mover = async (estado) => {
    const cuerpo = { estado };
    if (estado === 'cancelled') {
      cuerpo.motivo = await confirmar({ titulo: 'Anular el pedido', texto: 'Las prendas vuelven al inventario. Este paso no se puede deshacer.', motivo: 'Motivo', boton: 'Anular', peligro: true });
      if (cuerpo.motivo === null) return;
    } else if (estado === 'shipped') {
      cuerpo.seguimiento = await confirmar({ titulo: 'Marcar como enviado', motivo: 'Código de seguimiento', opcional: true, boton: 'Marcar enviado' });
      if (cuerpo.seguimiento === null) return;
    }
    accion('estado', cuerpo, `Pedido: ${estados[estado][0].toLowerCase()}`);
  };
  const subtotal = lineas.reduce((suma, l) => suma + l.total, 0);
  const avance = RUTA.indexOf(registro.estado);

  return (
    <>
      <section className="p-carta">
        <h2 className="mb-5">Seguimiento</h2>
        {registro.estado === 'cancelled' ? <p className="bg-[color:var(--p-mal-suave)] p-4 text-[color:var(--p-mal)]">Anulado. {extra.motivo}</p>
          : <ol className="p-pasos">{RUTA.map((paso, i) => <li key={paso} className={i <= avance ? 'hecho' : ''}>{estados[paso][0]}</li>)}</ol>}
        {extra.seguimiento && <p className="mt-4">Código de seguimiento: <b className="font-semibold">{extra.seguimiento}</b></p>}
        <div className="p-no-imprime mt-5 flex flex-wrap gap-2">
          {pasos.map((paso) => <button key={paso} type="button" onClick={() => mover(paso)} className={`p-boton ${paso === 'cancelled' ? 'claro' : ''}`}>{PASOS_PEDIDO[paso]}</button>)}
          {['pending', 'failed'].includes(registro.pago) && registro.estado !== 'cancelled' && <button type="button" className="p-boton claro" onClick={() => accion('pago', { pago: 'paid' }, 'Pago registrado')}><Icono nombre="dinero" />Registrar pago</button>}
          {registro.pago === 'paid' && registro.estado === 'cancelled' && <button type="button" className="p-boton claro" onClick={() => accion('pago', { pago: 'refunded' }, 'Reembolso registrado')}>Registrar reembolso</button>}
        </div>
      </section>
      <section className="p-carta">
        <h2 className="mb-5">Prendas del pedido</h2>
        <Lineas lineas={lineas} />
        <dl className="p-datos mt-6 border-t border-[color:var(--p-borde)] pt-4">
          <div><dt>Subtotal</dt><dd>{dinero(subtotal)}</dd></div>
          {extra.descuento > 0 && <div><dt>Descuento {extra.cupon}</dt><dd>−{dinero(extra.descuento)}</dd></div>}
          <div><dt>Envío</dt><dd>{extra.envio > 0 ? dinero(extra.envio) : 'Gratis'}</dd></div>
          <div className="text-xl"><dt className="!text-[color:var(--p-tinta)]">Total</dt><dd className="font-semibold">{dinero(registro.total)}</dd></div>
        </dl>
      </section>
      <section className="p-carta">
        <h2 className="mb-3">Entrega</h2>
        <address className="not-italic">{direccion.map((parte) => <span key={parte} className="block">{parte}</span>)}</address>
        <p className="p-no-imprime mt-4"><Link className="underline underline-offset-4" to={`${raiz}/clientes/${extra.cliente_id}`}>Ver el historial del cliente</Link></p>
      </section>
    </>
  );
}

/** Los pedidos antiguos guardaban la dirección como texto libre. */
function leerDireccion(texto) {
  try {
    const d = JSON.parse(texto);
    return [d.nombre, d.direccion, [d.codigoPostal, d.ciudad].filter(Boolean).join(' '), d.pais, d.zona && `Zona: ${d.zona}`, d.telefono && `Teléfono: ${d.telefono}`].filter(Boolean);
  } catch {
    return [String(texto || 'Sin dirección')];
  }
}

export function FichaDevolucion({ registro, relacionados: { pasos }, accion }) {
  const { raiz, confirmar, estados } = usePanel();
  const mover = async (estado) => {
    const motivo = await confirmar({ titulo: PASOS_DEVOLUCION[estado], texto: estado === 'received' ? 'Las prendas del pedido volverán al inventario.' : estado === 'refunded' ? 'El pedido quedará como reembolsado. El dinero se devuelve desde tu medio de cobro.' : undefined, motivo: estado === 'rejected' ? 'Explicación para el cliente' : 'Nota para el cliente', opcional: estado !== 'rejected', boton: PASOS_DEVOLUCION[estado], peligro: estado === 'rejected' });
    if (motivo !== null) accion('estado', { estado, motivo }, `Devolución: ${estados[estado][0].toLowerCase()}`);
  };
  return (
    <section className="p-carta">
      <h2>{registro.motivo}</h2>
      <p className="mt-3 whitespace-pre-line">{registro.detalle || 'El cliente no añadió detalles.'}</p>
      {registro.resolucion && <p className="mt-4 bg-[color:var(--p-suave)] p-4">Respuesta enviada: {registro.resolucion}</p>}
      <div className="p-no-imprime mt-5 flex flex-wrap gap-2">
        {pasos.map((paso) => <button key={paso} type="button" onClick={() => mover(paso)} className={`p-boton ${paso === 'rejected' ? 'claro' : ''}`}>{PASOS_DEVOLUCION[paso]}</button>)}
        <Link to={`${raiz}/pedidos/${registro.pedido_id}`} className="p-boton claro">Ver el pedido</Link>
      </div>
    </section>
  );
}
