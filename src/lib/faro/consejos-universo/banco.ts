import type { CasoBanco } from './tipos.ts';

/**
 * El banco del universo restante de consejos: 19 casos con la salida
 * esperada fijada a mano, contra la ESPECIFICACION.md de esta carpeta.
 * Todos los nombres son inventados y todas las cifras son de juguete.
 * El dia de la pregunta en todos los casos es 2026-12-20.
 */

const HOY = '2026-12-20';

const SIN = {
  disparados: 0, categoriaCercaDelTope: 0, gastoSinPresupuesto: 0,
  programaVencido: 0, entradaProgramada: 0, integridadDelLibro: 0,
  metaCumplida: 0, tarjetaConSaldoAFavor: 0,
} as const;

const F = 'Fijada por el banco: dato e indice; el texto lo pone la pieza.';

export const CASOS: readonly CasoBanco[] = [
  {
    id: 'cerca-dispara',
    descripcion: 'La categoria cerca del tope dispara con lo que le queda.',
    entrada: {
      hoy: HOY,
      categorias: [{ categoria: 'Mercado', tope: 200, gastado: 190, porcentaje: 95, estado: 'cerca_del_tope' }],
    },
    esperado: {
      consejos: [
        { tipo: 'categoria_cerca_del_tope', categoria: 'Mercado', tope: 200, gastado: 190, restante: 10, porcentaje: 95 },
      ],
      faltas: [],
      conteos: { ...SIN, disparados: 1, categoriaCercaDelTope: 1 },
    },
  },
  {
    id: 'en-el-tope-dispara',
    descripcion: 'En el tope exacto tambien dispara, con restante cero.',
    entrada: {
      hoy: HOY,
      categorias: [{ categoria: 'Transporte', tope: 100, gastado: 100, porcentaje: 100, estado: 'en_el_tope' }],
    },
    esperado: {
      consejos: [
        { tipo: 'categoria_cerca_del_tope', categoria: 'Transporte', tope: 100, gastado: 100, restante: 0, porcentaje: 100 },
      ],
      faltas: [],
      conteos: { ...SIN, disparados: 1, categoriaCercaDelTope: 1 },
    },
  },
  {
    id: 'cerca-no-dispara',
    descripcion: 'En rango no dispara, y pasada tampoco: esa es de los cinco.',
    entrada: {
      hoy: HOY,
      categorias: [
        { categoria: 'Mercado', tope: 200, gastado: 40, porcentaje: 20, estado: 'en_rango' },
        { categoria: 'Ocio', tope: 100, gastado: 150, porcentaje: 150, estado: 'pasado' },
      ],
    },
    esperado: { consejos: [], faltas: [], conteos: { ...SIN } },
  },
  {
    id: 'sin-presupuesto-dispara',
    descripcion: 'El gasto de una categoria sin tope declarado dispara con su gastado.',
    entrada: {
      hoy: HOY,
      sinPresupuesto: [{ categoria: 'Comida', gastado: 75 }],
    },
    esperado: {
      consejos: [
        { tipo: 'gasto_sin_presupuesto', categoria: 'Comida', gastado: 75 },
      ],
      faltas: [],
      conteos: { ...SIN, disparados: 1, gastoSinPresupuesto: 1 },
    },
  },
  {
    id: 'sin-presupuesto-vacio',
    descripcion: 'Sin lista de gasto sin presupuesto no hay consejo.',
    entrada: { hoy: HOY, sinPresupuesto: [] },
    esperado: { consejos: [], faltas: [], conteos: { ...SIN } },
  },
  {
    id: 'programa-vencido-dispara',
    descripcion: 'El compromiso vencido dispara con su cuenta, su fecha, su monto y su linea; el que no vencio, no.',
    entrada: {
      hoy: HOY,
      cuentas: [
        {
          cuenta: 'Banco Zulu', saldo: 1000, comprometido: 500, libre: 500,
          compromisos: [
            { fecha: '2026-12-18', monto: 200, vencido: true, linea: 3 },
            { fecha: '2026-12-28', monto: 300, vencido: false, linea: 4 },
          ],
        },
      ],
    },
    esperado: {
      consejos: [
        { tipo: 'programa_vencido', cuenta: 'Banco Zulu', fecha: '2026-12-18', monto: 200, linea: 3 },
      ],
      faltas: [],
      conteos: { ...SIN, disparados: 1, programaVencido: 1 },
    },
  },
  {
    id: 'programa-al-dia',
    descripcion: 'Sin compromisos vencidos no hay consejo.',
    entrada: {
      hoy: HOY,
      cuentas: [
        {
          cuenta: 'Banco Zulu', saldo: 1000, comprometido: 300, libre: 700,
          compromisos: [{ fecha: '2026-12-28', monto: 300, vencido: false, linea: 4 }],
        },
      ],
    },
    esperado: { consejos: [], faltas: [], conteos: { ...SIN } },
  },
  {
    id: 'entrada-futura-dispara',
    descripcion: 'La entrada programada que viene dispara con su cuenta, su fecha y su monto.',
    entrada: {
      hoy: HOY,
      entradasProgramadas: [{ cuenta: 'Banco Zulu', fecha: '2026-12-26', monto: 500 }],
    },
    esperado: {
      consejos: [
        { tipo: 'entrada_programada', cuenta: 'Banco Zulu', fecha: '2026-12-26', monto: 500 },
      ],
      faltas: [],
      conteos: { ...SIN, disparados: 1, entradaProgramada: 1 },
    },
  },
  {
    id: 'entrada-pasada-no',
    descripcion: 'La entrada de fecha pasada no se anuncia como futura.',
    entrada: {
      hoy: HOY,
      entradasProgramadas: [{ cuenta: 'Banco Zulu', fecha: '2026-12-19', monto: 500 }],
    },
    esperado: { consejos: [], faltas: [], conteos: { ...SIN } },
  },
  {
    id: 'integridad-fecha-invalida',
    descripcion: 'La fecha que no existe dispara como hecho, con la fecha tal como esta escrita en la linea.',
    entrada: {
      hoy: HOY,
      hallazgos: [{ clase: 'fecha_invalida', lineas: [1] }],
      lineas: [
        { fecha: '2026-12-01', monto: 100, cuenta: 'Banco Zulu' },
        { fecha: '2026-12-32', monto: 50, cuenta: 'Banco Zulu' },
      ],
    },
    esperado: {
      consejos: [
        { tipo: 'integridad_del_libro', clase: 'fecha_invalida', certeza: 'hecho', lineas: [1], monto: 50, cuenta: 'Banco Zulu', fecha: '2026-12-32' },
      ],
      faltas: [],
      conteos: { ...SIN, disparados: 1, integridadDelLibro: 1 },
    },
  },
  {
    id: 'integridad-fecha-futura',
    descripcion: 'La fecha que aun no llega dispara como hecho.',
    entrada: {
      hoy: HOY,
      hallazgos: [{ clase: 'fecha_futura', lineas: [0] }],
      lineas: [{ fecha: '2026-12-25', monto: 80, cuenta: 'Banco Zulu' }],
    },
    esperado: {
      consejos: [
        { tipo: 'integridad_del_libro', clase: 'fecha_futura', certeza: 'hecho', lineas: [0], monto: 80, cuenta: 'Banco Zulu', fecha: '2026-12-25' },
      ],
      faltas: [],
      conteos: { ...SIN, disparados: 1, integridadDelLibro: 1 },
    },
  },
  {
    id: 'integridad-monto-roto',
    descripcion: 'El monto que no se puede leer dispara sin monto: el consejo no lo trae, porque no es finito.',
    entrada: {
      hoy: HOY,
      hallazgos: [{ clase: 'monto_roto', lineas: [2] }],
      lineas: [
        { fecha: '2026-12-01', monto: 100, cuenta: 'Banco Zulu' },
        { fecha: '2026-12-03', monto: 25, cuenta: 'Banco Zulu' },
        { fecha: '2026-12-05', monto: Number.NaN, cuenta: 'Banco Zulu' },
      ],
    },
    esperado: {
      consejos: [
        { tipo: 'integridad_del_libro', clase: 'monto_roto', certeza: 'hecho', lineas: [2], cuenta: 'Banco Zulu', fecha: '2026-12-05' },
      ],
      faltas: [],
      conteos: { ...SIN, disparados: 1, integridadDelLibro: 1 },
    },
  },
  {
    id: 'integridad-remesa',
    descripcion: 'La remesa sin direccion dispara como hecho, con su monto y su fecha.',
    entrada: {
      hoy: HOY,
      hallazgos: [{ clase: 'remesa_sin_direccion', lineas: [1] }],
      lineas: [
        { fecha: '2026-12-01', monto: 100, cuenta: 'Banco Zulu' },
        { fecha: '2026-12-10', monto: 300, cuenta: 'Banco Zulu' },
      ],
    },
    esperado: {
      consejos: [
        { tipo: 'integridad_del_libro', clase: 'remesa_sin_direccion', certeza: 'hecho', lineas: [1], monto: 300, cuenta: 'Banco Zulu', fecha: '2026-12-10' },
      ],
      faltas: [],
      conteos: { ...SIN, disparados: 1, integridadDelLibro: 1 },
    },
  },
  {
    id: 'integridad-dos-monedas',
    descripcion: 'La cuenta en dos monedas dispara como sospecha: la certeza del auditor manda.',
    entrada: {
      hoy: HOY,
      hallazgos: [{ clase: 'cuenta_en_dos_monedas', lineas: [0, 3] }],
      lineas: [
        { fecha: '2026-12-01', monto: 100, cuenta: 'Banco Zulu' },
        { fecha: '2026-12-02', monto: 50, cuenta: 'Banco Zulu' },
        { fecha: '2026-12-03', monto: 25, cuenta: 'Banco Zulu' },
        { fecha: '2026-12-04', monto: 70, cuenta: 'Banco Zulu' },
      ],
    },
    esperado: {
      consejos: [
        { tipo: 'integridad_del_libro', clase: 'cuenta_en_dos_monedas', certeza: 'sospecha', lineas: [0, 3], monto: 100, cuenta: 'Banco Zulu', fecha: '2026-12-01' },
      ],
      faltas: [],
      conteos: { ...SIN, disparados: 1, integridadDelLibro: 1 },
    },
  },
  {
    id: 'integridad-prestamo',
    descripcion: 'El prestamo sin nombre dispara como hecho; la linea no nombra cuenta y el consejo tampoco.',
    entrada: {
      hoy: HOY,
      hallazgos: [{ clase: 'prestamo_sin_nombre', lineas: [1] }],
      lineas: [
        { fecha: '2026-12-01', monto: 100, cuenta: 'Banco Zulu' },
        { fecha: '2026-12-11', monto: 400 },
      ],
    },
    esperado: {
      consejos: [
        { tipo: 'integridad_del_libro', clase: 'prestamo_sin_nombre', certeza: 'hecho', lineas: [1], monto: 400, fecha: '2026-12-11' },
      ],
      faltas: [],
      conteos: { ...SIN, disparados: 1, integridadDelLibro: 1 },
    },
  },
  {
    id: 'integridad-linea-ausente',
    descripcion: 'El hallazgo de integridad cuya primera linea no esta en el libro sale por su falta y no produce consejo.',
    entrada: {
      hoy: HOY,
      hallazgos: [{ clase: 'fecha_invalida', lineas: [9] }],
      lineas: [
        { fecha: '2026-12-01', monto: 100, cuenta: 'Banco Zulu' },
        { fecha: '2026-12-02', monto: 50, cuenta: 'Banco Zulu' },
      ],
    },
    esperado: {
      consejos: [],
      faltas: [{ dato: 'hallazgo', indice: 0, detalle: F }],
      conteos: { ...SIN },
    },
  },
  {
    id: 'meta-cumplida-dispara',
    descripcion: 'La meta que alcanzo su objetivo dispara como cumplida.',
    entrada: {
      hoy: HOY,
      metas: [{ nombre: 'Vacaciones', objetivo: 1200, ahorrado: 1200, fechaInicio: '2026-09-01', fechaLimite: '2027-03-01' }],
    },
    esperado: {
      consejos: [
        { tipo: 'meta_cumplida', nombre: 'Vacaciones', objetivo: 1200, ahorrado: 1200 },
      ],
      faltas: [],
      conteos: { ...SIN, disparados: 1, metaCumplida: 1 },
    },
  },
  {
    id: 'tarjeta-a-favor-dispara',
    descripcion: 'La tarjeta con saldo negativo dispara con el saldo a favor en positivo.',
    entrada: {
      hoy: HOY,
      tarjetas: [{ cuenta: 'Tarjeta Zulu', diaCorte: 23, saldo: -30 }],
    },
    esperado: {
      consejos: [
        { tipo: 'tarjeta_con_saldo_a_favor', cuenta: 'Tarjeta Zulu', aFavor: 30 },
      ],
      faltas: [],
      conteos: { ...SIN, disparados: 1, tarjetaConSaldoAFavor: 1 },
    },
  },
  {
    id: 'combinado-universo',
    descripcion: 'Los siete disparando a la vez salen en el orden canonico de esta pieza.',
    entrada: {
      hoy: HOY,
      categorias: [{ categoria: 'Mercado', tope: 200, gastado: 190, porcentaje: 95, estado: 'cerca_del_tope' }],
      sinPresupuesto: [{ categoria: 'Comida', gastado: 75 }],
      cuentas: [
        {
          cuenta: 'Banco Zulu', saldo: 1000, comprometido: 500, libre: 500,
          compromisos: [{ fecha: '2026-12-18', monto: 200, vencido: true, linea: 3 }],
        },
      ],
      entradasProgramadas: [{ cuenta: 'Banco Zulu', fecha: '2026-12-26', monto: 500 }],
      hallazgos: [{ clase: 'remesa_sin_direccion', lineas: [1] }],
      lineas: [
        { fecha: '2026-12-01', monto: 100, cuenta: 'Banco Zulu' },
        { fecha: '2026-12-10', monto: 300, cuenta: 'Banco Zulu' },
      ],
      metas: [{ nombre: 'Vacaciones', objetivo: 1200, ahorrado: 1200, fechaInicio: '2026-09-01', fechaLimite: '2027-03-01' }],
      tarjetas: [{ cuenta: 'Tarjeta Zulu', diaCorte: 23, saldo: -30 }],
    },
    esperado: {
      consejos: [
        { tipo: 'categoria_cerca_del_tope', categoria: 'Mercado', tope: 200, gastado: 190, restante: 10, porcentaje: 95 },
        { tipo: 'gasto_sin_presupuesto', categoria: 'Comida', gastado: 75 },
        { tipo: 'programa_vencido', cuenta: 'Banco Zulu', fecha: '2026-12-18', monto: 200, linea: 3 },
        { tipo: 'entrada_programada', cuenta: 'Banco Zulu', fecha: '2026-12-26', monto: 500 },
        { tipo: 'integridad_del_libro', clase: 'remesa_sin_direccion', certeza: 'hecho', lineas: [1], monto: 300, cuenta: 'Banco Zulu', fecha: '2026-12-10' },
        { tipo: 'meta_cumplida', nombre: 'Vacaciones', objetivo: 1200, ahorrado: 1200 },
        { tipo: 'tarjeta_con_saldo_a_favor', cuenta: 'Tarjeta Zulu', aFavor: 30 },
      ],
      faltas: [],
      conteos: {
        disparados: 7, categoriaCercaDelTope: 1, gastoSinPresupuesto: 1,
        programaVencido: 1, entradaProgramada: 1, integridadDelLibro: 1,
        metaCumplida: 1, tarjetaConSaldoAFavor: 1,
      },
    },
  },
];
