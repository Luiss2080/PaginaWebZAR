import { X } from 'lucide-react';

export default function FiltrosActivos({ etiquetas, limpiar }) {
  if (etiquetas.length === 0) return null;
  return (
    <ul aria-label="Filtros activos" className="mt-6 flex flex-wrap items-center gap-2">
      {etiquetas.map(({ clave, texto, quitar }) => (
        <li key={clave}>
          <button
            type="button"
            onClick={quitar}
            aria-label={`Quitar filtro ${texto}`}
            className="inline-flex min-h-10 items-center gap-2 bg-gris px-4 transition-colors hover:bg-borde"
          >
            {texto}
            <X size={15} aria-hidden="true" />
          </button>
        </li>
      ))}
      <li>
        <button type="button" onClick={limpiar} className="enlace ml-2">Quitar todos</button>
      </li>
    </ul>
  );
}
