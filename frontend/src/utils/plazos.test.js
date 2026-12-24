import test from 'node:test';
import assert from 'node:assert/strict';
import { diasParaDevolver, faltaParaEnvioGratis } from './formato.js';

test('faltaParaEnvioGratis no baja de cero ni arrastra decimales', () => {
  assert.equal(faltaParaEnvioGratis(0), 30);
  assert.equal(faltaParaEnvioGratis(19.9), 10.1);
  assert.equal(faltaParaEnvioGratis(80), 0);
});

test('diasParaDevolver cuenta el plazo desde la entrega', () => {
  const hoy = new Date(2026, 11, 24);
  assert.equal(diasParaDevolver('2026-12-24', 30, hoy), 30);
  assert.equal(diasParaDevolver('2026-12-14', 30, hoy), 20);
  assert.equal(diasParaDevolver('2026-11-20', 30, hoy), -4);
  assert.equal(diasParaDevolver('2026-12-30', 30, hoy), null);
  assert.equal(diasParaDevolver('', 30, hoy), null);
});
