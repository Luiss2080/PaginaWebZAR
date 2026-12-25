import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pasosHechos, repartoNotas, unidades } from './pedido.js';

test('un pedido anulado no lleva pasos', () => {
  assert.equal(pasosHechos('cancelled'), 0);
  assert.equal(pasosHechos('shipped'), 3);
});

test('reparto de notas de 5 a 1', () => {
  const reparto = repartoNotas([{ nota: 5 }, { nota: 5 }, { nota: 3 }, { nota: 1 }]);
  assert.deepEqual(reparto.map((r) => r.parte), [50, 0, 25, 0, 25]);
  assert.equal(repartoNotas([])[0].parte, 0);
});

test('existencias: sin datos no se afirma nada; variante ausente es cero', () => {
  const lista = [{ talla: 'M', color: 'Negro', stock: 3 }];
  assert.equal(unidades(null, 'M', 'Negro'), null);
  assert.equal(unidades(lista, 'M', 'Negro'), 3);
  assert.equal(unidades(lista, 'L', 'Negro'), 0);
});
