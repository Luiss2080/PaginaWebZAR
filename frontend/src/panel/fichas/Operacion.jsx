import { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePanel } from '../contexto';
import { dinero, fecha, fechaHora } from '../formato';
import { ORIGENES } from '../operacion';
import { Insignia } from '../piezas/Basicas';
import Formulario from '../piezas/Formulario';
import Icono from '../piezas/Icono';

const Texto = ({ children, vacio }) => <p className="whitespace-pre-line">{children || <span className="text-[color:var(--p-gris)]">{vacio}</span>}</p>;

/** Lista corta de registros de otro módulo, con su enlace. */
export function Enlaces({ titulo, clave, filas, vacio, texto, debajo, importe }) {
  const { raiz } = usePanel();
  return (
    <section className="p-carta">
      <h2 className="mb-3">{titulo}</h2>
      {!filas.length && <p className="text-[color:var(--p-gris)]">{vacio}</p>}
      <ul>
        {filas.map((f) => (
          <li key={f.id}>
            <Link to={`${raiz}/${clave}/${f.id}`} className="flex items-center gap-3 border-t border-[color:var(--p-borde)] px-1 py-2.5 hover:bg-[color:var(--p-suave)]">
              <span className="min-w-0 flex-1"><b className="p-corte block font-semibold">{f[texto]}</b><small className="text-[color:var(--p-gris)]">{debajo(f)}</small></span>
              {f.estado && <Insignia estado={f.estado} />}
              {importe && <b className="font-semibold">{dinero(f[importe])}</b>}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function FichaAsiento({ registro }) {
  const { raiz, modulos } = usePanel();
  return (
    <section className="p-carta">
      <h2>{dinero(registro.importe)}</h2>
      <p className="mb-5 mt-1">{ORIGENES[registro.origen]} del {fecha(registro.dia)}{registro.detalle && registro.origen !== 'movimientos' ? `, ${registro.detalle}` : ''}</p>
      {!modulos[registro.origen].oculto && <Link className="p-boton p-no-imprime" to={`${raiz}/${registro.origen}/${registro.origen_id}`}>Abrir el registro original</Link>}
    </section>
  );
}

export function FichaMovimiento({ registro, accion }) {
  const { confirmar } = usePanel();
  const anular = async () => {
    const motivo = await confirmar({ titulo: 'Anular el movimiento', texto: 'Deja de contar en el libro y en el balance, pero sigue a la vista.', motivo: 'Motivo', boton: 'Anular', peligro: true });
    if (motivo) accion('anular', { motivo }, 'Movimiento anulado');
  };
  return (
    <section className="p-carta">
      <h2>{registro.tipo === 'ingreso' ? 'Entraron' : 'Salieron'} {dinero(registro.importe)}</h2>
      <div className="my-4"><Texto vacio="Sin notas.">{registro.nota}</Texto></div>
      {registro.estado === 'anulado' ? <p className="bg-[color:var(--p-mal-suave)] p-4 text-[color:var(--p-mal)]">Anulado. {registro.motivo}</p>
        : <button type="button" className="p-boton claro p-no-imprime" onClick={anular}>Anular</button>}
    </section>
  );
}

export function FichaProveedor({ registro, relacionados: { gastos, compras, documentos } }) {
  const { raiz, modulos } = usePanel();
  const con = encodeURIComponent(registro.nombre);
  return (
    <>
      <section className="p-carta">
        <div className="mb-4 grid gap-4 sm:grid-cols-2"><p>Pagado<b className="p-total block">{dinero(registro.pagado)}</b></p><p>Por pagar<b className="p-total block">{dinero(registro.debe)}</b></p></div>
        <Texto vacio="Sin notas.">{registro.nota}</Texto>
        <div className="p-no-imprime mt-5 flex flex-wrap gap-2">
          {modulos.compras.alta && !modulos.compras.oculto && <Link className="p-boton" to={`${raiz}/compras/nuevo?proveedor=${con}`}><Icono nombre="camion" />Nueva compra</Link>}
          {modulos.gastos.alta && !modulos.gastos.oculto && <Link className="p-boton claro" to={`${raiz}/gastos/nuevo?proveedor=${con}${registro.rubro === 'prendas' ? '' : `&rubro=${registro.rubro}`}`}><Icono nombre="recibo" />Registrar un gasto</Link>}
          {modulos.documentos.alta && !modulos.documentos.oculto && <Link className="p-boton claro" to={`${raiz}/documentos/nuevo?titular=${con}`}><Icono nombre="documento" />Añadir un documento</Link>}
        </div>
      </section>
      {!modulos.compras.oculto && <Enlaces titulo="Compras" clave="compras" filas={compras} texto="numero" importe="total" debajo={(c) => fecha(c.dia)} vacio="Todavía no tiene compras." />}
      {!modulos.gastos.oculto && <Enlaces titulo="Gastos" clave="gastos" filas={gastos} texto="concepto" importe="importe" debajo={(g) => fecha(g.dia)} vacio="Todavía no tiene gastos." />}
      {!modulos.documentos.oculto && <Enlaces titulo="Documentos" clave="documentos" filas={documentos} texto="titulo" debajo={(d) => (d.vence ? `Vence el ${fecha(d.vence)}` : 'Sin vencimiento')} vacio="Todavía no tiene documentos." />}
    </>
  );
}

export function FichaDocumento({ registro, enviar }) {
  const { modulos } = usePanel();
  const { dias } = registro;
  const cuando = dias === null ? 'No tiene vencimiento' : dias < 0 ? `Venció hace ${-dias} ${dias === -1 ? 'día' : 'días'}` : dias === 0 ? 'Vence hoy' : `Quedan ${dias} ${dias === 1 ? 'día' : 'días'}`;
  return (
    <>
      <section className="p-carta">
        <h2 className="mb-3">{cuando}</h2>
        <Texto vacio="Sin notas.">{registro.nota}</Texto>
        {registro.enlace && <a className="p-boton p-no-imprime mt-5" href={registro.enlace} target="_blank" rel="noreferrer"><Icono nombre="enlace" />Abrir la copia</a>}
      </section>
      {!modulos.documentos.soloLectura && (
        <Formulario key={registro.vence} titulo="Renovar" boton="Renovar" inicial={{}} guardar={(v) => enviar('renovar', v, 'Documento renovado')}
          campos={[{ clave: 'vence', titulo: 'Nuevo vencimiento', tipo: 'fecha', obligatorio: true }, { clave: 'numero', titulo: 'Número nuevo', maximo: 80, ayuda: 'Vacío: conserva el actual.' }]} />
      )}
    </>
  );
}

const CIERRE = [
  { clave: 'solucion', titulo: 'Cómo se resolvió', tipo: 'largo', obligatorio: true, ancho: true }, { clave: 'costo', titulo: 'Costo (€)', tipo: 'dinero', ayuda: 'Vacío: no costó nada.' },
  { clave: 'cargar', titulo: 'Cargar el costo como gasto', tipo: 'si', defecto: true }
];

export function FichaIncidencia({ registro, historial, accion, enviar }) {
  const { modulos } = usePanel();
  const cerrada = ['resuelta', 'descartada'].includes(registro.estado);
  const editable = !modulos.incidencias.soloLectura;
  const seguimiento = historial.filter((h) => h.accion === 'comentar');
  return (
    <>
      <section className="p-carta">
        <h2 className="mb-3">Qué pasó</h2>
        <Texto>{registro.detalle}</Texto>
        {cerrada && <div className="mt-5 bg-[color:var(--p-suave)] p-4"><b className="font-semibold">{registro.estado === 'resuelta' ? 'Solución' : 'Por qué se descartó'}</b><Texto>{registro.solucion}</Texto><small className="text-[color:var(--p-gris)]">{fechaHora(registro.resuelta_en)}</small></div>}
        {editable && <div className="p-no-imprime mt-5 flex flex-wrap gap-2">
          {registro.estado === 'abierta' && <button type="button" className="p-boton" onClick={() => accion('estado', { estado: 'en_curso' }, 'Incidencia en curso')}>Empezar a resolverla</button>}
          {cerrada && <button type="button" className="p-boton claro" onClick={() => accion('estado', { estado: 'abierta' }, 'Incidencia reabierta')}>Reabrir</button>}
        </div>}
      </section>
      <section className="p-carta">
        <h2 className="mb-3">Seguimiento</h2>
        {!seguimiento.length && <p className="text-[color:var(--p-gris)]">Todavía no hay novedades.</p>}
        <ul className="grid gap-3">{seguimiento.map((h, i) => <li key={i} className="bg-[color:var(--p-suave)] p-3"><p className="whitespace-pre-line">{h.detalle}</p><small className="text-[color:var(--p-gris)]">{h.persona}, {fechaHora(h.fecha)}</small></li>)}</ul>
        {editable && <Comentario key={seguimiento.length} guardar={(comentario) => accion('comentar', { comentario }, 'Seguimiento agregado')} />}
      </section>
      {editable && !cerrada && <Formulario titulo="Dar por resuelta" boton="Resolver" inicial={{}} campos={CIERRE} guardar={(v) => enviar('estado', { ...v, estado: 'resuelta' }, 'Incidencia resuelta')} />}
    </>
  );
}

function Comentario({ guardar }) {
  const [texto, setTexto] = useState('');
  return (
    <form className="p-no-imprime mt-4 flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); guardar(texto); }}>
      <label className="min-w-0 flex-1 basis-60"><span className="p-etiqueta">Novedad</span><input className="p-campo" maxLength={480} value={texto} onChange={(e) => setTexto(e.target.value)} /></label>
      <button type="submit" className="p-boton" disabled={!texto.trim()}>Agregar</button>
    </form>
  );
}

export function FichaCuenta({ registro, relacionados: { bloqueada, tareas, actividad }, accion }) {
  const { acciones } = usePanel();
  return (
    <>
      {bloqueada && <section className="p-carta flex flex-wrap items-center justify-between gap-3 !bg-[color:var(--p-mal-suave)] text-[color:var(--p-mal)]"><p className="flex-1 basis-60">Tiene el ingreso bloqueado por varios intentos fallidos. Se libera solo en 15 minutos.</p><button type="button" className="p-boton" onClick={() => accion('desbloquear', {}, `${registro.nombre} ya puede ingresar`)}>Desbloquear ahora</button></section>}
      <Enlaces titulo="Sus tareas" clave="tareas" filas={tareas} texto="titulo" debajo={(t) => (t.vence ? `Vence el ${fecha(t.vence)}` : 'Sin fecha')} vacio="No tiene tareas asignadas." />
      <section className="p-carta">
        <h2 className="mb-3">Qué hizo últimamente</h2>
        {!actividad.length && <p className="text-[color:var(--p-gris)]">Todavía no ha hecho cambios.</p>}
        <ul className="grid gap-2">{actividad.map((a, i) => <li key={i} className="flex justify-between gap-4 border-t border-[color:var(--p-borde)] pt-2"><span className="p-corte min-w-0">{acciones[a.accion] ?? a.accion}</span><small className="flex-none text-[color:var(--p-gris)]">{fechaHora(a.fecha)}</small></li>)}</ul>
      </section>
    </>
  );
}
