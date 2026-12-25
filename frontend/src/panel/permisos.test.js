import test from 'node:test';
import assert from 'node:assert/strict';
import { segunPermisos } from './permisos.js';

const base = {
  modulos: { pedidos: { titulo: 'Pedidos', campos: [] }, gastos: { titulo: 'Gastos', campos: [], alta: 'Nuevo' }, equipo: { titulo: 'Equipo', solo: 'admin' } },
  paginas: { inicio: { titulo: 'Inicio' }, tablero: { titulo: 'Tablero', con: ['pedidos', 'gastos'] } },
  secciones: [{ titulo: 'General', items: ['inicio', 'tablero', 'pedidos'] }, { titulo: 'Dinero', items: ['gastos'] }, { titulo: 'Administración', items: ['equipo'] }],
  avisosDe: [['gastos', 'Gastos', '']], buscarEn: [['pedidos', 'pedidos', 'bolsa']], accesos: ['pedidos', 'gastos'], accesoRapido: { texto: 'Nuevo', ruta: 'gastos/nuevo' }
};
const claves = (c) => c.secciones.flatMap((s) => s.items.map((i) => i.clave));

test('administración ve todo', () => {
  assert.deepEqual(claves(segunPermisos(base, { rol: 'admin', sin_ver: [], sin_editar: [] })), ['inicio', 'tablero', 'pedidos', 'gastos', 'equipo']);
});

test('lo que no se puede ver sale del menú, los avisos y los accesos', () => {
  const c = segunPermisos(base, { rol: 'manager', sin_ver: ['gastos'], sin_editar: ['gastos'] });
  assert.deepEqual(claves(c), ['inicio', 'tablero', 'pedidos']);
  assert.deepEqual([c.avisosDe, c.accesos, c.accesoRapido], [[], ['pedidos'], null]);
});

test('lo que solo se puede ver pierde alta y edición; una página cae con todos sus módulos', () => {
  const c = segunPermisos(base, { rol: 'manager', sin_ver: [], sin_editar: ['gastos'] });
  assert.deepEqual([c.modulos.gastos.soloLectura, c.modulos.gastos.alta, c.modulos.pedidos.soloLectura], [true, undefined, undefined]);
  assert.ok(!claves(segunPermisos(base, { rol: 'manager', sin_ver: ['gastos', 'pedidos'], sin_editar: [] })).includes('tablero'));
});
