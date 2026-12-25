#!/usr/bin/env node
/**
 * Pruebas de integración del panel (Specs 009 a 011).  Uso: node scripts/pruebas_panel.mjs
 * Usa un servidor PHP propio en el 8091 y borra lo que crea.
 */
import { spawn, spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { probarGestion } from './pruebas_gestion.mjs';
import { probarOperacion } from './pruebas_operacion.mjs';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'http://127.0.0.1:8091/api';
let malas = 0;
let buenas = 0;

function persona() {
  let cookie = '';
  return async (ruta, cuerpo, cabeceras = { 'x-panel': '1' }) => {
    const respuesta = await fetch(BASE + ruta, {
      method: cuerpo ? 'POST' : 'GET',
      headers: { cookie, 'content-type': 'application/json', ...cabeceras },
      body: cuerpo && JSON.stringify(cuerpo),
    });
    const nuevas = respuesta.headers.getSetCookie();
    if (nuevas.length) cookie = nuevas.at(-1).split(';')[0];
    const texto = await respuesta.text();
    try {
      return { estado: respuesta.status, datos: JSON.parse(texto) };
    } catch {
      throw new Error(`${ruta} no devolvió JSON: ${texto.slice(0, 200)}`);
    }
  };
}

async function prueba(nombre, hacer) {
  try {
    await hacer();
    buenas += 1;
    console.log(`  OK  ${nombre}`);
  } catch (error) {
    malas += 1;
    console.error(`  X   ${nombre}\n      ${error.message}`);
  }
}

const servidor = spawn('php', ['-S', '127.0.0.1:8091', 'index.php'], { cwd: raiz, stdio: 'ignore' });
const borrar = [];
const admin = persona();
const cliente = persona();
const direccion = { nombre: 'Prueba', direccion: 'PRUEBA-API', ciudad: 'Madrid', codigoPostal: '28001', pais: 'España', metodoPago: 'tarjeta' };

try {
  for (let i = 0; i < 40; i += 1) {
    if (await fetch(`${BASE}/marcas`).then((r) => r.ok).catch(() => false)) break;
    await new Promise((listo) => setTimeout(listo, 250));
  }

  await prueba('sin sesión no entrega datos', async () => {
    assert.equal((await admin('/panel/pedidos')).estado, 401);
    assert.equal((await admin('/panel/resumen')).estado, 401);
  });
  await prueba('una cuenta de cliente no entra', async () => {
    assert.equal((await cliente('/panel/ingresar', { correo: 'demo@zara.test', clave: 'demo1234' })).estado, 401);
    await cliente('/cuenta/login', { email: 'demo@zara.test', password: 'demo1234' });
    assert.equal((await cliente('/panel/pedidos')).estado, 401);
  });
  await prueba('sin la cabecera del panel no se escribe', async () => {
    assert.equal((await admin('/panel/ingresar', { correo: 'admin@zar.test', clave: 'panel1234' }, {})).estado, 403);
  });
  await prueba('la administradora ingresa', async () => {
    const { estado, datos } = await admin('/panel/ingresar', { correo: 'admin@zar.test', clave: 'panel1234' });
    assert.equal(estado, 200);
    assert.equal(datos.rol, 'admin');
  });
  for (const modulo of ['pedidos', 'devoluciones', 'zonas', 'prendas', 'inventario', 'categorias', 'marcas', 'clientes', 'resenas', 'mensajes', 'suscriptores', 'cupones', 'anuncios', 'equipo', 'auditoria']) {
    await prueba(`${modulo}: lista, busca y abre la ficha`, async () => {
      const { estado, datos } = await admin(`/panel/${modulo}?q=a&orden=fecha&filas=5`);
      assert.equal(estado, 200, JSON.stringify(datos));
      const todo = await admin(`/panel/${modulo}?filas=5`);
      assert.equal(todo.datos.resumen.total, todo.datos.total);
      if (todo.datos.filas[0]) assert.equal((await admin(`/panel/${modulo}/${todo.datos.filas[0].id}`)).estado, 200);
    });
  }
  await prueba('inicio e informes responden', async () => {
    const { datos } = await admin('/panel/resumen');
    assert.equal(datos.serie.length, 30);
    for (const clave of ['ventas', 'prendas', 'categorias', 'marcas', 'tallas', 'clientes', 'pagos', 'cupones', 'inventario']) {
      assert.equal((await admin(`/panel/informes/${clave}`)).estado, 200, clave);
    }
  });
  await prueba('valida los campos y rechaza duplicados', async () => {
    assert.equal((await admin('/panel/prendas', { nombre: '', precio: -1 })).estado, 422);
    const cupon = { codigo: 'PRUEBAPANEL', tipo: 'percent', valor: 10, minimo: 0, activo: true };
    const alta = await admin('/panel/cupones', cupon);
    assert.equal(alta.estado, 201);
    borrar.push(['cupones', alta.datos.registro.id]);
    assert.equal((await admin('/panel/cupones', cupon)).estado, 409);
  });
  await prueba('compra con cupón, pasos del pedido y anulación con motivo', async () => {
    const [prenda] = (await cliente('/productos')).datos;
    const { talla, color } = (await cliente(`/existencias/${prenda.id}`)).datos.find((v) => v.stock >= 2);
    const stock = async () => (await cliente(`/existencias/${prenda.id}`)).datos.find((v) => v.talla === talla && v.color === color).stock;
    const antes = await stock();
    await cliente('/carrito/agregar', { productoId: prenda.id, talla, color, cantidad: 2 });
    const totales = (await cliente('/totales?cupon=pruebapanel')).datos;
    assert.equal(totales.descuento, Math.round(prenda.precio * 2 * 10) / 100);
    const compra = await cliente('/pedidos/crear', { ...direccion, cupon: 'PRUEBAPANEL' });
    assert.equal(compra.estado, 200, JSON.stringify(compra.datos));
    assert.equal(await stock(), antes - 2);
    const { filas } = (await admin(`/panel/pedidos?q=${compra.datos.pedido.numero}`)).datos;
    assert.equal(filas.length, 1);
    const ruta = `/panel/pedidos/${filas[0].id}/estado`;
    assert.equal((await admin(ruta, { estado: 'delivered' })).estado, 409);
    assert.equal((await admin(ruta, { estado: 'processing' })).estado, 200);
    assert.equal((await admin(ruta, { estado: 'cancelled' })).estado, 422);
    assert.equal((await admin(ruta, { estado: 'cancelled', motivo: 'Prueba' })).estado, 200);
    assert.equal(await stock(), antes);
    await cliente('/carrito/agregar', { productoId: prenda.id, talla, color, cantidad: 99 });
    assert.equal((await cliente('/pedidos/crear', direccion)).estado, 409);
    await cliente('/carrito/vaciar', {});
    const seguido = await cliente('/seguimiento', { numero: compra.datos.pedido.numero, email: 'demo@zara.test' });
    assert.equal(seguido.datos.estado, 'cancelled');
    assert.equal((await cliente('/seguimiento', { numero: compra.datos.pedido.numero, email: 'otra@zar.test' })).estado, 404);
  });
  await prueba('el contacto y la suscripción llegan al panel', async () => {
    await cliente('/contacto', { nombre: 'Prueba', email: 'prueba-panel@zar.test', asunto: 'Una talla', mensaje: 'Mensaje de prueba del panel' });
    await cliente('/suscribir', { email: 'prueba-panel@zar.test' });
    for (const modulo of ['mensajes', 'suscriptores']) {
      const { filas } = (await admin(`/panel/${modulo}?q=prueba-panel`)).datos;
      assert.equal(filas.length, 1);
      borrar.push([modulo, filas[0].id]);
    }
  });
  await prueba('la encargada no accede al equipo', async () => {
    const encargado = persona();
    assert.equal((await encargado('/panel/ingresar', { correo: 'encargado@zar.test', clave: 'panel1234' })).estado, 200);
    assert.equal((await encargado('/panel/equipo')).estado, 403);
    assert.equal((await encargado('/panel/prendas')).estado, 200);
  });
  await probarGestion({ prueba, admin, persona, borrar });
  await probarOperacion({ prueba, admin, persona });
} finally {
  for (const [modulo, id] of borrar) await admin(`/panel/${modulo}/${id}/eliminar`, { ok: true }).catch(() => {});
  servidor.kill();
  spawnSync('php', ['scripts/limpiar_pruebas.php'], { cwd: raiz, stdio: 'inherit' });
}
console.log(`\nPanel: ${buenas} pasadas, ${malas} falladas`);
process.exit(malas ? 1 : 0);
