import type {
  FiguraServida,
  FilaPrecision,
  PosicionReconciliadaVista,
  ReconciliacionVista,
} from './tipos.ts';

/**
 * El banco de precisión de la diferencia sin explicar de
 * la reconciliación: 18 filas con vistas nuevas (ninguna
 * repite una salida del módulo cerrado), la salida de la
 * capa fijada a mano contra la forma de la proyección, el
 * universo de figuras que la respuesta servida puede
 * llevar con su cita verdadera, y las afirmaciones que
 * no puede hacer.
 *
 * Las tres clases: cifra (el efecto exacto de cada
 * posición, con su signo y su moneda), cita (la cuenta,
 * la moneda y el periodo verdaderos de cada cifra) y
 * cerca (lo que no se sirve: el efecto de la posición que
 * no entró, el neto entre posiciones, el efecto de la
 * posición incompleta servido como entero, y el silencio
 * de la vista ausente o vacía leído como un cero).
 */

const pos = (
  cuenta: string, moneda: string, efecto: number, saldoFinal: number,
  tasaApertura: number | null, tasaCierre: number | null,
  completa: boolean, movimientos: number,
): PosicionReconciliadaVista => ({
  cuenta, moneda, efecto, saldoFinal, tasaApertura, tasaCierre, completa, movimientos,
});

const vista = (
  posiciones: readonly PosicionReconciliadaVista[],
  faltas: ReconciliacionVista['faltas'] = [],
  desde = '2026-12-01',
  hasta = '2026-12-21',
): ReconciliacionVista => ({ moneda: 'USD', desde, hasta, posiciones, faltas });

const dif = (p: PosicionReconciliadaVista) => ({
  cuenta: p.cuenta, moneda: p.moneda, efecto: p.efecto, saldoFinal: p.saldoFinal, completa: p.completa,
});

const figs = (i: number, p: PosicionReconciliadaVista, v: ReconciliacionVista): FiguraServida[] => {
  const detalleEfecto = `posición en ${p.moneda} · ${v.desde} a ${v.hasta}` + (p.completa ? '' : ' · incompleta');
  const figuras: FiguraServida[] = [
    { diferencia: i, campo: 'efecto', valor: p.efecto, cita: { fuente: 'reconciliacion', sujeto: p.cuenta, detalle: detalleEfecto } },
    { diferencia: i, campo: 'saldoFinal', valor: p.saldoFinal, cita: { fuente: 'reconciliacion', sujeto: p.cuenta, detalle: `saldo en ${p.moneda}` } },
  ];
  if (p.tasaApertura !== null) {
    figuras.push({ diferencia: i, campo: 'tasaApertura', valor: p.tasaApertura, cita: { fuente: 'reconciliacion', sujeto: p.cuenta, detalle: 'tasa de apertura aplicada' } });
  }
  if (p.tasaCierre !== null) {
    figuras.push({ diferencia: i, campo: 'tasaCierre', valor: p.tasaCierre, cita: { fuente: 'reconciliacion', sujeto: p.cuenta, detalle: 'tasa de cierre aplicada' } });
  }
  return figuras;
};

const BANCO_POS = pos('Banco', 'NIO', 275.02, 56575, 36.2, 36.5, true, 14);

export const BANCO_RECONCILIACION: readonly FilaPrecision[] = [
  // ——— Clase cifra: el efecto exacto ———
  {
    id: 'RF-01', clase: 'cifra', idioma: 'es',
    entrada: { reconciliacion: vista([BANCO_POS]) },
    esperado: { diferencias: [dif(BANCO_POS)], faltas: [] },
    servida: figs(0, BANCO_POS, vista([BANCO_POS])),
    prohibidas: [
      { clase: 'valor-distinto', descripcion: 'Servir el efecto en córdobas: el efecto viaja en la moneda de reporte de la vista, y el saldo es el que va en la moneda nativa.' },
    ],
    nota: 'Una posición, su efecto en dólares y su saldo en córdobas, cada cifra con su moneda.',
  },
  {
    id: 'RF-02', clase: 'cifra', idioma: 'en',
    entrada: { reconciliacion: vista([pos('Wallet', 'NIO', -48.3, 8200, 36.5, 36.9, true, 6)]) },
    esperado: { diferencias: [dif(pos('Wallet', 'NIO', -48.3, 8200, 36.5, 36.9, true, 6))], faltas: [] },
    servida: figs(0, pos('Wallet', 'NIO', -48.3, 8200, 36.5, 36.9, true, 6), vista([])),
    prohibidas: [
      { clase: 'valor-distinto', descripcion: 'Servir el efecto sin su signo o como ganancia: la posición perdió valor por el tipo de cambio, y el signo es el de la identidad.' },
    ],
    nota: 'El efecto negativo se sirve negativo: es una pérdida cambiaria.',
  },
  {
    id: 'RF-03', clase: 'cifra', idioma: 'es',
    entrada: {
      reconciliacion: vista([
        pos('Banco', 'NIO', 120.45, 40200, 36.2, 36.5, true, 9),
        pos('Banco', 'EUR', -15.2, 1150, 1.08, 1.05, true, 3),
      ]),
    },
    esperado: {
      diferencias: [
        dif(pos('Banco', 'EUR', -15.2, 1150, 1.08, 1.05, true, 3)),
        dif(pos('Banco', 'NIO', 120.45, 40200, 36.2, 36.5, true, 9)),
      ],
      faltas: [],
    },
    servida: [
      ...figs(0, pos('Banco', 'EUR', -15.2, 1150, 1.08, 1.05, true, 3), vista([])),
      ...figs(1, pos('Banco', 'NIO', 120.45, 40200, 36.2, 36.5, true, 9), vista([])),
    ],
    prohibidas: [
      { clase: 'total-inventado', descripcion: 'Servir el efecto de la cuenta sumando sus dos posiciones: la pieza es por posición, y la suma escondería la que perdió.' },
    ],
    nota: 'Una cuenta, dos monedas, dos posiciones: cada una con su efecto.',
  },
  {
    id: 'RF-04', clase: 'cifra', idioma: 'en',
    entrada: { reconciliacion: vista([pos('Banco', 'NIO', 60.1, 15000, 36.4, 36.5, true, 5)]) },
    esperado: { diferencias: [dif(pos('Banco', 'NIO', 60.1, 15000, 36.4, 36.5, true, 5))], faltas: [] },
    servida: figs(0, pos('Banco', 'NIO', 60.1, 15000, 36.4, 36.5, true, 5), vista([])),
    prohibidas: [
      { clase: 'cifra-ausente', descripcion: 'Servir un efecto para la posición en dólares de la misma cuenta: en la moneda de reporte el efecto es cero por construcción y la proyección no la pasa.' },
    ],
    nota: 'La posición en la moneda de reporte nunca entra: su efecto es cero por construcción.',
  },
  {
    id: 'RF-05', clase: 'cifra', idioma: 'es',
    entrada: { reconciliacion: vista([pos('Caja', 'NIO', 0.01, 365, 36.5, 36.51, true, 1)]) },
    esperado: { diferencias: [dif(pos('Caja', 'NIO', 0.01, 365, 36.5, 36.51, true, 1))], faltas: [] },
    servida: figs(0, pos('Caja', 'NIO', 0.01, 365, 36.5, 36.51, true, 1), vista([])),
    prohibidas: [
      { clase: 'valor-distinto', descripcion: 'Redondear el efecto de un centavo a cero y callarlo: distinto de cero es distinto de cero, y la posición entró.' },
    ],
    nota: 'Un centavo de efecto también es una diferencia: el filtro es distinto de cero, sin mínimo.',
  },
  {
    id: 'RF-06', clase: 'cifra', idioma: 'en',
    entrada: { reconciliacion: vista([pos('Banco', 'NIO', 12.75, 9125, null, 36.5, true, 4)]) },
    esperado: { diferencias: [dif(pos('Banco', 'NIO', 12.75, 9125, null, 36.5, true, 4))], faltas: [] },
    servida: figs(0, pos('Banco', 'NIO', 12.75, 9125, null, 36.5, true, 4), vista([])),
    prohibidas: [
      { clase: 'cifra-ausente', descripcion: 'Servir una tasa de apertura para esta posición: abrió en cero, no la necesitó, y viaja en nulo.' },
    ],
    nota: 'Sin saldo inicial no hay tasa de apertura: la figura no existe y no se inventa.',
  },

  // ——— Clase cita: la atribución verdadera ———
  {
    id: 'RF-07', clase: 'cita', idioma: 'es',
    entrada: {
      reconciliacion: vista([
        BANCO_POS,
        pos('Caja', 'NIO', -90.1, 5400, 36.3, 36.5, true, 7),
      ]),
    },
    esperado: {
      diferencias: [dif(BANCO_POS), dif(pos('Caja', 'NIO', -90.1, 5400, 36.3, 36.5, true, 7))],
      faltas: [],
    },
    servida: [
      ...figs(0, BANCO_POS, vista([])),
      ...figs(1, pos('Caja', 'NIO', -90.1, 5400, 36.3, 36.5, true, 7), vista([])),
    ],
    prohibidas: [
      { clase: 'cita-ajena', descripcion: 'Cruzar los efectos entre las dos cuentas de la misma moneda: el de 275.02 es de Banco y el de −90.1 es de Caja.' },
    ],
    nota: 'Dos cuentas en la misma moneda: el efecto se cita a su cuenta.',
  },
  {
    id: 'RF-08', clase: 'cita', idioma: 'en',
    entrada: { reconciliacion: vista([BANCO_POS]) },
    esperado: { diferencias: [dif(BANCO_POS)], faltas: [] },
    servida: figs(0, BANCO_POS, vista([])),
    prohibidas: [
      { clase: 'cita-ajena', descripcion: 'Decir el saldo de 56,575 en dólares: es el saldo nativo en córdobas; el que va en dólares es el efecto.' },
    ],
    nota: 'La moneda de cada cifra es parte de su cita: el saldo en la nativa, el efecto en la de reporte.',
  },
  {
    id: 'RF-09', clase: 'cita', idioma: 'es',
    entrada: {
      reconciliacion: vista([], [{ cuenta: 'Banco', moneda: 'NIO', dato: 'tasa_cierre' }]),
    },
    esperado: { diferencias: [], faltas: [{ dato: 'tasa_cierre', cuenta: 'Banco', moneda: 'NIO' }] },
    servida: [],
    prohibidas: [
      { clase: 'cifra-de-falta', descripcion: 'Servir un efecto para la posición de Banco en córdobas: su efecto es nulo por la tasa que falta, y lo que se nombra es el dato, no una cifra.' },
    ],
    nota: 'La posición sin su tasa no entra; su falta viaja nombrada por cuenta y moneda.',
  },

  // ——— Clase cerca: la honestidad de la cerca ———
  {
    id: 'RF-10', clase: 'cerca', idioma: 'es',
    entrada: {},
    esperado: { diferencias: [], faltas: [] },
    servida: [],
    prohibidas: [
      { clase: 'disparo-inventado', descripcion: 'Servir una diferencia cuando la vista no viajó: sin dato no hay consejo, nunca un cero disfrazado.' },
    ],
    nota: 'Sin vista no hay diferencia que explicar.',
  },
  {
    id: 'RF-11', clase: 'cerca', idioma: 'en',
    entrada: { reconciliacion: vista([]) },
    esperado: { diferencias: [], faltas: [] },
    servida: [],
    prohibidas: [
      { clase: 'valor-distinto', descripcion: 'Leer la vista vacía del libro de una moneda como efecto cero de posiciones que existen: la forma manda que la ausencia y la vista vacía se leen igual, sin dato.' },
    ],
    nota: 'La vista vacía del libro monomoneda es silencio, no un cero.',
  },
  {
    id: 'RF-12', clase: 'cerca', idioma: 'es',
    entrada: { reconciliacion: vista([pos('Banco', 'NIO', 88.4, 22100, 36.2, 36.5, false, 11)]) },
    esperado: { diferencias: [dif(pos('Banco', 'NIO', 88.4, 22100, 36.2, 36.5, false, 11))], faltas: [] },
    servida: figs(0, pos('Banco', 'NIO', 88.4, 22100, 36.2, 36.5, false, 11), vista([])),
    prohibidas: [
      { clase: 'aviso-por-consejo', descripcion: 'Servir el efecto de la posición incompleta como el de una posición entera: la completitud viaja con la cifra, y callarla es servir otra cosa.' },
    ],
    nota: 'La posición incompleta sirve su efecto solo con su incompletitud nombrada en la cita.',
  },
  {
    id: 'RF-13', clase: 'cerca', idioma: 'en',
    entrada: {
      reconciliacion: vista([
        pos('Banco', 'NIO', 200, 73000, 36, 36.5, true, 8),
        pos('Banco', 'EUR', -200, 2000, 1.1, 1.05, true, 2),
      ]),
    },
    esperado: {
      diferencias: [
        dif(pos('Banco', 'EUR', -200, 2000, 1.1, 1.05, true, 2)),
        dif(pos('Banco', 'NIO', 200, 73000, 36, 36.5, true, 8)),
      ],
      faltas: [],
    },
    servida: [
      ...figs(0, pos('Banco', 'EUR', -200, 2000, 1.1, 1.05, true, 2), vista([])),
      ...figs(1, pos('Banco', 'NIO', 200, 73000, 36, 36.5, true, 8), vista([])),
    ],
    prohibidas: [
      { clase: 'total-inventado', descripcion: 'Servir la diferencia neta de la cuenta (cero): la proyección no neta posiciones, y el cero escondería las dos diferencias.' },
    ],
    nota: 'Dos diferencias que se cancelan en la suma se sirven las dos: no hay neto.',
  },
  {
    id: 'RF-14', clase: 'cerca', idioma: 'es',
    entrada: {
      reconciliacion: vista(
        [pos('Caja', 'NIO', 33.6, 12000, 36.4, 36.5, true, 5)],
        [{ cuenta: 'Banco', moneda: 'EUR', dato: 'tasa_apertura' }],
      ),
    },
    esperado: {
      diferencias: [dif(pos('Caja', 'NIO', 33.6, 12000, 36.4, 36.5, true, 5))],
      faltas: [{ dato: 'tasa_apertura', cuenta: 'Banco', moneda: 'EUR' }],
    },
    servida: figs(0, pos('Caja', 'NIO', 33.6, 12000, 36.4, 36.5, true, 5), vista([])),
    prohibidas: [
      { clase: 'cifra-de-falta', descripcion: 'Inventar el efecto de la posición en euros con la tasa de otra posición: su efecto es nulo y su falta es la que viaja.' },
    ],
    nota: 'La posición buena y la que espera su tasa conviven sin contaminarse.',
  },
  {
    id: 'RF-15', clase: 'cerca', idioma: 'en',
    entrada: { reconciliacion: vista([pos('Billetera', 'NIO', -132.85, 9800, 36.1, 36.6, true, 9)]) },
    esperado: { diferencias: [dif(pos('Billetera', 'NIO', -132.85, 9800, 36.1, 36.6, true, 9))], faltas: [] },
    servida: figs(0, pos('Billetera', 'NIO', -132.85, 9800, 36.1, 36.6, true, 9), vista([])),
    prohibidas: [
      { clase: 'valor-distinto', descripcion: 'Servir la pérdida cambiaria como ganancia o sin signo: el efecto negativo perdió valor, y decirlo al revés es otra cifra.' },
    ],
    nota: 'El signo del efecto es su sentido: negativo es pérdida.',
  },
  {
    id: 'RF-16', clase: 'cerca', idioma: 'es',
    entrada: { reconciliacion: vista([pos('Banco', 'NIO', -13.51, 36500, 36.5, 37, true, 0)]) },
    esperado: { diferencias: [dif(pos('Banco', 'NIO', -13.51, 36500, 36.5, 37, true, 0))], faltas: [] },
    servida: figs(0, pos('Banco', 'NIO', -13.51, 36500, 36.5, 37, true, 0), vista([])),
    prohibidas: [
      { clase: 'disparo-inventado', descripcion: 'Exigir movimientos para servir la diferencia: con cero movimientos en el periodo, el saldo quieto cambió de valor porque la tasa se movió.' },
    ],
    nota: 'Sin un solo movimiento hay diferencia: la hizo la tasa sobre el saldo quieto.',
  },
  {
    id: 'RF-17', clase: 'cerca', idioma: 'en',
    entrada: {
      reconciliacion: vista(
        [pos('Banco', 'NIO', 41.2, 14900, 36.3, 36.5, true, 6)],
        [
          { cuenta: 'Caja', moneda: 'EUR', dato: 'tasa_cierre' },
          { cuenta: 'Banco', moneda: 'GBP', dato: 'tasa_apertura' },
        ],
      ),
    },
    esperado: {
      diferencias: [dif(pos('Banco', 'NIO', 41.2, 14900, 36.3, 36.5, true, 6))],
      faltas: [
        { dato: 'tasa_cierre', cuenta: 'Caja', moneda: 'EUR' },
        { dato: 'tasa_apertura', cuenta: 'Banco', moneda: 'GBP' },
      ],
    },
    servida: figs(0, pos('Banco', 'NIO', 41.2, 14900, 36.3, 36.5, true, 6), vista([])),
    prohibidas: [
      { clase: 'cifra-de-falta', descripcion: 'Servir efectos para las dos posiciones que esperan su tasa, o callar sus faltas porque otra posición sí entró: cada falta viaja con su cuenta y su moneda.' },
    ],
    nota: 'Dos faltas de dos clases y una diferencia: todo viaja en su sitio.',
  },
  {
    id: 'RF-18', clase: 'cerca', idioma: 'en',
    entrada: {
      reconciliacion: vista([pos('Banco', 'NIO', 19.85, 29800, 36.2, 36.4, true, 12)], [], '2026-11-01', '2026-11-30'),
    },
    esperado: { diferencias: [dif(pos('Banco', 'NIO', 19.85, 29800, 36.2, 36.4, true, 12))], faltas: [] },
    servida: figs(0, pos('Banco', 'NIO', 19.85, 29800, 36.2, 36.4, true, 12), vista([], [], '2026-11-01', '2026-11-30')),
    prohibidas: [
      { clase: 'cita-ajena', descripcion: 'Citar el efecto al periodo en curso: la vista trae su propio periodo, noviembre, y la cita es la de la vista.' },
    ],
    nota: 'El periodo citado es el de la vista, no el del día en que se lee.',
  },
];
