import { useState } from 'react';
import { Link } from 'react-router-dom';
import { User } from 'lucide-react';
import { useCierreExterior } from '../../servicios/accesibilidad';

const claseOpcion = 'block w-full px-5 py-2.5 text-left hover:bg-gris';

export default function MenuCuenta({ usuario, cerrarSesion }) {
  const [abierto, setAbierto] = useState(false);
  const cerrar = () => setAbierto(false);
  const ref = useCierreExterior(abierto, cerrar);
  const opciones = usuario
    ? [...(usuario.equipo ? [['/panel', 'Panel de gestión']] : []), ['/cuenta', 'Mi cuenta'], ['/pedidos', 'Mis pedidos'], ['/favoritos', 'Mis favoritos']]
    : [['/login', 'Iniciar sesión'], ['/registro', 'Crear cuenta'], ['/seguimiento', 'Seguir un pedido']];

  return (
    <div
      ref={ref}
      className="relative hidden sm:block"
      onKeyDown={(evento) => evento.key === 'Escape' && cerrar()}
    >
      <button
        type="button"
        aria-label="Cuenta"
        aria-expanded={abierto}
        onClick={() => setAbierto((valor) => !valor)}
        className="p-2 transition-opacity hover:opacity-60"
      >
        <User size={21} strokeWidth={1.6} />
      </button>
      {abierto && (
        <div className="panel-superior absolute right-0 top-full mt-3 w-60 bg-blanco py-3 shadow-[0_12px_40px_rgb(0_0_0/0.14)]">
          {usuario && <p className="px-5 pb-2 font-medium">Hola, {usuario.nombre}</p>}
          {opciones.map(([ruta, texto]) => (
            <Link key={ruta} to={ruta} onClick={cerrar} className={claseOpcion}>
              {texto}
            </Link>
          ))}
          {usuario && (
            <button
              type="button"
              onClick={() => {
                cerrarSesion();
                cerrar();
              }}
              className={claseOpcion}
            >
              Cerrar sesión
            </button>
          )}
        </div>
      )}
    </div>
  );
}
