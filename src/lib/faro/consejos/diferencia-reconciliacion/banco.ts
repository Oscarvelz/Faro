import type { CasoBanco, ReconciliacionVista } from './tipos.ts';

/**
 * El banco de la diferencia sin explicar: 9 casos con la salida
 * esperada fijada a mano, contra la ESPECIFICACION.md de esta
 * carpeta y la forma declarada de la proyeccion. Todos los nombres
 * son inventados y todas las cifras son de juguete. La vista del
 * banco reporta en USD, del 1 al 20 de diciembre de 2026.
 */

const VISTA_BASE = { moneda: 'USD', desde: '2026-12-01', hasta: '2026-12-20' } as const;

const F = 'Fijada por el banco: dato, cuenta y moneda; el texto lo pone la pieza.';

function vista(parcial: Partial<ReconciliacionVista>): ReconciliacionVista {
  return { ...VISTA_BASE, posiciones: [], faltas: [], ...parcial };
}

export const CASOS: readonly CasoBanco[] = [
  {
    id: 'dispara-positiva',
    descripcion: 'El efecto positivo dispara: la posicion gano valor por el movimiento de la tasa.',
    vista: vista({
      posiciones: [
        { cuenta: 'Banco Zulu', moneda: 'NIO', efecto: 25.5, saldoFinal: 56575, tasaApertura: 36.5, tasaCierre: 36.8, completa: true, movimientos: 12 },
      ],
    }),
    esperado: {
      consejos: [
        { tipo: 'diferencia_sin_explicar', cuenta: 'Banco Zulu', moneda: 'NIO', efecto: 25.5, monedaReporte: 'USD', saldoFinal: 56575, completa: true, movimientos: 12, desde: '2026-12-01', hasta: '2026-12-20' },
      ],
      faltas: [],
      conteos: { disparados: 1 },
    },
  },
  {
    id: 'dispara-negativa',
    descripcion: 'El efecto negativo dispara con su signo: la posicion perdio valor.',
    vista: vista({
      posiciones: [
        { cuenta: 'Caja Zulu', moneda: 'NIO', efecto: -12.75, saldoFinal: 20000, tasaApertura: 36.5, tasaCierre: 36.8, completa: true, movimientos: 4 },
      ],
    }),
    esperado: {
      consejos: [
        { tipo: 'diferencia_sin_explicar', cuenta: 'Caja Zulu', moneda: 'NIO', efecto: -12.75, monedaReporte: 'USD', saldoFinal: 20000, completa: true, movimientos: 4, desde: '2026-12-01', hasta: '2026-12-20' },
      ],
      faltas: [],
      conteos: { disparados: 1 },
    },
  },
  {
    id: 'incompleta-dispara-marcada',
    descripcion: 'La posicion incompleta dispara con su bandera: su efecto se midio sobre lo que entro.',
    vista: vista({
      posiciones: [
        { cuenta: 'Banco Norte', moneda: 'NIO', efecto: 8, saldoFinal: 9000, tasaApertura: 36.5, tasaCierre: 36.8, completa: false, movimientos: 3 },
      ],
    }),
    esperado: {
      consejos: [
        { tipo: 'diferencia_sin_explicar', cuenta: 'Banco Norte', moneda: 'NIO', efecto: 8, monedaReporte: 'USD', saldoFinal: 9000, completa: false, movimientos: 3, desde: '2026-12-01', hasta: '2026-12-20' },
      ],
      faltas: [],
      conteos: { disparados: 1 },
    },
  },
  {
    id: 'efecto-cero-no',
    descripcion: 'Una posicion con efecto cero no dispara aunque la vista la trajera: la guarda de esta orilla la detiene.',
    vista: vista({
      posiciones: [
        { cuenta: 'Banco Zulu', moneda: 'NIO', efecto: 0, saldoFinal: 5000, tasaApertura: 36.5, tasaCierre: 36.8, completa: true, movimientos: 2 },
      ],
    }),
    esperado: { consejos: [], faltas: [], conteos: { disparados: 0 } },
  },
  {
    id: 'falta-tasa-cierre',
    descripcion: 'La falta de tasa de cierre sale por su falta, con su cuenta y su moneda, y no produce consejo.',
    vista: vista({
      faltas: [{ cuenta: 'Banco Zulu', moneda: 'NIO', dato: 'tasa_cierre' }],
    }),
    esperado: {
      consejos: [],
      faltas: [{ dato: 'tasa_cierre', cuenta: 'Banco Zulu', moneda: 'NIO', detalle: F }],
      conteos: { disparados: 0 },
    },
  },
  {
    id: 'falta-tasa-apertura',
    descripcion: 'La falta de tasa de apertura sale por su falta, con la cuenta en nulo tal como viajo.',
    vista: vista({
      faltas: [{ cuenta: null, moneda: 'NIO', dato: 'tasa_apertura' }],
    }),
    esperado: {
      consejos: [],
      faltas: [{ dato: 'tasa_apertura', cuenta: null, moneda: 'NIO', detalle: F }],
      conteos: { disparados: 0 },
    },
  },
  {
    id: 'vista-vacia',
    descripcion: 'La vista vacia, la de un libro de una sola moneda, no produce nada.',
    vista: vista({}),
    esperado: { consejos: [], faltas: [], conteos: { disparados: 0 } },
  },
  {
    id: 'sin-vista',
    descripcion: 'Sin vista no hay consejo ni falta: la ausencia se lee como sin dato.',
    vista: undefined,
    esperado: { consejos: [], faltas: [], conteos: { disparados: 0 } },
  },
  {
    id: 'combinado',
    descripcion: 'Dos posiciones y una falta: los consejos salen por cuenta y la falta viaja con ellos.',
    vista: vista({
      posiciones: [
        { cuenta: 'Caja Zulu', moneda: 'NIO', efecto: -12.75, saldoFinal: 20000, tasaApertura: 36.5, tasaCierre: 36.8, completa: true, movimientos: 4 },
        { cuenta: 'Banco Zulu', moneda: 'NIO', efecto: 25.5, saldoFinal: 56575, tasaApertura: 36.5, tasaCierre: 36.8, completa: true, movimientos: 12 },
      ],
      faltas: [{ cuenta: 'Banco Norte', moneda: 'NIO', dato: 'tasa_cierre' }],
    }),
    esperado: {
      consejos: [
        { tipo: 'diferencia_sin_explicar', cuenta: 'Banco Zulu', moneda: 'NIO', efecto: 25.5, monedaReporte: 'USD', saldoFinal: 56575, completa: true, movimientos: 12, desde: '2026-12-01', hasta: '2026-12-20' },
        { tipo: 'diferencia_sin_explicar', cuenta: 'Caja Zulu', moneda: 'NIO', efecto: -12.75, monedaReporte: 'USD', saldoFinal: 20000, completa: true, movimientos: 4, desde: '2026-12-01', hasta: '2026-12-20' },
      ],
      faltas: [{ dato: 'tasa_cierre', cuenta: 'Banco Norte', moneda: 'NIO', detalle: F }],
      conteos: { disparados: 2 },
    },
  },
];
