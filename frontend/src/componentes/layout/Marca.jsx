import { Link } from 'react-router-dom';
import { TIENDA } from '../../datos/tienda';

export default function Marca({ alNavegar, className = '' }) {
  return (
    <Link
      to="/"
      onClick={alNavegar}
      aria-label={`${TIENDA.nombre}, ir al inicio`}
      className={`font-cuerpo font-black leading-none tracking-[-0.03em] ${className}`}
    >
      {TIENDA.nombre}.
    </Link>
  );
}
