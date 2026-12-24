import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Droplets, Shirt, Tag } from 'lucide-react';
import { PROBLEMAS, TEJIDOS_CUIDADO, pasosPara } from '../datos/cuidados';
import { tituloPagina } from '../datos/tienda';
import { useSeo } from '../utils/seo';
import { abrirWhatsapp } from '../utils/whatsapp';
import PortadaPagina from '../componentes/ui/PortadaPagina';

export default function Cuidados() {
  useSeo(tituloPagina('Cuidado de prendas'), 'Qué hacer con una mancha, unas bolitas o una prenda encogida según su tejido.');
  const [tejido, setTejido] = useState(TEJIDOS_CUIDADO[0]);
  const [problema, setProblema] = useState(PROBLEMAS[0]);

  return (
    <>
      <PortadaPagina
        titulo="Que te dure años"
        texto="Elige el tejido y lo que le pasa. Te decimos qué hacer con lo que ya tienes en casa."
        imagen="https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=1400&q=80"
        alt="Camisetas de algodón colgadas en perchas de madera"
        acciones={[['#remedio', 'Tengo un problema'], ['#lavado', 'Ver cómo se lava']]}
        notas={[[Tag, 'La etiqueta de la prenda siempre manda'], [Droplets, 'Agua fría si tienes dudas'], [Shirt, 'Prueba antes en una costura interior']]}
      />

      <section id="remedio" className="scroll-mt-16 bg-gris py-16 lg:py-24">
        <div className="contenedor grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="space-y-10">
            <fieldset>
              <legend className="titulo-seccion mb-6">¿De qué es?</legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {TEJIDOS_CUIDADO.map((item) => (
                  <button key={item.id} type="button" aria-pressed={tejido.id === item.id} onClick={() => setTejido(item)} className="opcion">{item.nombre}</button>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="titulo-seccion mb-6">¿Qué le pasa?</legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {PROBLEMAS.map((item) => (
                  <button key={item.id} type="button" aria-pressed={problema.id === item.id} onClick={() => setProblema(item)} className="opcion">{item.nombre}</button>
                ))}
              </div>
            </fieldset>
          </div>
          <div aria-live="polite" className="flex min-h-[460px] flex-col bg-blanco p-7 sm:p-12">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${problema.id}-${tejido.id}`}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              >
                <h2 className="font-titulo text-4xl leading-tight">{problema.nombre} en {tejido.nombre.toLowerCase()}</h2>
                <ol className="mt-8 space-y-6 text-xl leading-relaxed">
                  {pasosPara(problema, tejido.id).map((paso) => <li key={paso}>{paso}</li>)}
                </ol>
              </motion.div>
            </AnimatePresence>
            <button
              type="button"
              onClick={() => abrirWhatsapp(`Hola, tengo una prenda de ${tejido.nombre.toLowerCase()} y este problema: ${problema.nombre.toLowerCase()}. `)}
              className="enlace mt-auto self-start pt-10"
            >
              No ha funcionado, escribir por WhatsApp
            </button>
          </div>
        </div>
      </section>

      <section id="lavado" className="contenedor scroll-mt-20 py-20 lg:py-28">
        <h2 className="titulo-seccion mb-10">Lavar, secar y planchar</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-lg">
            <thead>
              <tr className="bg-tinta text-blanco">
                {['Tejido', 'Lavado', 'Secado', 'Plancha'].map((columna) => <th key={columna} scope="col" className="px-5 py-4 font-medium">{columna}</th>)}
              </tr>
            </thead>
            <tbody>
              {TEJIDOS_CUIDADO.map((item) => (
                <tr key={item.id} className={`transition-colors duration-300 ${item.id === tejido.id ? 'bg-arena' : 'even:bg-gris'}`}>
                  <th scope="row" className="px-5 py-5 font-titulo text-2xl font-normal">{item.nombre}</th>
                  <td className="px-5">{item.agua}</td>
                  <td className="px-5">{item.secado}</td>
                  <td className="px-5">{item.plancha}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-14 flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-xl text-lg">¿Prefieres empezar por el tejido? En la portada puedes ver cada uno de cerca y qué prendas lo llevan.</p>
          <Link to="/#tejidos" className="boton-secundario">Ver los tejidos</Link>
        </div>
      </section>
    </>
  );
}
