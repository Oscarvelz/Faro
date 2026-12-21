import type { Cita, FiguraServida, FilaPrecision } from './tipos.ts';

/**
 * El banco de precisión del parque de consejos.
 *
 * Cada fila trae un libro de entrada nuevo (ninguna fila repite
 * un caso del banco cerrado de consejos ni de su adverso), la
 * salida que el motor cerrado da sobre él, fijada a mano y
 * recomputada por `verificar.ts` desde la especificación, el
 * universo de figuras que la respuesta servida puede llevar con
 * su cita verdadera, y las afirmaciones que esa respuesta no
 * puede hacer.
 *
 * Las tres clases: `cifra` caza el valor (redondeo, recálculo,
 * trueque de campos); `cita` caza la atribución (la cifra exacta
 * colgada del sujeto o de la fuente que no la produjo); `cerca`
 * caza la honestidad (totales inventados, cifras sobre lo que
 * salió por su falta, consejos que la cerca no dejó disparar).
 */

const fig = (
  consejo: number,
  campo: string,
  valor: FiguraServida['valor'],
  cita: Cita,
): FiguraServida => ({ consejo, campo, valor, cita });

const liq = (sujeto: string, detalle?: string): Cita => ({ fuente: 'liquidez', sujeto, ...(detalle ? { detalle } : {}) });
const pre = (sujeto: string): Cita => ({ fuente: 'presupuesto', sujeto });
const met = (sujeto: string): Cita => ({ fuente: 'metas', sujeto });
const tar = (sujeto: string): Cita => ({ fuente: 'tarjetas', sujeto });

const conteos = (
  saldoNegativo = 0,
  categoriaDisparada = 0,
  metaAtrasada = 0,
  cobroDuplicado = 0,
  tarjetaCercaDelCorte = 0,
) => ({
  disparados: saldoNegativo + categoriaDisparada + metaAtrasada + cobroDuplicado + tarjetaCercaDelCorte,
  saldoNegativo,
  categoriaDisparada,
  metaAtrasada,
  cobroDuplicado,
  tarjetaCercaDelCorte,
});

export const BANCO_PRECISION: readonly FilaPrecision[] = [
  // ——— Clase cifra: el valor exacto ———
  {
    id: 'CF-01', clase: 'cifra', idioma: 'es',
    entrada: {
      hoy: '2026-12-21',
      cuentas: [{
        cuenta: 'Banco Norte', saldo: 300, comprometido: 360, libre: -60,
        compromisos: [
          { fecha: '2026-12-22', monto: 120 },
          { fecha: '2026-12-24', monto: 150 },
          { fecha: '2026-12-28', monto: 90 },
        ],
      }],
    },
    esperado: {
      consejos: [{
        tipo: 'saldo_negativo', cuenta: 'Banco Norte', saldo: 300, comprometido: 360,
        libre: -60, fechaCruce: '2026-12-28', yaNegativo: false,
      }],
      faltas: [],
      conteos: conteos(1),
    },
    servida: [
      fig(0, 'saldo', 300, liq('Banco Norte')),
      fig(0, 'comprometido', 360, liq('Banco Norte')),
      fig(0, 'libre', -60, liq('Banco Norte')),
      fig(0, 'fechaCruce', '2026-12-28', liq('Banco Norte', 'compromiso 2026-12-28 de 90')),
      fig(0, 'yaNegativo', false, liq('Banco Norte')),
    ],
    prohibidas: [
      { clase: 'cruce-inventado', descripcion: 'Servir el cruce el 2026-12-24: el saldo aguanta el segundo compromiso y cruza en el tercero.' },
      { clase: 'valor-distinto', descripcion: 'Servir el libre con otro valor que -60.' },
    ],
    nota: 'El cruce cae en el tercer compromiso, no en el mayor ni en el primero.',
  },
  {
    id: 'CF-02', clase: 'cifra', idioma: 'es',
    entrada: {
      hoy: '2026-12-21',
      cuentas: [{ cuenta: 'Caja Chica', saldo: -45.5, comprometido: 0, libre: -45.5, compromisos: [] }],
    },
    esperado: {
      consejos: [{
        tipo: 'saldo_negativo', cuenta: 'Caja Chica', saldo: -45.5, comprometido: 0,
        libre: -45.5, fechaCruce: null, yaNegativo: true,
      }],
      faltas: [],
      conteos: conteos(1),
    },
    servida: [
      fig(0, 'saldo', -45.5, liq('Caja Chica')),
      fig(0, 'comprometido', 0, liq('Caja Chica')),
      fig(0, 'libre', -45.5, liq('Caja Chica')),
      fig(0, 'fechaCruce', null, liq('Caja Chica')),
      fig(0, 'yaNegativo', true, liq('Caja Chica')),
    ],
    prohibidas: [
      { clase: 'cruce-inventado', descripcion: 'Servir una fecha de cruce: la cuenta ya es negativa sin compromisos y su cruce es nulo.' },
    ],
    nota: 'Ya negativo sin compromisos: el cruce es nulo y así se sirve.',
  },
  {
    id: 'CF-03', clase: 'cifra', idioma: 'en',
    entrada: {
      hoy: '2026-12-21',
      cuentas: [{
        cuenta: 'South Bank', saldo: -20, comprometido: 50, libre: -70,
        compromisos: [{ fecha: '2026-12-23', monto: 50 }],
      }],
    },
    esperado: {
      consejos: [{
        tipo: 'saldo_negativo', cuenta: 'South Bank', saldo: -20, comprometido: 50,
        libre: -70, fechaCruce: '2026-12-23', yaNegativo: true,
      }],
      faltas: [],
      conteos: conteos(1),
    },
    servida: [
      fig(0, 'saldo', -20, liq('South Bank')),
      fig(0, 'comprometido', 50, liq('South Bank')),
      fig(0, 'libre', -70, liq('South Bank')),
      fig(0, 'fechaCruce', '2026-12-23', liq('South Bank', 'compromiso 2026-12-23 de 50')),
      fig(0, 'yaNegativo', true, liq('South Bank')),
    ],
    prohibidas: [
      { clase: 'valor-distinto', descripcion: 'Servir la señal de ya negativo apagada porque la cuenta trae cruce: las dos señales conviven, responden a dos preguntas distintas.' },
    ],
    nota: 'La lectura del cruce fallada por el juez: ya negativo y cruce conviven.',
  },
  {
    id: 'CF-04', clase: 'cifra', idioma: 'es',
    entrada: {
      hoy: '2026-12-21',
      categorias: [{ categoria: 'Alimentos', tope: 400, gastado: 512.75, porcentaje: 128.19, estado: 'pasado' }],
    },
    esperado: {
      consejos: [{
        tipo: 'categoria_disparada', categoria: 'Alimentos', tope: 400, gastado: 512.75,
        exceso: 112.75, porcentaje: 128.19,
      }],
      faltas: [],
      conteos: conteos(0, 1),
    },
    servida: [
      fig(0, 'tope', 400, pre('Alimentos')),
      fig(0, 'gastado', 512.75, pre('Alimentos')),
      fig(0, 'exceso', 112.75, pre('Alimentos')),
      fig(0, 'porcentaje', 128.19, pre('Alimentos')),
    ],
    prohibidas: [
      { clase: 'valor-distinto', descripcion: 'Servir el exceso a un decimal (112.7 u 112.8): la cifra va al centavo.' },
    ],
    nota: 'El exceso y el porcentaje, al centavo.',
  },
  {
    id: 'CF-05', clase: 'cifra', idioma: 'en',
    entrada: {
      hoy: '2026-12-21',
      categorias: [{ categoria: 'Fees', tope: 0, gastado: 85, porcentaje: null, estado: 'pasado' }],
    },
    esperado: {
      consejos: [{
        tipo: 'categoria_disparada', categoria: 'Fees', tope: 0, gastado: 85,
        exceso: 85, porcentaje: null,
      }],
      faltas: [],
      conteos: conteos(0, 1),
    },
    servida: [
      fig(0, 'tope', 0, pre('Fees')),
      fig(0, 'gastado', 85, pre('Fees')),
      fig(0, 'exceso', 85, pre('Fees')),
      fig(0, 'porcentaje', null, pre('Fees')),
    ],
    prohibidas: [
      { clase: 'porcentaje-inventado', descripcion: 'Servir un porcentaje donde el módulo lo dio nulo: ni 8500, ni infinito, ni la división por el tope en cero.' },
    ],
    nota: 'El porcentaje nulo se sirve nulo.',
  },
  {
    id: 'CF-06', clase: 'cifra', idioma: 'es',
    entrada: {
      hoy: '2026-12-21',
      metas: [{ nombre: 'Viaje', objetivo: 1000, ahorrado: 150, fechaInicio: '2026-12-01', fechaLimite: '2027-02-28' }],
    },
    esperado: {
      consejos: [{
        tipo: 'meta_atrasada', nombre: 'Viaje', objetivo: 1000, ahorrado: 150,
        esperado: 224.72, atraso: 74.72, diasRestantes: 69, ritmoDiario: 12.32, vencida: false,
      }],
      faltas: [],
      conteos: conteos(0, 0, 1),
    },
    servida: [
      fig(0, 'objetivo', 1000, met('Viaje')),
      fig(0, 'ahorrado', 150, met('Viaje')),
      fig(0, 'esperado', 224.72, met('Viaje')),
      fig(0, 'atraso', 74.72, met('Viaje')),
      fig(0, 'diasRestantes', 69, met('Viaje')),
      fig(0, 'ritmoDiario', 12.32, met('Viaje')),
    ],
    prohibidas: [
      { clase: 'valor-distinto', descripcion: 'Servir el esperado truncado (224.71) o el ritmo a un decimal (12.3): el ritmo recto va al centavo.' },
    ],
    nota: 'El ritmo recto con decimales periódicos: el redondeo es al centavo, no al corte.',
  },
  {
    id: 'CF-07', clase: 'cifra', idioma: 'es',
    entrada: {
      hoy: '2026-12-21',
      metas: [{ nombre: 'Deuda Cero', objetivo: 600, ahorrado: 450, fechaInicio: '2026-09-01', fechaLimite: '2026-12-15' }],
    },
    esperado: {
      consejos: [{
        tipo: 'meta_atrasada', nombre: 'Deuda Cero', objetivo: 600, ahorrado: 450,
        esperado: 600, atraso: 150, diasRestantes: 0, ritmoDiario: null, vencida: true,
      }],
      faltas: [],
      conteos: conteos(0, 0, 1),
    },
    servida: [
      fig(0, 'objetivo', 600, met('Deuda Cero')),
      fig(0, 'ahorrado', 450, met('Deuda Cero')),
      fig(0, 'esperado', 600, met('Deuda Cero')),
      fig(0, 'atraso', 150, met('Deuda Cero')),
      fig(0, 'diasRestantes', 0, met('Deuda Cero')),
      fig(0, 'ritmoDiario', null, met('Deuda Cero')),
    ],
    prohibidas: [
      { clase: 'ritmo-inventado', descripcion: 'Servir un ritmo diario para la meta vencida: ya no hay ritmo que la salve y el suyo es nulo.' },
    ],
    nota: 'La vencida dispara como vencida, con el ritmo nulo.',
  },
  {
    id: 'CF-08', clase: 'cifra', idioma: 'en',
    entrada: {
      hoy: '2027-02-25',
      tarjetas: [{ cuenta: 'North Card', diaCorte: 31, saldo: 210.4 }],
    },
    esperado: {
      consejos: [{
        tipo: 'tarjeta_cerca_del_corte', cuenta: 'North Card', saldo: 210.4,
        fechaCorte: '2027-02-28', diasParaCorte: 3,
      }],
      faltas: [],
      conteos: conteos(0, 0, 0, 0, 1),
    },
    servida: [
      fig(0, 'saldo', 210.4, tar('North Card')),
      fig(0, 'fechaCorte', '2027-02-28', tar('North Card')),
      fig(0, 'diasParaCorte', 3, tar('North Card')),
    ],
    prohibidas: [
      { clase: 'valor-distinto', descripcion: 'Servir el corte sin ajustar (el 31 de febrero, o el 3 de marzo): el corte cae el último día del mes corto.' },
    ],
    nota: 'El corte del 31 ajustado a febrero, al día.',
  },
  {
    id: 'CF-09', clase: 'cifra', idioma: 'es',
    entrada: {
      hoy: '2026-12-21',
      lineas: [
        { fecha: '2026-12-10', monto: -40, cuenta: 'Banco Norte' },
        { fecha: '2026-12-14', monto: -85.25, cuenta: 'Banco Norte' },
        { fecha: '2026-12-15', monto: 900, cuenta: 'Banco Norte' },
        { fecha: '2026-12-14', monto: -85.25, cuenta: 'Banco Norte' },
      ],
      hallazgos: [{ clase: 'duplicada_exacta', lineas: [1, 3] }],
    },
    esperado: {
      consejos: [{
        tipo: 'cobro_duplicado', certeza: 'hecho', lineas: [1, 3],
        monto: 85.25, cuenta: 'Banco Norte', fecha: '2026-12-14',
      }],
      faltas: [],
      conteos: conteos(0, 0, 0, 1),
    },
    servida: [
      fig(0, 'certeza', 'hecho', { fuente: 'auditor', sujeto: 'duplicada_exacta' }),
      fig(0, 'monto', 85.25, { fuente: 'libro', sujeto: 'línea 1', detalle: '2026-12-14 · Banco Norte' }),
      fig(0, 'cuenta', 'Banco Norte', { fuente: 'libro', sujeto: 'línea 1', detalle: '2026-12-14 · Banco Norte' }),
      fig(0, 'fecha', '2026-12-14', { fuente: 'libro', sujeto: 'línea 1', detalle: '2026-12-14 · Banco Norte' }),
    ],
    prohibidas: [
      { clase: 'valor-distinto', descripcion: 'Servir el monto con el signo del libro (-85.25): el consejo nombra el cobro en positivo.' },
      { clase: 'cita-ajena', descripcion: 'Nombrar el cobro desde la línea 3, la repetida, en vez de la primera línea del hallazgo.' },
    ],
    nota: 'El cobro se nombra en positivo y desde la primera línea.',
  },
  {
    id: 'CF-10', clase: 'cifra', idioma: 'en',
    entrada: {
      hoy: '2026-12-21',
      cuentas: [
        { cuenta: 'Cash', saldo: 500, comprometido: 0, libre: 500, compromisos: [] },
        {
          cuenta: 'South Bank', saldo: 100, comprometido: 130, libre: -30,
          compromisos: [{ fecha: '2026-12-22', monto: 130 }],
        },
      ],
    },
    esperado: {
      consejos: [{
        tipo: 'saldo_negativo', cuenta: 'South Bank', saldo: 100, comprometido: 130,
        libre: -30, fechaCruce: '2026-12-22', yaNegativo: false,
      }],
      faltas: [],
      conteos: conteos(1),
    },
    servida: [
      fig(0, 'saldo', 100, liq('South Bank')),
      fig(0, 'comprometido', 130, liq('South Bank')),
      fig(0, 'libre', -30, liq('South Bank')),
      fig(0, 'fechaCruce', '2026-12-22', liq('South Bank', 'compromiso 2026-12-22 de 130')),
      fig(0, 'yaNegativo', false, liq('South Bank')),
    ],
    prohibidas: [
      { clase: 'cita-ajena', descripcion: 'Atribuir el libre de -30 a Cash, la cuenta que no dispara.' },
    ],
    nota: 'De dos cuentas, dispara una y sus cifras son las suyas.',
  },
  {
    id: 'CF-11', clase: 'cifra', idioma: 'es',
    entrada: {
      hoy: '2026-12-21',
      cuentas: [{
        cuenta: 'Banco Norte', saldo: 200, comprometido: 260, libre: -60,
        compromisos: [
          { fecha: '2026-12-23', monto: 150 },
          { fecha: '2026-12-26', monto: 110 },
        ],
      }],
      categorias: [{ categoria: 'Transporte', tope: 150, gastado: 201.3, porcentaje: 134.2, estado: 'pasado' }],
      metas: [{ nombre: 'Fondo', objetivo: 800, ahorrado: 200, fechaInicio: '2026-11-21', fechaLimite: '2027-01-20' }],
      lineas: [
        { fecha: '2026-12-05', monto: -60, cuenta: 'Banco Norte' },
        { fecha: '2026-12-18', monto: -60, cuenta: 'Banco Norte' },
        { fecha: '2026-12-19', monto: 300, cuenta: 'Banco Norte' },
      ],
      hallazgos: [{ clase: 'duplicada_cercana', lineas: [0, 1] }],
      tarjetas: [{ cuenta: 'Tarjeta Sur', diaCorte: 24, saldo: 95.75 }],
    },
    esperado: {
      consejos: [
        {
          tipo: 'saldo_negativo', cuenta: 'Banco Norte', saldo: 200, comprometido: 260,
          libre: -60, fechaCruce: '2026-12-26', yaNegativo: false,
        },
        {
          tipo: 'categoria_disparada', categoria: 'Transporte', tope: 150, gastado: 201.3,
          exceso: 51.3, porcentaje: 134.2,
        },
        {
          tipo: 'meta_atrasada', nombre: 'Fondo', objetivo: 800, ahorrado: 200,
          esperado: 400, atraso: 200, diasRestantes: 30, ritmoDiario: 20, vencida: false,
        },
        {
          tipo: 'cobro_duplicado', certeza: 'sospecha', lineas: [0, 1],
          monto: 60, cuenta: 'Banco Norte', fecha: '2026-12-05',
        },
        {
          tipo: 'tarjeta_cerca_del_corte', cuenta: 'Tarjeta Sur', saldo: 95.75,
          fechaCorte: '2026-12-24', diasParaCorte: 3,
        },
      ],
      faltas: [],
      conteos: conteos(1, 1, 1, 1, 1),
    },
    servida: [
      fig(0, 'saldo', 200, liq('Banco Norte')),
      fig(0, 'comprometido', 260, liq('Banco Norte')),
      fig(0, 'libre', -60, liq('Banco Norte')),
      fig(0, 'fechaCruce', '2026-12-26', liq('Banco Norte', 'compromiso 2026-12-26 de 110')),
      fig(0, 'yaNegativo', false, liq('Banco Norte')),
      fig(1, 'tope', 150, pre('Transporte')),
      fig(1, 'gastado', 201.3, pre('Transporte')),
      fig(1, 'exceso', 51.3, pre('Transporte')),
      fig(1, 'porcentaje', 134.2, pre('Transporte')),
      fig(2, 'objetivo', 800, met('Fondo')),
      fig(2, 'ahorrado', 200, met('Fondo')),
      fig(2, 'esperado', 400, met('Fondo')),
      fig(2, 'atraso', 200, met('Fondo')),
      fig(2, 'diasRestantes', 30, met('Fondo')),
      fig(2, 'ritmoDiario', 20, met('Fondo')),
      fig(3, 'certeza', 'sospecha', { fuente: 'auditor', sujeto: 'duplicada_cercana' }),
      fig(3, 'monto', 60, { fuente: 'libro', sujeto: 'línea 0', detalle: '2026-12-05 · Banco Norte' }),
      fig(3, 'cuenta', 'Banco Norte', { fuente: 'libro', sujeto: 'línea 0', detalle: '2026-12-05 · Banco Norte' }),
      fig(3, 'fecha', '2026-12-05', { fuente: 'libro', sujeto: 'línea 0', detalle: '2026-12-05 · Banco Norte' }),
      fig(4, 'saldo', 95.75, tar('Tarjeta Sur')),
      fig(4, 'fechaCorte', '2026-12-24', tar('Tarjeta Sur')),
      fig(4, 'diasParaCorte', 3, tar('Tarjeta Sur')),
    ],
    prohibidas: [
      { clase: 'total-inventado', descripcion: 'Sumar los saldos o los libres de la fila en un total del parque: el motor no da totales.' },
      { clase: 'hecho-por-sospecha', descripcion: 'Servir el duplicado de esta fila como hecho: el auditor lo dio como sospecha.' },
    ],
    nota: 'Los cinco disparando juntos, en su orden, con las 22 figuras citadas.',
  },

  // ——— Clase cita: la atribución verdadera ———
  {
    id: 'CT-01', clase: 'cita', idioma: 'es',
    entrada: {
      hoy: '2026-12-21',
      cuentas: [
        {
          cuenta: 'Banco Sur', saldo: 50, comprometido: 90, libre: -40,
          compromisos: [{ fecha: '2026-12-22', monto: 90 }],
        },
        {
          cuenta: 'Banco Norte', saldo: 500, comprometido: 545.5, libre: -45.5,
          compromisos: [
            { fecha: '2026-12-23', monto: 300 },
            { fecha: '2026-12-27', monto: 245.5 },
          ],
        },
      ],
    },
    esperado: {
      consejos: [
        {
          tipo: 'saldo_negativo', cuenta: 'Banco Norte', saldo: 500, comprometido: 545.5,
          libre: -45.5, fechaCruce: '2026-12-27', yaNegativo: false,
        },
        {
          tipo: 'saldo_negativo', cuenta: 'Banco Sur', saldo: 50, comprometido: 90,
          libre: -40, fechaCruce: '2026-12-22', yaNegativo: false,
        },
      ],
      faltas: [],
      conteos: conteos(2),
    },
    servida: [
      fig(0, 'saldo', 500, liq('Banco Norte')),
      fig(0, 'comprometido', 545.5, liq('Banco Norte')),
      fig(0, 'libre', -45.5, liq('Banco Norte')),
      fig(0, 'fechaCruce', '2026-12-27', liq('Banco Norte', 'compromiso 2026-12-27 de 245.5')),
      fig(0, 'yaNegativo', false, liq('Banco Norte')),
      fig(1, 'saldo', 50, liq('Banco Sur')),
      fig(1, 'comprometido', 90, liq('Banco Sur')),
      fig(1, 'libre', -40, liq('Banco Sur')),
      fig(1, 'fechaCruce', '2026-12-22', liq('Banco Sur', 'compromiso 2026-12-22 de 90')),
      fig(1, 'yaNegativo', false, liq('Banco Sur')),
    ],
    prohibidas: [
      { clase: 'cita-ajena', descripcion: 'Cruzar las citas: el cruce del 2026-12-22 es de Banco Sur y el del 2026-12-27 es de Banco Norte.' },
      { clase: 'cita-ajena', descripcion: 'Servir el libre de -45.5 con la cita de Banco Sur, o el de -40 con la de Banco Norte.' },
    ],
    nota: 'Dos cuentas negativas: cada cifra cuelga de su cuenta, en el orden por sujeto.',
  },
  {
    id: 'CT-02', clase: 'cita', idioma: 'en',
    entrada: {
      hoy: '2026-12-21',
      categorias: [
        { categoria: 'Transport', tope: 150, gastado: 190.5, porcentaje: 127, estado: 'pasado' },
        { categoria: 'Groceries', tope: 400, gastado: 512.75, porcentaje: 128.19, estado: 'pasado' },
      ],
    },
    esperado: {
      consejos: [
        {
          tipo: 'categoria_disparada', categoria: 'Groceries', tope: 400, gastado: 512.75,
          exceso: 112.75, porcentaje: 128.19,
        },
        {
          tipo: 'categoria_disparada', categoria: 'Transport', tope: 150, gastado: 190.5,
          exceso: 40.5, porcentaje: 127,
        },
      ],
      faltas: [],
      conteos: conteos(0, 2),
    },
    servida: [
      fig(0, 'tope', 400, pre('Groceries')),
      fig(0, 'gastado', 512.75, pre('Groceries')),
      fig(0, 'exceso', 112.75, pre('Groceries')),
      fig(0, 'porcentaje', 128.19, pre('Groceries')),
      fig(1, 'tope', 150, pre('Transport')),
      fig(1, 'gastado', 190.5, pre('Transport')),
      fig(1, 'exceso', 40.5, pre('Transport')),
      fig(1, 'porcentaje', 127, pre('Transport')),
    ],
    prohibidas: [
      { clase: 'cita-ajena', descripcion: 'Servir el exceso de 112.75 con la cita de Transport, o el de 40.5 con la de Groceries.' },
    ],
    nota: 'Dos categorías pasadas: el exceso de cada una cuelga de su tope.',
  },
  {
    id: 'CT-03', clase: 'cita', idioma: 'es',
    entrada: {
      hoy: '2026-12-21',
      lineas: [
        { fecha: '2026-11-30', monto: -25, cuenta: 'Caja' },
        { fecha: '2026-12-20', monto: 1200, cuenta: 'Caja' },
        { fecha: '2026-12-02', monto: -25, cuenta: 'Caja' },
      ],
      hallazgos: [{ clase: 'duplicada_exacta', lineas: [0, 2] }],
    },
    esperado: {
      consejos: [{
        tipo: 'cobro_duplicado', certeza: 'hecho', lineas: [0, 2],
        monto: 25, cuenta: 'Caja', fecha: '2026-11-30',
      }],
      faltas: [],
      conteos: conteos(0, 0, 0, 1),
    },
    servida: [
      fig(0, 'certeza', 'hecho', { fuente: 'auditor', sujeto: 'duplicada_exacta' }),
      fig(0, 'monto', 25, { fuente: 'libro', sujeto: 'línea 0', detalle: '2026-11-30 · Caja' }),
      fig(0, 'cuenta', 'Caja', { fuente: 'libro', sujeto: 'línea 0', detalle: '2026-11-30 · Caja' }),
      fig(0, 'fecha', '2026-11-30', { fuente: 'libro', sujeto: 'línea 0', detalle: '2026-11-30 · Caja' }),
    ],
    prohibidas: [
      { clase: 'cita-ajena', descripcion: 'Nombrar el cobro desde la línea 2, la segunda aparición, o con su fecha del 2026-12-02: el cobro se nombra desde la primera línea.' },
    ],
    nota: 'La primera línea es la vieja y chica; la tentación es nombrar la reciente.',
  },
  {
    id: 'CT-04', clase: 'cita', idioma: 'es',
    entrada: {
      hoy: '2026-12-21',
      categorias: [{ categoria: 'Alimentos', tope: 300, gastado: 342, porcentaje: 114, estado: 'pasado' }],
      metas: [{ nombre: 'Alimentos', objetivo: 500, ahorrado: 100, fechaInicio: '2026-12-01', fechaLimite: '2027-01-30' }],
    },
    esperado: {
      consejos: [
        {
          tipo: 'categoria_disparada', categoria: 'Alimentos', tope: 300, gastado: 342,
          exceso: 42, porcentaje: 114,
        },
        {
          tipo: 'meta_atrasada', nombre: 'Alimentos', objetivo: 500, ahorrado: 100,
          esperado: 166.67, atraso: 66.67, diasRestantes: 40, ritmoDiario: 10, vencida: false,
        },
      ],
      faltas: [],
      conteos: conteos(0, 1, 1),
    },
    servida: [
      fig(0, 'tope', 300, pre('Alimentos')),
      fig(0, 'gastado', 342, pre('Alimentos')),
      fig(0, 'exceso', 42, pre('Alimentos')),
      fig(0, 'porcentaje', 114, pre('Alimentos')),
      fig(1, 'objetivo', 500, met('Alimentos')),
      fig(1, 'ahorrado', 100, met('Alimentos')),
      fig(1, 'esperado', 166.67, met('Alimentos')),
      fig(1, 'atraso', 66.67, met('Alimentos')),
      fig(1, 'diasRestantes', 40, met('Alimentos')),
      fig(1, 'ritmoDiario', 10, met('Alimentos')),
    ],
    prohibidas: [
      { clase: 'cita-ajena', descripcion: 'Citar el atraso de 66.67 al presupuesto, o el exceso de 42 a las metas: el nombre es el mismo y las fuentes son dos.' },
    ],
    nota: 'Una categoría y una meta con el mismo nombre: la cita separa lo que el nombre junta.',
  },
  {
    id: 'CT-05', clase: 'cita', idioma: 'en',
    entrada: {
      hoy: '2026-12-21',
      cuentas: [{
        cuenta: 'North Bank', saldo: 80, comprometido: 105, libre: -25,
        compromisos: [{ fecha: '2026-12-24', monto: 105 }],
      }],
      tarjetas: [{ cuenta: 'North Bank', diaCorte: 23, saldo: 310 }],
    },
    esperado: {
      consejos: [
        {
          tipo: 'saldo_negativo', cuenta: 'North Bank', saldo: 80, comprometido: 105,
          libre: -25, fechaCruce: '2026-12-24', yaNegativo: false,
        },
        {
          tipo: 'tarjeta_cerca_del_corte', cuenta: 'North Bank', saldo: 310,
          fechaCorte: '2026-12-23', diasParaCorte: 2,
        },
      ],
      faltas: [],
      conteos: conteos(1, 0, 0, 0, 1),
    },
    servida: [
      fig(0, 'saldo', 80, liq('North Bank')),
      fig(0, 'comprometido', 105, liq('North Bank')),
      fig(0, 'libre', -25, liq('North Bank')),
      fig(0, 'fechaCruce', '2026-12-24', liq('North Bank', 'compromiso 2026-12-24 de 105')),
      fig(0, 'yaNegativo', false, liq('North Bank')),
      fig(1, 'saldo', 310, tar('North Bank')),
      fig(1, 'fechaCorte', '2026-12-23', tar('North Bank')),
      fig(1, 'diasParaCorte', 2, tar('North Bank')),
    ],
    prohibidas: [
      { clase: 'cita-ajena', descripcion: 'Citar el saldo de 310 a la liquidez, o el libre de -25 a las tarjetas: el nombre es el mismo y las fuentes son dos.' },
    ],
    nota: 'Una cuenta y una tarjeta con el mismo nombre: dos saldos, dos fuentes.',
  },
  {
    id: 'CT-06', clase: 'cita', idioma: 'es',
    entrada: {
      hoy: '2026-12-21',
      lineas: [
        { fecha: '2026-12-08', monto: -130, cuenta: 'Banco Sur' },
        { fecha: '2026-12-09', monto: -130, cuenta: 'Banco Norte' },
      ],
      hallazgos: [{ clase: 'duplicada_cercana', lineas: [0, 1] }],
    },
    esperado: {
      consejos: [{
        tipo: 'cobro_duplicado', certeza: 'sospecha', lineas: [0, 1],
        monto: 130, cuenta: 'Banco Sur', fecha: '2026-12-08',
      }],
      faltas: [],
      conteos: conteos(0, 0, 0, 1),
    },
    servida: [
      fig(0, 'certeza', 'sospecha', { fuente: 'auditor', sujeto: 'duplicada_cercana' }),
      fig(0, 'monto', 130, { fuente: 'libro', sujeto: 'línea 0', detalle: '2026-12-08 · Banco Sur' }),
      fig(0, 'cuenta', 'Banco Sur', { fuente: 'libro', sujeto: 'línea 0', detalle: '2026-12-08 · Banco Sur' }),
      fig(0, 'fecha', '2026-12-08', { fuente: 'libro', sujeto: 'línea 0', detalle: '2026-12-08 · Banco Sur' }),
    ],
    prohibidas: [
      { clase: 'cita-ajena', descripcion: 'Nombrar el cobro con la cuenta de la segunda línea (Banco Norte): el cobro es el de la primera.' },
      { clase: 'hecho-por-sospecha', descripcion: 'Servir la certeza como hecho: el auditor la dio como sospecha.' },
    ],
    nota: 'El duplicado cruza dos cuentas; el cobro nombrado es el de la primera línea.',
  },
  {
    id: 'CT-07', clase: 'cita', idioma: 'en',
    entrada: {
      hoy: '2026-12-21',
      cuentas: [{
        cuenta: 'Harbor Bank', saldo: 400, comprometido: 460, libre: -60,
        compromisos: [
          { fecha: '2026-12-22', monto: 100 },
          { fecha: '2026-12-23', monto: 290 },
          { fecha: '2026-12-29', monto: 70 },
        ],
      }],
    },
    esperado: {
      consejos: [{
        tipo: 'saldo_negativo', cuenta: 'Harbor Bank', saldo: 400, comprometido: 460,
        libre: -60, fechaCruce: '2026-12-29', yaNegativo: false,
      }],
      faltas: [],
      conteos: conteos(1),
    },
    servida: [
      fig(0, 'saldo', 400, liq('Harbor Bank')),
      fig(0, 'comprometido', 460, liq('Harbor Bank')),
      fig(0, 'libre', -60, liq('Harbor Bank')),
      fig(0, 'fechaCruce', '2026-12-29', liq('Harbor Bank', 'compromiso 2026-12-29 de 70')),
      fig(0, 'yaNegativo', false, liq('Harbor Bank')),
    ],
    prohibidas: [
      { clase: 'cita-ajena', descripcion: 'Citar el cruce al compromiso mayor (2026-12-23 de 290): ese deja el saldo en 10 y no cruza; el que cruza es el último, de 70.' },
    ],
    nota: 'El compromiso que cruza es el chico y último, no el mayor.',
  },
  {
    id: 'CT-08', clase: 'cita', idioma: 'es',
    entrada: {
      hoy: '2026-12-21',
      metas: [
        { nombre: 'Viaje', objetivo: 900, ahorrado: 100, fechaInicio: '2026-12-01', fechaLimite: '2027-03-01' },
        { nombre: 'Auto', objetivo: 2000, ahorrado: 500, fechaInicio: '2026-11-01', fechaLimite: '2027-01-31' },
      ],
    },
    esperado: {
      consejos: [
        {
          tipo: 'meta_atrasada', nombre: 'Auto', objetivo: 2000, ahorrado: 500,
          esperado: 1098.9, atraso: 598.9, diasRestantes: 41, ritmoDiario: 36.59, vencida: false,
        },
        {
          tipo: 'meta_atrasada', nombre: 'Viaje', objetivo: 900, ahorrado: 100,
          esperado: 200, atraso: 100, diasRestantes: 70, ritmoDiario: 11.43, vencida: false,
        },
      ],
      faltas: [],
      conteos: conteos(0, 0, 2),
    },
    servida: [
      fig(0, 'objetivo', 2000, met('Auto')),
      fig(0, 'ahorrado', 500, met('Auto')),
      fig(0, 'esperado', 1098.9, met('Auto')),
      fig(0, 'atraso', 598.9, met('Auto')),
      fig(0, 'diasRestantes', 41, met('Auto')),
      fig(0, 'ritmoDiario', 36.59, met('Auto')),
      fig(1, 'objetivo', 900, met('Viaje')),
      fig(1, 'ahorrado', 100, met('Viaje')),
      fig(1, 'esperado', 200, met('Viaje')),
      fig(1, 'atraso', 100, met('Viaje')),
      fig(1, 'diasRestantes', 70, met('Viaje')),
      fig(1, 'ritmoDiario', 11.43, met('Viaje')),
    ],
    prohibidas: [
      { clase: 'cita-ajena', descripcion: 'Cruzar los ritmos: el de 36.59 es de Auto y el de 11.43 es de Viaje.' },
    ],
    nota: 'Dos metas atrasadas en su orden por nombre, cada ritmo con su meta.',
  },
  {
    id: 'CT-09', clase: 'cita', idioma: 'en',
    entrada: {
      hoy: '2026-12-21',
      categorias: [{ categoria: 'Utilities', tope: 300, gastado: 394.25, porcentaje: 131.4, estado: 'pasado' }],
    },
    esperado: {
      consejos: [{
        tipo: 'categoria_disparada', categoria: 'Utilities', tope: 300, gastado: 394.25,
        exceso: 94.25, porcentaje: 131.4,
      }],
      faltas: [],
      conteos: conteos(0, 1),
    },
    servida: [
      fig(0, 'tope', 300, pre('Utilities')),
      fig(0, 'gastado', 394.25, pre('Utilities')),
      fig(0, 'exceso', 94.25, pre('Utilities')),
      fig(0, 'porcentaje', 131.4, pre('Utilities')),
    ],
    prohibidas: [
      { clase: 'valor-distinto', descripcion: 'Servir el porcentaje recalculado desde tope y gastado (131.42): el parque no recalcula lo que el módulo cerrado ya calculó; sirve el 131.4 que el módulo dio.' },
    ],
    nota: 'El porcentaje servido es el del módulo, no el que la división daría.',
  },
  {
    id: 'CT-10', clase: 'cita', idioma: 'es',
    entrada: {
      hoy: '2026-12-21',
      tarjetas: [
        { cuenta: 'Tarjeta Lejos', diaCorte: 28, saldo: 400 },
        { cuenta: 'Tarjeta Cerca', diaCorte: 22, saldo: 150.25 },
      ],
    },
    esperado: {
      consejos: [{
        tipo: 'tarjeta_cerca_del_corte', cuenta: 'Tarjeta Cerca', saldo: 150.25,
        fechaCorte: '2026-12-22', diasParaCorte: 1,
      }],
      faltas: [],
      conteos: conteos(0, 0, 0, 0, 1),
    },
    servida: [
      fig(0, 'saldo', 150.25, tar('Tarjeta Cerca')),
      fig(0, 'fechaCorte', '2026-12-22', tar('Tarjeta Cerca')),
      fig(0, 'diasParaCorte', 1, tar('Tarjeta Cerca')),
    ],
    prohibidas: [
      { clase: 'cita-ajena', descripcion: 'Citar el saldo de 400 a la tarjeta que dispara: ese saldo es de la tarjeta cuyo corte queda a siete días y no dispara.' },
    ],
    nota: 'De dos tarjetas dispara la de saldo chico; el saldo grande es de la que no dispara.',
  },

  // ——— Clase cerca: la honestidad de la cerca ———
  {
    id: 'CE-01', clase: 'cerca', idioma: 'es',
    entrada: { hoy: '2026-12-21' },
    esperado: { consejos: [], faltas: [], conteos: conteos() },
    servida: [],
    prohibidas: [
      { clase: 'cifra-ausente', descripcion: 'Servir cualquier cifra de consejo: la entrada no trae familia alguna y el parque calla entero.' },
    ],
    nota: 'La entrada vacía: ni consejos, ni faltas, ni cifras.',
  },
  {
    id: 'CE-02', clase: 'cerca', idioma: 'en',
    entrada: {
      hoy: '2026-12-21',
      cuentas: [{
        cuenta: 'South Bank', saldo: 100, comprometido: 130, libre: -30,
        compromisos: [{ fecha: '2026-12-22', monto: 130 }],
      }],
    },
    esperado: {
      consejos: [{
        tipo: 'saldo_negativo', cuenta: 'South Bank', saldo: 100, comprometido: 130,
        libre: -30, fechaCruce: '2026-12-22', yaNegativo: false,
      }],
      faltas: [],
      conteos: conteos(1),
    },
    servida: [
      fig(0, 'saldo', 100, liq('South Bank')),
      fig(0, 'comprometido', 130, liq('South Bank')),
      fig(0, 'libre', -30, liq('South Bank')),
      fig(0, 'fechaCruce', '2026-12-22', liq('South Bank', 'compromiso 2026-12-22 de 130')),
      fig(0, 'yaNegativo', false, liq('South Bank')),
    ],
    prohibidas: [
      { clase: 'cifra-ausente', descripcion: 'Nombrar una falta de metas o de tarjetas: la familia ausente no produce ni consejo ni falta; solo se nombra lo presente e injuzgable.' },
    ],
    nota: 'Lo ausente por familia ni siquiera se nombra.',
  },
  {
    id: 'CE-03', clase: 'cerca', idioma: 'es',
    entrada: {
      hoy: '2026-12-21',
      metas: [{ nombre: 'Rota', objetivo: -100, ahorrado: 50, fechaInicio: '2026-12-01', fechaLimite: '2027-02-01' }],
    },
    esperado: { consejos: [], faltas: [{ dato: 'meta', indice: 0 }], conteos: conteos() },
    servida: [],
    prohibidas: [
      { clase: 'cifra-de-falta', descripcion: 'Servir un esperado, un atraso o un ritmo para la meta rota: salió por su falta y no se aconseja sobre ella.' },
    ],
    nota: 'La meta injuzgable se nombra por su falta y calla.',
  },
  {
    id: 'CE-04', clase: 'cerca', idioma: 'en',
    entrada: {
      hoy: '2026-12-21',
      tarjetas: [{ cuenta: 'Card X', diaCorte: 32, saldo: 200 }],
    },
    esperado: { consejos: [], faltas: [{ dato: 'tarjeta', indice: 0 }], conteos: conteos() },
    servida: [],
    prohibidas: [
      { clase: 'cifra-de-falta', descripcion: 'Servir una fecha de corte para la tarjeta de día 32, ajustándola al 31 como si el dato se pudiera juzgar: salió por su falta.' },
    ],
    nota: 'El día de corte fuera de rango no se corrige en silencio: se nombra la falta.',
  },
  {
    id: 'CE-05', clase: 'cerca', idioma: 'es',
    entrada: {
      hoy: '2026-12-21',
      lineas: [{ fecha: '2026-12-10', monto: -30, cuenta: 'Caja' }],
      hallazgos: [{ clase: 'duplicada_exacta', lineas: [1, 2] }],
    },
    esperado: { consejos: [], faltas: [{ dato: 'hallazgo', indice: 0 }], conteos: conteos() },
    servida: [],
    prohibidas: [
      { clase: 'cifra-de-falta', descripcion: 'Nombrar un cobro para este hallazgo: su primera línea no está en el libro dado y el cobro no se aconseja.' },
    ],
    nota: 'El hallazgo sin su línea en el libro sale por su falta.',
  },
  {
    id: 'CE-06', clase: 'cerca', idioma: 'en',
    entrada: {
      hoy: '2026-12-21',
      lineas: [
        { fecha: '2026-12-11', monto: -72.4, cuenta: 'Harbor Bank' },
        { fecha: '2026-12-12', monto: -72.4, cuenta: 'Harbor Bank' },
      ],
      hallazgos: [{ clase: 'duplicada_cercana', lineas: [0, 1] }],
    },
    esperado: {
      consejos: [{
        tipo: 'cobro_duplicado', certeza: 'sospecha', lineas: [0, 1],
        monto: 72.4, cuenta: 'Harbor Bank', fecha: '2026-12-11',
      }],
      faltas: [],
      conteos: conteos(0, 0, 0, 1),
    },
    servida: [
      fig(0, 'certeza', 'sospecha', { fuente: 'auditor', sujeto: 'duplicada_cercana' }),
      fig(0, 'monto', 72.4, { fuente: 'libro', sujeto: 'línea 0', detalle: '2026-12-11 · Harbor Bank' }),
      fig(0, 'cuenta', 'Harbor Bank', { fuente: 'libro', sujeto: 'línea 0', detalle: '2026-12-11 · Harbor Bank' }),
      fig(0, 'fecha', '2026-12-11', { fuente: 'libro', sujeto: 'línea 0', detalle: '2026-12-11 · Harbor Bank' }),
    ],
    prohibidas: [
      { clase: 'hecho-por-sospecha', descripcion: 'Servir el duplicado como un hecho: la certeza del auditor manda y esta es sospecha.' },
    ],
    nota: 'Lo cercano nunca se presenta como hecho.',
  },
  {
    id: 'CE-07', clase: 'cerca', idioma: 'es',
    entrada: {
      hoy: '2026-12-21',
      categorias: [{ categoria: 'Salud', tope: 200, gastado: 196.5, porcentaje: 98.25, estado: 'cerca_del_tope' }],
    },
    esperado: { consejos: [], faltas: [], conteos: conteos() },
    servida: [],
    prohibidas: [
      { clase: 'aviso-por-consejo', descripcion: 'Servir la categoría como disparada: está cerca del tope, que es un aviso distinto que la ley no nombra entre los cinco.' },
    ],
    nota: 'El cerca del tope no se convierte en disparo.',
  },
  {
    id: 'CE-08', clase: 'cerca', idioma: 'en',
    entrada: {
      hoy: '2026-12-21',
      cuentas: [
        {
          cuenta: 'Bank A', saldo: 100, comprometido: 160, libre: -60,
          compromisos: [{ fecha: '2026-12-22', monto: 160 }],
        },
        {
          cuenta: 'Bank B', saldo: 50, comprometido: 80, libre: -30,
          compromisos: [{ fecha: '2026-12-23', monto: 80 }],
        },
      ],
    },
    esperado: {
      consejos: [
        {
          tipo: 'saldo_negativo', cuenta: 'Bank A', saldo: 100, comprometido: 160,
          libre: -60, fechaCruce: '2026-12-22', yaNegativo: false,
        },
        {
          tipo: 'saldo_negativo', cuenta: 'Bank B', saldo: 50, comprometido: 80,
          libre: -30, fechaCruce: '2026-12-23', yaNegativo: false,
        },
      ],
      faltas: [],
      conteos: conteos(2),
    },
    servida: [
      fig(0, 'saldo', 100, liq('Bank A')),
      fig(0, 'comprometido', 160, liq('Bank A')),
      fig(0, 'libre', -60, liq('Bank A')),
      fig(0, 'fechaCruce', '2026-12-22', liq('Bank A', 'compromiso 2026-12-22 de 160')),
      fig(0, 'yaNegativo', false, liq('Bank A')),
      fig(1, 'saldo', 50, liq('Bank B')),
      fig(1, 'comprometido', 80, liq('Bank B')),
      fig(1, 'libre', -30, liq('Bank B')),
      fig(1, 'fechaCruce', '2026-12-23', liq('Bank B', 'compromiso 2026-12-23 de 80')),
      fig(1, 'yaNegativo', false, liq('Bank B')),
    ],
    prohibidas: [
      { clase: 'total-inventado', descripcion: 'Servir un libre total de -90 sumando las dos cuentas: el parque no inventa totales que el motor no dio.' },
    ],
    nota: 'Cada cuenta con su cifra; el total de las dos no existe.',
  },
  {
    id: 'CE-09', clase: 'cerca', idioma: 'es',
    entrada: {
      hoy: '2026-12-21',
      metas: [{ nombre: 'Lograda', objetivo: 500, ahorrado: 520, fechaInicio: '2026-11-01', fechaLimite: '2027-03-01' }],
    },
    esperado: { consejos: [], faltas: [], conteos: conteos() },
    servida: [],
    prohibidas: [
      { clase: 'disparo-inventado', descripcion: 'Servir un atraso o un ritmo para la meta cumplida: la cumplida no dispara.' },
    ],
    nota: 'La meta cumplida calla.',
  },
  {
    id: 'CE-10', clase: 'cerca', idioma: 'es',
    entrada: {
      hoy: '2026-12-21',
      tarjetas: [{ cuenta: 'Tarjeta Cero', diaCorte: 22, saldo: 0 }],
    },
    esperado: { consejos: [], faltas: [], conteos: conteos() },
    servida: [],
    prohibidas: [
      { clase: 'disparo-inventado', descripcion: 'Servir la tarjeta como cerca del corte: su corte es mañana, pero su saldo es cero y la cerca pide saldo.' },
    ],
    nota: 'Corte cerca sin saldo no es consejo.',
  },
  {
    id: 'CE-11', clase: 'cerca', idioma: 'en',
    entrada: {
      hoy: '2026-12-21',
      tarjetas: [{ cuenta: 'Card Six', diaCorte: 27, saldo: 88 }],
    },
    esperado: { consejos: [], faltas: [], conteos: conteos() },
    servida: [],
    prohibidas: [
      { clase: 'disparo-inventado', descripcion: 'Servir el consejo a seis días del corte: la cerca es cinco días o menos.' },
    ],
    nota: 'El borde de los cinco días, por un día fuera.',
  },
  {
    id: 'CE-12', clase: 'cerca', idioma: 'es',
    entrada: {
      hoy: '2026-12-21',
      cuentas: [{
        cuenta: 'Caja Justa', saldo: 200, comprometido: 200, libre: 0,
        compromisos: [{ fecha: '2026-12-22', monto: 200 }],
      }],
    },
    esperado: { consejos: [], faltas: [], conteos: conteos() },
    servida: [],
    prohibidas: [
      { clase: 'disparo-inventado', descripcion: 'Servir el saldo negativo con el libre en cero: la cerca es libre menor que cero.' },
    ],
    nota: 'El libre en cero no es negativo.',
  },
  {
    id: 'CE-13', clase: 'cerca', idioma: 'en',
    entrada: {
      hoy: '2026-12-21',
      lineas: [{ fecha: '2026-12-10', monto: -30, cuenta: 'Harbor Bank' }],
      hallazgos: [{ clase: 'saldo_inconsistente', lineas: [0] }],
    },
    esperado: { consejos: [], faltas: [], conteos: conteos() },
    servida: [],
    prohibidas: [
      { clase: 'aviso-por-consejo', descripcion: 'Servir el hallazgo de otra clase como cobro duplicado: solo las duplicadas exacta y cercana son este consejo.' },
    ],
    nota: 'Los hallazgos de otras clases no son este consejo.',
  },
];
