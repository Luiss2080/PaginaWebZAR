const ADMIN = { sin_ver: [], sin_editar: [] };

/**
 * Deja la configuración como la ve esta cuenta: lo que su rol no puede cambiar pierde sus botones y
 * lo que no puede ver sale del menú, los avisos y los accesos. El servidor aplica la misma regla.
 */
export function segunPermisos(configuracion, yo) {
  const { sin_ver: sinVer, sin_editar: sinEditar } = yo?.sin_ver ? yo : ADMIN;
  const visible = (clave) => {
    const pagina = configuracion.modulos[clave] ?? configuracion.paginas[clave];
    if (pagina?.solo && pagina.solo !== yo?.rol) return false;
    return pagina?.con ? pagina.con.some(visible) : !sinVer.includes(clave);
  };
  const modulos = Object.fromEntries(Object.entries(configuracion.modulos).map(([clave, m]) => [clave, {
    ...m, oculto: !visible(clave), ...(sinEditar.includes(clave) && { soloLectura: true, campos: undefined, alta: undefined, borrar: undefined })
  }]));
  const rapido = configuracion.accesoRapido;
  const claveRapida = rapido.ruta.split('/')[0];
  return {
    ...configuracion, modulos,
    secciones: configuracion.secciones.map((s) => ({ ...s, items: s.items.filter(visible).map((clave) => ({ clave, ...configuracion.paginas[clave], ...modulos[clave] })) })).filter((s) => s.items.length),
    avisosDe: configuracion.avisosDe.filter(([clave]) => visible(clave)),
    buscarEn: configuracion.buscarEn.filter(([clave]) => visible(clave)),
    accesos: configuracion.accesos.filter(visible),
    accesoRapido: visible(claveRapida) && !sinEditar.includes(claveRapida) ? rapido : null
  };
}
