import { usePanel } from '../contexto';
import { dinero, fecha } from '../formato';
import Icono from '../piezas/Icono';

const Texto = ({ children, vacio }) => <p className="whitespace-pre-line">{children || <span className="text-[color:var(--p-gris)]">{vacio}</span>}</p>;

export function FichaGasto({ registro, accion }) {
  return (
    <section className="p-carta">
      <h2>{dinero(registro.importe)}</h2>
      <p className="mb-5 mt-1 text-[color:var(--p-gris)]">{registro.estado === 'pagado' ? 'Pagado' : registro.estado === 'vencido' ? 'Venció' : 'Vence'} el {fecha(registro.dia)}</p>
      <Texto vacio="Sin notas.">{registro.nota}</Texto>
      <div className="p-no-imprime mt-5 flex flex-wrap gap-2">
        {registro.estado !== 'pagado' && <button type="button" className="p-boton" onClick={() => accion('pagar', {}, 'Gasto pagado')}><Icono nombre="dinero" />Marcar como pagado</button>}
        <button type="button" className="p-boton claro" onClick={() => accion('repetir', {}, 'Cargado para el mes siguiente')}><Icono nombre="actualizar" />Repetir el mes siguiente</button>
      </div>
    </section>
  );
}

export function FichaTarea({ registro, accion }) {
  const { estados } = usePanel();
  return (
    <section className="p-carta">
      <h2 className="mb-3">Detalle</h2>
      <Texto vacio="Sin más detalle.">{registro.detalle}</Texto>
      <div className="p-no-imprime mt-5 flex flex-wrap gap-2">
        {registro.pasos.map((paso) => <button key={paso} type="button" className={`p-boton ${paso === 'hecha' ? '' : 'claro'}`} onClick={() => accion('estado', { estado: paso }, `Tarea: ${estados[paso][0].toLowerCase()}`)}>Marcar como {estados[paso][0].toLowerCase()}</button>)}
      </div>
    </section>
  );
}

export function FichaComunicado({ registro }) {
  return <section className="p-carta"><Texto>{registro.texto}</Texto></section>;
}
