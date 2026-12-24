import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { TEJIDOS } from '../../datos/tejidos';

export default function Tejidos() {
  const [activo, setActivo] = useState(0);
  const tejido = TEJIDOS[activo];

  const conFlechas = (evento) => {
    const paso = { ArrowRight: 1, ArrowLeft: -1 }[evento.key];
    if (!paso) return;
    const siguiente = (activo + paso + TEJIDOS.length) % TEJIDOS.length;
    setActivo(siguiente);
    evento.currentTarget.children[siguiente].focus();
  };

  return (
    <section id="tejidos" className="mt-28 scroll-mt-16 bg-gris lg:mt-44">
      <div className="grid lg:grid-cols-2">
        <div className="relative aspect-square overflow-hidden bg-borde lg:aspect-auto lg:min-h-[720px]">
          <AnimatePresence initial={false}>
            <motion.img
              key={tejido.nombre}
              src={tejido.imagen}
              alt={tejido.alt}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45 }}
              className="absolute inset-0 h-full w-full object-cover"
            />
          </AnimatePresence>
        </div>

        <div className="flex flex-col justify-center px-5 py-16 sm:px-8 lg:px-20 lg:py-20">
          <h2 className="titulo-seccion">Que dure depende de la tela</h2>
          <div
            role="tablist"
            aria-label="Tejidos"
            onKeyDown={conFlechas}
            className="mt-9 grid grid-cols-2 gap-2 sm:grid-cols-4"
          >
            {TEJIDOS.map((opcion, indice) => (
              <button
                key={opcion.nombre}
                type="button"
                role="tab"
                id={`tejido-${indice}`}
                aria-selected={activo === indice}
                aria-controls="panel-tejido"
                tabIndex={activo === indice ? 0 : -1}
                onClick={() => setActivo(indice)}
                className="opcion"
              >
                {opcion.nombre}
              </button>
            ))}
          </div>

          <div id="panel-tejido" role="tabpanel" aria-labelledby={`tejido-${activo}`} className="mt-9 lg:min-h-64">
            <p className="max-w-lg text-xl leading-relaxed">{tejido.tacto}</p>
            <ul className="mt-6 list-disc space-y-2 pl-5 text-lg marker:text-gris-medio">
              {tejido.cuidados.map((cuidado) => (
                <li key={cuidado}>{cuidado}</li>
              ))}
            </ul>
          </div>
          <Link to={`/catalogo?q=${encodeURIComponent(tejido.busca)}`} className="enlace mt-6 self-start">
            Ver prendas de {tejido.nombre.toLowerCase()}
          </Link>
        </div>
      </div>
    </section>
  );
}
