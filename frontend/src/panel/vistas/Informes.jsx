import { Link } from 'react-router-dom';
import { usePanel } from '../contexto';
import { Encabezado } from '../piezas/Basicas';
import Icono from '../piezas/Icono';

export default function Informes() {
  const { raiz, informes } = usePanel();
  return (
    <>
      <Encabezado miga={[['Informes']]} titulo="Centro de" resalte="informes" subtitulo="Consulta un periodo, imprímelo o descárgalo para tu hoja de cálculo." icono="grafico" />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {Object.entries(informes).map(([clave, informe], i) => (
          <Link key={clave} to={`${raiz}/informes/${clave}`} className="p-kpi group !p-5" style={{ animationDelay: `${i * 45}ms` }}>
            <span className="p-cuadro !h-12 !w-12 !text-white transition-transform group-hover:scale-110"><Icono nombre={informe.icono} tamano={24} /></span>
            <span className="min-w-0 flex-1"><b className="block text-lg font-semibold leading-tight text-[color:var(--p-tinta)]">{informe.titulo}</b>{informe.detalle}</span>
            <Icono nombre="derecha" />
          </Link>
        ))}
      </div>
    </>
  );
}
