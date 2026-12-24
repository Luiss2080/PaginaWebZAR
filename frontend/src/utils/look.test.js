import test from 'node:test';
import assert from 'node:assert/strict';
import { piezasParaLook, siguienteIndice, totalLook, zonaDe } from './look.js';
import { productos } from '../datos/catalogo.js';

const de = (nombre, categoria = 'mujer') => zonaDe({ nombre, categoria });

test('zonaDe reconoce cada zona por el nombre', () => {
  assert.equal(de('Vestido camisero vaquero'), 'entera');
  assert.equal(de('Falda plisada midi'), 'inferior');
  assert.equal(de('Pantalón recto'), 'inferior');
  assert.equal(de('Vaquero de cinco bolsillos'), 'inferior');
  assert.equal(de('Camisa de rayas'), 'superior');
  assert.equal(de('Cazadora vaquera'), 'superior');
  assert.equal(de('Bolso trenzado', 'accesorios'), 'complemento');
});

test('hay piezas para armar un conjunto de mujer y de hombre', () => {
  for (const categoria of ['mujer', 'hombre']) {
    const piezas = piezasParaLook(productos, categoria);
    assert.ok(piezas.superior.length > 0, `superior ${categoria}`);
    assert.ok(piezas.inferior.length > 0, `inferior ${categoria}`);
    assert.ok(piezas.complemento.length > 0, `complemento ${categoria}`);
  }
});

test('totalLook suma sin errores de coma flotante e ignora huecos', () => {
  assert.equal(totalLook([{ precio: 0.1 }, { precio: 0.2 }, null]), 0.3);
  assert.equal(totalLook([]), 0);
});

test('siguienteIndice da la vuelta en ambos sentidos', () => {
  assert.equal(siguienteIndice(2, 1, 3), 0);
  assert.equal(siguienteIndice(0, -1, 3), 2);
  assert.equal(siguienteIndice(0, 1, 0), 0);
});
