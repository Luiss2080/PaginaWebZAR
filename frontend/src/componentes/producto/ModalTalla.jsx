import { X } from 'lucide-react';
import { useOverlayAccesible } from '../../servicios/accesibilidad';
import BuscadorTalla from '../../secciones/ayuda/BuscadorTalla';

export default function ModalTalla({ tipo, tallas, cerrar, alElegir }) {
  const ref = useOverlayAccesible(true, cerrar);
  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Encontrar mi talla"
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Cerrar"
        onClick={cerrar}
        className="absolute inset-0 h-full w-full cursor-default bg-tinta/60"
      />
      <div
        ref={ref}
        tabIndex={-1}
        className="relative max-h-[92svh] w-full max-w-2xl overflow-y-auto bg-blanco p-6 outline-none sm:p-10"
      >
        <div className="flex items-start justify-between gap-6">
          <h2 className="font-titulo text-3xl sm:text-4xl">Encontrar mi talla</h2>
          <button type="button" onClick={cerrar} aria-label="Cerrar" className="-mr-2 p-2">
            <X size={23} />
          </button>
        </div>
        <BuscadorTalla
          tipoInicial={tipo}
          alElegir={(talla) => {
            alElegir(tallas.includes(talla) ? talla : '');
            cerrar();
          }}
        />
      </div>
    </div>
  );
}
