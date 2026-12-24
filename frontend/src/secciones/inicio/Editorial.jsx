import { Link } from 'react-router-dom';
import Aparecer from '../../componentes/ui/Aparecer';

const foto = (id, ancho, alto) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${ancho}&h=${alto}&q=80`;

export default function Editorial() {
  return (
    <section className="grid items-end gap-x-6 gap-y-10 pt-24 lg:grid-cols-12 lg:pt-40">
      <div className="overflow-hidden bg-gris lg:col-span-7">
        <img
          src={foto('1488161628813-04466f872be2', 1500, 1200)}
          alt="Hombre con cazadora de piel y pantalón tostado sentado ante una ventana redonda"
          loading="lazy"
          className="aspect-[5/4] w-full object-cover object-[50%_60%]"
        />
      </div>
      <Aparecer className="px-5 sm:px-8 lg:col-span-5 lg:pb-2 lg:pr-12">
        <img
          src={foto('1509551388413-e18d0ac5d495', 700, 900)}
          alt="Mujer con jersey claro, falda de tul y mochila rosa"
          loading="lazy"
          className="hidden aspect-[4/5] w-[62%] object-cover lg:block"
        />
        <h2 className="titulo-seccion lg:mt-10">Un armario, tres días</h2>
        <p className="mt-5 max-w-md text-lg leading-relaxed">
          Oficina, fin de semana y lluvia. El lookbook muestra cómo cambia la misma ropa según lo que
          la acompaña, con cada prenda a un toque.
        </p>
        <Link to="/lookbook" className="boton-primario mt-8">Abrir el lookbook</Link>
      </Aparecer>
    </section>
  );
}
