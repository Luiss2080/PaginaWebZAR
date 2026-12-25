import { Link } from 'react-router-dom';
import { usePanel } from '../contexto';
import { dinero, fecha, fechaHora } from '../formato';
import { Encabezado } from '../piezas/Basicas';
import Icono from '../piezas/Icono';
import { PAGO_MOSTRADOR } from '../modulos';

export default function Recibo({ venta, otra }) {
  const { raiz, yo, marca } = usePanel();
  return (
    <>
      <Encabezado miga={[['Ventas'], ['Mostrador']]} titulo={venta.apartar ? 'Apartado' : 'Venta'} resalte={venta.apartar ? 'registrado' : 'registrada'} icono="caja">
        <button type="button" className="p-boton" onClick={() => window.print()}><Icono nombre="imprimir" />Imprimir</button>
        <Link className="p-boton" to={`${raiz}/${venta.apartar ? 'apartados' : 'pedidos'}/${venta.id}`}>{venta.apartar ? 'Ver el apartado' : 'Ver el pedido'}</Link>
        <button type="button" className="p-boton fuerte" onClick={otra}><Icono nombre="mas" />Otra venta</button>
      </Encabezado>
      <section className="p-carta p-recibo">
        <h2>{marca.nombre}</h2>
        <p className="mb-5 text-[color:var(--p-gris)]">Recibo {venta.numero}, {fechaHora(new Date().toISOString())}</p>
        <ul className="grid gap-3">{venta.lineas.map((l, i) => <li key={i} className="flex justify-between gap-4"><span>{l.cantidad} × {l.nombre}<small className="block text-[color:var(--p-gris)]">{[l.talla && `Talla ${l.talla}`, l.color].filter(Boolean).join(', ')}</small></span><b className="font-semibold">{dinero(l.subtotal)}</b></li>)}</ul>
        <dl className="p-datos mt-5 border-t border-[color:var(--p-borde)] pt-4">
          <div><dt>Pago</dt><dd>{PAGO_MOSTRADOR[venta.metodo]}</dd></div>
          {venta.cliente && <div><dt>Cliente</dt><dd>{venta.cliente}</dd></div>}
          <div><dt>Atendió</dt><dd>{yo.nombre}</dd></div>
          <div className="text-xl"><dt className="!text-[color:var(--p-tinta)]">Total</dt><dd className="font-semibold">{dinero(venta.total)}</dd></div>
          {venta.apartar && <><div><dt>Señal</dt><dd>{dinero(venta.sena)}</dd></div><div><dt>Saldo</dt><dd className="font-semibold">{dinero(venta.total - venta.sena)}</dd></div><div><dt>Fecha límite</dt><dd>{fecha(venta.vence)}</dd></div></>}
        </dl>
      </section>
    </>
  );
}
