import { useState } from 'react';
import { motion } from 'framer-motion';
import { apiActiva } from '../../servicios/api';
import { formatearPrecio } from '../../utils/formato';

export default function ResumenCompra({ lineas, totales, enviando, aplicar, error }) {
  const [codigo, setCodigo] = useState('');
  return (
    <aside className="h-max bg-gris p-6 sm:p-8 lg:sticky lg:top-28">
      <h2 className="font-titulo text-3xl">Resumen</h2>
      <ul className="mt-5 max-h-[340px] space-y-4 overflow-y-auto">
        {lineas.map((linea) => (
          <li key={linea.idLinea} className="flex gap-3">
            <img src={linea.imagen} alt={linea.nombre} className="h-24 w-[72px] object-cover" />
            <div className="flex-1"><p className="leading-snug">{linea.nombre}</p><p className="text-[15px] text-gris-medio">{linea.talla}, {linea.color}, {linea.cantidad} u.</p></div>
            <span>{formatearPrecio(linea.precio * linea.cantidad)}</span>
          </li>
        ))}
      </ul>

      {apiActiva && (
        <div className="mt-6">
          {totales.cupon ? (
            <motion.p initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex items-center justify-between gap-3 bg-arena px-4 py-3"><span>Cupón <strong className="font-medium">{totales.cupon}</strong> aplicado</span><button type="button" onClick={() => aplicar('')} className="underline underline-offset-4">Quitar</button></motion.p>
          ) : (
            <>
              <label htmlFor="cupon">Cupón de descuento</label>
              <div className="mt-2 flex gap-2">
                <input id="cupon" value={codigo} onChange={(e) => setCodigo(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); aplicar(codigo); } }} className="campo uppercase" autoComplete="off" />
                <button type="button" disabled={!codigo.trim()} onClick={() => aplicar(codigo)} className="boton-secundario !px-5 disabled:opacity-40">Aplicar</button>
              </div>
              {totales.aviso && <p role="alert" className="mt-2 text-vino">{totales.aviso}</p>}
            </>
          )}
        </div>
      )}

      <dl className="mt-6 space-y-2">
        <Fila nombre="Subtotal">{formatearPrecio(totales.subtotal)}</Fila>
        {totales.descuento > 0 && <Fila nombre="Descuento">−{formatearPrecio(totales.descuento)}</Fila>}
        <Fila nombre="Envío">{totales.envio === 0 ? 'Gratis' : formatearPrecio(totales.envio)}</Fila>
        <div className="flex items-baseline justify-between pt-3"><dt className="text-xl">Total</dt><motion.dd key={totales.total} initial={{ opacity: 0.3, y: 6 }} animate={{ opacity: 1, y: 0 }} className="font-titulo text-4xl">{formatearPrecio(totales.total)}</motion.dd></div>
      </dl>
      {error && <p role="alert" className="mt-4 bg-blanco px-4 py-3 text-vino">{error}</p>}
      <button type="submit" disabled={enviando} className="boton-primario mt-6 w-full disabled:cursor-not-allowed disabled:opacity-50">{enviando ? 'Procesando…' : 'Confirmar pedido'}</button>
      <p className="mt-3 text-[15px] text-gris-medio">Pago simulado: no se realizará ningún cargo real.</p>
    </aside>
  );
}

const Fila = ({ nombre, children }) => <div className="flex justify-between"><dt className="text-gris-medio">{nombre}</dt><dd>{children}</dd></div>;
