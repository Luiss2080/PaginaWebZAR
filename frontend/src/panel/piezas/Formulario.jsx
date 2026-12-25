import { useState } from 'react';
import { usePanel } from '../contexto';

/** Formulario dirigido por la lista de campos. Los errores del servidor se muestran junto a su campo. */
export default function Formulario({ campos, inicial, guardar, cancelar, boton = 'Guardar' }) {
  const { avisar } = usePanel();
  const [valores, setValores] = useState(() => Object.fromEntries(campos.map((c) => [c.clave, c.tipo === 'si' ? Boolean(inicial[c.clave] ?? c.defecto) : inicial[c.clave] ?? c.defecto ?? ''])));
  const [errores, setErrores] = useState({});
  const [ocupado, setOcupado] = useState(false);
  const poner = (clave, valor) => {
    setValores((v) => ({ ...v, [clave]: valor }));
    setErrores((e) => ({ ...e, [clave]: undefined }));
  };
  const enviar = async (evento) => {
    evento.preventDefault();
    const vacios = Object.fromEntries(campos.filter((c) => c.obligatorio && String(valores[c.clave]).trim() === '').map((c) => [c.clave, 'Este dato es obligatorio']));
    const marcar = (nuevos) => {
      setErrores(nuevos);
      const primero = campos.find((c) => nuevos[c.clave]);
      if (primero) document.getElementById(`campo-${primero.clave}`)?.focus();
    };
    if (Object.keys(vacios).length) return marcar(vacios);
    setOcupado(true);
    try {
      await guardar(valores);
    } catch (fallo) {
      marcar(fallo.campos ?? {});
      avisar(fallo.message, 'mal');
    }
    setOcupado(false);
    return undefined;
  };
  return (
    <form onSubmit={enviar} noValidate className="p-carta">
      <div className="grid gap-x-6 gap-y-5 md:grid-cols-2">
        {campos.map((campo) => (
          <div key={campo.clave} className={campo.ancho ? 'md:col-span-2' : ''}>
            {campo.tipo !== 'si' && <label htmlFor={`campo-${campo.clave}`} className="p-etiqueta">{campo.titulo}{campo.obligatorio && ' *'}</label>}
            <Control campo={campo} valor={valores[campo.clave]} error={errores[campo.clave]} poner={(v) => poner(campo.clave, v)} />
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

function Control({ campo, valor, error, poner }) {
  const { opciones } = usePanel();
  const comun = { id: `campo-${campo.clave}`, className: 'p-campo', value: valor, 'aria-invalid': Boolean(error), 'aria-describedby': error ? `error-${campo.clave}` : undefined, onChange: (e) => poner(e.target.value) };
  if (campo.tipo === 'si') {
    return (
      <label className="flex min-h-[42px] cursor-pointer items-center gap-3 md:mt-7">
        <input id={comun.id} type="checkbox" role="switch" checked={valor} onChange={(e) => poner(e.target.checked)} className="peer sr-only" />
        <span aria-hidden="true" className="relative h-6 w-11 flex-none rounded-full bg-[color:var(--p-borde)] transition-colors after:absolute after:left-[3px] after:top-[3px] after:h-[18px] after:w-[18px] after:rounded-full after:bg-white after:transition-transform peer-checked:bg-[color:var(--p-acento)] peer-checked:after:translate-x-5 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2" />
        <span className="font-medium">{campo.titulo}</span>
      </label>
    );
  }
  if (campo.tipo === 'largo') return <textarea rows={5} {...comun} />;
  if (campo.tipo === 'lista') {
    const lista = campo.opciones ?? (opciones[campo.origen] ?? []).map((o) => [o.valor_id, o.texto]);
    return <select {...comun}><option value="">Elige una opción</option>{lista.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>;
  }
  if (campo.tipo === 'color') return <div className="flex gap-2"><input type="color" aria-label={`${campo.titulo}, selector`} value={/^#[0-9a-f]{6}$/i.test(valor) ? valor : '#141210'} onChange={(e) => poner(e.target.value)} className="h-[42px] w-14 flex-none" /><input {...comun} /></div>;
  if (campo.tipo === 'foto') return <div className="flex items-start gap-3">{valor && <img src={valor} alt="Vista previa" className="h-20 w-[60px] flex-none bg-[color:var(--p-suave)] object-cover" />}<input {...comun} /></div>;
  const tipos = { dinero: { type: 'number', min: 0, step: '0.01', inputMode: 'decimal' }, numero: { type: 'number', min: 0, step: 1, inputMode: 'numeric' }, fecha: { type: 'date' }, correo: { type: 'email' }, clave: { type: 'password', autoComplete: 'new-password' } };
  return <input {...comun} {...tipos[campo.tipo]} maxLength={campo.maximo} />;
}
