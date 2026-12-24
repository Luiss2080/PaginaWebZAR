import { Minus, Plus } from 'lucide-react';

export default function SelectorCantidad({ valor, onCambiar, min = 1, max = 99 }) {
  const cambiar = (siguiente) => {
    if (siguiente < min || siguiente > max) return;
    onCambiar(siguiente);
  };

  return (
    <div className="inline-flex min-h-12 items-stretch border border-borde">
      <button
        type="button"
        aria-label="Reducir cantidad"
        onClick={() => cambiar(valor - 1)}
        className="flex w-11 items-center justify-center transition-colors hover:bg-gris"
      >
        <Minus size={14} />
      </button>
      <span className="flex w-8 items-center justify-center" aria-live="polite">
        {valor}
      </span>
      <button
        type="button"
        aria-label="Aumentar cantidad"
        onClick={() => cambiar(valor + 1)}
        className="flex w-11 items-center justify-center transition-colors hover:bg-gris"
      >
        <Plus size={14} />
      </button>
    </div>
  );
}
