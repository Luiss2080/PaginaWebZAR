import Aparecer from '../componentes/ui/Aparecer';
import ProductoCard from '../componentes/ui/ProductoCard';

export default function Capitulo({ capitulo, prendas, invertido }) {
  const { id, titulo, texto, portada, segunda } = capitulo;
  return (
    <section id={id} className="scroll-mt-20 pt-20 lg:pt-36">
      <div className="grid items-end gap-6 lg:grid-cols-12">
        <img
          src={portada.src}
          alt={portada.alt}
          loading="lazy"
          className={`aspect-[4/5] w-full bg-gris object-cover lg:col-span-7 ${invertido ? 'lg:order-2' : ''}`}
        />
        <Aparecer className={`px-5 sm:px-8 lg:col-span-5 ${invertido ? 'lg:pl-12 lg:pr-6' : 'lg:pl-6 lg:pr-12'}`}>
          <h2 className="titulo-seccion">{titulo}</h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed">{texto}</p>
          <img
            src={segunda.src}
            alt={segunda.alt}
            loading="lazy"
            className="mt-10 aspect-[4/5] w-2/3 bg-gris object-cover"
          />
        </Aparecer>
      </div>
      {prendas.length > 0 && (
        <div className="contenedor mt-10 grid grid-cols-2 gap-x-4 gap-y-10 lg:mt-16 lg:grid-cols-4 lg:gap-x-6">
          {prendas.map((producto) => <ProductoCard key={producto.id} producto={producto} />)}
        </div>
      )}
    </section>
  );
}
