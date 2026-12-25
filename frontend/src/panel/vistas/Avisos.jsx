import { Link } from 'react-router-dom';
import { useLectura, usePanel } from '../contexto';
import { Carga, Encabezado, Insignia, Vacio } from '../piezas/Basicas';
import Icono from '../piezas/Icono';

/** Todo lo que espera una respuesta, con sus primeros registros. */
export default function Avisos() {
  const { avisosDe, contadores, refrescar } = usePanel();
  const pendientes = avisosDe.filter(([clave]) => contadores[clave] > 0);
  const total = pendientes.reduce((suma, [clave]) => suma + contadores[clave], 0);
  return (
    <>
      <Encabezado miga={[['Avisos']]} titulo={total ? `${total} ${total === 1 ? 'aviso' : 'avisos'}` : 'Todo'} resalte={total ? 'por atender' : 'al día'} subtitulo="Cada grupo se vacía solo cuando resuelves sus registros." icono="campana">
        <button type="button" className="p-boton" onClick={refrescar}><Icono nombre="actualizar" />Actualizar</button>
      </Encabezado>
      {!pendientes.length && <Vacio titulo="No hay nada pendiente">Los pedidos, mensajes y vencimientos nuevos aparecerán aquí.</Vacio>}
      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-2">{pendientes.map(([clave, texto, consulta]) => <Grupo key={`${clave}-${contadores[clave]}`} clave={clave} texto={texto} consulta={consulta} />)}</div>
    </>
  );
}

function Grupo({ clave, texto, consulta }) {
  const { raiz, modulos, contadores } = usePanel();
  const modulo = modulos[clave];
  const { datos, error } = useLectura(`${clave}${consulta}${consulta ? '&' : '?'}filas=5`);
  return (
    <section className="p-carta">
      <div className="mb-3 flex items-center gap-3"><span className="p-cuadro"><Icono nombre={modulo.icono} /></span><h2 className="flex-1">{texto}</h2><span className="p-cuenta !text-base">{contadores[clave]}</span></div>
      {error && <p className="text-[color:var(--p-mal)]">{error}</p>}
      {!datos && !error && <Carga alto={180} />}
      <ul>
        {datos?.filas.map((fila) => (
          <li key={fila.id}>
            <Link to={`${raiz}/${clave}/${fila.id}`} className="flex items-center gap-3 border-t border-[color:var(--p-borde)] px-1 py-2.5 hover:bg-[color:var(--p-suave)]">
              <span className="min-w-0 flex-1"><b className="p-corte block font-semibold">{fila[modulo.nombre]}</b>{fila[modulo.debajo] && <small className="p-corte block text-[color:var(--p-gris)]">{fila[modulo.debajo]}</small>}</span>
              <Insignia estado={fila.estado} />
            </Link>
          </li>
        ))}
      </ul>
      <Link to={`${raiz}/${clave}${consulta}`} className="p-boton claro mt-4 w-full">Ver todo</Link>
    </section>
  );
}
