import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { usePanel } from '../contexto';
import Icono from '../piezas/Icono';
import { Persona } from '../piezas/Basicas';

export default function Lateral({ abierto, cerrar, compacto, alternarCompacto }) {
  const { raiz, secciones, marca, yo, contadores, salir } = usePanel();
  const { pathname } = useLocation();
  const activa = pathname.slice(raiz.length + 1).split('/')[0] || 'inicio';
  const seccionActiva = secciones.find((s) => s.items.some((i) => i.clave === activa))?.titulo;
  // Se guarda lo que la persona abrió o cerró; la sección de la página actual se abre sola.
  const [elegidas, setElegidas] = useState({});
  const estaAbierta = (titulo) => compacto || (elegidas[titulo] ?? titulo === seccionActiva);

  return (
    <>
      {abierto && <div className="p-velo p-solo-movil" onClick={cerrar} />}
      <aside id="menu-panel" className={`p-lateral ${abierto ? 'abierto' : ''}`} aria-label="Menú del panel" onKeyDown={(e) => e.key === 'Escape' && cerrar()}>
        <div className="p-marca">
          <Link to={raiz} onClick={cerrar} className="p-texto min-w-0"><strong>{marca.nombre}</strong><small className="p-corte">{marca.lema}</small></Link>
          <button type="button" className="p-solo-ancho" onClick={alternarCompacto} aria-label={compacto ? 'Ampliar el menú' : 'Reducir el menú a íconos'}><Icono nombre={compacto ? 'derecha' : 'izquierda'} /></button>
          <button type="button" className="p-solo-movil" onClick={cerrar} aria-label="Cerrar el menú"><Icono nombre="cerrar" /></button>
        </div>
        <nav className="p-nav" aria-label="Módulos">
          {secciones.map((seccion) => (
            <div key={seccion.titulo} className={`p-seccion ${estaAbierta(seccion.titulo) ? 'abierta' : ''}`}>
              {!compacto && (
                <button type="button" aria-expanded={estaAbierta(seccion.titulo)} onClick={() => setElegidas((previas) => ({ ...previas, [seccion.titulo]: !estaAbierta(seccion.titulo) }))}>
                  <span className={`p-cuadro ${seccion.titulo === seccionActiva ? '' : 'suave'}`}><Icono nombre={seccion.icono} /></span>
                  <span className="min-w-0"><b>{seccion.titulo}</b><small className="p-corte">{seccion.detalle}</small></span>
                  <span className="p-flecha"><Icono nombre="abajo" tamano={18} /></span>
                </button>
              )}
              <div className="p-pliegue">
                <ul>
                  {seccion.items.map((item) => (
                    <li key={item.clave} className="py-0.5 last:pb-2.5">
                      <Link to={`${raiz}/${item.clave === 'inicio' ? '' : item.clave}`} onClick={cerrar} title={compacto ? item.titulo : undefined} aria-label={compacto ? item.titulo : undefined} aria-current={activa === item.clave ? 'page' : undefined} className={`p-item ${activa === item.clave ? 'activo' : ''}`}>
                        <Icono nombre={item.icono} tamano={18} />
                        <span className="p-texto p-corte">{item.titulo}</span>
                        {contadores[item.clave] > 0 && <span className="p-cuenta">{contadores[item.clave]}</span>}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </nav>
        <Link to={`${raiz}/perfil`} onClick={cerrar} className="p-usuario" aria-label="Mi perfil">
          <Persona nombre={yo.nombre} />
          <span className="p-texto min-w-0"><b className="p-corte block font-semibold">{yo.nombre}</b><small className="text-[color:var(--p-gris)]">{yo.cargo}</small></span>
        </Link>
        <button type="button" onClick={salir} className="p-boton claro !bg-[color:var(--p-carta)]"><Icono nombre="salir" /><span className="p-texto">Cerrar sesión</span></button>
      </aside>
    </>
  );
}
