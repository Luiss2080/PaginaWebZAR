import { useState } from 'react';
import { usePanel } from '../contexto';

export default function Ingreso() {
  const { marca, pedir, setYo, tiendaPublica } = usePanel();
  const [datos, setDatos] = useState({ correo: '', clave: '' });
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);

  const ingresar = async (evento) => {
    evento.preventDefault();
    setOcupado(true);
    setError('');
    try {
      setYo(await pedir('ingresar', datos));
    } catch (fallo) {
      setError(fallo.message);
      setOcupado(false);
    }
  };
  const campo = (clave, etiqueta, resto) => (
    <label className="block"><span className="p-etiqueta">{etiqueta}</span><input required className="p-campo" value={datos[clave]} onChange={(e) => setDatos((d) => ({ ...d, [clave]: e.target.value }))} {...resto} /></label>
  );

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.15fr_1fr]">
      <div className="relative hidden overflow-hidden bg-[color:var(--p-marca)] lg:block">
        <img src={marca.foto} alt="" className="absolute inset-0 h-full w-full object-cover opacity-60" />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-12 pt-40 text-white">
          <p className="font-[family-name:var(--p-titulo)] text-6xl leading-none" style={{ fontFamily: 'var(--p-titulo)' }}>{marca.nombre}</p>
          <p className="mt-4 max-w-md text-lg">{marca.bienvenida}</p>
        </div>
      </div>
      <main className="grid place-items-center p-6">
        <form onSubmit={ingresar} className="p-vista grid w-full max-w-sm gap-5">
          <div><h1 className="text-4xl leading-tight">Panel de gestión</h1><p className="mt-2 text-[color:var(--p-gris)]">Ingresa con tu cuenta del equipo.</p></div>
          {campo('correo', 'Correo', { type: 'email', autoComplete: 'username', autoFocus: true })}
          {campo('clave', 'Contraseña', { type: 'password', autoComplete: 'current-password' })}
          {error && <p role="alert" className="p-error !mt-0">{error}</p>}
          <button type="submit" disabled={ocupado} className="p-boton">{ocupado ? 'Ingresando…' : 'Ingresar'}</button>
          <a href={tiendaPublica} className="text-center underline underline-offset-4">Volver a la tienda</a>
        </form>
      </main>
    </div>
  );
}
