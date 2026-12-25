/** Pruebas de la gestión del negocio (Spec 010). Las ejecuta scripts/pruebas_panel.mjs. */
import assert from 'node:assert/strict';

const dia = (meses, numero = 10) => {
  const d = new Date();
  return new Date(Date.UTC(d.getFullYear(), d.getMonth() + meses, numero)).toISOString().slice(0, 10);
};

export async function probarGestion({ prueba, admin, persona, borrar }) {
  const crear = async (modulo, cuerpo) => {
    const alta = await admin(`/panel/${modulo}`, cuerpo);
    assert.equal(alta.estado, 201, JSON.stringify(alta.datos));
    borrar.push([modulo, alta.datos.registro.id]);
    return alta.datos.registro;
  };
  const encargado = persona();
  await encargado('/panel/ingresar', { correo: 'encargado@zar.test', clave: 'panel1234' });
  const permisosPrevios = (await admin('/panel/permisos')).datos;

  await prueba('un gasto vence, se paga una vez y se repite al mes siguiente', async () => {
    const gasto = await crear('gastos', { concepto: 'PRUEBAPANEL gasto', rubro: 'servicios', importe: 12.5, dia: dia(-1) });
    assert.equal(gasto.estado, 'vencido');
    assert.equal(gasto.importe, 12.5);
    assert.equal((await admin(`/panel/gastos/${gasto.id}/pagar`, { ok: true })).datos.registro.estado, 'pagado');
    assert.equal((await admin(`/panel/gastos/${gasto.id}/pagar`, { ok: true })).estado, 409);
    assert.equal((await admin(`/panel/gastos/${gasto.id}/repetir`, { ok: true })).estado, 200);
    assert.equal((await admin(`/panel/gastos/${gasto.id}/repetir`, { ok: true })).estado, 409);
    const copia = (await admin('/panel/gastos?q=PRUEBAPANEL&orden=dia&sentido=desc')).datos.filas[0];
    borrar.push(['gastos', copia.id]);
    assert.equal(copia.dia, dia(0));
    assert.equal((await admin('/panel/gastos', { concepto: 'x', rubro: 'otros', importe: 0, dia: dia(0) })).estado, 422);
  });

  await prueba('el balance suma lo pagado; un mes cerrado bloquea sus gastos', async () => {
    const mes = '2020-02';
    const gasto = await crear('gastos', { concepto: 'PRUEBAPANEL cierre', rubro: 'otros', importe: 40, dia: `${mes}-03`, pagado: true });
    const de = (respuesta) => respuesta.datos.meses.find((m) => m.mes === mes);
    const antes = de(await admin('/panel/balance?anio=2020'));
    assert.equal(antes.resultado, antes.ventas - antes.compras - antes.gastos + antes.otros);
    assert.ok(antes.gastos >= 40);
    try {
      assert.equal(de(await admin('/panel/balance', { mes })).cerrado, true);
      assert.equal((await admin('/panel/balance', { mes })).estado, 409);
      assert.equal((await admin(`/panel/gastos/${gasto.id}`, { importe: 50 })).estado, 409);
      assert.equal((await admin(`/panel/gastos/${gasto.id}/eliminar`, { ok: true })).estado, 409);
    } finally {
      assert.equal(de(await admin('/panel/balance', { mes, reabrir: true })).cerrado, false);
    }
    assert.equal((await admin('/panel/balance', { mes: dia(0).slice(0, 7) })).estado, 422);
  });

  await prueba('la tarea recorre sus etapas y aparece en la agenda', async () => {
    const equipo = (await admin('/panel/opciones')).datos.equipo;
    const tarea = await crear('tareas', { titulo: 'PRUEBAPANEL tarea', prioridad: 'alta', vence: dia(0, 15), responsable_id: equipo[0].valor_id });
    assert.equal(tarea.responsable, equipo[0].texto);
    assert.deepEqual(tarea.pasos, ['en_curso', 'hecha']);
    const agenda = (await admin(`/panel/agenda?mes=${dia(0).slice(0, 7)}`)).datos;
    assert.ok(agenda.eventos.some((e) => e.modulo === 'tareas' && e.id === tarea.id && e.dia === tarea.vence));
    assert.equal((await admin(`/panel/tareas/${tarea.id}/estado`, { estado: 'hecha' })).datos.registro.estado, 'hecha');
    assert.equal((await admin(`/panel/tareas/${tarea.id}/estado`, { estado: 'hecha' })).estado, 422);
    assert.equal((await admin('/panel/tareas', { titulo: 'x', prioridad: 'alta', responsable_id: 999999 })).estado, 422);
  });

  await prueba('el comunicado fijado llega primero al inicio', async () => {
    const nota = await crear('comunicados', { titulo: 'PRUEBAPANEL comunicado', texto: 'Texto', fijado: true });
    assert.equal((await admin('/panel/resumen')).datos.dia.comunicados[0].id, nota.id);
  });

  await prueba('el mostrador cotiza, cobra y descuenta la variante', async () => {
    const { prendas } = (await admin('/panel/mostrador')).datos;
    const prenda = prendas.find((p) => p.variantes.some((v) => v.stock >= 3));
    const variante = prenda.variantes.find((v) => v.stock >= 3);
    const stock = async () => (await admin(`/panel/inventario/${variante.id}`)).datos.registro.stock;
    const antes = await stock();
    const items = [{ variante_id: variante.id, cantidad: 2, precio: 0.01 }];
    const total = Math.round(prenda.precio * 200) / 100;
    assert.equal((await admin('/panel/mostrador', { cotizar: true, items })).datos.total, total);
    assert.equal(await stock(), antes);
    const venta = await admin('/panel/mostrador', { items, metodo: 'efectivo', cliente: 'PRUEBA-API' });
    assert.equal(venta.datos.total, total);
    assert.equal(await stock(), antes - 2);
    const pedido = (await admin(`/panel/pedidos/${venta.datos.id}`)).datos.registro;
    assert.deepEqual([pedido.estado, pedido.pago, pedido.canal, pedido.cliente], ['delivered', 'paid', 'mostrador', 'PRUEBA-API']);
    assert.equal((await admin('/panel/mostrador', { items: [{ variante_id: variante.id, cantidad: 99 }], metodo: 'efectivo', cliente: 'PRUEBA-API' })).estado, antes - 2 >= 99 ? 201 : 409);
    assert.equal((await admin('/panel/mostrador', { items: [], metodo: 'efectivo' })).estado, 422);
  });

  await prueba('los permisos del encargado se aplican en el servidor', async () => {
    try {
      await admin('/panel/permisos', { permisos: [{ modulo: 'gastos', ver: false, editar: true }, { modulo: 'tareas', ver: true, editar: false }] });
      assert.equal((await encargado('/panel/gastos')).estado, 403);
      assert.equal((await encargado('/panel/tareas')).estado, 200);
      assert.equal((await encargado('/panel/tareas', { titulo: 'x', prioridad: 'alta' })).estado, 403);
      const { sin_ver: sinVer, sin_editar: sinEditar } = (await encargado('/panel/sesion')).datos;
      assert.ok(sinVer.includes('gastos') && sinEditar.includes('tareas'));
      assert.equal((await admin('/panel/gastos')).estado, 200);
      for (const ruta of ['balance', 'permisos']) assert.equal((await encargado(`/panel/${ruta}`)).estado, 403);
    } finally {
      await admin('/panel/permisos', { permisos: permisosPrevios });
    }
  });

  await prueba('la meta mensual se guarda y llega al inicio', async () => {
    const previa = (await admin('/panel/ajustes')).datos.meta_mensual ?? '';
    try {
      assert.equal((await admin('/panel/ajustes', { meta_mensual: 'mucho' })).estado, 422);
      await admin('/panel/ajustes', { meta_mensual: 1500 });
      assert.equal((await admin('/panel/resumen')).datos.dia.meta, 1500);
    } finally {
      await admin('/panel/ajustes', { meta_mensual: previa });
    }
  });
}
