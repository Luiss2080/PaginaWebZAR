import assert from 'node:assert/strict';
import { test } from 'node:test';
import { productos } from '../datos/catalogo.js';
import { COLECCIONES, buscarColeccion } from '../datos/colecciones.js';
import { PROBLEMAS, pasosPara } from '../datos/cuidados.js';
import { prepararMaleta } from './maleta.js';

test('las colecciones solo citan prendas que existen, sin repetir', () => {
  const slugs = new Set(productos.map((p) => p.slug));
  for (const { nombre, prendas } of COLECCIONES) {
    assert.deepEqual(prendas.filter((slug) => !slugs.has(slug)), [], nombre);
    assert.equal(new Set(prendas).size, prendas.length, nombre);
  }
  assert.equal(buscarColeccion('no-existe'), undefined);
});

test('la maleta no repite prendas y suma su importe', () => {
  for (const para of ['mujer', 'hombre', 'ninos']) {
    for (const clima of ['frio', 'templado', 'calor']) {
      const { piezas, conjuntos, total } = prepararMaleta(productos, { dias: 5, clima, para });
      assert.equal(new Set(piezas.map((p) => p.id)).size, piezas.length);
      assert.ok(piezas.length >= 3 && conjuntos >= 1, `${para} ${clima}`);
      assert.equal(Math.round(total * 100), piezas.reduce((s, p) => s + Math.round(p.precio * 100), 0));
    }
  }
});

test('más días nunca reducen la maleta', () => {
  const cuantas = (dias) => prepararMaleta(productos, { dias, clima: 'frio', para: 'hombre' }).piezas.length;
  assert.ok(cuantas(10) >= cuantas(5) && cuantas(5) >= cuantas(2));
});

test('cada problema tiene pasos y la piel lleva los suyos', () => {
  for (const problema of PROBLEMAS) {
    assert.equal(pasosPara(problema, 'algodon').length, 3);
    assert.notDeepEqual(pasosPara(problema, 'piel'), pasosPara(problema, 'algodon'));
  }
});
