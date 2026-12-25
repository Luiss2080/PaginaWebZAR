import { Link } from 'react-router-dom';
import { usePanel } from '../contexto';
import { dinero, fecha, fechaHora } from '../formato';
import Formulario from '../piezas/Formulario';
import Icono from '../piezas/Icono';
import { Lineas } from './Pedido';
import { PAGO_MOSTRADOR } from '../modulos';
import { pares } from '../campos';
import { escribirA } from '../../utils/whatsapp';

/** Prendas reservadas, abonos y entrega. */
export default function FichaApartado({ registro, relacionados: { lineas, abonos }, accion, enviar }) {
  const { raiz, marca, modulos, confirmar } = usePanel();
  const vivo = !['entregado', 'cancelado'].includes(registro.estado) && !modulos.apartados.soloLectura;
  const parte = Math.round((registro.abonado / registro.total) * 100);
  const anular = async () => {
    const motivo = await confirmar({ titulo: 'Anular el apartado', texto: 'Las prendas vuelven a las existencias.', motivo: 'Motivo', boton: 'Seguir', peligro: true });
    if (!motivo) return;
    const devolver = await confirmar({ titulo: `¿Devolver ${dinero(registro.abonado)}?`, texto: 'Si la devuelves, sale de la caja abierta. Si cancelas esta pregunta, no se anula nada.', boton: 'Devolver la señal' });
    if (devolver) accion('anular', { motivo, devolver: true }, 'Apartado anulado y señal devuelta');
  };
  const retener = async () => {
    const motivo = await confirmar({ titulo: 'Anular y quedarse con la señal', texto: `Las prendas vuelven a las existencias y ${dinero(registro.abonado)} quedan como ingreso.`, motivo: 'Motivo', boton: 'Anular', peligro: true });
    if (motivo) accion('anular', { motivo }, 'Apartado anulado');
  };
  return (
    <>
      <section className="p-carta">
        <div className="flex flex-wrap items-end justify-between gap-3"><h2>Abonado {dinero(registro.abonado)} de {dinero(registro.total)}</h2><b className="font-semibold">{parte} %</b></div>
        <div className="mt-3 h-3 bg-[color:var(--p-suave)]"><div className="p-crece h-full bg-[color:var(--p-acento)]" style={{ width: `${parte}%` }} /></div>
        {registro.motivo && <p className="mt-4 bg-[color:var(--p-mal-suave)] p-4 text-[color:var(--p-mal)]">Anulado. {registro.motivo}</p>}
        <div className="p-no-imprime mt-5 flex flex-wrap gap-2">
          {vivo && registro.saldo === 0 && <button type="button" className="p-boton" onClick={() => accion('entregar', {}, 'Apartado entregado')}><Icono nombre="bien" />Entregar</button>}
          {registro.pedido_id && <Link className="p-boton" to={`${raiz}/pedidos/${registro.pedido_id}`}>Ver la venta</Link>}
          {vivo && <a className="p-boton claro" target="_blank" rel="noreferrer" href={escribirA(registro.telefono, `Hola, ${registro.cliente}. Te escribimos de ${marca.nombre} por tu apartado ${registro.numero}: ${registro.saldo ? `queda un saldo de ${dinero(registro.saldo)} y vence el ${fecha(registro.vence)}.` : 'ya está saldado y puedes pasar a recogerlo.'}`)}>Recordar por WhatsApp</a>}
          {vivo && <button type="button" className="p-boton claro" onClick={anular}>Anular y devolver</button>}
          {vivo && <button type="button" className="p-boton claro" onClick={retener}>Anular y retener</button>}
        </div>
      </section>
      <section className="p-carta"><h2 className="mb-5">Prendas</h2><Lineas lineas={lineas} /></section>
      {vivo && registro.saldo > 0 && <Formulario key={registro.saldo} titulo="Registrar un abono" boton="Cobrar" inicial={{ importe: registro.saldo }} guardar={(v) => enviar('abonar', v, 'Abono registrado')} campos={[{ clave: 'importe', titulo: 'Importe (€)', tipo: 'dinero', obligatorio: true, ayuda: `Saldo: ${dinero(registro.saldo)}` }, { clave: 'metodo', titulo: 'Pago', tipo: 'lista', opciones: pares(PAGO_MOSTRADOR), obligatorio: true, defecto: 'efectivo' }]} />}
      <section className="p-carta overflow-x-auto">
        <h2 className="mb-4">Abonos</h2>
        <table className="p-tabla fichas">
          <thead><tr><th>Fecha</th><th>Pago</th><th>Atendió</th><th className="num">Importe</th></tr></thead>
          <tbody>{abonos.map((a, i) => <tr key={i}><td className="font-semibold">{fechaHora(a.fecha)}</td><td data-titulo="Pago">{PAGO_MOSTRADOR[a.metodo]}</td><td data-titulo="Atendió">{a.persona}</td><td data-titulo="Importe" className="num">{dinero(a.importe)}</td></tr>)}</tbody>
        </table>
      </section>
      {vivo && <Formulario key={registro.vence} id="plazo" titulo="Cambiar la fecha límite" boton="Cambiar" inicial={registro} guardar={(v) => enviar('prorrogar', v, 'Fecha límite cambiada')} campos={[{ clave: 'vence', titulo: 'Nueva fecha', tipo: 'fecha', obligatorio: true }]} />}
    </>
  );
}
