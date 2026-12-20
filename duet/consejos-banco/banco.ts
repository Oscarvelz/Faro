import type { CasoBanco } from './tipos.ts';

/**
 * El banco de los cinco consejos deterministas: 21 casos con la salida
 * esperada fijada a mano, contra la ESPECIFICACION.md de esta carpeta.
 * Todos los nombres son inventados y todas las cifras son de juguete.
 * El dia de la pregunta en todos los casos es 2026-12-20.
 * Las cifras esperadas no salen de verificar.ts: se escribieron a mano
 * y verificar.ts las comprueba recomputando desde la especificacion.
 */

const HOY = '2026-12-20';

const SIN = {
  disparados: 0, saldoNegativo: 0, categoriaDisparada: 0,
  metaAtrasada: 0, cobroDuplicado: 0, tarjetaCercaDelCorte: 0,
} as const;

export const CASOS: readonly CasoBanco[] = [
  {
    id: 'saldo-negativo-dispara',
    descripcion: 'Los compromisos del mes pasan al saldo el dia 28: el consejo nombra la cuenta, las cifras y el dia del cruce.',
    entrada: {
      hoy: HOY,
      cuentas: [
        { cuenta: 'Banco Zulu', saldo: 1000, comprometido: 1200, libre: -200, compromisos: [{ fecha: '2026-12-25', monto: 700 }, { fecha: '2026-12-28', monto: 500 }] },
      ],
    },
    esperado: {
      consejos: [
        { tipo: 'saldo_negativo', cuenta: 'Banco Zulu', saldo: 1000, comprometido: 1200, libre: -200, fechaCruce: '2026-12-28', yaNegativo: false },
      ],
      faltas: [],
      conteos: { ...SIN, disparados: 1, saldoNegativo: 1 },
    },
  },
  {
    id: 'saldo-negativo-no-dispara',
    descripcion: 'Con libre positivo a fin de mes no hay consejo de saldo, aunque haya compromisos.',
    entrada: {
      hoy: HOY,
      cuentas: [
        { cuenta: 'Banco Zulu', saldo: 1000, comprometido: 350, libre: 650, compromisos: [{ fecha: '2026-12-25', monto: 350 }] },
      ],
    },
    esperado: { consejos: [], faltas: [], conteos: { ...SIN } },
  },
  {
    id: 'saldo-ya-negativo',
    descripcion: 'Un saldo ya negativo dispara sin dia de cruce: no hay compromiso que lo cruce, ya esta cruzado.',
    entrada: {
      hoy: HOY,
      cuentas: [
        { cuenta: 'Efectivo Zulu', saldo: -50, comprometido: 0, libre: -50, compromisos: [] },
      ],
    },
    esperado: {
      consejos: [
        { tipo: 'saldo_negativo', cuenta: 'Efectivo Zulu', saldo: -50, comprometido: 0, libre: -50, fechaCruce: null, yaNegativo: true },
      ],
      faltas: [],
      conteos: { ...SIN, disparados: 1, saldoNegativo: 1 },
    },
  },
  {
    id: 'categoria-disparada',
    descripcion: 'La categoria pasada de su tope dispara con su exceso; la que va en rango no.',
    entrada: {
      hoy: HOY,
      categorias: [
        { categoria: 'Mercado', tope: 200, gastado: 260, porcentaje: 130, estado: 'pasado' },
        { categoria: 'Transporte', tope: 100, gastado: 40, porcentaje: 40, estado: 'en_rango' },
      ],
    },
    esperado: {
      consejos: [
        { tipo: 'categoria_disparada', categoria: 'Mercado', tope: 200, gastado: 260, exceso: 60, porcentaje: 130 },
      ],
      faltas: [],
      conteos: { ...SIN, disparados: 1, categoriaDisparada: 1 },
    },
  },
  {
    id: 'categoria-cerca-no-dispara',
    descripcion: 'Cerca del tope no es disparada: ese estado es otro aviso y este consejo no lo cubre.',
    entrada: {
      hoy: HOY,
      categorias: [
        { categoria: 'Mercado', tope: 200, gastado: 190, porcentaje: 95, estado: 'cerca_del_tope' },
      ],
    },
    esperado: { consejos: [], faltas: [], conteos: { ...SIN } },
  },
  {
    id: 'meta-atrasada',
    descripcion: 'La cuenta a mano: 181 dias de plazo, 110 pasados; el ritmo recto pediria 729.28 y van 300. Faltan 900 en 71 dias: 12.68 por dia.',
    entrada: {
      hoy: HOY,
      metas: [
        { nombre: 'Vacaciones', objetivo: 1200, ahorrado: 300, fechaInicio: '2026-09-01', fechaLimite: '2027-03-01' },
      ],
    },
    esperado: {
      consejos: [
        { tipo: 'meta_atrasada', nombre: 'Vacaciones', objetivo: 1200, ahorrado: 300, esperado: 729.28, atraso: 429.28, diasRestantes: 71, ritmoDiario: 12.68, vencida: false },
      ],
      faltas: [],
      conteos: { ...SIN, disparados: 1, metaAtrasada: 1 },
    },
  },
  {
    id: 'meta-al-ritmo',
    descripcion: 'La misma meta con 800 ahorrados va por encima del ritmo recto: no hay consejo.',
    entrada: {
      hoy: HOY,
      metas: [
        { nombre: 'Vacaciones', objetivo: 1200, ahorrado: 800, fechaInicio: '2026-09-01', fechaLimite: '2027-03-01' },
      ],
    },
    esperado: { consejos: [], faltas: [], conteos: { ...SIN } },
  },
  {
    id: 'meta-cumplida',
    descripcion: 'Una meta cumplida no dispara aunque el plazo siga abierto.',
    entrada: {
      hoy: HOY,
      metas: [
        { nombre: 'Vacaciones', objetivo: 1200, ahorrado: 1200, fechaInicio: '2026-09-01', fechaLimite: '2027-03-01' },
      ],
    },
    esperado: { consejos: [], faltas: [], conteos: { ...SIN } },
  },
  {
    id: 'meta-vencida',
    descripcion: 'La meta vencida sin cumplir dispara como vencida: el esperado es el objetivo entero y no hay ritmo que la salve.',
    entrada: {
      hoy: HOY,
      metas: [
        { nombre: 'Fondo Zulu', objetivo: 500, ahorrado: 200, fechaInicio: '2026-06-01', fechaLimite: '2026-12-01' },
      ],
    },
    esperado: {
      consejos: [
        { tipo: 'meta_atrasada', nombre: 'Fondo Zulu', objetivo: 500, ahorrado: 200, esperado: 500, atraso: 300, diasRestantes: 0, ritmoDiario: null, vencida: true },
      ],
      faltas: [],
      conteos: { ...SIN, disparados: 1, metaAtrasada: 1 },
    },
  },
  {
    id: 'meta-invalida',
    descripcion: 'Una meta con el objetivo en NaN no se juzga: sale por su falta y no produce consejo.',
    entrada: {
      hoy: HOY,
      metas: [
        { nombre: 'Meta rota', objetivo: Number.NaN, ahorrado: 100, fechaInicio: '2026-09-01', fechaLimite: '2027-03-01' },
      ],
    },
    esperado: {
      consejos: [],
      faltas: [{ dato: 'meta', indice: 0, detalle: 'Fijada por el banco: dato e indice; el texto lo pone la pieza.' }],
      conteos: { ...SIN },
    },
  },
  {
    id: 'duplicado-exacto',
    descripcion: 'El auditor marca un par exacto: el consejo sale como hecho, con el cobro nombrado desde el libro.',
    entrada: {
      hoy: HOY,
      hallazgos: [{ clase: 'duplicada_exacta', lineas: [2, 5] }],
      lineas: [
        { fecha: '2026-12-01', monto: 1000, cuenta: 'Banco Zulu' },
        { fecha: '2026-12-01', monto: 200, cuenta: 'Banco Zulu' },
        { fecha: '2026-12-02', monto: 60, cuenta: 'Efectivo Zulu' },
        { fecha: '2026-12-03', monto: 25, cuenta: 'Banco Zulu' },
        { fecha: '2026-12-03', monto: 40, cuenta: 'Banco Zulu' },
        { fecha: '2026-12-02', monto: 60, cuenta: 'Efectivo Zulu' },
      ],
    },
    esperado: {
      consejos: [
        { tipo: 'cobro_duplicado', certeza: 'hecho', lineas: [2, 5], monto: 60, cuenta: 'Efectivo Zulu', fecha: '2026-12-02' },
      ],
      faltas: [],
      conteos: { ...SIN, disparados: 1, cobroDuplicado: 1 },
    },
  },
  {
    id: 'duplicado-cercano',
    descripcion: 'El par cercano sale como sospecha, no como hecho: la certeza del auditor manda en el consejo.',
    entrada: {
      hoy: HOY,
      hallazgos: [{ clase: 'duplicada_cercana', lineas: [1, 3] }],
      lineas: [
        { fecha: '2026-12-01', monto: 1000, cuenta: 'Banco Zulu' },
        { fecha: '2026-12-04', monto: 45.5, cuenta: 'Banco Zulu' },
        { fecha: '2026-12-05', monto: 25, cuenta: 'Banco Zulu' },
        { fecha: '2026-12-04', monto: 45.5, cuenta: 'Banco Zulu' },
      ],
    },
    esperado: {
      consejos: [
        { tipo: 'cobro_duplicado', certeza: 'sospecha', lineas: [1, 3], monto: 45.5, cuenta: 'Banco Zulu', fecha: '2026-12-04' },
      ],
      faltas: [],
      conteos: { ...SIN, disparados: 1, cobroDuplicado: 1 },
    },
  },
  {
    id: 'duplicado-otras-clases-no',
    descripcion: 'Los hallazgos que no son de duplicado no producen este consejo ni falta alguna.',
    entrada: {
      hoy: HOY,
      hallazgos: [
        { clase: 'fecha_futura', lineas: [1] },
        { clase: 'monto_roto', lineas: [2] },
      ],
      lineas: [
        { fecha: '2026-12-01', monto: 100, cuenta: 'Banco Zulu' },
        { fecha: '2026-12-21', monto: 50, cuenta: 'Banco Zulu' },
        { fecha: '2026-12-05', monto: -5, cuenta: 'Banco Zulu' },
      ],
    },
    esperado: { consejos: [], faltas: [], conteos: { ...SIN } },
  },
  {
    id: 'duplicado-linea-ausente',
    descripcion: 'Un hallazgo cuyas lineas no estan en el libro dado no se aconseja: sale por su falta.',
    entrada: {
      hoy: HOY,
      hallazgos: [{ clase: 'duplicada_exacta', lineas: [9, 10] }],
      lineas: [
        { fecha: '2026-12-01', monto: 100, cuenta: 'Banco Zulu' },
        { fecha: '2026-12-02', monto: 50, cuenta: 'Banco Zulu' },
        { fecha: '2026-12-03', monto: 25, cuenta: 'Banco Zulu' },
      ],
    },
    esperado: {
      consejos: [],
      faltas: [{ dato: 'hallazgo', indice: 0, detalle: 'Fijada por el banco: dato e indice; el texto lo pone la pieza.' }],
      conteos: { ...SIN },
    },
  },
  {
    id: 'tarjeta-cerca',
    descripcion: 'Corte el dia 23, a tres dias, con saldo: el consejo nombra la tarjeta, el saldo y la fecha del corte.',
    entrada: {
      hoy: HOY,
      tarjetas: [{ cuenta: 'Tarjeta Zulu', diaCorte: 23, saldo: 450 }],
    },
    esperado: {
      consejos: [
        { tipo: 'tarjeta_cerca_del_corte', cuenta: 'Tarjeta Zulu', saldo: 450, fechaCorte: '2026-12-23', diasParaCorte: 3 },
      ],
      faltas: [],
      conteos: { ...SIN, disparados: 1, tarjetaCercaDelCorte: 1 },
    },
  },
  {
    id: 'tarjeta-lejos-y-sin-saldo',
    descripcion: 'Una tarjeta con el corte a 21 dias no dispara, y una con saldo cero tampoco, aunque corte pasado manana.',
    entrada: {
      hoy: HOY,
      tarjetas: [
        { cuenta: 'Tarjeta Zulu', diaCorte: 10, saldo: 450 },
        { cuenta: 'Tarjeta Norte', diaCorte: 22, saldo: 0 },
      ],
    },
    esperado: { consejos: [], faltas: [], conteos: { ...SIN } },
  },
  {
    id: 'tarjeta-invalida',
    descripcion: 'Un dia de corte de 32 no existe: la tarjeta sale por su falta y no produce consejo.',
    entrada: {
      hoy: HOY,
      tarjetas: [{ cuenta: 'Tarjeta Zulu', diaCorte: 32, saldo: 450 }],
    },
    esperado: {
      consejos: [],
      faltas: [{ dato: 'tarjeta', indice: 0, detalle: 'Fijada por el banco: dato e indice; el texto lo pone la pieza.' }],
      conteos: { ...SIN },
    },
  },
  {
    id: 'tarjeta-corte-ajustado-noviembre',
    descripcion: 'El corte guardado es el 31 y el mes de la pregunta es noviembre, que no lo tiene: el corte cae el 30, a tres dias, y dispara con esa fecha. Llego con la v1.1, con la direccion del Juez al cerrar la v1: la regla del corte ajustado declarada y cumplida por la cuenta, fijada por fin en un caso de mes corto.',
    entrada: {
      hoy: '2026-11-27',
      tarjetas: [{ cuenta: 'Tarjeta Zulu', diaCorte: 31, saldo: 300 }],
    },
    esperado: {
      consejos: [
        { tipo: 'tarjeta_cerca_del_corte', cuenta: 'Tarjeta Zulu', saldo: 300, fechaCorte: '2026-11-30', diasParaCorte: 3 },
      ],
      faltas: [],
      conteos: { ...SIN, disparados: 1, tarjetaCercaDelCorte: 1 },
    },
  },
  {
    id: 'tarjeta-corte-ajustado-febrero',
    descripcion: 'El corte guardado es el 31 y el mes de la pregunta es febrero de 2027, que no es bisiesto: el corte cae el 28, a tres dias, y dispara con esa fecha.',
    entrada: {
      hoy: '2027-02-25',
      tarjetas: [{ cuenta: 'Tarjeta Zulu', diaCorte: 31, saldo: 120 }],
    },
    esperado: {
      consejos: [
        { tipo: 'tarjeta_cerca_del_corte', cuenta: 'Tarjeta Zulu', saldo: 120, fechaCorte: '2027-02-28', diasParaCorte: 3 },
      ],
      faltas: [],
      conteos: { ...SIN, disparados: 1, tarjetaCercaDelCorte: 1 },
    },
  },
  {
    id: 'combinado-orden',
    descripcion: 'Los cinco disparando a la vez salen en el orden canonico de la ley: saldo, categoria, meta, duplicado, tarjeta.',
    entrada: {
      hoy: HOY,
      cuentas: [
        { cuenta: 'Banco Zulu', saldo: 1000, comprometido: 1200, libre: -200, compromisos: [{ fecha: '2026-12-25', monto: 700 }, { fecha: '2026-12-28', monto: 500 }] },
      ],
      categorias: [
        { categoria: 'Mercado', tope: 200, gastado: 260, porcentaje: 130, estado: 'pasado' },
      ],
      metas: [
        { nombre: 'Vacaciones', objetivo: 1200, ahorrado: 300, fechaInicio: '2026-09-01', fechaLimite: '2027-03-01' },
      ],
      hallazgos: [{ clase: 'duplicada_exacta', lineas: [0, 1] }],
      lineas: [
        { fecha: '2026-12-02', monto: 60, cuenta: 'Efectivo Zulu' },
        { fecha: '2026-12-02', monto: 60, cuenta: 'Efectivo Zulu' },
      ],
      tarjetas: [{ cuenta: 'Tarjeta Zulu', diaCorte: 23, saldo: 450 }],
    },
    esperado: {
      consejos: [
        { tipo: 'saldo_negativo', cuenta: 'Banco Zulu', saldo: 1000, comprometido: 1200, libre: -200, fechaCruce: '2026-12-28', yaNegativo: false },
        { tipo: 'categoria_disparada', categoria: 'Mercado', tope: 200, gastado: 260, exceso: 60, porcentaje: 130 },
        { tipo: 'meta_atrasada', nombre: 'Vacaciones', objetivo: 1200, ahorrado: 300, esperado: 729.28, atraso: 429.28, diasRestantes: 71, ritmoDiario: 12.68, vencida: false },
        { tipo: 'cobro_duplicado', certeza: 'hecho', lineas: [0, 1], monto: 60, cuenta: 'Efectivo Zulu', fecha: '2026-12-02' },
        { tipo: 'tarjeta_cerca_del_corte', cuenta: 'Tarjeta Zulu', saldo: 450, fechaCorte: '2026-12-23', diasParaCorte: 3 },
      ],
      faltas: [],
      conteos: { disparados: 5, saldoNegativo: 1, categoriaDisparada: 1, metaAtrasada: 1, cobroDuplicado: 1, tarjetaCercaDelCorte: 1 },
    },
  },
  {
    id: 'vacio',
    descripcion: 'Sin ninguna entrada, no hay consejos ni faltas: el parque pregunta y la respuesta es ninguna.',
    entrada: { hoy: HOY },
    esperado: { consejos: [], faltas: [], conteos: { ...SIN } },
  },
];
