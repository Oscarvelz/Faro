import { responderLiquidacion } from './liquidacion.ts';
import { LIBRO, HOY } from './libro-prueba.ts';
for (const p of [
  '¿Cuánto tengo que abonar al mes para salir de la deuda de la Visa en 12 meses?',
  'How much do I need to pay a month to pay off the Visa in a year?',
  '¿Cuánto tengo que abonar para terminar de pagar la Visa en 12 meses?',
]) {
  const r: any = responderLiquidacion(LIBRO, p, { hoy: HOY } as any);
  console.log('— ' + p + '\n  → estado=' + r.estado + ' pagos=' + (r.pagos ?? '—') + ' razon=' + (r.razon ?? '—'));
}
