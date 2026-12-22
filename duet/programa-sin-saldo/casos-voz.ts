import type { CasoVoz } from './tipos.ts';

/**
 * Los casos de la voz del programa sin saldo: cada consejo distinto
 * que el banco produce, con su frase exacta en espanol y en ingles,
 * fijada a mano. Cada cifra va con su moneda, como la vista la trae.
 */
export const CASOS_VOZ: readonly CasoVoz[] = [
  {
    id: 'voz-renta',
    consejo: { tipo: 'programa_sin_saldo', nombre: 'Renta Zulu', clase: 'gasto fijo', monto: 950, moneda: 'USD', fecha: '2027-01-03', libre: 500 },
    es: 'Renta Zulu viene sin saldo que lo cubra: son 950 USD de gasto fijo el 3 de enero de 2027, y el libre de hoy es 500 USD.',
    en: 'Renta Zulu comes with no balance to cover it: it is 950 USD of gasto fijo on January 3, 2027, and today\'s free balance is 500 USD.',
  },
  {
    id: 'voz-libre-negativo',
    consejo: { tipo: 'programa_sin_saldo', nombre: 'Revista Zulu', clase: 'suscripción', monto: 25, moneda: 'USD', fecha: '2027-01-10', libre: -1884.44 },
    es: 'Revista Zulu viene sin saldo que lo cubra: son 25 USD de suscripción el 10 de enero de 2027, y el libre de hoy es -1,884.44 USD.',
    en: 'Revista Zulu comes with no balance to cover it: it is 25 USD of suscripción on January 10, 2027, and today\'s free balance is -1,884.44 USD.',
  },
  {
    id: 'voz-cuota',
    consejo: { tipo: 'programa_sin_saldo', nombre: 'Cuota Zulu', clase: 'cuota del préstamo', monto: 285, moneda: 'USD', fecha: '2027-01-28', libre: 500 },
    es: 'Cuota Zulu viene sin saldo que lo cubra: son 285 USD de cuota del préstamo el 28 de enero de 2027, y el libre de hoy es 500 USD.',
    en: 'Cuota Zulu comes with no balance to cover it: it is 285 USD of cuota del préstamo on January 28, 2027, and today\'s free balance is 500 USD.',
  },
];
