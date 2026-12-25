import { useSyncExternalStore } from 'react';
import { guardar, leer } from './almacenamiento';

const listas = new Map();

function lista(clave) {
  if (!listas.has(clave)) listas.set(clave, { ids: leer(clave, []), oyentes: new Set() });
  return listas.get(clave);
}

function poner(clave, ids) {
  const guardada = lista(clave);
  guardada.ids = ids;
  guardar(clave, ids);
  guardada.oyentes.forEach((avisar) => avisar());
}

/** Lista corta de prendas guardada en el navegador y compartida entre componentes. */
export function useLista(clave) {
  return useSyncExternalStore(
    (avisar) => { lista(clave).oyentes.add(avisar); return () => lista(clave).oyentes.delete(avisar); },
    () => lista(clave).ids,
  );
}

export const TOPE_COMPARAR = 3;

export function anotarVista(id) {
  poner('zar-vistas', [id, ...lista('zar-vistas').ids.filter((otro) => otro !== id)].slice(0, 9));
}

/** Pone o quita una prenda del comparador. Devuelve false si ya no cabe. */
export function alternarComparar(id) {
  const { ids } = lista('zar-comparar');
  if (ids.includes(id)) poner('zar-comparar', ids.filter((otro) => otro !== id));
  else if (ids.length >= TOPE_COMPARAR) return false;
  else poner('zar-comparar', [...ids, id]);
  return true;
}
