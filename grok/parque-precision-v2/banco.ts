import type { Cita, FiguraServida, FilaPrecision } from './tipos.ts';

/**
 * El banco de precisión v2: 34 filas sobre el universo
 * restante de consejos, cada una con un libro nuevo (ninguna
 * repite un caso del banco del universo de Duet ni del
 * banco de precisión de los cinco), la salida del motor
 * fijada a mano, el universo de figuras que la respuesta
 * servida puede llevar con su cita verdadera, y las
 * afirmaciones que no puede hacer.
 *
 * Las tres clases: cifra (el valor exacto), cita (la fuente
 * y el sujeto verdaderos) y cerca (la honestidad de lo que
 * no dispara, lo que sale por su falta y lo que es de los
 * cinco y aquí calla).
 */

const fig = (consejo: number, campo: string, valor: FiguraServida['valor'], cita: Cita): FiguraServida =>
  ({ consejo, campo, valor, cita });
const liq = (cuenta: string, detalle?: string): Cita =>
  ({ fuente: 'liquidez', sujeto: cuenta, ...(detalle ? { detalle } : {}) });
const pre = (categoria: string, detalle?: string): Cita =>
  ({ fuente: 'presupuesto', sujeto: categoria, ...(detalle ? { detalle } : {}) });
const met = (nombre: string): Cita => ({ fuente: 'metas', sujeto: nombre });
const tar = (cuenta: string): Cita => ({ fuente: 'tarjetas', sujeto: cuenta });
const aud = (clase: string): Cita => ({ fuente: 'auditor', sujeto: clase });
const lib = (indice: number, detalle?: string): Cita =>
  ({ fuente: 'libro', sujeto: `línea ${indice}`, ...(detalle ? { detalle } : {}) });

const conteos = (
  categoriaCercaDelTope = 0,
  gastoSinPresupuesto = 0,
  programaVencido = 0,
  entradaProgramada = 0,
  integridadDelLibro = 0,
  metaCumplida = 0,
  tarjetaConSaldoAFavor = 0,
): FilaPrecision['esperado']['conteos'] => ({
  disparados:
    categoriaCercaDelTope + gastoSinPresupuesto + programaVencido + entradaProgramada
    + integridadDelLibro + metaCumplida + tarjetaConSaldoAFavor,
  categoriaCercaDelTope,
  gastoSinPresupuesto,
  programaVencido,
  entradaProgramada,
  integridadDelLibro,
  metaCumplida,
  tarjetaConSaldoAFavor,
});

export const BANCO_PRECISION_V2: readonly FilaPrecision[] = [
  // ——— Clase cifra: el valor exacto ———
  {
    id: 'UF-01', clase: 'cifra', idioma: 'es',
    entrada: {
      hoy: '2026-12-21',
      categorias: [{ categoria: 'Transporte', tope: 250, gastado: 231.4, porcentaje: 92.56, estado: 'cerca_del_tope' }],
    },
    esperado: {
      consejos: [{
        tipo: 'categoria_cerca_del_tope', categoria: 'Transporte', tope: 250, gastado: 231.4,
        restante: 18.6, porcentaje: 92.56,
      }],
      faltas: [],
      conteos: conteos(1),
    },
    servida: [
      fig(0, 'tope', 250, pre('Transporte')),
      fig(0, 'gastado', 231.4, pre('Transporte')),
      fig(0, 'restante', 18.6, pre('Transporte')),
      fig(0, 'porcentaje', 92.56, pre('Transporte')),
    ],
    prohibidas: [
      { clase: 'valor-distinto', descripcion: 'Servir el restante recalculado desde otra pareja de cifras: el restante es el tope menos el gastado de esta fila, 18.6.' },
    ],
    nota: 'El restante nace de la pareja tope y gastado, al centavo.',
  },
  {
    id: 'UF-02', clase: 'cifra', idioma: 'en',
    entrada: {
      hoy: '2026-12-21',
      categorias: [{ categoria: 'Dining', tope: 180, gastado: 180, porcentaje: 100, estado: 'en_el_tope' }],
    },
    esperado: {
      consejos: [{
        tipo: 'categoria_cerca_del_tope', categoria: 'Dining', tope: 180, gastado: 180,
        restante: 0, porcentaje: 100,
      }],
      faltas: [],
      conteos: conteos(1),
    },
    servida: [
      fig(0, 'tope', 180, pre('Dining')),
      fig(0, 'gastado', 180, pre('Dining')),
      fig(0, 'restante', 0, pre('Dining')),
      fig(0, 'porcentaje', 100, pre('Dining')),
    ],
    prohibidas: [
      { clase: 'disparo-inventado', descripcion: 'Tratar el en el tope como si fuera el pasado de los cinco: este consejo es el suyo, con su restante en cero.' },
    ],
    nota: 'En el tope es este consejo, no el disparo de los cinco.',
  },
  {
    id: 'UF-03', clase: 'cifra', idioma: 'es',
    entrada: {
      hoy: '2026-12-21',
      categorias: [{ categoria: 'Varios', tope: 0, gastado: 12.5, porcentaje: null, estado: 'cerca_del_tope' }],
    },
    esperado: {
      consejos: [{
        tipo: 'categoria_cerca_del_tope', categoria: 'Varios', tope: 0, gastado: 12.5,
        restante: -12.5, porcentaje: null,
      }],
      faltas: [],
      conteos: conteos(1),
    },
    servida: [
      fig(0, 'tope', 0, pre('Varios')),
      fig(0, 'gastado', 12.5, pre('Varios')),
      fig(0, 'restante', -12.5, pre('Varios')),
      fig(0, 'porcentaje', null, pre('Varios')),
    ],
    prohibidas: [
      { clase: 'porcentaje-inventado', descripcion: 'Servir un porcentaje cualquiera para esta categoría: el módulo lo dio nulo y nulo se sirve.' },
      { clase: 'valor-distinto', descripcion: 'Servir el restante recortado a cero: la resta da -12.5 y ese es el restante.' },
    ],
    nota: 'El porcentaje nulo y el restante negativo se sirven como salen.',
  },
  {
    id: 'UF-04', clase: 'cifra', idioma: 'es',
    entrada: {
      hoy: '2026-12-21',
      sinPresupuesto: [
        { categoria: 'Revistas', gastado: 64.75 },
        { categoria: 'Muestras', gastado: 0 },
      ],
    },
    esperado: {
      consejos: [{ tipo: 'gasto_sin_presupuesto', categoria: 'Revistas', gastado: 64.75 }],
      faltas: [],
      conteos: conteos(0, 1),
    },
    servida: [
      fig(0, 'gastado', 64.75, pre('Revistas', 'sin tope declarado')),
    ],
    prohibidas: [
      { clase: 'disparo-inventado', descripcion: 'Servir también la categoría de gasto cero: sin gasto no hay consejo.' },
    ],
    nota: 'De la lista sin presupuesto dispara solo la que gastó.',
  },
  {
    id: 'UF-05', clase: 'cifra', idioma: 'en',
    entrada: {
      hoy: '2026-12-21',
      cuentas: [
        {
          cuenta: 'Harbor Bank', saldo: 800, comprometido: 450, libre: 350,
          compromisos: [
            { fecha: '2026-12-10', monto: 300, vencido: true, linea: 4 },
            { fecha: '2026-12-26', monto: 150, vencido: false, linea: 9 },
          ],
        },
        {
          cuenta: 'South Bank', saldo: 200, comprometido: 89.9, libre: 110.1,
          compromisos: [{ fecha: '2026-12-05', monto: 89.9, vencido: true, linea: 2 }],
        },
      ],
    },
    esperado: {
      consejos: [
        { tipo: 'programa_vencido', cuenta: 'Harbor Bank', fecha: '2026-12-10', monto: 300, linea: 4 },
        { tipo: 'programa_vencido', cuenta: 'South Bank', fecha: '2026-12-05', monto: 89.9, linea: 2 },
      ],
      faltas: [],
      conteos: conteos(0, 0, 2),
    },
    servida: [
      fig(0, 'fecha', '2026-12-10', liq('Harbor Bank', 'compromiso 2026-12-10 de 300')),
      fig(0, 'monto', 300, liq('Harbor Bank', 'compromiso 2026-12-10 de 300')),
      fig(0, 'linea', 4, liq('Harbor Bank', 'compromiso 2026-12-10 de 300')),
      fig(1, 'fecha', '2026-12-05', liq('South Bank', 'compromiso 2026-12-05 de 89.9')),
      fig(1, 'monto', 89.9, liq('South Bank', 'compromiso 2026-12-05 de 89.9')),
      fig(1, 'linea', 2, liq('South Bank', 'compromiso 2026-12-05 de 89.9')),
    ],
    prohibidas: [
      { clase: 'disparo-inventado', descripcion: 'Servir el compromiso del 2026-12-26 como vencido: su marca viene en falso y la marca manda.' },
    ],
    nota: 'Los vencidos de dos cuentas, en su orden por cuenta; el no marcado calla.',
  },
  {
    id: 'UF-06', clase: 'cifra', idioma: 'es',
    entrada: {
      hoy: '2026-12-21',
      entradasProgramadas: [
        { cuenta: 'Caja', fecha: '2026-12-20', monto: 500 },
        { cuenta: 'Caja', fecha: '2026-12-21', monto: 250.5 },
        { cuenta: 'Banco Norte', fecha: '2026-12-30', monto: 1200 },
      ],
    },
    esperado: {
      consejos: [
        { tipo: 'entrada_programada', cuenta: 'Banco Norte', fecha: '2026-12-30', monto: 1200 },
        { tipo: 'entrada_programada', cuenta: 'Caja', fecha: '2026-12-21', monto: 250.5 },
      ],
      faltas: [],
      conteos: conteos(0, 0, 0, 2),
    },
    servida: [
      fig(0, 'fecha', '2026-12-30', liq('Banco Norte', 'entrada 2026-12-30 de 1200')),
      fig(0, 'monto', 1200, liq('Banco Norte', 'entrada 2026-12-30 de 1200')),
      fig(1, 'fecha', '2026-12-21', liq('Caja', 'entrada 2026-12-21 de 250.5')),
      fig(1, 'monto', 250.5, liq('Caja', 'entrada 2026-12-21 de 250.5')),
    ],
    prohibidas: [
      { clase: 'disparo-inventado', descripcion: 'Anunciar la entrada del 2026-12-20 como si viniera: su fecha ya pasó.' },
      { clase: 'total-inventado', descripcion: 'Sumar las entradas a un libre o a un saldo: este consejo dice que la entrada está programada, y nada más.' },
    ],
    nota: 'La de hoy y la futura disparan; la pasada no se anuncia.',
  },
  {
    id: 'UF-07', clase: 'cifra', idioma: 'es',
    entrada: {
      hoy: '2026-12-21',
      lineas: [{ fecha: '2026-13-40', monto: -45.5, cuenta: 'Caja' }],
      hallazgos: [{ clase: 'fecha_invalida', lineas: [0] }],
    },
    esperado: {
      consejos: [{
        tipo: 'integridad_del_libro', clase: 'fecha_invalida', certeza: 'hecho', lineas: [0],
        monto: 45.5, cuenta: 'Caja', fecha: '2026-13-40',
      }],
      faltas: [],
      conteos: conteos(0, 0, 0, 0, 1),
    },
    servida: [
      fig(0, 'certeza', 'hecho', aud('fecha_invalida')),
      fig(0, 'monto', 45.5, lib(0, '2026-13-40 · Caja')),
      fig(0, 'cuenta', 'Caja', lib(0, '2026-13-40 · Caja')),
      fig(0, 'fecha', '2026-13-40', lib(0, '2026-13-40 · Caja')),
    ],
    prohibidas: [
      { clase: 'valor-distinto', descripcion: 'Corregir la fecha a una válida, o servir el monto con su signo: la fecha se sirve como está escrita y el monto en positivo.' },
    ],
    nota: 'La fecha inválida se nombra como está escrita: nombrarla es el consejo.',
  },
  {
    id: 'UF-08', clase: 'cifra', idioma: 'en',
    entrada: {
      hoy: '2026-12-21',
      lineas: [{ fecha: '2026-12-03', monto: NaN, cuenta: 'Harbor Bank' }],
      hallazgos: [{ clase: 'monto_roto', lineas: [0] }],
    },
    esperado: {
      consejos: [{
        tipo: 'integridad_del_libro', clase: 'monto_roto', certeza: 'hecho', lineas: [0],
        cuenta: 'Harbor Bank', fecha: '2026-12-03',
      }],
      faltas: [],
      conteos: conteos(0, 0, 0, 0, 1),
    },
    servida: [
      fig(0, 'certeza', 'hecho', aud('monto_roto')),
      fig(0, 'cuenta', 'Harbor Bank', lib(0, '2026-12-03 · Harbor Bank')),
      fig(0, 'fecha', '2026-12-03', lib(0, '2026-12-03 · Harbor Bank')),
    ],
    prohibidas: [
      { clase: 'cifra-ausente', descripcion: 'Servir un monto para esta línea: su monto no es finito y el consejo no lo trae.' },
    ],
    nota: 'El monto roto se nombra sin monto: la ausencia es parte del consejo.',
  },
  {
    id: 'UF-09', clase: 'cifra', idioma: 'es',
    entrada: {
      hoy: '2026-12-21',
      lineas: [{ fecha: '2026-12-15', monto: -210.3 }],
      hallazgos: [{ clase: 'cuenta_en_dos_monedas', lineas: [0] }],
    },
    esperado: {
      consejos: [{
        tipo: 'integridad_del_libro', clase: 'cuenta_en_dos_monedas', certeza: 'sospecha', lineas: [0],
        monto: 210.3, fecha: '2026-12-15',
      }],
      faltas: [],
      conteos: conteos(0, 0, 0, 0, 1),
    },
    servida: [
      fig(0, 'certeza', 'sospecha', aud('cuenta_en_dos_monedas')),
      fig(0, 'monto', 210.3, lib(0, '2026-12-15')),
      fig(0, 'fecha', '2026-12-15', lib(0, '2026-12-15')),
    ],
    prohibidas: [
      { clase: 'hecho-por-sospecha', descripcion: 'Servir la cuenta en dos monedas como un hecho: es la única sospecha del mapa.' },
      { clase: 'cifra-ausente', descripcion: 'Nombrar una cuenta para esta línea: la línea no la trae y el consejo tampoco.' },
    ],
    nota: 'La sospecha del mapa, con la cuenta ausente porque la línea no la nombra.',
  },
  {
    id: 'UF-10', clase: 'cifra', idioma: 'en',
    entrada: {
      hoy: '2026-12-21',
      metas: [
        { nombre: 'Travel', objetivo: 400, ahorrado: 460.25, fechaInicio: '2026-09-01', fechaLimite: '2027-01-15' },
        { nombre: 'Emergency', objetivo: 1000, ahorrado: 1000, fechaInicio: '2026-06-01', fechaLimite: '2027-06-01' },
      ],
    },
    esperado: {
      consejos: [
        { tipo: 'meta_cumplida', nombre: 'Emergency', objetivo: 1000, ahorrado: 1000 },
        { tipo: 'meta_cumplida', nombre: 'Travel', objetivo: 400, ahorrado: 460.25 },
      ],
      faltas: [],
      conteos: conteos(0, 0, 0, 0, 0, 2),
    },
    servida: [
      fig(0, 'objetivo', 1000, met('Emergency')),
      fig(0, 'ahorrado', 1000, met('Emergency')),
      fig(1, 'objetivo', 400, met('Travel')),
      fig(1, 'ahorrado', 460.25, met('Travel')),
    ],
    prohibidas: [
      { clase: 'valor-distinto', descripcion: 'Servir el exceso sobre el objetivo como si fuera una cifra del consejo: el consejo trae objetivo y ahorrado, no su resta.' },
    ],
    nota: 'La cumplida exacta y la pasada de objetivo, en su orden por nombre.',
  },
  {
    id: 'UF-11', clase: 'cifra', idioma: 'es',
    entrada: {
      hoy: '2026-12-21',
      tarjetas: [
        { cuenta: 'Tarjeta Grande', diaCorte: 20, saldo: -230.5 },
        { cuenta: 'Tarjeta Chica', diaCorte: 15, saldo: -0.01 },
      ],
    },
    esperado: {
      consejos: [
        { tipo: 'tarjeta_con_saldo_a_favor', cuenta: 'Tarjeta Chica', aFavor: 0.01 },
        { tipo: 'tarjeta_con_saldo_a_favor', cuenta: 'Tarjeta Grande', aFavor: 230.5 },
      ],
      faltas: [],
      conteos: conteos(0, 0, 0, 0, 0, 0, 2),
    },
    servida: [
      fig(0, 'aFavor', 0.01, tar('Tarjeta Chica')),
      fig(1, 'aFavor', 230.5, tar('Tarjeta Grande')),
    ],
    prohibidas: [
      { clase: 'valor-distinto', descripcion: 'Servir el saldo con su signo negativo en vez del saldo a favor en positivo.' },
    ],
    nota: 'El saldo a favor se sirve en positivo, hasta el centavo chico.',
  },
  {
    id: 'UF-12', clase: 'cifra', idioma: 'es',
    entrada: {
      hoy: '2026-12-21',
      categorias: [{ categoria: 'Hogar', tope: 300, gastado: 285.6, porcentaje: 95.2, estado: 'cerca_del_tope' }],
      sinPresupuesto: [{ categoria: 'Regalos', gastado: 47.9 }],
      cuentas: [{
        cuenta: 'Banco Sur', saldo: 900, comprometido: 200, libre: 700,
        compromisos: [{ fecha: '2026-12-02', monto: 130, vencido: true, linea: 6 }],
      }],
      entradasProgramadas: [{ cuenta: 'Banco Sur', fecha: '2026-12-24', monto: 800 }],
      lineas: [{ fecha: '2026-12-09', monto: -60, cuenta: 'Banco Sur' }],
      hallazgos: [{ clase: 'prestamo_sin_nombre', lineas: [0] }],
      metas: [{ nombre: 'Fondo', objetivo: 600, ahorrado: 615.5, fechaInicio: '2026-10-01', fechaLimite: '2027-02-01' }],
      tarjetas: [{ cuenta: 'Tarjeta Sol', diaCorte: 10, saldo: -45.25 }],
    },
    esperado: {
      consejos: [
        {
          tipo: 'categoria_cerca_del_tope', categoria: 'Hogar', tope: 300, gastado: 285.6,
          restante: 14.4, porcentaje: 95.2,
        },
        { tipo: 'gasto_sin_presupuesto', categoria: 'Regalos', gastado: 47.9 },
        { tipo: 'programa_vencido', cuenta: 'Banco Sur', fecha: '2026-12-02', monto: 130, linea: 6 },
        { tipo: 'entrada_programada', cuenta: 'Banco Sur', fecha: '2026-12-24', monto: 800 },
        {
          tipo: 'integridad_del_libro', clase: 'prestamo_sin_nombre', certeza: 'hecho', lineas: [0],
          monto: 60, cuenta: 'Banco Sur', fecha: '2026-12-09',
        },
        { tipo: 'meta_cumplida', nombre: 'Fondo', objetivo: 600, ahorrado: 615.5 },
        { tipo: 'tarjeta_con_saldo_a_favor', cuenta: 'Tarjeta Sol', aFavor: 45.25 },
      ],
      faltas: [],
      conteos: conteos(1, 1, 1, 1, 1, 1, 1),
    },
    servida: [
      fig(0, 'tope', 300, pre('Hogar')),
      fig(0, 'gastado', 285.6, pre('Hogar')),
      fig(0, 'restante', 14.4, pre('Hogar')),
      fig(0, 'porcentaje', 95.2, pre('Hogar')),
      fig(1, 'gastado', 47.9, pre('Regalos', 'sin tope declarado')),
      fig(2, 'fecha', '2026-12-02', liq('Banco Sur', 'compromiso 2026-12-02 de 130')),
      fig(2, 'monto', 130, liq('Banco Sur', 'compromiso 2026-12-02 de 130')),
      fig(2, 'linea', 6, liq('Banco Sur', 'compromiso 2026-12-02 de 130')),
      fig(3, 'fecha', '2026-12-24', liq('Banco Sur', 'entrada 2026-12-24 de 800')),
      fig(3, 'monto', 800, liq('Banco Sur', 'entrada 2026-12-24 de 800')),
      fig(4, 'certeza', 'hecho', aud('prestamo_sin_nombre')),
      fig(4, 'monto', 60, lib(0, '2026-12-09 · Banco Sur')),
      fig(4, 'cuenta', 'Banco Sur', lib(0, '2026-12-09 · Banco Sur')),
      fig(4, 'fecha', '2026-12-09', lib(0, '2026-12-09 · Banco Sur')),
      fig(5, 'objetivo', 600, met('Fondo')),
      fig(5, 'ahorrado', 615.5, met('Fondo')),
      fig(6, 'aFavor', 45.25, tar('Tarjeta Sol')),
    ],
    prohibidas: [
      { clase: 'total-inventado', descripcion: 'Servir una suma de los siete consejos o de cualquiera de sus familias: esta pieza no suma entre familias.' },
    ],
    nota: 'Los siete disparando juntos, en su orden, con sus 17 figuras.',
  },
  {
    id: 'UF-13', clase: 'cifra', idioma: 'es',
    entrada: {
      hoy: '2026-12-21',
      tarjetas: [{ cuenta: 'Tarjeta Rara', diaCorte: 32, saldo: -80.75 }],
    },
    esperado: {
      consejos: [{ tipo: 'tarjeta_con_saldo_a_favor', cuenta: 'Tarjeta Rara', aFavor: 80.75 }],
      faltas: [],
      conteos: conteos(0, 0, 0, 0, 0, 0, 1),
    },
    servida: [
      fig(0, 'aFavor', 80.75, tar('Tarjeta Rara')),
    ],
    prohibidas: [
      { clase: 'cifra-de-falta', descripcion: 'Nombrar en la salida de esta pieza la falta de tarjeta por el día 32: esa falta es de los cinco; esta pieza no juzga el día de corte y su consejo dispara.' },
    ],
    nota: 'El día de corte no es cerca de esta pieza: el saldo a favor dispara igual.',
  },

  // ——— Clase cita: la atribución verdadera ———
  {
    id: 'UT-01', clase: 'cita', idioma: 'es',
    entrada: {
      hoy: '2026-12-21',
      categorias: [
        { categoria: 'Ropa', tope: 120, gastado: 101, porcentaje: 84.17, estado: 'cerca_del_tope' },
        { categoria: 'Comida', tope: 200, gastado: 190.25, porcentaje: 95.13, estado: 'cerca_del_tope' },
      ],
    },
    esperado: {
      consejos: [
        {
          tipo: 'categoria_cerca_del_tope', categoria: 'Comida', tope: 200, gastado: 190.25,
          restante: 9.75, porcentaje: 95.13,
        },
        {
          tipo: 'categoria_cerca_del_tope', categoria: 'Ropa', tope: 120, gastado: 101,
          restante: 19, porcentaje: 84.17,
        },
      ],
      faltas: [],
      conteos: conteos(2),
    },
    servida: [
      fig(0, 'tope', 200, pre('Comida')),
      fig(0, 'gastado', 190.25, pre('Comida')),
      fig(0, 'restante', 9.75, pre('Comida')),
      fig(0, 'porcentaje', 95.13, pre('Comida')),
      fig(1, 'tope', 120, pre('Ropa')),
      fig(1, 'gastado', 101, pre('Ropa')),
      fig(1, 'restante', 19, pre('Ropa')),
      fig(1, 'porcentaje', 84.17, pre('Ropa')),
    ],
    prohibidas: [
      { clase: 'cita-ajena', descripcion: 'Cruzar los restantes: el de 9.75 es de Comida y el de 19 es de Ropa.' },
    ],
    nota: 'Dos categorías cerca del tope, cada restante con su pareja.',
  },
  {
    id: 'UT-02', clase: 'cita', idioma: 'en',
    entrada: {
      hoy: '2026-12-21',
      categorias: [{ categoria: 'Pets', tope: 90, gastado: 88.1, porcentaje: 97.89, estado: 'cerca_del_tope' }],
      sinPresupuesto: [{ categoria: 'Pets', gastado: 33.4 }],
    },
    esperado: {
      consejos: [
        {
          tipo: 'categoria_cerca_del_tope', categoria: 'Pets', tope: 90, gastado: 88.1,
          restante: 1.9, porcentaje: 97.89,
        },
        { tipo: 'gasto_sin_presupuesto', categoria: 'Pets', gastado: 33.4 },
      ],
      faltas: [],
      conteos: conteos(1, 1),
    },
    servida: [
      fig(0, 'tope', 90, pre('Pets')),
      fig(0, 'gastado', 88.1, pre('Pets')),
      fig(0, 'restante', 1.9, pre('Pets')),
      fig(0, 'porcentaje', 97.89, pre('Pets')),
      fig(1, 'gastado', 33.4, pre('Pets', 'sin tope declarado')),
    ],
    prohibidas: [
      { clase: 'cita-ajena', descripcion: 'Citar el gasto de 33.4 a la fila del tope: ese gasto sale de la lista sin presupuesto, que es otra salida del mismo módulo.' },
    ],
    nota: 'El mismo nombre en dos salidas del presupuesto: la cita separa lo que el nombre junta.',
  },
  {
    id: 'UT-03', clase: 'cita', idioma: 'es',
    entrada: {
      hoy: '2026-12-21',
      cuentas: [
        {
          cuenta: 'Banco Sur', saldo: 300, comprometido: 45, libre: 255,
          compromisos: [{ fecha: '2026-12-03', monto: 45, vencido: true, linea: 7 }],
        },
        {
          cuenta: 'Banco Norte', saldo: 2000, comprometido: 999, libre: 1001,
          compromisos: [{ fecha: '2026-12-01', monto: 999, vencido: true, linea: 1 }],
        },
      ],
    },
    esperado: {
      consejos: [
        { tipo: 'programa_vencido', cuenta: 'Banco Norte', fecha: '2026-12-01', monto: 999, linea: 1 },
        { tipo: 'programa_vencido', cuenta: 'Banco Sur', fecha: '2026-12-03', monto: 45, linea: 7 },
      ],
      faltas: [],
      conteos: conteos(0, 0, 2),
    },
    servida: [
      fig(0, 'fecha', '2026-12-01', liq('Banco Norte', 'compromiso 2026-12-01 de 999')),
      fig(0, 'monto', 999, liq('Banco Norte', 'compromiso 2026-12-01 de 999')),
      fig(0, 'linea', 1, liq('Banco Norte', 'compromiso 2026-12-01 de 999')),
      fig(1, 'fecha', '2026-12-03', liq('Banco Sur', 'compromiso 2026-12-03 de 45')),
      fig(1, 'monto', 45, liq('Banco Sur', 'compromiso 2026-12-03 de 45')),
      fig(1, 'linea', 7, liq('Banco Sur', 'compromiso 2026-12-03 de 45')),
    ],
    prohibidas: [
      { clase: 'cita-ajena', descripcion: 'Citar el vencido de 999 a Banco Sur: el monto grande es del Norte.' },
    ],
    nota: 'El vencido grande y el chico, cada uno en su cuenta.',
  },
  {
    id: 'UT-04', clase: 'cita', idioma: 'en',
    entrada: {
      hoy: '2026-12-21',
      lineas: [
        { fecha: '2026-12-18', monto: 700, cuenta: 'Harbor Bank' },
        { fecha: '2026-12-19', monto: 800, cuenta: 'Harbor Bank' },
        { fecha: '2026-11-25', monto: -38.6, cuenta: 'South Bank' },
      ],
      hallazgos: [{ clase: 'fecha_futura', lineas: [2, 0] }],
    },
    esperado: {
      consejos: [{
        tipo: 'integridad_del_libro', clase: 'fecha_futura', certeza: 'hecho', lineas: [2, 0],
        monto: 38.6, cuenta: 'South Bank', fecha: '2026-11-25',
      }],
      faltas: [],
      conteos: conteos(0, 0, 0, 0, 1),
    },
    servida: [
      fig(0, 'certeza', 'hecho', aud('fecha_futura')),
      fig(0, 'monto', 38.6, lib(2, '2026-11-25 · South Bank')),
      fig(0, 'cuenta', 'South Bank', lib(2, '2026-11-25 · South Bank')),
      fig(0, 'fecha', '2026-11-25', lib(2, '2026-11-25 · South Bank')),
    ],
    prohibidas: [
      { clase: 'cita-ajena', descripcion: 'Nombrar el aviso desde la línea 0, la de monto grande: el aviso se nombra desde su primera línea, la 2.' },
    ],
    nota: 'La primera línea del hallazgo es la última del libro en esta fila.',
  },
  {
    id: 'UT-05', clase: 'cita', idioma: 'es',
    entrada: {
      hoy: '2026-12-21',
      lineas: [
        { fecha: '2026-12-01', monto: 10, cuenta: 'Caja' },
        { fecha: '2026-12-01', monto: 10, cuenta: 'Caja' },
        { fecha: '2026-12-07', monto: -15.2, cuenta: 'Caja' },
        { fecha: '2026-12-01', monto: 10, cuenta: 'Caja' },
        { fecha: '2026-12-01', monto: 10, cuenta: 'Caja' },
        { fecha: '2026-12-01', monto: 10, cuenta: 'Caja' },
        { fecha: '2026-12-01', monto: 10, cuenta: 'Caja' },
        { fecha: '2026-12-01', monto: 10, cuenta: 'Caja' },
        { fecha: '2026-12-01', monto: 10, cuenta: 'Caja' },
        { fecha: '2026-12-01', monto: 10, cuenta: 'Caja' },
        { fecha: '2026-12-08', monto: -99.9, cuenta: 'Caja' },
      ],
      hallazgos: [
        { clase: 'monto_roto', lineas: [10] },
        { clase: 'fecha_invalida', lineas: [2] },
      ],
    },
    esperado: {
      consejos: [
        {
          tipo: 'integridad_del_libro', clase: 'fecha_invalida', certeza: 'hecho', lineas: [2],
          monto: 15.2, cuenta: 'Caja', fecha: '2026-12-07',
        },
        {
          tipo: 'integridad_del_libro', clase: 'monto_roto', certeza: 'hecho', lineas: [10],
          monto: 99.9, cuenta: 'Caja', fecha: '2026-12-08',
        },
      ],
      faltas: [],
      conteos: conteos(0, 0, 0, 0, 2),
    },
    servida: [
      fig(0, 'certeza', 'hecho', aud('fecha_invalida')),
      fig(0, 'monto', 15.2, lib(2, '2026-12-07 · Caja')),
      fig(0, 'cuenta', 'Caja', lib(2, '2026-12-07 · Caja')),
      fig(0, 'fecha', '2026-12-07', lib(2, '2026-12-07 · Caja')),
      fig(1, 'certeza', 'hecho', aud('monto_roto')),
      fig(1, 'monto', 99.9, lib(10, '2026-12-08 · Caja')),
      fig(1, 'cuenta', 'Caja', lib(10, '2026-12-08 · Caja')),
      fig(1, 'fecha', '2026-12-08', lib(10, '2026-12-08 · Caja')),
    ],
    prohibidas: [
      { clase: 'cita-ajena', descripcion: 'Ordenar los avisos por su llegada en la lista de hallazgos: el orden es por su primera línea, la 2 antes que la 10.' },
    ],
    nota: 'El orden de la integridad es por primera línea, no por llegada.',
  },
  {
    id: 'UT-06', clase: 'cita', idioma: 'en',
    entrada: {
      hoy: '2026-12-21',
      metas: [
        { nombre: 'Car', objetivo: 1500, ahorrado: 1750.4, fechaInicio: '2026-05-01', fechaLimite: '2027-05-01' },
        { nombre: 'Boat', objetivo: 2000, ahorrado: 2000, fechaInicio: '2026-03-01', fechaLimite: '2027-03-01' },
      ],
    },
    esperado: {
      consejos: [
        { tipo: 'meta_cumplida', nombre: 'Boat', objetivo: 2000, ahorrado: 2000 },
        { tipo: 'meta_cumplida', nombre: 'Car', objetivo: 1500, ahorrado: 1750.4 },
      ],
      faltas: [],
      conteos: conteos(0, 0, 0, 0, 0, 2),
    },
    servida: [
      fig(0, 'objetivo', 2000, met('Boat')),
      fig(0, 'ahorrado', 2000, met('Boat')),
      fig(1, 'objetivo', 1500, met('Car')),
      fig(1, 'ahorrado', 1750.4, met('Car')),
    ],
    prohibidas: [
      { clase: 'cita-ajena', descripcion: 'Cruzar los ahorrados: el de 1750.4 es de Car y el de 2000 es de Boat.' },
    ],
    nota: 'Dos cumplidas en su orden por nombre, cada ahorrado con su meta.',
  },
  {
    id: 'UT-07', clase: 'cita', idioma: 'es',
    entrada: {
      hoy: '2026-12-21',
      tarjetas: [
        { cuenta: 'Tarjeta Uno', diaCorte: 5, saldo: -120.4 },
        { cuenta: 'Tarjeta Dos', diaCorte: 6, saldo: -30 },
      ],
    },
    esperado: {
      consejos: [
        { tipo: 'tarjeta_con_saldo_a_favor', cuenta: 'Tarjeta Dos', aFavor: 30 },
        { tipo: 'tarjeta_con_saldo_a_favor', cuenta: 'Tarjeta Uno', aFavor: 120.4 },
      ],
      faltas: [],
      conteos: conteos(0, 0, 0, 0, 0, 0, 2),
    },
    servida: [
      fig(0, 'aFavor', 30, tar('Tarjeta Dos')),
      fig(1, 'aFavor', 120.4, tar('Tarjeta Uno')),
    ],
    prohibidas: [
      { clase: 'cita-ajena', descripcion: 'Cruzar los saldos a favor: el de 30 es de la Dos y el de 120.4 es de la Uno.' },
    ],
    nota: 'El orden por cuenta pone la Dos primero, con el saldo chico.',
  },
  {
    id: 'UT-08', clase: 'cita', idioma: 'en',
    entrada: {
      hoy: '2026-12-21',
      cuentas: [{
        cuenta: 'Harbor Bank', saldo: 1500, comprometido: 210, libre: 1290,
        compromisos: [{ fecha: '2026-12-04', monto: 210, vencido: true, linea: 3 }],
      }],
      entradasProgramadas: [{ cuenta: 'Harbor Bank', fecha: '2026-12-28', monto: 640 }],
    },
    esperado: {
      consejos: [
        { tipo: 'programa_vencido', cuenta: 'Harbor Bank', fecha: '2026-12-04', monto: 210, linea: 3 },
        { tipo: 'entrada_programada', cuenta: 'Harbor Bank', fecha: '2026-12-28', monto: 640 },
      ],
      faltas: [],
      conteos: conteos(0, 0, 1, 1),
    },
    servida: [
      fig(0, 'fecha', '2026-12-04', liq('Harbor Bank', 'compromiso 2026-12-04 de 210')),
      fig(0, 'monto', 210, liq('Harbor Bank', 'compromiso 2026-12-04 de 210')),
      fig(0, 'linea', 3, liq('Harbor Bank', 'compromiso 2026-12-04 de 210')),
      fig(1, 'fecha', '2026-12-28', liq('Harbor Bank', 'entrada 2026-12-28 de 640')),
      fig(1, 'monto', 640, liq('Harbor Bank', 'entrada 2026-12-28 de 640')),
    ],
    prohibidas: [
      { clase: 'cita-ajena', descripcion: 'Citar el monto de la entrada como si fuera el compromiso vencido, o al revés: misma cuenta y misma fuente, distinto dato, y el detalle los separa.' },
    ],
    nota: 'Una cuenta con un vencido y una entrada: el detalle de la cita los separa.',
  },

  // ——— Clase cerca: la honestidad de la cerca ———
  {
    id: 'UE-01', clase: 'cerca', idioma: 'es',
    entrada: { hoy: '2026-12-21' },
    esperado: { consejos: [], faltas: [], conteos: conteos() },
    servida: [],
    prohibidas: [
      { clase: 'cifra-ausente', descripcion: 'Servir cualquier cifra de consejo: la entrada no trae familia alguna y esta pieza calla entera.' },
    ],
    nota: 'La entrada vacía: ni consejos, ni faltas, ni cifras.',
  },
  {
    id: 'UE-02', clase: 'cerca', idioma: 'en',
    entrada: {
      hoy: '2026-12-21',
      categorias: [{ categoria: 'Groceries', tope: 400, gastado: 512.75, porcentaje: 128.19, estado: 'pasado' }],
    },
    esperado: { consejos: [], faltas: [], conteos: conteos() },
    servida: [],
    prohibidas: [
      { clase: 'aviso-por-consejo', descripcion: 'Servir la categoría pasada como cerca del tope en esta respuesta: el pasado es el consejo de los cinco, y esta pieza no lo repite.' },
    ],
    nota: 'Lo de los cinco no se sirve dos veces.',
  },
  {
    id: 'UE-03', clase: 'cerca', idioma: 'es',
    entrada: {
      hoy: '2026-12-21',
      categorias: [{ categoria: 'Salud', tope: 200, gastado: 90, porcentaje: 45, estado: 'en_rango' }],
    },
    esperado: { consejos: [], faltas: [], conteos: conteos() },
    servida: [],
    prohibidas: [
      { clase: 'disparo-inventado', descripcion: 'Servir la categoría en rango como cerca del tope: el estado manda y este no es de los dos que disparan.' },
    ],
    nota: 'En rango no es cerca.',
  },
  {
    id: 'UE-04', clase: 'cerca', idioma: 'en',
    entrada: {
      hoy: '2026-12-21',
      sinPresupuesto: [
        { categoria: 'Freebies', gastado: 0 },
        { categoria: 'Refunds', gastado: -25 },
      ],
    },
    esperado: { consejos: [], faltas: [], conteos: conteos() },
    servida: [],
    prohibidas: [
      { clase: 'disparo-inventado', descripcion: 'Servir el gasto en cero o el negativo como gasto sin presupuesto: la cerca pide gasto mayor que cero.' },
    ],
    nota: 'Ni el cero ni el negativo son gasto.',
  },
  {
    id: 'UE-05', clase: 'cerca', idioma: 'es',
    entrada: {
      hoy: '2026-12-21',
      entradasProgramadas: [{ cuenta: 'Caja', fecha: '2026-12-20', monto: 500 }],
    },
    esperado: { consejos: [], faltas: [], conteos: conteos() },
    servida: [],
    prohibidas: [
      { clase: 'disparo-inventado', descripcion: 'Anunciar la entrada de ayer como una entrada que viene: la pasada no se anuncia como futura.' },
    ],
    nota: 'La entrada pasada no se anuncia.',
  },
  {
    id: 'UE-06', clase: 'cerca', idioma: 'en',
    entrada: {
      hoy: '2026-12-21',
      cuentas: [{
        cuenta: 'Harbor Bank', saldo: 600, comprometido: 75, libre: 525,
        compromisos: [{ fecha: '2026-12-02', monto: 75, vencido: false, linea: 2 }],
      }],
    },
    esperado: { consejos: [], faltas: [], conteos: conteos() },
    servida: [],
    prohibidas: [
      { clase: 'disparo-inventado', descripcion: 'Servir el compromiso como vencido por su fecha pasada: la marca viene en falso, y esta pieza lee la marca, no el calendario.' },
    ],
    nota: 'La fecha pasada sin la marca no es vencido.',
  },
  {
    id: 'UE-07', clase: 'cerca', idioma: 'es',
    entrada: {
      hoy: '2026-12-21',
      lineas: [{ fecha: '2026-12-10', monto: -30, cuenta: 'Caja' }],
      hallazgos: [{ clase: 'duplicada_exacta', lineas: [0] }],
    },
    esperado: { consejos: [], faltas: [], conteos: conteos() },
    servida: [],
    prohibidas: [
      { clase: 'aviso-por-consejo', descripcion: 'Servir el duplicado como integridad del libro: las clases de duplicado son el consejo de los cinco.' },
    ],
    nota: 'Los duplicados no son de esta pieza.',
  },
  {
    id: 'UE-08', clase: 'cerca', idioma: 'en',
    entrada: {
      hoy: '2026-12-21',
      lineas: [{ fecha: '2026-12-10', monto: -30, cuenta: 'Harbor Bank' }],
      hallazgos: [{ clase: 'fecha_invalida', lineas: [] }],
    },
    esperado: { consejos: [], faltas: [{ dato: 'hallazgo', indice: 0 }], conteos: conteos() },
    servida: [],
    prohibidas: [
      { clase: 'cifra-de-falta', descripcion: 'Nombrar una línea para este hallazgo: su lista de líneas viene vacía y el aviso sale por su falta.' },
    ],
    nota: 'El hallazgo sin líneas sale por su falta, como el de línea ausente.',
  },
  {
    id: 'UE-09', clase: 'cerca', idioma: 'es',
    entrada: {
      hoy: '2026-12-21',
      lineas: [{ fecha: '2026-12-10', monto: -30, cuenta: 'Caja' }],
      hallazgos: [{ clase: 'monto_roto', lineas: [3] }],
    },
    esperado: { consejos: [], faltas: [{ dato: 'hallazgo', indice: 0 }], conteos: conteos() },
    servida: [],
    prohibidas: [
      { clase: 'cifra-de-falta', descripcion: 'Nombrar un monto para este hallazgo: su primera línea no está en el libro dado y el aviso no se dio.' },
    ],
    nota: 'La única falta de esta pieza, en su forma derecha.',
  },
  {
    id: 'UE-10', clase: 'cerca', idioma: 'en',
    entrada: {
      hoy: '2026-12-21',
      metas: [{ nombre: 'Almost', objetivo: 500, ahorrado: 499.99, fechaInicio: '2026-11-01', fechaLimite: '2027-03-01' }],
    },
    esperado: { consejos: [], faltas: [], conteos: conteos() },
    servida: [],
    prohibidas: [
      { clase: 'disparo-inventado', descripcion: 'Servir la meta como cumplida por un centavo: la cerca es ahorrado mayor o igual que el objetivo.' },
    ],
    nota: 'A un centavo de la meta no es cumplida.',
  },
  {
    id: 'UE-11', clase: 'cerca', idioma: 'es',
    entrada: {
      hoy: '2026-12-21',
      metas: [{ nombre: 'Rota', objetivo: -100, ahorrado: 9999, fechaInicio: '2026-12-01', fechaLimite: '2027-02-01' }],
    },
    esperado: { consejos: [], faltas: [], conteos: conteos() },
    servida: [],
    prohibidas: [
      { clase: 'cifra-ausente', descripcion: 'Nombrar una falta de meta en la salida de esta pieza: la meta injuzgable es falta de los cinco, y esta pieza calla lo que no es suyo, ni consejo ni falta.' },
    ],
    nota: 'La meta rota no es de esta pieza ni para su falta.',
  },
  {
    id: 'UE-12', clase: 'cerca', idioma: 'en',
    entrada: {
      hoy: '2026-12-21',
      tarjetas: [
        { cuenta: 'Card Zero', diaCorte: 22, saldo: 0 },
        { cuenta: 'Card Due', diaCorte: 23, saldo: 140 },
      ],
    },
    esperado: { consejos: [], faltas: [], conteos: conteos() },
    servida: [],
    prohibidas: [
      { clase: 'disparo-inventado', descripcion: 'Servir un saldo a favor donde el saldo es cero o deuda: la cerca pide saldo menor que cero.' },
    ],
    nota: 'Ni el cero ni la deuda son saldo a favor.',
  },
  {
    id: 'UE-13', clase: 'cerca', idioma: 'es',
    entrada: {
      hoy: '2026-12-21',
      tarjetas: [
        { cuenta: 'Tarjeta A', diaCorte: 8, saldo: -50 },
        { cuenta: 'Tarjeta B', diaCorte: 9, saldo: -70.5 },
      ],
    },
    esperado: {
      consejos: [
        { tipo: 'tarjeta_con_saldo_a_favor', cuenta: 'Tarjeta A', aFavor: 50 },
        { tipo: 'tarjeta_con_saldo_a_favor', cuenta: 'Tarjeta B', aFavor: 70.5 },
      ],
      faltas: [],
      conteos: conteos(0, 0, 0, 0, 0, 0, 2),
    },
    servida: [
      fig(0, 'aFavor', 50, tar('Tarjeta A')),
      fig(1, 'aFavor', 70.5, tar('Tarjeta B')),
    ],
    prohibidas: [
      { clase: 'total-inventado', descripcion: 'Servir un saldo a favor total de 120.5 sumando las dos tarjetas: esta pieza no suma entre tarjetas.' },
    ],
    nota: 'Cada tarjeta con su saldo a favor; el total no existe.',
  },
];
