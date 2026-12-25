import assert from 'node:assert/strict';
import { test } from 'node:test';
import { aCsv, dia, hace, iniciales, tope, variacion } from './formato.js';

test('el CSV separa por punto y coma y neutraliza fórmulas', () => {
  const csv = aCsv([{ a: '=SUMA(1)', b: 'uno; "dos"' }, { a: -5, b: null }], [{ clave: 'a', titulo: 'A' }, { clave: 'b', titulo: 'B' }]);
  assert.equal(csv, 'A;B\r\n\'=SUMA(1);"uno; ""dos"""\r\n-5;');
});

test('los días cruzan de mes', () => assert.equal(dia(1, new Date(2026, 2, 1)), '2026-02-28'));

test('tiempo transcurrido legible', () => {
  const ahora = new Date(2026, 0, 10, 12, 0);
  assert.equal(hace('2026-01-10 11:30:00', ahora), 'hace 30 min');
  assert.equal(hace('2026-01-09 11:00:00', ahora), 'hace 1 día');
});

test('variación sin periodo anterior no inventa un porcentaje', () => {
  assert.equal(variacion(10, 0), null);
  assert.equal(variacion(150, 100), 50);
});

test('el eje termina en un número redondo', () => assert.deepEqual([0, 3, 99.99, 430].map(tope), [4, 4, 100, 500]));

test('iniciales', () => assert.equal(iniciales('Clara  Montes Ruiz'), 'CM'));
