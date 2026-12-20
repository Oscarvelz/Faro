import { responderHorizonte } from './horizonte.ts';

const L = (o: any) => ({ fecha: '2026-12-01', monto: 0, moneda: 'USD', tipo: 'ingreso', cuenta: 'Caja', nota: '', ...o });
function ver(nota: string, lineas: any[], esperado: string) {
  /* ENMIENDA DE CANON (1.3.967): el molde `as any` solo
   * silencia el tipado de esta sonda (la pieza no declara
   * `idioma` en sus opciones); el valor en tiempo de
   * corrida es el mismo que la pieza midió en su silla. */
  const r: any = responderHorizonte(lineas, '¿Cuándo se me acaba el dinero de la Caja?', { idioma: 'es', hoy: '2026-12-19' } as any);
  const s = JSON.stringify(r);
  console.log((esperado.split('|').every((p) => s.includes(p)) ? 'OK ' : 'XX ') + nota + ' → estado=' + r.estado + ' | esperado: ' + esperado);
  if (!esperado.split('|').every((p) => s.includes(p))) console.log('    ', s.slice(0, 320));
}
ver('venta suma', [L({ monto: 1000 }), L({ fecha: '2026-12-10', tipo: 'venta', monto: 200, nota: 'venta de la bici' }), L({ fecha: '2026-12-15', tipo: 'gasto', monto: 300, nota: 'super' })], '900');
ver('prestamo recibido suma', [L({ monto: 500 }), L({ fecha: '2026-12-10', tipo: 'prestamo', monto: 300, nota: 'me prestaron' }), L({ fecha: '2026-12-15', tipo: 'gasto', monto: 100, nota: 'super' })], '700');
ver('prestamo dado resta', [L({ monto: 500 }), L({ fecha: '2026-12-10', tipo: 'prestamo', monto: 300, nota: 'le preste a Carlos' }), L({ fecha: '2026-12-15', tipo: 'gasto', monto: 100, nota: 'super' })], '100');
ver('prestamo sin direccion', [L({ monto: 500 }), L({ fecha: '2026-12-10', tipo: 'prestamo', monto: 300, nota: 'prestamo' })], 'signo');
ver('remesa recibida suma', [L({ monto: 500 }), L({ fecha: '2026-12-10', tipo: 'remesa', monto: 200, nota: 'remesa recibida' }), L({ fecha: '2026-12-15', tipo: 'gasto', monto: 100, nota: 'super' })], '600');
ver('remesa enviada resta', [L({ monto: 500 }), L({ fecha: '2026-12-10', tipo: 'remesa', monto: 200, nota: 'remesa enviada' }), L({ fecha: '2026-12-15', tipo: 'gasto', monto: 100, nota: 'super' })], '200');
ver('remesa sin direccion', [L({ monto: 500 }), L({ fecha: '2026-12-10', tipo: 'remesa', monto: 200, nota: 'remesa' })], 'signo');
ver('prestamo dos direcciones', [L({ monto: 500 }), L({ fecha: '2026-12-10', tipo: 'prestamo', monto: 300, nota: 'me prestaron y despues preste' })], 'signo');
ver('loan received EN', [L({ monto: 500 }), L({ fecha: '2026-12-10', tipo: 'prestamo', monto: 300, nota: 'i borrowed' }), L({ fecha: '2026-12-15', tipo: 'gasto', monto: 100, nota: 'super' })], '700');
