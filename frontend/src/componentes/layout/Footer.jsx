import { Link } from 'react-router-dom';
import { useTienda } from '../../servicios/useTienda';
import Boletin from './Boletin';
import { TIENDA } from '../../datos/tienda';

const columnas = [
  {
    titulo: 'Comprar',
    enlaces: [
      ['Novedades', '/novedades'],
      ['Colecciones', '/colecciones'],
      ['Rebajas', '/rebajas'],
      ['Mujer', '/catalogo?categoria=mujer'],
      ['Hombre', '/catalogo?categoria=hombre'],
      ['Niños', '/catalogo?categoria=ninos'],
      ['Accesorios', '/catalogo?categoria=accesorios'],
      ['Lookbook', '/lookbook'],
      ['Maleta de viaje', '/maleta'],
    ],
  },
  {
    titulo: 'Ayuda',
    enlaces: [
      ['Envíos', '/pagina/envios'],
      ['Devoluciones', '/pagina/devoluciones'],
      ['Encontrar mi talla', '/pagina/tallas'],
      ['Cuidado de prendas', '/cuidados'],
      ['Contacto', '/pagina/contacto'],
      ['Nosotros', '/nosotros'],
    ],
  },
  {
    titulo: 'Tu cuenta',
    enlaces: [
      ['Mi cuenta', '/cuenta'],
      ['Mis pedidos', '/pedidos'],
      ['Seguir un pedido', '/seguimiento'],
      ['Favoritos', '/favoritos'],
      ['Comparar prendas', '/comparar'],
      ['Términos', '/pagina/terminos'],
      ['Privacidad', '/pagina/privacidad'],
    ],
  },
];

export default function Footer() {
  const { horario } = useTienda();
  return (
    <footer className="overflow-hidden bg-tinta text-blanco">
      <div className="contenedor grid gap-14 pb-14 pt-20 lg:grid-cols-[1.1fr_1.6fr] lg:pt-28">
        <div>
          <p className="max-w-md font-titulo text-3xl leading-tight sm:text-4xl">
            ¿Dudas con una talla o un pedido?
          </p>
          <p className="mt-4 text-blanco/75">{horario}</p>
          <a href={`mailto:${TIENDA.correo}`} className="enlace mt-6">
            {TIENDA.correo}
          </a>
          <Boletin />
        </div>
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
          {columnas.map((columna) => (
            <nav key={columna.titulo} aria-label={columna.titulo}>
              <h2 className="font-cuerpo text-lg font-medium">{columna.titulo}</h2>
              <ul className="mt-4 flex flex-col gap-2.5 text-blanco/75">
                {columna.enlaces.map(([texto, ruta]) => (
                  <li key={ruta}>
                    <Link to={ruta} className="transition-colors hover:text-blanco">
                      {texto}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>
      <div className="contenedor flex flex-col gap-1 text-sm text-blanco/75 sm:flex-row sm:justify-between">
        <p>© {new Date().getFullYear()} {TIENDA.nombre}</p>
        <p>Tienda de demostración: el pago es simulado. Fotografías de Unsplash.</p>
      </div>
      <p
        aria-hidden="true"
        className="-mb-[6vw] mt-6 select-none text-center font-black leading-none tracking-[-0.05em] text-[40vw]"
      >
        {TIENDA.nombre}.
      </p>
    </footer>
  );
}
