import { Link } from 'react-router-dom';
import { usePanel } from '../contexto';
import Icono from './Icono';
import { Persona, Valor } from './Basicas';

const DERECHA = ['dinero', 'numero'];

export default function Tabla({ modulo, filas, orden, ordenar, abrir, eliminar }) {
  const { raiz } = usePanel();
  const { clave, columnas } = modulo;
  return (
    <div className="overflow-x-auto">
      <table className="p-tabla fichas">
        <caption className="sr-only">{modulo.titulo}</caption>
        <thead>
          <tr>
            {columnas.map((c) => {
              const activa = orden[0] === c.orden && c.orden;
              return (
                <th key={c.clave} scope="col" className={DERECHA.includes(c.tipo) ? 'num' : ''} aria-sort={activa ? (orden[1] === 'asc' ? 'ascending' : 'descending') : undefined}>
                  {c.orden ? (
                    <button type="button" onClick={() => ordenar(c.orden, activa && orden[1] === 'desc' ? 'asc' : 'desc')}>
                      {c.titulo}<span aria-hidden="true" className={activa ? '' : 'opacity-30'}>{activa && orden[1] === 'asc' ? '↑' : '↓'}</span>
                    </button>
                  ) : c.titulo}
                </th>
              );
            })}
            <th scope="col"><span className="sr-only">Acciones</span></th>
          </tr>
        </thead>
        <tbody>
          {filas.map((fila) => {
            const editable = !modulo.editable || modulo.editable(fila);
            return <tr key={fila.id} className="cursor-pointer" onClick={(e) => !e.target.closest('a, button') && !window.getSelection().toString() && abrir(fila)}>
              {columnas.map((c, i) => (
                <td key={c.clave} data-titulo={c.titulo} className={DERECHA.includes(c.tipo) ? 'num' : ''}>
                  {i === 0 ? <Principal modulo={modulo} fila={fila} columna={c} ruta={`${raiz}/${clave}/${fila.id}`} /> : <Valor tipo={c.tipo} valor={c.textos ? c.textos[fila[c.clave]] ?? fila[c.clave] : fila[c.clave]} fila={fila} />}
                </td>
              ))}
              <td>
                <div className="p-acciones">
                  <Link className="p-accion" to={`${raiz}/${clave}/${fila.id}`} aria-label="Ver la ficha" title="Ver"><Icono nombre="ver" /></Link>
                  {modulo.campos && !modulo.sinEdicion && editable && <Link className="p-accion" to={`${raiz}/${clave}/${fila.id}/editar`} aria-label="Editar" title="Editar"><Icono nombre="editar" /></Link>}
                  {modulo.borrar && editable && !(modulo.ocultar && !fila.visible) && <button type="button" className="p-accion mal" onClick={() => eliminar(fila)} aria-label={modulo.ocultar ? 'Ocultar' : 'Eliminar'} title={modulo.ocultar ? 'Ocultar' : 'Eliminar'}><Icono nombre="borrar" /></button>}
                </div>
              </td>
            </tr>;
          })}
        </tbody>
      </table>
    </div>
  );
}

/** Primera columna: foto, iniciales o ícono, con el dato que identifica la fila. */
function Principal({ modulo, fila, columna, ruta }) {
  const abajo = modulo.debajo && fila[modulo.debajo];
  const debajo = modulo.textosDebajo?.[abajo] ?? abajo;
  return (
    <span className="flex min-w-[190px] items-center gap-3">
      {'imagen' in fila ? (fila.imagen ? <img src={fila.imagen} alt="" loading="lazy" /> : <span className="p-cuadro suave"><Icono nombre={modulo.icono} /></span>)
        : modulo.persona ? <Persona nombre={fila[columna.clave]} /> : <span className="p-cuadro suave"><Icono nombre={modulo.icono} tamano={18} /></span>}
      <span className="min-w-0">
        <Link to={ruta} className="line-clamp-2 font-semibold hover:underline"><Valor tipo={columna.tipo} valor={fila[columna.clave]} fila={fila} /></Link>
        {debajo && <small className="p-corte block max-w-[260px] text-[color:var(--p-gris)]">{debajo}</small>}
      </span>
    </span>
  );
}
