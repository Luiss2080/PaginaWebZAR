import test from 'node:test';
import assert from 'node:assert/strict';
import { recomendarTalla } from './tallas.js';

test('recomienda la talla cuando todas las medidas coinciden', () => {
  const r = recomendarTalla('mujer', { pecho: 85, cintura: 66, cadera: 93 });
  assert.equal(r.estado, 'ok');
  assert.equal(r.talla, 'S');
  assert.deepEqual(r.holgada, []);
});

test('manda la medida mayor y avisa de lo que queda holgado', () => {
  const r = recomendarTalla('mujer', { pecho: 85, cintura: 66, cadera: 104 });
  assert.equal(r.talla, 'L');
  assert.deepEqual(r.holgada, ['pecho', 'cintura']);
});

test('el límite de la talla entra en esa talla', () => {
  assert.equal(recomendarTalla('hombre', { pecho: 94, cintura: 80 }).talla, 'S');
  assert.equal(recomendarTalla('hombre', { pecho: 95, cintura: 80 }).talla, 'M');
});

test('faltan medidas o están fuera de tabla', () => {
  assert.equal(recomendarTalla('hombre', { pecho: 95 }).estado, 'incompleto');
  assert.equal(recomendarTalla('hombre', { pecho: 200, cintura: 90 }).estado, 'fuera');
  assert.equal(recomendarTalla('ninos', { estatura: 5 }).estado, 'fuera');
  assert.equal(recomendarTalla('otro', {}).estado, 'incompleto');
});
