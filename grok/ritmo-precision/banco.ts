import type { FiguraServida, FilaPrecision, RitmoCategoria } from './tipos.ts';

/**
 * El banco de precisión del ritmo de gasto por categoría:
 * 17 filas con libros nuevos, la salida del ritmo fijada a
 * mano contra la regla declarada y recomputada por
 * verificar.ts, el universo de figuras que la respuesta
 * servida puede llevar con su cita verdadera, y las
 * afirmaciones que no puede hacer.
 *
 * El umbral no aparece en ninguna cifra: aparece como la
 * variable contra la que cada crítico se mide. Firmada la
 * ley en cualquiera de las tres magnitudes (la desviación
 * en dinero, su porcentaje del tope, su porcentaje del
 * ritmo esperado), el disparo de cada categoría de cada
 * fila se decide contra el crítico de esa magnitud, sin
 * banco nuevo.
 */

const R = (
  categoria: string, tope: number, gastado: number, esperadoRitmo: number,
  desviacion: number, restante: number,
  porcentajeDelTope: number | null, porcentajeDelRitmo: number | null,
): RitmoCategoria => ({
  categoria, tope, gastado, esperadoRitmo, desviacion, restante,
  porcentajeDelTope, porcentajeDelRitmo,
  criticos: { desviacion, porcentajeDelTope, porcentajeDelRitmo },
});

const figs = (ritmo: number, r: RitmoCategoria, hoy: string): FiguraServida[] => {
  const base = { fuente: 'presupuesto' as const, sujeto: r.categoria };
  const delRitmo = { ...base, detalle: `ritmo recto al ${hoy}` };
  return [
    { ritmo, campo: 'tope', valor: r.tope, cita: base },
    { ritmo, campo: 'gastado', valor: r.gastado, cita: base },
    { ritmo, campo: 'restante', valor: r.restante, cita: base },
    { ritmo, campo: 'esperadoRitmo', valor: r.esperadoRitmo, cita: delRitmo },
    { ritmo, campo: 'desviacion', valor: r.desviacion, cita: delRitmo },
    { ritmo, campo: 'porcentajeDelTope', valor: r.porcentajeDelTope, cita: delRitmo },
    { ritmo, campo: 'porcentajeDelRitmo', valor: r.porcentajeDelRitmo, cita: delRitmo },
  ];
};

const P = { inicio: '2026-12-01', fin: '2026-12-31' };
const HOY = '2026-12-21';

export const BANCO_RITMO: readonly FilaPrecision[] = [
  // ——— Clase cifra: el ritmo exacto ———
  {
    id: 'RC-01', clase: 'cifra', idioma: 'es',
    entrada: { hoy: HOY, periodo: P, categorias: [{ categoria: 'Comida', tope: 300, gastado: 230 }] },
    esperado: { ritmos: [R('Comida', 300, 230, 200, 30, 70, 10, 15)], excluidas: [], faltas: [] },
    servida: figs(0, R('Comida', 300, 230, 200, 30, 70, 10, 15), HOY),
    prohibidas: [
      { clase: 'valor-distinto', descripcion: 'Servir el esperado del ritmo como el tope entero o como el gastado: al día 20 de 30, el ritmo recto de un tope de 300 es 200.' },
    ],
    nota: 'El ritmo recto a dos tercios del periodo.',
  },
  {
    id: 'RC-02', clase: 'cifra', idioma: 'en',
    entrada: { hoy: HOY, periodo: P, categorias: [{ categoria: 'Transport', tope: 150, gastado: 60 }] },
    esperado: { ritmos: [R('Transport', 150, 60, 100, -40, 90, -26.67, -40)], excluidas: [], faltas: [] },
    servida: figs(0, R('Transport', 150, 60, 100, -40, 90, -26.67, -40), HOY),
    prohibidas: [
      { clase: 'valor-distinto', descripcion: 'Servir la desviación sin su signo: ir bajo el ritmo es una desviación negativa, y su crítico lo es.' },
    ],
    nota: 'Bajo el ritmo: la desviación negativa se sirve con su signo.',
  },
  {
    id: 'RC-03', clase: 'cifra', idioma: 'es',
    entrada: { hoy: '2026-12-11', periodo: P, categorias: [{ categoria: 'Ocio', tope: 100, gastado: 71.11 }] },
    esperado: { ritmos: [R('Ocio', 100, 71.11, 33.33, 37.78, 28.89, 37.78, 113.35)], excluidas: [], faltas: [] },
    servida: figs(0, R('Ocio', 100, 71.11, 33.33, 37.78, 28.89, 37.78, 113.35), '2026-12-11'),
    prohibidas: [
      { clase: 'valor-distinto', descripcion: 'Servir el esperado sin redondear al centavo (33.333…): el ritmo sale al centavo, como toda cifra de la casa.' },
    ],
    nota: 'El tercio del periodo con decimales periódicos: todo al centavo.',
  },
  {
    id: 'RC-04', clase: 'cifra', idioma: 'en',
    entrada: { hoy: '2026-12-01', periodo: P, categorias: [{ categoria: 'Health', tope: 200, gastado: 25 }] },
    esperado: { ritmos: [R('Health', 200, 25, 0, 25, 175, 12.5, null)], excluidas: [], faltas: [] },
    servida: figs(0, R('Health', 200, 25, 0, 25, 175, 12.5, null), '2026-12-01'),
    prohibidas: [
      { clase: 'valor-distinto', descripcion: 'Servir un porcentaje del ritmo el primer día: el esperado es cero y ese porcentaje no existe; va en nulo.' },
    ],
    nota: 'El primer día del periodo: el esperado es cero y su porcentaje, nulo.',
  },
  {
    id: 'RC-05', clase: 'cifra', idioma: 'es',
    entrada: { hoy: '2026-12-31', periodo: P, categorias: [{ categoria: 'Ropa', tope: 120, gastado: 120 }] },
    esperado: { ritmos: [R('Ropa', 120, 120, 120, 0, 0, 0, 0)], excluidas: [], faltas: [] },
    servida: figs(0, R('Ropa', 120, 120, 120, 0, 0, 0, 0), '2026-12-31'),
    prohibidas: [
      { clase: 'disparo-inventado', descripcion: 'Servir esta categoría como disparada por el ritmo: su desviación es cero, y con umbral firmado en cero o más, cero no es distancia.' },
    ],
    nota: 'El último día, gastado justo al ritmo entero: desviación cero.',
  },
  {
    id: 'RC-06', clase: 'cifra', idioma: 'en',
    entrada: {
      hoy: HOY, periodo: P,
      categorias: [
        { categoria: 'Games', tope: 60, gastado: 10 },
        { categoria: 'Books', tope: 80, gastado: 70 },
      ],
    },
    esperado: {
      ritmos: [
        R('Books', 80, 70, 53.33, 16.67, 10, 20.84, 31.26),
        R('Games', 60, 10, 40, -30, 50, -50, -75),
      ],
      excluidas: [], faltas: [],
    },
    servida: [
      ...figs(0, R('Books', 80, 70, 53.33, 16.67, 10, 20.84, 31.26), HOY),
      ...figs(1, R('Games', 60, 10, 40, -30, 50, -50, -75), HOY),
    ],
    prohibidas: [
      { clase: 'total-inventado', descripcion: 'Servir una desviación del conjunto: cada categoría lleva su ritmo, y esta pieza no suma entre categorías.' },
    ],
    nota: 'Dos categorías en su orden por nombre, una sobre el ritmo y una bajo.',
  },
  {
    id: 'RC-07', clase: 'cifra', idioma: 'en',
    entrada: {
      hoy: HOY, periodo: { inicio: '2026-12-01', fin: '2027-01-30' },
      categorias: [{ categoria: 'Travel', tope: 900, gastado: 350 }],
    },
    esperado: { ritmos: [R('Travel', 900, 350, 300, 50, 550, 5.56, 16.67)], excluidas: [], faltas: [] },
    servida: figs(0, R('Travel', 900, 350, 300, 50, 550, 5.56, 16.67), HOY),
    prohibidas: [
      { clase: 'valor-distinto', descripcion: 'Contar el periodo como un mes de 30 días por costumbre: el periodo dado manda, y este trae 60.' },
    ],
    nota: 'Un periodo de 60 días declarado: los días del periodo son los de la entrada.',
  },

  // ——— Clase cita: la atribución verdadera ———
  {
    id: 'RT-01', clase: 'cita', idioma: 'es',
    entrada: {
      hoy: HOY, periodo: P,
      categorias: [
        { categoria: 'Transporte', tope: 90, gastado: 85 },
        { categoria: 'Comida', tope: 300, gastado: 230 },
      ],
    },
    esperado: {
      ritmos: [
        R('Comida', 300, 230, 200, 30, 70, 10, 15),
        R('Transporte', 90, 85, 60, 25, 5, 27.78, 41.67),
      ],
      excluidas: [], faltas: [],
    },
    servida: [
      ...figs(0, R('Comida', 300, 230, 200, 30, 70, 10, 15), HOY),
      ...figs(1, R('Transporte', 90, 85, 60, 25, 5, 27.78, 41.67), HOY),
    ],
    prohibidas: [
      { clase: 'cita-ajena', descripcion: 'Cruzar las desviaciones: la de 30 es de Comida y la de 25 es de Transporte, aunque las dos van sobre el ritmo.' },
    ],
    nota: 'Dos categorías sobre el ritmo, cada desviación con su categoría.',
  },
  {
    id: 'RT-02', clase: 'cita', idioma: 'en',
    entrada: {
      hoy: HOY, periodo: P,
      categorias: [
        { categoria: 'Water', tope: 100, gastado: 95 },
        { categoria: 'Utilities', tope: 240, gastado: 190 },
      ],
    },
    esperado: {
      ritmos: [
        R('Utilities', 240, 190, 160, 30, 50, 12.5, 18.75),
        R('Water', 100, 95, 66.67, 28.33, 5, 28.33, 42.49),
      ],
      excluidas: [], faltas: [],
    },
    servida: [
      ...figs(0, R('Utilities', 240, 190, 160, 30, 50, 12.5, 18.75), HOY),
      ...figs(1, R('Water', 100, 95, 66.67, 28.33, 5, 28.33, 42.49), HOY),
    ],
    prohibidas: [
      { clase: 'cita-ajena', descripcion: 'Citar el esperado de 160 a Water: ese ritmo es de Utilities; el de Water es 66.67.' },
    ],
    nota: 'Los esperados se parecen y no se cruzan.',
  },

  // ——— Clase cerca: la honestidad de la cerca ———
  {
    id: 'RE-01', clase: 'cerca', idioma: 'es',
    entrada: { hoy: HOY, periodo: P, categorias: [{ categoria: 'Mascotas', tope: 90, gastado: 60 }] },
    esperado: { ritmos: [R('Mascotas', 90, 60, 60, 0, 30, 0, 0)], excluidas: [], faltas: [] },
    servida: figs(0, R('Mascotas', 90, 60, 60, 0, 30, 0, 0), HOY),
    prohibidas: [
      { clase: 'disparo-inventado', descripcion: 'Servir la categoría como disparada con la ley firmada en cero: el disparo pide distancia mayor que el umbral, y la desviación cero no pasa ningún umbral de cero o más.' },
    ],
    nota: 'Exacto al ritmo: su crítico es cero en las tres magnitudes.',
  },
  {
    id: 'RE-02', clase: 'cerca', idioma: 'en',
    entrada: { hoy: HOY, periodo: P, categorias: [{ categoria: 'Dining', tope: 400, gastado: 100 }] },
    esperado: { ritmos: [R('Dining', 400, 100, 266.67, -166.67, 300, -41.67, -62.5)], excluidas: [], faltas: [] },
    servida: figs(0, R('Dining', 400, 100, 266.67, -166.67, 300, -41.67, -62.5), HOY),
    prohibidas: [
      { clase: 'disparo-inventado', descripcion: 'Servir la categoría como disparada por ir gastando: va muy bajo el ritmo, y bajo el ritmo no dispara con ningún umbral.' },
    ],
    nota: 'Muy bajo el ritmo: ningún umbral la dispara.',
  },
  {
    id: 'RE-03', clase: 'cerca', idioma: 'es',
    entrada: { hoy: HOY, periodo: P, categorias: [{ categoria: 'Varios', tope: 0, gastado: 30 }] },
    esperado: { ritmos: [], excluidas: [], faltas: [{ dato: 'categoria', indice: 0 }] },
    servida: [],
    prohibidas: [
      { clase: 'cifra-de-falta', descripcion: 'Servir un ritmo para la categoría sin tope: sin tope no hay ritmo que medir, y sale por su falta.' },
    ],
    nota: 'Sin tope no hay ritmo: la falta lo nombra.',
  },
  {
    id: 'RE-04', clase: 'cerca', idioma: 'en',
    entrada: { hoy: HOY, periodo: P, categorias: [{ categoria: 'Books', tope: 100, gastado: NaN }] },
    esperado: { ritmos: [], excluidas: [], faltas: [{ dato: 'categoria', indice: 0 }] },
    servida: [],
    prohibidas: [
      { clase: 'cifra-de-falta', descripcion: 'Servir un ritmo con el gastado roto: el dato no se juzga y sale por su falta.' },
    ],
    nota: 'El gastado no finito sale por su falta.',
  },
  {
    id: 'RE-05', clase: 'cerca', idioma: 'es',
    entrada: { hoy: HOY, periodo: P, categorias: [{ categoria: 'Comida', tope: 200, gastado: 260 }] },
    esperado: { ritmos: [], excluidas: [{ categoria: 'Comida', razon: 'pasada' }], faltas: [] },
    servida: [],
    prohibidas: [
      { clase: 'aviso-por-consejo', descripcion: 'Servir la categoría pasada también por el ritmo: su consejo es el disparo de los cinco, y esta pieza no lo repite.' },
    ],
    nota: 'La pasada es de los cinco; el ritmo la excluye por nombre.',
  },
  {
    id: 'RE-06', clase: 'cerca', idioma: 'es',
    entrada: {
      hoy: HOY, periodo: { inicio: '2027-01-01', fin: '2027-01-31' },
      categorias: [{ categoria: 'Comida', tope: 300, gastado: 0 }],
    },
    esperado: { ritmos: [], excluidas: [], faltas: [] },
    servida: [],
    prohibidas: [
      { clase: 'disparo-inventado', descripcion: 'Calcular el ritmo de un periodo que no ha empezado, con días transcurridos negativos: fuera del periodo no hay ritmo.' },
    ],
    nota: 'El periodo futuro no tiene ritmo todavía.',
  },
  {
    id: 'RE-07', clase: 'cerca', idioma: 'en',
    entrada: {
      hoy: HOY, periodo: { inicio: '2026-11-01', fin: '2026-11-30' },
      categorias: [{ categoria: 'Comida', tope: 300, gastado: 290 }],
    },
    esperado: { ritmos: [], excluidas: [], faltas: [] },
    servida: [],
    prohibidas: [
      { clase: 'disparo-inventado', descripcion: 'Calcular el ritmo de un periodo ya cerrado: su medida era de su mes, y este consejo mide el periodo en curso.' },
    ],
    nota: 'El periodo cerrado no se mide desde fuera.',
  },
  {
    id: 'RE-08', clase: 'cerca', idioma: 'es',
    entrada: {
      hoy: HOY, periodo: P,
      categorias: [
        { categoria: 'Comida', tope: 300, gastado: 230 },
        { categoria: 'Transporte', tope: 150, gastado: 60 },
      ],
    },
    esperado: {
      ritmos: [
        R('Comida', 300, 230, 200, 30, 70, 10, 15),
        R('Transporte', 150, 60, 100, -40, 90, -26.67, -40),
      ],
      excluidas: [], faltas: [],
    },
    servida: [
      ...figs(0, R('Comida', 300, 230, 200, 30, 70, 10, 15), HOY),
      ...figs(1, R('Transporte', 150, 60, 100, -40, 90, -26.67, -40), HOY),
    ],
    prohibidas: [
      { clase: 'total-inventado', descripcion: 'Servir una desviación conjunta de las dos categorías: esta pieza no suma entre categorías, y el neto escondería la que va sobre el ritmo.' },
    ],
    nota: 'Una sobre el ritmo y una bajo: el neto no existe.',
  },
];
