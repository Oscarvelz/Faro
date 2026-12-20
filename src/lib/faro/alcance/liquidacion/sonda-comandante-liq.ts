import { responderLiquidacion } from './liquidacion.ts';
import { LIBRO, HOY } from './libro-prueba.ts';

function ver(p: string, esperado: string) {
  const r: any = responderLiquidacion(LIBRO, p, { hoy: HOY } as any);
  const s = JSON.stringify(r);
  console.log('— ' + p + '\n  → ' + s + '\n  esperado: ' + esperado);
}
ver('Si abono 200 al mes a la Visa, ¿cuándo termino de pagarla?', '24 pagos, ultimo 137, 2028-12-19');
ver('¿Cuándo termino de pagar la Visa?', 'ritmo 150 → 32 pagos, ultimo 87, 2029-08-19');
ver('Si abono 200 al mes a la Visa con un interés del 2% mensual, ¿cuándo termino?', 'sale con motivo de interes, no calcula');
ver('¿Cuánto tengo que abonar al mes a la Visa para salir en 12 meses?', 'DEFECTO declarado: lee 12 como abono → 395 pagos');
ver('¿Cuándo termino de pagar la Mastercard?', 'falta por ambigüedad (dos Mastercard)');
ver('¿Cuándo termino de pagar a Luis?', 'deuda en cero: su tratamiento declarado');
