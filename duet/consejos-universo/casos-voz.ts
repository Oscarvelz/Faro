import type { CasoVoz } from './tipos.ts';

/**
 * Los casos de la voz del universo: cada consejo distinto que el
 * banco de esta pieza produce, con su frase exacta en espanol y en
 * ingles, fijada a mano. La bateria comprueba la cobertura entera
 * contra el banco.
 */
export const CASOS_VOZ: readonly CasoVoz[] = [
  {
    id: 'voz-cerca',
    consejo: { tipo: 'categoria_cerca_del_tope', categoria: 'Mercado', tope: 200, gastado: 190, restante: 10, porcentaje: 95 },
    es: 'Mercado está cerca de su tope: gastaste 190 de 200 y te quedan 10.',
    en: 'Mercado is close to its cap: you spent 190 of 200 and you have 10 left.',
  },
  {
    id: 'voz-en-el-tope',
    consejo: { tipo: 'categoria_cerca_del_tope', categoria: 'Transporte', tope: 100, gastado: 100, restante: 0, porcentaje: 100 },
    es: 'Transporte llegó a su tope: gastaste 100 de 100.',
    en: 'Transporte has reached its cap: you spent 100 of 100.',
  },
  {
    id: 'voz-sin-presupuesto',
    consejo: { tipo: 'gasto_sin_presupuesto', categoria: 'Comida', gastado: 75 },
    es: 'Estás gastando en Comida sin presupuesto: llevas 75.',
    en: 'You are spending on Comida with no budget: you are at 75 so far.',
  },
  {
    id: 'voz-programa-vencido',
    consejo: { tipo: 'programa_vencido', cuenta: 'Banco Zulu', fecha: '2026-12-18', monto: 200, linea: 3 },
    es: 'Un pago programado de 200 en Banco Zulu venció el 18 de diciembre de 2026 y sigue sin asentarse.',
    en: 'A scheduled payment of 200 in Banco Zulu came due on December 18, 2026 and is still unsettled.',
  },
  {
    id: 'voz-entrada',
    consejo: { tipo: 'entrada_programada', cuenta: 'Banco Zulu', fecha: '2026-12-26', monto: 500 },
    es: 'El 26 de diciembre de 2026 entra 500 a Banco Zulu: es una entrada programada.',
    en: 'On December 26, 2026, 500 comes into Banco Zulu: it is a scheduled deposit.',
  },
  {
    id: 'voz-integridad-fecha-invalida',
    consejo: { tipo: 'integridad_del_libro', clase: 'fecha_invalida', certeza: 'hecho', lineas: [1], monto: 50, cuenta: 'Banco Zulu', fecha: '2026-12-32' },
    es: 'Tu libro trae una línea con una fecha que no existe, la 1: dice 2026-12-32.',
    en: 'Your book has a line with a date that does not exist, line 1: it says 2026-12-32.',
  },
  {
    id: 'voz-integridad-fecha-futura',
    consejo: { tipo: 'integridad_del_libro', clase: 'fecha_futura', certeza: 'hecho', lineas: [0], monto: 80, cuenta: 'Banco Zulu', fecha: '2026-12-25' },
    es: 'Tu libro trae una línea con una fecha que aún no llega, la 0: es del 25 de diciembre de 2026.',
    en: 'Your book has a line dated in the future, line 0: it is dated December 25, 2026.',
  },
  {
    id: 'voz-integridad-monto-roto',
    consejo: { tipo: 'integridad_del_libro', clase: 'monto_roto', certeza: 'hecho', lineas: [2], cuenta: 'Banco Zulu', fecha: '2026-12-05' },
    es: 'Tu libro trae una línea con un monto que no se puede leer: la línea 2.',
    en: 'Your book has a line with an amount that cannot be read: line 2.',
  },
  {
    id: 'voz-integridad-remesa',
    consejo: { tipo: 'integridad_del_libro', clase: 'remesa_sin_direccion', certeza: 'hecho', lineas: [1], monto: 300, cuenta: 'Banco Zulu', fecha: '2026-12-10' },
    es: 'Tu libro trae una remesa que no dice si entró o salió: 300 el 10 de diciembre de 2026, en la línea 1.',
    en: 'Your book has a remittance that does not say whether it came in or went out: 300 on December 10, 2026, on line 1.',
  },
  {
    id: 'voz-integridad-dos-monedas',
    consejo: { tipo: 'integridad_del_libro', clase: 'cuenta_en_dos_monedas', certeza: 'sospecha', lineas: [0, 3], monto: 100, cuenta: 'Banco Zulu', fecha: '2026-12-01' },
    es: 'Parece que Banco Zulu aparece en dos monedas: puede ser un error al escribirla.',
    en: 'It seems Banco Zulu appears in two currencies: it may be a typing slip.',
  },
  {
    id: 'voz-integridad-prestamo',
    consejo: { tipo: 'integridad_del_libro', clase: 'prestamo_sin_nombre', certeza: 'hecho', lineas: [1], monto: 400, fecha: '2026-12-11' },
    es: 'Tu libro trae un préstamo que no dice a quién: 400 el 11 de diciembre de 2026, en la línea 1.',
    en: 'Your book has a loan that does not name who it is for: 400 on December 11, 2026, on line 1.',
  },
  {
    id: 'voz-meta-cumplida',
    consejo: { tipo: 'meta_cumplida', nombre: 'Vacaciones', objetivo: 1200, ahorrado: 1200 },
    es: 'Cumpliste Vacaciones: llevas 1,200 de 1,200.',
    en: 'You reached Vacaciones: you have 1,200 of 1,200.',
  },
  {
    id: 'voz-tarjeta-a-favor',
    consejo: { tipo: 'tarjeta_con_saldo_a_favor', cuenta: 'Tarjeta Zulu', aFavor: 30 },
    es: 'En Tarjeta Zulu abonaste de más: 30 van a tu favor.',
    en: 'In Tarjeta Zulu you overpaid: 30 stands in your favor.',
  },
];
