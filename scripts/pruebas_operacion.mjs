/** Pruebas de la operación diaria (Spec 011). Las ejecuta scripts/pruebas_panel.mjs y las limpia scripts/limpiar_pruebas.php. */
import assert from 'node:assert/strict';

const hoy = new Date();
const dia = (n) => {
  const d = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + n, 12);
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
};
const P = 'PRUEBAPANEL';

export async function probarOperacion({ prueba, admin, persona }) {
  const yo = (ruta, cuerpo) => admin(`/panel/${ruta}`, cuerpo);
  const crear = async (modulo, cuerpo) => {
    const alta = await yo(modulo, cuerpo);
    assert.equal(alta.estado, 201, JSON.stringify(alta.datos));
    return alta.datos.registro;
  };
  const { prendas } = (await yo('mostrador')).datos;
  const prenda = prendas.find((p) => p.variantes.some((v) => v.stock >= 6));
  const variante = prenda.variantes.find((v) => v.stock >= 6);
  const stock = async () => (await yo(`inventario/${variante.id}`)).datos.registro.stock;
  const items = (cantidad) => [{ variante_id: variante.id, cantidad }];
  const r2 = (n) => Math.round(n * 100) / 100;
  const precio = Number(prenda.precio);
  let caja;
  let esperado;

  await prueba('los módulos de la operación responden', async () => {
    for (const m of ['caja', 'apartados', 'libro', 'movimientos', 'compras', 'proveedores', 'documentos', 'incidencias', 'reuniones']) assert.equal((await yo(m)).estado, 200, m);
    for (const i of ['horas', 'semana', 'gastos', 'compras']) assert.equal((await yo(`informes/${i}`)).estado, 200, i);
  });

  await prueba('la caja cuenta solo efectivo y se abre de a una', async () => {
    assert.equal((await yo('mostrador')).datos.caja, null, 'hay una caja abierta: ciérrala para probar');
    caja = await crear('caja', { fondo: 200 });
    assert.equal((await yo('caja', { fondo: 1 })).estado, 409);
    await yo('mostrador', { items: items(1), metodo: 'efectivo', cliente: 'PRUEBA-API' });
    await yo('mostrador', { items: items(1), metodo: 'tarjeta', cliente: 'PRUEBA-API' });
    assert.ok((await yo(`caja/${caja.id}/mover`, { tipo: 'retiro', importe: 90000, motivo: P })).datos.campos.importe);
    assert.equal((await yo(`caja/${caja.id}/mover`, { tipo: 'entrada', importe: 50.5, motivo: P })).estado, 200);
    assert.ok((await yo(`caja/${caja.id}/mover`, { tipo: 'gasto', importe: 30, motivo: P })).datos.campos.rubro);
    const r = await yo(`caja/${caja.id}/mover`, { tipo: 'gasto', importe: 30, motivo: P, rubro: 'insumos' });
    esperado = r2(200 + precio + 50.5 - 30);
    assert.equal(r.datos.registro.esperado, esperado, JSON.stringify(r.datos));
    assert.equal((await yo(`gastos?q=${P}`)).datos.filas[0].estado, 'pagado');
    assert.equal((await yo(`caja/${caja.id}`)).datos.relacionados.movimientos.length, 4);
  });

  await prueba('un apartado reserva, se salda y recién entonces se entrega', async () => {
    const cuerpo = { apartar: true, items: items(2), cliente: 'PRUEBA-API', telefono: '600000000', vence: dia(10), metodo: 'efectivo', sena: 5 };
    assert.ok((await yo('mostrador', { ...cuerpo, sena: precio * 2 + 1 })).datos.campos.sena);
    assert.ok((await yo('mostrador', { ...cuerpo, vence: dia(-1) })).datos.campos.vence);
    const antes = await stock();
    const alta = await yo('mostrador', cuerpo);
    assert.equal(alta.estado, 201, JSON.stringify(alta.datos));
    const { id } = alta.datos;
    assert.equal(await stock(), antes - 2);
    assert.equal((await yo(`apartados/${id}/entregar`, { ok: true })).estado, 409);
    const saldo = r2(precio * 2 - 5);
    assert.ok((await yo(`apartados/${id}/abonar`, { importe: saldo + 1, metodo: 'tarjeta' })).datos.campos.importe);
    const { registro } = (await yo(`apartados/${id}/abonar`, { importe: saldo, metodo: 'tarjeta' })).datos;
    assert.deepEqual([registro.estado, registro.saldo], ['listo', 0]);
    const fin = (await yo(`apartados/${id}/entregar`, { ok: true })).datos.registro;
    assert.equal(fin.estado, 'entregado');
    const pedido = (await yo(`pedidos/${fin.pedido_id}`)).datos;
    assert.deepEqual([pedido.registro.total, pedido.registro.pago, pedido.relacionados.lineas.length], [r2(precio * 2), 'paid', 1]);
    assert.equal(await stock(), antes - 2, 'entregar no descuenta de nuevo');
    assert.equal((await yo(`apartados/${id}/anular`, { motivo: 'x' })).estado, 409);
    esperado = r2(esperado + 5);
    assert.equal((await yo(`caja/${caja.id}`)).datos.registro.esperado, esperado);
  });

  await prueba('anular un apartado repone y devuelve o retiene la señal', async () => {
    const apartar = async () => (await yo('mostrador', { apartar: true, items: items(1), cliente: 'PRUEBA-API', telefono: '600000000', vence: dia(3), metodo: 'efectivo', sena: 4 })).datos.id;
    const antes = await stock();
    const [a, b] = [await apartar(), await apartar()];
    assert.equal((await yo(`apartados/${a}/anular`, { ok: true })).estado, 422);
    assert.equal((await yo(`apartados/${a}/anular`, { motivo: P, devolver: true })).datos.registro.estado, 'cancelado');
    assert.equal((await yo(`apartados/${b}/anular`, { motivo: P })).estado, 200);
    assert.equal(await stock(), antes);
    esperado = r2(esperado + 4);
    assert.equal((await yo(`caja/${caja.id}`)).datos.registro.esperado, esperado);
    assert.equal((await yo(`movimientos?categoria=apartados&q=A-${b}`)).datos.filas[0].importe, 4);
  });

  await prueba('cerrar la caja exige explicar una diferencia y la deja fija', async () => {
    assert.ok((await yo(`caja/${caja.id}/cerrar`, { contado: esperado - 1 })).datos.campos.nota);
    const { registro } = (await yo(`caja/${caja.id}/cerrar`, { contado: r2(esperado - 1), nota: P })).datos;
    assert.deepEqual([registro.estado, registro.diferencia, registro.esperado], ['cerrada', -1, esperado]);
    assert.equal((await yo(`caja/${caja.id}/mover`, { tipo: 'entrada', importe: 1, motivo: P })).estado, 409);
    assert.equal((await yo(`caja/${caja.id}`, { fondo: 1 })).estado, 405);
  });

  await prueba('una compra recibida suma existencias y cuenta como egreso', async () => {
    const compra = await crear('compras', { proveedor: `${P} Textil`, llega: dia(4) });
    const hacer = (accion, cuerpo) => yo(`compras/${compra.id}/${accion}`, cuerpo);
    assert.equal((await hacer('estado', { estado: 'pedida' })).estado, 409);
    assert.ok((await hacer('linea', { variante_id: variante.id, cantidad: 0, costo: 5 })).datos.campos.cantidad);
    await hacer('linea', { variante_id: variante.id, cantidad: 2, costo: 5 });
    assert.equal((await hacer('linea', { variante_id: variante.id, cantidad: 3, costo: 7.25 })).datos.registro.total, 21.75);
    const antes = await stock();
    assert.deepEqual((await hacer('estado', { estado: 'pedida' })).datos.registro.pasos, ['recibida', 'cancelada']);
    assert.equal((await hacer('linea', { variante_id: variante.id, cantidad: 9, costo: 1 })).estado, 409);
    assert.equal((await yo(`compras/${compra.id}/eliminar`, { ok: true })).estado, 409);
    assert.equal(await stock(), antes);
    await hacer('estado', { estado: 'recibida' });
    assert.equal(await stock(), antes + 3);
    assert.equal((await hacer('estado', { estado: 'recibida' })).estado, 409);
    assert.equal((await yo(`libro?q=C-${compra.id}`)).datos.filas[0].importe, 21.75);
  });

  await prueba('el libro junta todo y coincide con el balance', async () => {
    const mes = dia(0).slice(0, 7);
    assert.ok((await yo('movimientos', { tipo: 'ingreso', concepto: P, categoria: 'aporte', importe: 10, dia: dia(5) })).datos.campos.dia);
    const registro = await crear('movimientos', { tipo: 'egreso', concepto: P, categoria: 'ajuste', importe: 25, dia: dia(0) });
    const { importes } = (await yo(`libro?desde=${mes}-01`)).datos;
    const resultado = async () => (await yo('balance')).datos.meses.find((m) => m.mes === mes).resultado;
    const antes = await resultado();
    // Los gastos ya pagados con fecha futura de este mes entran en los dos.
    assert.equal(r2(importes.ingreso - importes.egreso), antes);
    assert.equal((await yo(`movimientos/${registro.id}`, { importe: 1 })).estado, 405);
    assert.equal((await yo(`movimientos/${registro.id}/eliminar`, { ok: true })).estado, 405);
    assert.equal((await yo(`movimientos/${registro.id}/anular`, { ok: true })).estado, 422);
    assert.equal((await yo(`movimientos/${registro.id}/anular`, { motivo: P })).datos.registro.estado, 'anulado');
    assert.equal(await resultado(), r2(antes + 25));
    const asiento = (await yo('libro?origen=pedidos')).datos.filas[0];
    assert.equal((await yo(`libro/${asiento.id}`)).datos.registro.origen_id, asiento.origen_id);
    assert.equal((await yo(`libro/${asiento.id}/anular`, { motivo: 'x' })).estado, 404);
  });

  await prueba('un proveedor reúne lo suyo aunque cambie de nombre', async () => {
    const { id } = await crear('proveedores', { nombre: `${P} Textil`, rubro: 'prendas', activo: true });
    assert.ok((await yo('proveedores', { nombre: `${P} Textil`, rubro: 'prendas' })).datos.campos.nombre);
    await crear('gastos', { concepto: `${P} etiquetas`, rubro: 'insumos', importe: 7, dia: dia(0), proveedor: `${P} Textil`, pagado: true });
    await yo(`proveedores/${id}`, { nombre: `${P} Textil Sur` });
    const { registro, relacionados } = (await yo(`proveedores/${id}`)).datos;
    assert.deepEqual([registro.pagado, relacionados.gastos.length, relacionados.compras.length], [28.75, 1, 1]);
  });

  await prueba('un documento avisa antes de vencer y se renueva', async () => {
    const antes = (await yo('contadores')).datos.documentos;
    const { id, estado } = await crear('documentos', { titulo: P, tipo: 'licencia', vence: dia(20) });
    assert.equal(estado, 'por_vencer');
    assert.equal((await yo('contadores')).datos.documentos, antes + 1);
    assert.ok((await yo(`agenda?mes=${dia(20).slice(0, 7)}`)).datos.eventos.some((e) => e.modulo === 'documentos' && e.id === id));
    assert.ok((await yo(`documentos/${id}`, { enlace: 'javascript:alert(1)' })).datos.campos.enlace);
    assert.ok((await yo(`documentos/${id}/renovar`, { vence: dia(19) })).datos.campos.vence);
    assert.equal((await yo(`documentos/${id}/renovar`, { vence: dia(385) })).datos.registro.estado, 'vigente');
  });

  await prueba('una incidencia se sigue, se resuelve y carga su costo', async () => {
    const { id } = await crear('incidencias', { titulo: P, tipo: 'prenda', prioridad: 'alta', detalle: 'Cremallera rota' });
    assert.equal((await yo(`incidencias/${id}/comentar`, { comentario: 'Hablé con el taller' })).estado, 200);
    assert.equal((await yo(`incidencias/${id}/estado`, { estado: 'resuelta' })).estado, 422);
    const r = (await yo(`incidencias/${id}/estado`, { estado: 'resuelta', solucion: 'Se cambió', costo: 15, cargar: true })).datos.registro;
    assert.deepEqual([r.estado, r.costo, r.pasos], ['resuelta', 15, ['abierta']]);
    assert.equal((await yo(`gastos?q=Incidencia: ${P}`)).datos.total, 1);
    assert.ok((await yo(`incidencias/${id}`)).datos.historial.some((h) => h.detalle === 'Hablé con el taller'));
  });

  await prueba('una reunión toma asistencia, deja acuerdos y se cierra con acta', async () => {
    const equipo = (await yo('opciones')).datos.equipo[0].valor_id;
    assert.ok((await yo('reuniones', { titulo: P, dia: dia(1), hora: '25:00' })).datos.campos.hora);
    const { id } = await crear('reuniones', { titulo: P, dia: dia(1), hora: '18:30' });
    const hacer = (accion, cuerpo) => yo(`reuniones/${id}/${accion}`, cuerpo);
    assert.equal((await hacer('cerrar', { acta: 'Todo bien' })).estado, 409);
    assert.equal((await hacer('asistencia', { presentes: [equipo, 999999] })).datos.registro.asistentes, 1);
    assert.equal((await hacer('acuerdo', { titulo: `${P} acuerdo`, responsable_id: equipo, vence: dia(4) })).datos.registro.acuerdos, 1);
    assert.equal((await hacer('cerrar', { acta: 'Todo bien' })).datos.registro.estado, 'realizada');
    assert.equal((await hacer('acuerdo', { titulo: 'Otro' })).estado, 409);
    assert.equal((await yo(`reuniones/${id}`, { titulo: 'Cambiada' })).estado, 409);
  });

  await prueba('un cliente guarda nota y etiqueta; una cuenta bloqueada se desbloquea', async () => {
    const cliente = (await yo('clientes?q=demo@zara.test')).datos.filas[0];
    const previa = { nota_interna: cliente.nota_interna, etiqueta: cliente.etiqueta };
    assert.equal((await yo(`clientes/${cliente.id}/nota`, { nota_interna: P, etiqueta: 'preferente' })).datos.registro.nota_interna, P);
    assert.ok((await yo('clientes?etiqueta=preferente')).datos.filas.some((f) => f.id === cliente.id));
    await yo(`clientes/${cliente.id}/nota`, previa);
    const cuenta = (await yo('equipo?q=encargado@zar.test')).datos.filas[0];
    const ingresar = (clave) => persona()('/panel/ingresar', { correo: cuenta.correo, clave });
    for (let n = 0; n < 8; n += 1) await ingresar('equivocada');
    assert.equal((await ingresar('panel1234')).estado, 429);
    assert.equal((await yo(`equipo/${cuenta.id}`)).datos.relacionados.bloqueada, true);
    await yo(`equipo/${cuenta.id}/desbloquear`, { ok: true });
    assert.equal((await ingresar('panel1234')).estado, 200);
  });
}
