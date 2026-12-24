import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SALUDO, TEMAS } from '../datos/asistente.js';
import { productos } from '../datos/catalogo.js';
import { interpretar, responder } from './asistente.js';
import { enlaceWhatsapp } from './whatsapp.js';

const preguntar = (texto) => responder(interpretar(texto), productos);

test('busca por prenda, color y precio', () => {
  const { prendas } = preguntar('un vestido rojo por menos de 60');
  assert.deepEqual(prendas.map((p) => p.id), [4]);
  assert.ok(preguntar('camisas para hombre').prendas.every((p) => p.categoria === 'hombre' && p.nombre.startsWith('Camisa ')));
});

test('las rebajadas y las novedades son reales', () => {
  assert.ok(preguntar('Prendas rebajadas').prendas.every((p) => p.precioAnterior > p.precio));
  assert.ok(preguntar('Ver novedades').prendas.every((p) => p.novedad));
});

test('sin coincidencia exacta avisa y muestra lo parecido', () => {
  const respuesta = preguntar('reloj verde hasta 5');
  assert.match(respuesta.texto, /no tenemos nada/);
  assert.equal(respuesta.prendas[0].id, 63);
});

test('los temas fijos no se confunden con búsquedas', () => {
  assert.equal(interpretar('¿cuánto tarda el envío?').tema.id, 'envio');
  assert.equal(interpretar('quiero devolver una camisa').tema.id, 'devolucion');
  assert.equal(interpretar('cómo lavo un jersey, tiene una mancha').tema.id, 'cuidado');
});

test('todas las opciones ofrecidas tienen respuesta', () => {
  const opciones = [
    ...SALUDO.opciones,
    ...TEMAS.flatMap((tema) => tema.opciones ?? []),
    ...['saludo', 'gracias', 'guia', 'nada'].flatMap((tipo) => responder({ tipo }, productos).opciones),
  ];
  for (const opcion of opciones) {
    assert.notEqual(interpretar(opcion).tipo, 'nada', opcion);
    const { prendas, texto } = preguntar(opcion);
    if (interpretar(opcion).tipo === 'prendas') assert.ok(prendas?.length, `${opcion}: ${texto}`);
  }
});

test('lo que no entiende lo dice y sin catálogo no inventa', () => {
  assert.match(preguntar('capital de Francia').texto, /no lo sé/);
  assert.equal(responder(interpretar('vestido'), null).prendas, undefined);
});

test('WhatsApp usa siempre el mismo número', () => {
  assert.equal(enlaceWhatsapp(' Hola & ya '), 'https://api.whatsapp.com/send?phone=59175522261&text=Hola%20%26%20ya');
});
