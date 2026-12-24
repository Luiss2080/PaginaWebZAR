import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCarrito, useCuenta, useFavoritos } from '../contextos/contextos';
import { tituloPagina } from '../datos/tienda';
import { guardar, leer } from '../servicios/almacenamiento';
import { apiActiva, obtenerPedidos } from '../servicios/api';
import { leerPedidosLocales } from '../servicios/pedidosLocales';
import { formatearFecha, formatearPrecio } from '../utils/formato';
import { useSeo } from '../utils/seo';
import { TABLAS } from '../utils/tallas';
import Aparecer from '../componentes/ui/Aparecer';
import EstadoVacio from '../componentes/ui/EstadoVacio';

const CLAVE_TALLA = 'zar-talla';
const NOMBRES = { mujer: 'Mujer', hombre: 'Hombre', ninos: 'Niños' };

export default function Cuenta() {
  useSeo(tituloPagina('Mi cuenta'), 'Tus pedidos, tu talla y tus favoritos.');
  const { usuario, cerrarSesion } = useCuenta();
  const { total: favoritos } = useFavoritos();
  const { totalUnidades, abrir } = useCarrito();
  const [pedidos, setPedidos] = useState(() => (apiActiva ? [] : leerPedidosLocales()));
  const [talla, setTalla] = useState(() => leer(CLAVE_TALLA, { tipo: 'mujer', valor: '' }));

  useEffect(() => { guardar(CLAVE_TALLA, talla); }, [talla]);
  useEffect(() => {
    if (!apiActiva || !usuario) return undefined;
    let activo = true;
    obtenerPedidos().then((datos) => activo && setPedidos(datos)).catch(() => {});
    return () => { activo = false; };
  }, [usuario]);

  if (!usuario) {
    return (
      <EstadoVacio nivel="h1" titulo="Tu cuenta" mensaje="Inicia sesión para guardar tu talla y ver tus pedidos.">
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link to="/login" className="boton-primario">Iniciar sesión</Link>
          <Link to="/registro" className="boton-secundario">Crear cuenta</Link>
        </div>
      </EstadoVacio>
    );
  }

  const ultimo = pedidos[0];
  const accesos = [
    ['/pedidos', pedidos.length, pedidos.length === 1 ? 'pedido' : 'pedidos'],
    ['/favoritos', favoritos, favoritos === 1 ? 'favorito' : 'favoritos'],
  ];
  const tarjeta = 'flex min-h-52 flex-col items-center justify-center bg-gris p-8 text-center transition-colors duration-300 hover:bg-arena';

  return (
    <div className="contenedor pb-28 pt-12 lg:pt-16">
      <header className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-titulo text-[clamp(2.8rem,8vw,7rem)] leading-[0.98] tracking-[-0.035em]">Hola, {usuario.nombre}</h1>
          <p className="mt-4 text-lg text-gris-medio">{usuario.email}</p>
        </div>
        <button type="button" onClick={cerrarSesion} className="boton-secundario">Cerrar sesión</button>
      </header>

      <div className="mt-12 grid gap-3 sm:grid-cols-3">
        {accesos.map(([ruta, numero, texto], indice) => (
          <Aparecer key={ruta} orden={indice}>
            <Link to={ruta} className={tarjeta}><span className="font-titulo text-7xl leading-none">{numero}</span><span className="mt-3 text-lg">{texto}</span></Link>
          </Aparecer>
        ))}
        <Aparecer orden={2}>
          <button type="button" onClick={abrir} className={`${tarjeta} w-full`}><span className="font-titulo text-7xl leading-none">{totalUnidades}</span><span className="mt-3 text-lg">en el carrito</span></button>
        </Aparecer>
      </div>

      <section className="mt-20 grid gap-10 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 className="titulo-seccion">Tu talla</h2>
          <p className="mt-4 max-w-md text-lg">Se guarda en este navegador y te lleva directo a las prendas que la tienen.</p>
          <div role="group" aria-label="Para quién" className="mt-7 grid max-w-md grid-cols-3 gap-2">
            {Object.entries(NOMBRES).map(([tipo, texto]) => (
              <button key={tipo} type="button" aria-pressed={talla.tipo === tipo} onClick={() => setTalla({ tipo, valor: '' })} className="opcion">{texto}</button>
            ))}
          </div>
          <div role="group" aria-label="Talla" className="mt-3 grid max-w-md grid-cols-5 gap-2">
            {TABLAS[talla.tipo].filas.map(({ talla: valor }) => (
              <button key={valor} type="button" aria-pressed={talla.valor === valor} onClick={() => setTalla((previa) => ({ ...previa, valor }))} className="opcion !min-w-0 !px-1">{valor}</button>
            ))}
          </div>
          <div className="mt-6">
            {talla.valor ? (
              <Link to={`/catalogo?categoria=${talla.tipo}&talla=${encodeURIComponent(talla.valor)}`} className="boton-primario">Ver prendas en {talla.valor}</Link>
            ) : (
              <Link to="/pagina/tallas" className="enlace">No sé cuál es la mía</Link>
            )}
          </div>
        </div>

        <div className="bg-gris p-7 sm:p-10">
          <h2 className="font-titulo text-4xl">Último pedido</h2>
          {ultimo ? (
            <>
              <p className="mt-3 text-lg">{ultimo.numero}, {formatearFecha(ultimo.fecha)}</p>
              <ul className="mt-6 flex gap-2">
                {ultimo.items.slice(0, 4).map((item, indice) => <li key={`${item.nombre}-${indice}`}><img src={item.imagen} alt={item.nombre} className="h-28 w-20 object-cover" /></li>)}
              </ul>
              <p className="mt-6 font-titulo text-3xl">{formatearPrecio(ultimo.total)}</p>
              <Link to="/pedidos" className="enlace mt-5">Ver el detalle</Link>
            </>
          ) : (
            <>
              <p className="mt-3 text-lg">Todavía no has comprado nada.</p>
              <Link to="/novedades" className="enlace mt-6">Mirar las novedades</Link>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
