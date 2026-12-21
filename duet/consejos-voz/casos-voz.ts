import type { CasoVoz } from './tipos.ts';

/**
 * Los casos de la voz: cada consejo que los dos bancos producen, el
 * cerrado de los consejos (v1.1) y el adverso sellado, con su frase
 * exacta en espanol y en ingles, fijada a mano.
 *
 * Los consejos repetidos entre casos de los bancos (el combinado trae
 * los mismos cinco de los casos sueltos) tienen una sola entrada: la
 * voz depende del consejo, no del caso que lo produjo. La bateria
 * comprueba la cobertura entera contra los dos bancos.
 */
export const CASOS_VOZ: readonly CasoVoz[] = [
  {
    id: 'voz-saldo-cruce',
    consejo: { tipo: 'saldo_negativo', cuenta: 'Banco Zulu', saldo: 1000, comprometido: 1200, libre: -200, fechaCruce: '2026-12-28', yaNegativo: false },
    es: 'En Banco Zulu te faltan 200 para fin de mes: tu saldo es 1,000, los compromisos suman 1,200 y el cruce es el 28 de diciembre de 2026.',
    en: 'In Banco Zulu you are 200 short by month\'s end: your balance is 1,000, your commitments add up to 1,200, and the crossing falls on December 28, 2026.',
  },
  {
    id: 'voz-saldo-ya-negativo',
    consejo: { tipo: 'saldo_negativo', cuenta: 'Efectivo Zulu', saldo: -50, comprometido: 0, libre: -50, fechaCruce: null, yaNegativo: true },
    es: 'En Efectivo Zulu tu saldo ya es negativo: está en -50 y te faltan 50 para fin de mes.',
    en: 'In Efectivo Zulu your balance is already negative: it stands at -50 and you are 50 short by month\'s end.',
  },
  {
    id: 'voz-saldo-cruce-menor',
    consejo: { tipo: 'saldo_negativo', cuenta: 'Banco Zulu', saldo: 500, comprometido: 600, libre: -100, fechaCruce: '2026-12-28', yaNegativo: false },
    es: 'En Banco Zulu te faltan 100 para fin de mes: tu saldo es 500, los compromisos suman 600 y el cruce es el 28 de diciembre de 2026.',
    en: 'In Banco Zulu you are 100 short by month\'s end: your balance is 500, your commitments add up to 600, and the crossing falls on December 28, 2026.',
  },
  {
    id: 'voz-saldo-ya-negativo-con-compromisos',
    consejo: { tipo: 'saldo_negativo', cuenta: 'Caja Zulu', saldo: -50, comprometido: 200, libre: -250, fechaCruce: '2026-12-21', yaNegativo: true },
    es: 'En Caja Zulu tu saldo ya es negativo: está en -50, los compromisos suman 200 y te faltan 250; el primer compromiso cae el 21 de diciembre de 2026.',
    en: 'In Caja Zulu your balance is already negative: it stands at -50, your commitments add up to 200, and you are 250 short; the first commitment falls on December 21, 2026.',
  },
  {
    id: 'voz-categoria-pasada',
    consejo: { tipo: 'categoria_disparada', categoria: 'Mercado', tope: 200, gastado: 260, exceso: 60, porcentaje: 130 },
    es: 'Mercado va pasada de su presupuesto: gastaste 260 de un tope de 200, 60 por encima, el 130 por ciento.',
    en: 'Mercado is over its budget: you spent 260 against a cap of 200, 60 over, 130 percent.',
  },
  {
    id: 'voz-categoria-sin-porcentaje',
    consejo: { tipo: 'categoria_disparada', categoria: 'Comida', tope: 0, gastado: 75, exceso: 75, porcentaje: null },
    es: 'Comida va pasada: gastaste 75 y su tope es 0.',
    en: 'Comida is over: you spent 75 and its cap is 0.',
  },
  {
    id: 'voz-meta-atrasada',
    consejo: { tipo: 'meta_atrasada', nombre: 'Vacaciones', objetivo: 1200, ahorrado: 300, esperado: 729.28, atraso: 429.28, diasRestantes: 71, ritmoDiario: 12.68, vencida: false },
    es: 'Vacaciones va atrasada: llevas 300 de 1,200 y a su ritmo hoy deberías llevar 729.28; te faltan 429.28 y el ritmo que falta es 12.68 por día, con 71 días por delante.',
    en: 'Vacaciones is behind: you have 300 of 1,200 and at its pace you should have 729.28 by today; you are 429.28 short and the pace you are missing is 12.68 a day, with 71 days to go.',
  },
  {
    id: 'voz-meta-vencida',
    consejo: { tipo: 'meta_atrasada', nombre: 'Fondo Zulu', objetivo: 500, ahorrado: 200, esperado: 500, atraso: 300, diasRestantes: 0, ritmoDiario: null, vencida: true },
    es: 'Fondo Zulu ya venció y no se cumplió: llevas 200 de 500 y te faltan 300.',
    en: 'Fondo Zulu has already come due unmet: you have 200 of 500 and you are 300 short.',
  },
  {
    id: 'voz-duplicado-hecho',
    consejo: { tipo: 'cobro_duplicado', certeza: 'hecho', lineas: [2, 5], monto: 60, cuenta: 'Efectivo Zulu', fecha: '2026-12-02' },
    es: 'Hay un cobro duplicado: 60 en Efectivo Zulu el 2 de diciembre de 2026, en las líneas 2 y 5 del libro.',
    en: 'There is a duplicate charge: 60 in Efectivo Zulu on December 2, 2026, on lines 2 and 5 of the book.',
  },
  {
    id: 'voz-duplicado-hecho-combinado',
    consejo: { tipo: 'cobro_duplicado', certeza: 'hecho', lineas: [0, 1], monto: 60, cuenta: 'Efectivo Zulu', fecha: '2026-12-02' },
    es: 'Hay un cobro duplicado: 60 en Efectivo Zulu el 2 de diciembre de 2026, en las líneas 0 y 1 del libro.',
    en: 'There is a duplicate charge: 60 in Efectivo Zulu on December 2, 2026, on lines 0 and 1 of the book.',
  },
  {
    id: 'voz-duplicado-sospecha',
    consejo: { tipo: 'cobro_duplicado', certeza: 'sospecha', lineas: [1, 3], monto: 45.5, cuenta: 'Banco Zulu', fecha: '2026-12-04' },
    es: 'Parece un cobro duplicado: 45.50 en Banco Zulu el 4 de diciembre de 2026, en las líneas 1 y 3 del libro.',
    en: 'There seems to be a duplicate charge: 45.50 in Banco Zulu on December 4, 2026, on lines 1 and 3 of the book.',
  },
  {
    id: 'voz-duplicado-sin-cuenta',
    consejo: { tipo: 'cobro_duplicado', certeza: 'hecho', lineas: [0, 1], monto: 60, cuenta: '', fecha: '2026-12-05' },
    es: 'Hay un cobro duplicado: 60 el 5 de diciembre de 2026, en las líneas 0 y 1 del libro.',
    en: 'There is a duplicate charge: 60 on December 5, 2026, on lines 0 and 1 of the book.',
  },
  {
    id: 'voz-duplicado-hecho-banco',
    consejo: { tipo: 'cobro_duplicado', certeza: 'hecho', lineas: [1, 2], monto: 45, cuenta: 'Banco Zulu', fecha: '2026-12-03' },
    es: 'Hay un cobro duplicado: 45 en Banco Zulu el 3 de diciembre de 2026, en las líneas 1 y 2 del libro.',
    en: 'There is a duplicate charge: 45 in Banco Zulu on December 3, 2026, on lines 1 and 2 of the book.',
  },
  {
    id: 'voz-duplicado-sospecha-caja',
    consejo: { tipo: 'cobro_duplicado', certeza: 'sospecha', lineas: [4, 5], monto: 90, cuenta: 'Caja Zulu', fecha: '2026-12-08' },
    es: 'Parece un cobro duplicado: 90 en Caja Zulu el 8 de diciembre de 2026, en las líneas 4 y 5 del libro.',
    en: 'There seems to be a duplicate charge: 90 in Caja Zulu on December 8, 2026, on lines 4 and 5 of the book.',
  },
  {
    id: 'voz-tarjeta-cerca',
    consejo: { tipo: 'tarjeta_cerca_del_corte', cuenta: 'Tarjeta Zulu', saldo: 450, fechaCorte: '2026-12-23', diasParaCorte: 3 },
    es: 'Tarjeta Zulu corta el 23 de diciembre de 2026 (en 3 días) y su saldo es 450.',
    en: 'Tarjeta Zulu closes on December 23, 2026 (in 3 days) and its balance is 450.',
  },
  {
    id: 'voz-tarjeta-noviembre',
    consejo: { tipo: 'tarjeta_cerca_del_corte', cuenta: 'Tarjeta Zulu', saldo: 300, fechaCorte: '2026-11-30', diasParaCorte: 3 },
    es: 'Tarjeta Zulu corta el 30 de noviembre de 2026 (en 3 días) y su saldo es 300.',
    en: 'Tarjeta Zulu closes on November 30, 2026 (in 3 days) and its balance is 300.',
  },
  {
    id: 'voz-tarjeta-febrero',
    consejo: { tipo: 'tarjeta_cerca_del_corte', cuenta: 'Tarjeta Zulu', saldo: 120, fechaCorte: '2027-02-28', diasParaCorte: 3 },
    es: 'Tarjeta Zulu corta el 28 de febrero de 2027 (en 3 días) y su saldo es 120.',
    en: 'Tarjeta Zulu closes on February 28, 2027 (in 3 days) and its balance is 120.',
  },
  {
    id: 'voz-tarjeta-cinco-dias',
    consejo: { tipo: 'tarjeta_cerca_del_corte', cuenta: 'Tarjeta Norte', saldo: 100, fechaCorte: '2026-12-25', diasParaCorte: 5 },
    es: 'Tarjeta Norte corta el 25 de diciembre de 2026 (en 5 días) y su saldo es 100.',
    en: 'Tarjeta Norte closes on December 25, 2026 (in 5 days) and its balance is 100.',
  },
];
