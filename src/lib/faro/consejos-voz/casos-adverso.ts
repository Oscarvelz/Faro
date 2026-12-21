import type { CasoAdverso } from './tipos.ts';

// Copia palabra por palabra del banco adverso sellado
// duet/consejos-banco-adverso (SHA 53750530), con el nombre de la
// constante cambiado para convivir con el banco: la bateria de esta
// carpeta lo usa para probar que la voz cubre tambien los consejos de
// los bordes, los que el banco adverso fijo.

/**
 * Los casos adversos contra las cercas de los cinco consejos.
 *
 * Cada esperado se fijo a mano contra la especificacion cerrada del banco
 * de consejos (duet/consejos-banco, v1.1) antes de correr nada. Los
 * ataques no buscan casos nuevos del uso normal: buscan los bordes donde
 * una cerca puede leerse de dos maneras, el orden que la salida promete
 * y el dato que falta disfrazado de dato. El dia de la pregunta es
 * 2026-12-20 en todos los casos.
 *
 * SIN es el conteo en cero, para que cada caso declare solo lo que dispara.
 */
const SIN = {
  disparados: 0,
  saldoNegativo: 0,
  categoriaDisparada: 0,
  metaAtrasada: 0,
  cobroDuplicado: 0,
  tarjetaCercaDelCorte: 0,
} as const;

export const CASOS_ADVERSOS: readonly CasoAdverso[] = [
  {
    id: 'c-saldo-cruce-desordenado',
    familia: 'borde_del_cruce',
    descripcion: 'Los compromisos llegan desordenados en la salida de la liquidez: el cruce se calcula sumados en orden de fecha, no en el orden en que llegaron. Con 300 el 22 el saldo queda en 200; con 300 el 28 pasa a negativo: el cruce es el 28.',
    entrada: {
      hoy: '2026-12-20',
      cuentas: [
        {
          cuenta: 'Banco Zulu', saldo: 500, comprometido: 600, libre: -100,
          compromisos: [
            { fecha: '2026-12-28', monto: 300 },
            { fecha: '2026-12-22', monto: 300 },
          ],
        },
      ],
    },
    esperado: {
      consejos: [
        { tipo: 'saldo_negativo', cuenta: 'Banco Zulu', saldo: 500, comprometido: 600, libre: -100, fechaCruce: '2026-12-28', yaNegativo: false },
      ],
      faltas: [],
      conteos: { ...SIN, disparados: 1, saldoNegativo: 1 },
    },
  },
  {
    id: 'c-saldo-libre-cero',
    familia: 'borde_del_cruce',
    descripcion: 'El libre en cero exacto: los compromisos suman lo que el saldo tiene. La cerca es libre menor que cero; en cero no hay consejo.',
    entrada: {
      hoy: '2026-12-20',
      cuentas: [
        {
          cuenta: 'Banco Zulu', saldo: 500, comprometido: 500, libre: 0,
          compromisos: [{ fecha: '2026-12-22', monto: 500 }],
        },
      ],
    },
    esperado: { consejos: [], faltas: [], conteos: { ...SIN } },
  },
  {
    id: 'c-saldo-ya-negativo-con-compromisos',
    familia: 'borde_del_cruce',
    descripcion: 'El saldo ya es negativo y ademas hay compromisos. La especificacion fija el cruce nulo para el saldo negativo sin compromisos; con compromisos, el cruce es la primera fecha en que la suma pasa al saldo, que aqui es el primer compromiso, y yaNegativo es verdadero a la vez. Las dos senales conviven.',
    entrada: {
      hoy: '2026-12-20',
      cuentas: [
        {
          cuenta: 'Caja Zulu', saldo: -50, comprometido: 200, libre: -250,
          compromisos: [{ fecha: '2026-12-21', monto: 200 }],
        },
      ],
    },
    esperado: {
      consejos: [
        { tipo: 'saldo_negativo', cuenta: 'Caja Zulu', saldo: -50, comprometido: 200, libre: -250, fechaCruce: '2026-12-21', yaNegativo: true },
      ],
      faltas: [],
      conteos: { ...SIN, disparados: 1, saldoNegativo: 1 },
    },
  },
  {
    id: 'c-categoria-pasada-sin-porcentaje',
    familia: 'porcentaje_ausente',
    descripcion: 'Una categoria pasada con tope cero: la salida del presupuesto trae su porcentaje en nulo, porque sin tope no hay porcentaje, y el estado pasado igual. El consejo dispara con el porcentaje en nulo y el exceso entero como gastado.',
    entrada: {
      hoy: '2026-12-20',
      categorias: [
        { categoria: 'Comida', tope: 0, gastado: 75, porcentaje: null, estado: 'pasado' },
      ],
    },
    esperado: {
      consejos: [
        { tipo: 'categoria_disparada', categoria: 'Comida', tope: 0, gastado: 75, exceso: 75, porcentaje: null },
      ],
      faltas: [],
      conteos: { ...SIN, disparados: 1, categoriaDisparada: 1 },
    },
  },
  {
    id: 'c-meta-al-ritmo-exacto',
    familia: 'ritmo_exacto',
    descripcion: 'La meta lleva ahorrado exactamente lo que el ritmo recto pide hoy: plazo de 181 dias, 110 transcurridos, esperado 1100 sobre un objetivo de 1810, y ahorrado 1100. Al ritmo exacto no hay atraso y no hay consejo; el caso ataca el redondeo del esperado, porque con otras cifras el esperado cae en fraccion y un centavo decide.',
    entrada: {
      hoy: '2026-12-20',
      metas: [
        { nombre: 'Viaje', objetivo: 1810, ahorrado: 1100, fechaInicio: '2026-09-01', fechaLimite: '2027-03-01' },
      ],
    },
    esperado: { consejos: [], faltas: [], conteos: { ...SIN } },
  },
  {
    id: 'c-meta-vencida-cumplida',
    familia: 'vencida_que_no_es',
    descripcion: 'Una meta vencida y cumplida a la vez: el limite ya paso y lo ahorrado alcanza el objetivo. Cumplida no dispara, y la cerca de la cumplida manda sobre la de la vencida.',
    entrada: {
      hoy: '2026-12-20',
      metas: [
        { nombre: 'Fondo', objetivo: 500, ahorrado: 500, fechaInicio: '2026-09-01', fechaLimite: '2026-12-01' },
      ],
    },
    esperado: { consejos: [], faltas: [], conteos: { ...SIN } },
  },
  {
    id: 'c-duplicado-sin-cuenta',
    familia: 'dato_que_no_es',
    descripcion: 'La primera linea del duplicado no nombra cuenta: el cobro se nombra desde esa linea, con su monto en absoluto y su fecha, y la cuenta sale como la linea la trae, sin inventar una. El duplicado es exacto: certeza hecho.',
    entrada: {
      hoy: '2026-12-20',
      hallazgos: [{ clase: 'duplicada_exacta', lineas: [0, 1] }],
      lineas: [
        { fecha: '2026-12-05', monto: -60 },
        { fecha: '2026-12-05', monto: -60, cuenta: 'Banco Zulu' },
      ],
    },
    esperado: {
      consejos: [
        { tipo: 'cobro_duplicado', certeza: 'hecho', lineas: [0, 1], monto: 60, cuenta: '', fecha: '2026-12-05' },
      ],
      faltas: [],
      conteos: { ...SIN, disparados: 1, cobroDuplicado: 1 },
    },
  },
  {
    id: 'c-duplicado-orden-por-linea',
    familia: 'orden_por_sujeto',
    descripcion: 'Dos duplicados entregados al reves: primero el cercano de las lineas 4 y 5, despues el exacto de las lineas 1 y 2. Dentro del tipo, la salida ordena por la primera linea del hallazgo: sale primero el exacto de la linea 1, despues el cercano de la linea 4, cada uno con su certeza.',
    entrada: {
      hoy: '2026-12-20',
      hallazgos: [
        { clase: 'duplicada_cercana', lineas: [4, 5] },
        { clase: 'duplicada_exacta', lineas: [1, 2] },
      ],
      lineas: [
        { fecha: '2026-12-01', monto: 10, cuenta: 'Banco Zulu' },
        { fecha: '2026-12-03', monto: 45, cuenta: 'Banco Zulu' },
        { fecha: '2026-12-03', monto: 45, cuenta: 'Banco Zulu' },
        { fecha: '2026-12-06', monto: 12, cuenta: 'Banco Zulu' },
        { fecha: '2026-12-08', monto: 90, cuenta: 'Caja Zulu' },
        { fecha: '2026-12-09', monto: 88, cuenta: 'Caja Zulu' },
      ],
    },
    esperado: {
      consejos: [
        { tipo: 'cobro_duplicado', certeza: 'hecho', lineas: [1, 2], monto: 45, cuenta: 'Banco Zulu', fecha: '2026-12-03' },
        { tipo: 'cobro_duplicado', certeza: 'sospecha', lineas: [4, 5], monto: 90, cuenta: 'Caja Zulu', fecha: '2026-12-08' },
      ],
      faltas: [],
      conteos: { ...SIN, disparados: 2, cobroDuplicado: 2 },
    },
  },
  {
    id: 'c-tarjeta-borde-cinco-y-seis',
    familia: 'borde_de_cinco',
    descripcion: 'Dos tarjetas con saldo, una con el corte a cinco dias y otra a seis: la cerca es cinco dias o menos, asi que dispara solo la de cinco, con su fecha de corte y sus dias.',
    entrada: {
      hoy: '2026-12-20',
      tarjetas: [
        { cuenta: 'Tarjeta Norte', diaCorte: 25, saldo: 100 },
        { cuenta: 'Tarjeta Sur', diaCorte: 26, saldo: 100 },
      ],
    },
    esperado: {
      consejos: [
        { tipo: 'tarjeta_cerca_del_corte', cuenta: 'Tarjeta Norte', saldo: 100, fechaCorte: '2026-12-25', diasParaCorte: 5 },
      ],
      faltas: [],
      conteos: { ...SIN, disparados: 1, tarjetaCercaDelCorte: 1 },
    },
  },
  {
    id: 'c-faltas-tres-familias',
    familia: 'faltas_en_su_orden',
    descripcion: 'Tres datos injuzgables, uno por familia con falta: una meta de objetivo negativo, un duplicado cuyas lineas no estan en el libro dado y una tarjeta de corte 32. Cada uno sale por su falta con su indice dentro de su propia lista, y las faltas salen en el orden en que la cuenta las juzga: la meta, el hallazgo y la tarjeta. Ningun consejo dispara.',
    entrada: {
      hoy: '2026-12-20',
      metas: [
        { nombre: 'Rota', objetivo: -5, ahorrado: 0, fechaInicio: '2026-09-01', fechaLimite: '2027-03-01' },
      ],
      hallazgos: [{ clase: 'duplicada_exacta', lineas: [9] }],
      lineas: [
        { fecha: '2026-12-01', monto: 10, cuenta: 'Banco Zulu' },
        { fecha: '2026-12-02', monto: 20, cuenta: 'Banco Zulu' },
      ],
      tarjetas: [
        { cuenta: 'Tarjeta Rota', diaCorte: 32, saldo: 100 },
      ],
    },
    esperado: {
      consejos: [],
      faltas: [
        { dato: 'meta', indice: 0 },
        { dato: 'hallazgo', indice: 0 },
        { dato: 'tarjeta', indice: 0 },
      ],
      conteos: { ...SIN },
    },
  },
];
