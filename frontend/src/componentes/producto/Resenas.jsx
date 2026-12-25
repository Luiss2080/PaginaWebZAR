import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import { useCuenta } from '../../contextos/contextos';
import { apiActiva, enviarResena, obtenerResenas } from '../../servicios/api';
import { formatearFecha } from '../../utils/formato';
import { repartoNotas } from '../../utils/pedido';

export function Estrellas({ nota, tamano = 18 }) {
  return (
    <span role="img" aria-label={`${nota} de 5`} className="inline-flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => <Star key={n} size={tamano} strokeWidth={1.4} className={n <= Math.round(nota) ? 'fill-tinta' : 'text-gris-medio'} />)}
    </span>
  );
}

export default function Resenas({ productoId }) {
  const { usuario } = useCuenta();
  const [datos, setDatos] = useState(null);
  const [escribiendo, setEscribiendo] = useState(false);

  useEffect(() => {
    if (!apiActiva) return undefined;
    let activo = true;
    obtenerResenas(productoId).then((leidas) => activo && setDatos(leidas)).catch(() => {});
    return () => { activo = false; };
  }, [productoId, usuario]);

  if (!datos) return null;
  const { resenas, media, total, mia } = datos;
  return (
    <section id="opiniones" className="scroll-mt-28 pt-24 lg:pt-36">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
        <div>
          <h2 className="titulo-seccion">Opiniones</h2>
          {total > 0 ? (
            <>
              <p className="mt-6 flex items-end gap-4"><span className="font-titulo text-7xl leading-none">{String(media).replace('.', ',')}</span><span><Estrellas nota={media} /><span className="block">{total} {total === 1 ? 'opinión' : 'opiniones'}</span></span></p>
              <ul className="mt-7 grid gap-2.5">
                {repartoNotas(resenas).map(({ nota, cantidad, parte }) => (
                  <li key={nota} className="flex items-center gap-3"><span className="w-3">{nota}</span><span className="h-2 flex-1 bg-gris"><motion.span className="block h-full origin-left bg-tinta" initial={{ scaleX: 0 }} whileInView={{ scaleX: parte / 100 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: (5 - nota) * 0.07 }} /></span><span className="w-6 text-right text-gris-medio">{cantidad}</span></li>
                ))}
              </ul>
            </>
          ) : <p className="mt-5 text-lg">Nadie ha opinado todavía sobre esta prenda.</p>}
          {mia?.estado === 'pending' && <p className="mt-6 bg-gris px-5 py-4">Recibimos tu opinión. Se publicará cuando el equipo la revise.</p>}
          {usuario ? <button type="button" aria-expanded={escribiendo} onClick={() => setEscribiendo((v) => !v)} className="boton-secundario mt-7">{mia ? 'Cambiar mi opinión' : 'Escribir una opinión'}</button>
            : <p className="mt-7"><Link to="/login" className="enlace">Inicia sesión para opinar</Link></p>}
        </div>
        <div>
          {escribiendo && usuario && <Formulario productoId={productoId} mia={mia} alEnviar={(nuevos) => { setDatos(nuevos); setEscribiendo(false); }} />}
          <ul className="grid gap-4">
            {resenas.map((resena) => (
              <li key={resena.id} className="bg-gris p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3"><Estrellas nota={resena.nota} /><span className="text-[15px] text-gris-medio">{resena.autor}, {formatearFecha(resena.fecha)}</span></div>
                {resena.titulo && <h3 className="mt-4 text-2xl">{resena.titulo}</h3>}
                <p className="mt-2 text-lg">{resena.texto}</p>
                {resena.respuesta && <p className="mt-5 bg-blanco px-5 py-4"><strong className="font-medium">Respuesta de ZAR:</strong> {resena.respuesta}</p>}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Formulario({ productoId, mia, alEnviar }) {
  const [campos, setCampos] = useState({ nota: mia?.nota ?? 0, titulo: mia?.titulo ?? '', texto: mia?.texto ?? '' });
  const [error, setError] = useState('');
  const poner = (clave, valor) => { setCampos((previos) => ({ ...previos, [clave]: valor })); setError(''); };
  const enviar = async (evento) => {
    evento.preventDefault();
    if (!campos.nota) { setError('Elige una puntuación.'); return; }
    try { alEnviar(await enviarResena(productoId, campos)); } catch (fallo) { setError(fallo.message); }
  };
  return (
    <motion.form onSubmit={enviar} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="mb-6 bg-arena p-6 sm:p-8">
      <fieldset><legend className="font-titulo text-2xl">¿Qué te pareció?</legend>
        <div className="mt-3 flex gap-1">{[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" aria-label={`${n} de 5`} aria-pressed={campos.nota === n} onClick={() => poner('nota', n)} className="p-1.5 transition-transform hover:scale-125"><Star size={30} strokeWidth={1.3} className={n <= campos.nota ? 'fill-tinta' : ''} /></button>)}</div>
      </fieldset>
      <label className="mt-4 block">Título (opcional)<input maxLength={50} value={campos.titulo} onChange={(e) => poner('titulo', e.target.value)} className="campo mt-2" /></label>
      <label className="mt-4 block">Tu opinión<textarea rows={4} maxLength={1500} value={campos.texto} onChange={(e) => poner('texto', e.target.value)} placeholder="Cómo talla, cómo es el tejido, para qué la usas…" className="campo mt-2" /></label>
      {error && <p role="alert" className="mt-3">{error}</p>}
      <button type="submit" className="boton-primario mt-5">Enviar opinión</button>
    </motion.form>
  );
}
