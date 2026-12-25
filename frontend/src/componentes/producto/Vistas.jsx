import { useEffect } from 'react';
import { useLista, anotarVista } from '../../servicios/useLista';
import Aparecer from '../ui/Aparecer';
import ProductoCard from '../ui/ProductoCard';

/** Anota la prenda abierta y enseña las anteriores. */
export default function Vistas({ actual, productos }) {
  const ids = useLista('zar-vistas');
  useEffect(() => { anotarVista(actual); }, [actual]);
  const vistas = ids.filter((id) => id !== actual).map((id) => productos.find((p) => p.id === id)).filter(Boolean).slice(0, 4);
  if (vistas.length < 2) return null;
  return (
    <section className="pt-24 lg:pt-36">
      <h2 className="titulo-seccion">Lo que viste antes</h2>
      <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">{vistas.map((producto, i) => <Aparecer key={producto.id} orden={i}><ProductoCard producto={producto} /></Aparecer>)}</div>
    </section>
  );
}
