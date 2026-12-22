import type { CasoVoz } from './tipos.ts';

/**
 * Los casos de la voz de la diferencia: cada consejo distinto que
 * el banco produce, con su frase exacta en espanol y en ingles,
 * fijada a mano. Cada cifra va con su moneda, como la forma manda.
 */
export const CASOS_VOZ: readonly CasoVoz[] = [
  {
    id: 'voz-positiva',
    consejo: { tipo: 'diferencia_sin_explicar', cuenta: 'Banco Zulu', moneda: 'NIO', efecto: 25.5, monedaReporte: 'USD', saldoFinal: 56575, completa: true, movimientos: 12, desde: '2026-12-01', hasta: '2026-12-20' },
    es: 'En Banco Zulu hay una diferencia sin explicar: su posición en NIO ganó 25.50 USD por el movimiento de la tasa entre el 1 de diciembre de 2026 y el 20 de diciembre de 2026, y cierra en 56,575 NIO.',
    en: 'In Banco Zulu there is an unexplained difference: its position in NIO gained 25.50 USD from the rate movement between December 1, 2026 and December 20, 2026, and it closes at 56,575 NIO.',
  },
  {
    id: 'voz-negativa',
    consejo: { tipo: 'diferencia_sin_explicar', cuenta: 'Caja Zulu', moneda: 'NIO', efecto: -12.75, monedaReporte: 'USD', saldoFinal: 20000, completa: true, movimientos: 4, desde: '2026-12-01', hasta: '2026-12-20' },
    es: 'En Caja Zulu hay una diferencia sin explicar: su posición en NIO perdió 12.75 USD por el movimiento de la tasa entre el 1 de diciembre de 2026 y el 20 de diciembre de 2026, y cierra en 20,000 NIO.',
    en: 'In Caja Zulu there is an unexplained difference: its position in NIO lost 12.75 USD from the rate movement between December 1, 2026 and December 20, 2026, and it closes at 20,000 NIO.',
  },
  {
    id: 'voz-incompleta',
    consejo: { tipo: 'diferencia_sin_explicar', cuenta: 'Banco Norte', moneda: 'NIO', efecto: 8, monedaReporte: 'USD', saldoFinal: 9000, completa: false, movimientos: 3, desde: '2026-12-01', hasta: '2026-12-20' },
    es: 'En Banco Norte hay una diferencia sin explicar: su posición en NIO ganó 8 USD por el movimiento de la tasa entre el 1 de diciembre de 2026 y el 20 de diciembre de 2026, y cierra en 9,000 NIO. La posición quedó parcial: algún movimiento quedó fuera por una falta.',
    en: 'In Banco Norte there is an unexplained difference: its position in NIO gained 8 USD from the rate movement between December 1, 2026 and December 20, 2026, and it closes at 9,000 NIO. The position came out partial: some movement was left out by a missing datum.',
  },
];
