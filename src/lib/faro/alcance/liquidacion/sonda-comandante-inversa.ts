import { responderLiquidacion } from './liquidacion.ts';
import { LIBRO, HOY } from './libro-prueba.ts';

function ver(p: string, esperado: string) {
  const r: any = responderLiquidacion(LIBRO, p, { hoy: HOY } as any);
  const s = JSON.stringify(r).toLowerCase();
  console.log((esperado.split('|').every((x) => s.includes(x)) ? 'OK ' : 'XX ') + p + '\n  → estado=' + r.estado + ' forma=' + (r.forma ?? '—') + ' pagos=' + (r.pagos ?? '—') + ' abono=' + (r.abono?.mensual?.monto ?? '—') + ' ultimo=' + (r.fechaUltimoPago ?? '—') + ' razon=' + (r.razon ?? '—') + '\n  esperado: ' + esperado);
}
ver('¿Cuánto tengo que abonar al mes para salir de la deuda de la Visa en 12 meses?', 'inversa|394.75|2027-12-19');
ver('How much do I need to pay a month to pay off the Visa in a year?', 'inversa|394.75');
ver('¿Cuánto tengo que abonar para terminar de pagar la Visa en 12 meses?', 'inversa|394.75');
ver('Si abono 200 al mes a la Visa, ¿cuándo termino de pagarla?', 'liquidacion|24|137');
ver('¿Cuánto abono al mes a la Visa para salir en marzo?', 'inversa|1579|2027-03-19');
ver('¿Cuánto abono al mes a la Visa para salir en 12 meses con un interés del 2%?', 'interes');
