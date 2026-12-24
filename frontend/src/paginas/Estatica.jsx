import { abrirWhatsapp } from '../utils/whatsapp';
import LogoWhatsapp from '../componentes/atencion/LogoWhatsapp';
import { NavLink, useParams } from 'react-router-dom';
import { PAGINAS_AYUDA } from '../datos/ayuda';
import { tituloPagina } from '../datos/tienda';
import { useSeo } from '../utils/seo';
import Breadcrumbs from '../componentes/ui/Breadcrumbs';
import BuscadorTalla from '../secciones/ayuda/BuscadorTalla';
import CalculadoraEnvio from '../secciones/ayuda/CalculadoraEnvio';
import FormularioContacto from '../secciones/ayuda/FormularioContacto';
import PlazoDevolucion from '../secciones/ayuda/PlazoDevolucion';
import TablaTallas from '../secciones/ayuda/TablaTallas';
import NoEncontrado from './NoEncontrado';

const HERRAMIENTAS = {
  envio: CalculadoraEnvio,
  devolucion: PlazoDevolucion,
  talla: BuscadorTalla,
  contacto: FormularioContacto,
};

export default function Estatica() {
  const { slug } = useParams();
  const pagina = PAGINAS_AYUDA[slug];

  useSeo(pagina && tituloPagina(pagina.titulo), pagina?.entrada);

  if (!pagina) return <NoEncontrado />;
  const Herramienta = HERRAMIENTAS[pagina.herramienta];

  return (
    <div className="contenedor pb-28">
      <Breadcrumbs items={[{ label: 'Inicio', to: '/' }, { label: pagina.titulo }]} />

      <header className="pb-12 pt-2 lg:pb-16">
        <h1 className="font-titulo text-[clamp(3rem,9vw,8.5rem)] leading-[0.95] tracking-[-0.04em]">{pagina.titulo}</h1>
        <p className="mt-5 max-w-xl text-xl">{pagina.entrada}</p>
      </header>

      <div className={`grid gap-12 ${Herramienta ? 'lg:grid-cols-[1.25fr_1fr] lg:gap-20' : ''}`}>
        {Herramienta && (
          <div className="self-start bg-gris p-6 sm:p-10">
            <Herramienta key={slug} />
            {slug === 'contacto' && (
              <button type="button" onClick={() => abrirWhatsapp('Hola, tengo una consulta: ')} className="boton-secundario mt-4 w-full gap-3">
                <LogoWhatsapp className="h-5 w-5 text-whatsapp" /> Prefiero WhatsApp
              </button>
            )}
          </div>
        )}
        <dl className={`grid gap-8 ${Herramienta ? '' : 'sm:grid-cols-2 lg:gap-x-20 lg:gap-y-12'}`}>
          {pagina.apartados.map(([titulo, texto]) => (
            <div key={titulo}>
              <dt className="text-xl font-medium">{titulo}</dt>
              <dd className="mt-2 max-w-lg text-lg leading-relaxed">{texto}</dd>
            </div>
          ))}
        </dl>
      </div>

      {slug === 'tallas' && (
        <section className="pt-20 lg:pt-28">
          <h2 className="titulo-seccion mb-10">Medidas máximas en centímetros</h2>
          <TablaTallas />
        </section>
      )}

      <nav aria-label="Más ayuda" className="mt-20 flex flex-wrap gap-2">
        {Object.entries(PAGINAS_AYUDA).map(([clave, { titulo }]) => (
          <NavLink
            key={clave}
            to={`/pagina/${clave}`}
            className={({ isActive }) => (isActive ? 'opcion opcion-activa' : 'opcion')}
          >
            {titulo}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
