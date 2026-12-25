import { useState } from 'react';
import { usePanel } from '../contexto';
import { dia } from '../formato';
import Interruptor from './Interruptor';

const alAbrir = (campo, inicial) => {
  const valor = inicial[campo.clave] ?? (campo.defecto === 'hoy' ? dia() : campo.defecto);
  return campo.tipo === 'si' ? Boolean(valor) : valor ?? '';
};

/**
 * Formulario dirigido por la lista de campos. Los errores del servidor se muestran junto a su campo.
 * Un campo con `cuando` solo aparece si otro tiene ese valor.
 */
export default function Formulario({ id = 'campo', titulo, campos, inicial, guardar, cancelar, boton = 'Guardar' }) {
  const { avisar } = usePanel();
  const [valores, setValores] = useState(() => Object.fromEntries(campos.map((c) => [c.clave, alAbrir(c, inicial)])));
  const [errores, setErrores] = useState({});
  const [ocupado, setOcupado] = useState(false);
  const visibles = campos.filter((c) => !c.cuando || valores[c.cuando[0]] === c.cuando[1]);
  const poner = (clave, valor) => {
    setValores((v) => ({ ...v, [clave]: valor }));
    setErrores((e) => ({ ...e, [clave]: undefined }));
  };
  const enviar = async (evento) => {
    evento.preventDefault();
    const vacios = Object.fromEntries(visibles.filter((c) => c.obligatorio && String(valores[c.clave]).trim() === '').map((c) => [c.clave, 'Este dato es obligatorio']));
    const marcar = (nuevos) => {
      setErrores(nuevos);
      const primero = visibles.find((c) => nuevos[c.clave]);
      if (primero) document.getElementById(`${id}-${primero.clave}`)?.focus();
    };
    if (Object.keys(vacios).length) return marcar(vacios);
    setOcupado(true);
    try {
      await guardar(Object.fromEntries(visibles.map((c) => [c.clave, valores[c.clave]])));
    } catch (fallo) {
      marcar(fallo.campos ?? {});
      avisar(fallo.message, 'mal');
    }
    setOcupado(false);
    return undefined;
  };
  return (
    <form onSubmit={enviar} noValidate className="p-carta">
      {titulo && <h2 className="mb-4">{titulo}</h2>}
      <div className="grid gap-x-6 gap-y-5 md:grid-cols-2">
        {visibles.map((campo) => (
          <div key={campo.clave} className={campo.ancho ? 'md:col-span-2' : ''}>
            {campo.tipo !== 'si' && <label htmlFor={`${id}-${campo.clave}`} className="p-etiqueta">{campo.titulo}{campo.obligatorio && ' *'}</label>}
            <Control id={`${id}-${campo.clave}`} campo={campo} valor={valores[campo.clave]} error={errores[campo.clave]} poner={(v) => poner(campo.clave, v)} />
            {campo.ayuda && <p className="mt-1 text-sm text-[color:var(--p-gris)]">{campo.ayuda}</p>}
            {errores[campo.clave] && <p id={`error-${campo.clave}`} className="p-error" role="alert">{errores[campo.clave]}</p>}
          </div>
        ))}
      </div>
      <div className="mt-7 flex flex-wrap justify-end gap-2">
        {cancelar && <button type="button" className="p-boton claro" onClick={cancelar}>Cancelar</button>}
        <button type="submit" className="p-boton" disabled={ocupado}>{ocupado ? 'Guardando…' : boton}</button>
      </div>
    </form>
  );
}

function Control({ id, campo, valor, error, poner }) {
  const { opciones } = usePanel();
  const comun = { id, className: 'p-campo', value: valor, 'aria-invalid': Boolean(error), 'aria-describedby': error ? `error-${campo.clave}` : undefined, onChange: (e) => poner(e.target.value) };
  if (campo.tipo === 'si') {
    return <div className="md:mt-7"><Interruptor id={comun.id} valor={valor} poner={poner}>{campo.titulo}</Interruptor></div>;
  }
  if (campo.tipo === 'largo') return <textarea rows={5} {...comun} />;
  if (campo.tipo === 'lista') {
    const lista = campo.opciones ?? (opciones[campo.origen] ?? []).map((o) => [o.valor_id, o.texto]);
    return <select {...comun}><option value="">Elige una opción</option>{lista.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>;
  }
  if (campo.tipo === 'color') return <div className="flex gap-2"><input type="color" aria-label={`${campo.titulo}, selector`} value={/^#[0-9a-f]{6}$/i.test(valor) ? valor : '#141210'} onChange={(e) => poner(e.target.value)} className="h-[42px] w-14 flex-none" /><input {...comun} /></div>;
  if (campo.tipo === 'foto') return <div className="flex items-start gap-3">{valor && <img src={valor} alt="Vista previa" className="h-20 w-[60px] flex-none bg-[color:var(--p-suave)] object-cover" />}<input {...comun} /></div>;
  const tipos = { dinero: { type: 'number', min: 0, step: '0.01', inputMode: 'decimal' }, numero: { type: 'number', min: 0, step: 1, inputMode: 'numeric' }, fecha: { type: 'date' }, hora: { type: 'time' }, correo: { type: 'email' }, clave: { type: 'password', autoComplete: 'new-password' } };
  // `origen` en un campo de texto sugiere lo que ya existe sin impedir algo nuevo.
  const sugerencias = campo.origen && (opciones[campo.origen] ?? []);
  return (
    <>
      <input {...comun} {...tipos[campo.tipo]} maxLength={campo.maximo} list={sugerencias ? `lista-${campo.clave}` : undefined} />
      {sugerencias && <datalist id={`lista-${campo.clave}`}>{sugerencias.map((o) => <option key={o.valor_id} value={o.texto} />)}</datalist>}
    </>
  );
}
