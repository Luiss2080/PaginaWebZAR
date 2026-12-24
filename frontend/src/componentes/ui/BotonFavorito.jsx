import { Heart } from 'lucide-react';
import { useFavoritos } from '../../contextos/contextos';

export default function BotonFavorito({ producto, className = '', conEtiqueta = false }) {
  const { esFavorito, alternar } = useFavoritos();
  const activo = esFavorito(producto.id);

  return (
    <button
      type="button"
      onClick={() => alternar(producto.id)}
      aria-pressed={activo}
      aria-label={`${activo ? 'Quitar de' : 'Añadir a'} favoritos: ${producto.nombre}`}
      className={`inline-flex items-center gap-2 transition active:scale-90 ${className}`}
    >
      <Heart size={19} strokeWidth={1.6} className={activo ? 'fill-tinta' : ''} />
      {conEtiqueta && <span>{activo ? 'En favoritos' : 'Guardar'}</span>}
    </button>
  );
}
