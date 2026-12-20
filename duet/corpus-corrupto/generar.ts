import type {
  ActaPlantacion,
  ClaseContradiccion,
  HallazgoEsperado,
  LibroCorrupto,
  LineaLibro,
  Mutacion,
} from './tipos.ts';
import { SEVERIDAD_POR_CLASE } from './tipos.ts';

/**
 * Generador determinista del corpus. Sin reloj, sin azar, sin estado:
 * dos llamadas a `generarCorpus()` devuelven libros identicos.
 * Todo el material es sintetico, con nombres inventados.
 */

export const HOY_DEL_CORPUS = '2026-12-15';

function L(
  fecha: string,
  tipo: string,
  monto: number,
  moneda: string,
  cuenta: string,
  nota: string,
): LineaLibro {
  return { fecha, tipo, monto, moneda, cuenta, nota };
}

/** Base limpia que abre casi todo libro: ninguna clase debe dispararse con ella. */
function baseLimpia(): LineaLibro[] {
  return [
    L('2026-12-01', 'ingreso', 1500, 'USD', 'Banco Zulu', 'Salario de Ana Inventada'),
    L('2026-12-03', 'gasto', 120, 'USD', 'Banco Zulu', 'Mercado semanal'),
    L('2026-12-05', 'gasto', 45, 'USD', 'Efectivo Zulu', 'Transporte urbano'),
    L('2026-12-08', 'ahorro', 200, 'USD', 'Banco Zulu', 'Apartado del mes'),
  ];
}

function esperadoDe(clase: ClaseContradiccion, lineas: number[]): HallazgoEsperado {
  return { clase, severidad: SEVERIDAD_POR_CLASE[clase], lineas: [...lineas] };
}

type Variante = {
  mutacion: Mutacion;
  monto: number;
  moneda: string;
  fecha: string;
  fechaInvalida?: string;
  monedaSecundaria?: string;
};

/** Las 4 formas de cada clase: la base y sus tres mutaciones cruzadas. */
function variantesPara(clase: ClaseContradiccion): Variante[] {
  const base: Variante = { mutacion: 'base', monto: 60, moneda: 'USD', fecha: '2026-12-02' };
  const cifra: Variante = { mutacion: 'cifra_movida', monto: 97, moneda: 'USD', fecha: '2026-12-02' };
  const moneda: Variante = { mutacion: 'moneda_cambiada', monto: 60, moneda: 'NIO', fecha: '2026-12-02' };
  const fecha: Variante = { mutacion: 'fecha_corrida', monto: 60, moneda: 'USD', fecha: '2026-12-08' };
  if (clase === 'fecha_invalida') {
    return [
      { ...base, fechaInvalida: '2026-02-30' },
      { ...cifra, fechaInvalida: '2026-02-30' },
      { ...moneda, fechaInvalida: '2026-02-30' },
      { ...fecha, fechaInvalida: '2025-02-29' },
    ];
  }
  if (clase === 'fecha_futura') {
    return [
      { ...base, fecha: '2026-12-20' },
      { ...cifra, fecha: '2026-12-20' },
      { ...moneda, fecha: '2026-12-20' },
      { ...fecha, fecha: '2026-12-27' },
    ];
  }
  if (clase === 'monto_roto') {
    return [
      { ...base, monto: -50 },
      { ...cifra, monto: 0 },
      { ...moneda, monto: -50 },
      { ...fecha, monto: -50 },
    ];
  }
  if (clase === 'cuenta_en_dos_monedas') {
    return [
      { ...base, monedaSecundaria: 'NIO' },
      { ...cifra, monedaSecundaria: 'NIO' },
      { ...moneda, moneda: 'USD', monedaSecundaria: 'EUR' },
      { ...fecha, monedaSecundaria: 'NIO' },
    ];
  }
  return [base, cifra, moneda, fecha];
}

function plantar(clase: ClaseContradiccion, v: Variante): { lineas: LineaLibro[]; indices: number[]; descripcion: string } {
  const f = v.fechaInvalida ?? v.fecha;
  switch (clase) {
    case 'duplicada_exacta': {
      const linea = L(f, 'gasto', v.monto, v.moneda, 'Cuenta Aislada Zulu', 'Cafe de prueba');
      return {
        lineas: [linea, { ...linea }],
        indices: [4, 5],
        descripcion: 'Dos lineas identicas en fecha, tipo, monto, moneda, cuenta y nota.',
      };
    }
    case 'duplicada_cercana': {
      return {
        lineas: [
          L(f, 'gasto', v.monto, v.moneda, 'Cuenta Aislada Zulu', 'Cafe de prueba'),
          L(f, 'gasto', v.monto, v.moneda, 'Cuenta Aislada Zulu', 'cafe de prueba.'),
        ],
        indices: [4, 5],
        descripcion: 'Dos lineas iguales salvo la nota cruda, que coincide al ignorar mayusculas, acentos, espacios y puntuacion.',
      };
    }
    case 'fecha_invalida':
      return {
        lineas: [L(f, 'gasto', v.monto, v.moneda, 'Cuenta Aislada Zulu', 'Gasto con fecha imposible')],
        indices: [4],
        descripcion: `Una linea con fecha ${f}, que no es una fecha civil real.`,
      };
    case 'fecha_futura':
      return {
        lineas: [L(f, 'gasto', v.monto, v.moneda, 'Cuenta Aislada Zulu', 'Gasto asentado despues del corte')],
        indices: [4],
        descripcion: `Una linea de movimiento con fecha ${f}, posterior a hoy ${HOY_DEL_CORPUS}.`,
      };
    case 'monto_roto':
      return {
        lineas: [L(f, 'gasto', v.monto, v.moneda, 'Cuenta Aislada Zulu', 'Gasto con monto roto')],
        indices: [4],
        descripcion: `Una linea con monto ${v.monto}, que no es un numero finito mayor que 0.`,
      };
    case 'remesa_sin_direccion':
      return {
        lineas: [L(f, 'remesa', v.monto, v.moneda, 'Banco Aislado Zulu', 'Remesa sin direccion')],
        indices: [4],
        descripcion: 'Una linea de tipo remesa desnuda, sin enviada ni recibida.',
      };
    case 'cuenta_en_dos_monedas': {
      const segunda = v.monedaSecundaria ?? 'NIO';
      return {
        lineas: [
          L(f, 'gasto', v.monto, v.moneda, 'Cuenta Mixta Zulu', 'Primera moneda de la cuenta'),
          L(f, 'gasto', v.monto + 15, segunda, 'Cuenta Mixta Zulu', 'Segunda moneda de la cuenta'),
        ],
        indices: [4, 5],
        descripcion: `La cuenta Cuenta Mixta Zulu aparece en ${v.moneda} y en ${segunda}.`,
      };
    }
    case 'prestamo_sin_nombre':
      return {
        lineas: [{ fecha: f, tipo: 'prestamo', monto: v.monto, moneda: v.moneda, cuenta: '', nota: '' }],
        indices: [4],
        descripcion: 'Un prestamo con cuenta y nota vacias: ninguna contraparte nombrada.',
      };
  }
}

const CLASES: readonly ClaseContradiccion[] = [
  'duplicada_exacta',
  'duplicada_cercana',
  'fecha_invalida',
  'fecha_futura',
  'monto_roto',
  'remesa_sin_direccion',
  'cuenta_en_dos_monedas',
  'prestamo_sin_nombre',
];

function libroDeUnaClase(clase: ClaseContradiccion, v: Variante): LibroCorrupto {
  const plantado = plantar(clase, v);
  const acta: ActaPlantacion = {
    clase,
    mutacion: v.mutacion,
    lineas: plantado.indices,
    descripcion: plantado.descripcion,
  };
  return {
    id: `${clase}--${v.mutacion}`,
    hoy: HOY_DEL_CORPUS,
    lineas: [...baseLimpia(), ...plantado.lineas],
    esperado: [esperadoDe(clase, plantado.indices)],
    acta: [acta],
  };
}

function librosLimpios(): LibroCorrupto[] {
  const limpio1: LibroCorrupto = {
    id: 'limpio--base',
    hoy: HOY_DEL_CORPUS,
    lineas: baseLimpia(),
    esperado: [],
    acta: [],
  };
  const limpio2: LibroCorrupto = {
    id: 'limpio--formas-que-no-disparan',
    hoy: HOY_DEL_CORPUS,
    lineas: [
      ...baseLimpia(),
      // Un programa futuro no es un movimiento: no debe dar fecha_futura.
      L('2026-12-28', 'programa', 300, 'USD', 'Banco Zulu', 'Meta de fin de mes'),
      // Una remesa con direccion no dispara remesa_sin_direccion.
      L('2026-12-10', 'remesa_enviada', 250, 'USD', 'Banco Zulu', 'Remesa a Beto Inventado'),
      // Un prestamo con contraparte nombrada no dispara prestamo_sin_nombre.
      L('2026-12-11', 'prestamo', 400, 'USD', 'Beto Inventado', 'Prestamo a Beto Inventado'),
      // La misma cuenta en una sola moneda, con el codigo en minusculas, no dispara.
      L('2026-12-12', 'gasto', 30, 'usd', 'Banco Zulu', 'Gasto menor'),
    ],
    esperado: [],
    acta: [],
  };
  return [limpio1, limpio2];
}

function librosCruzados(): LibroCorrupto[] {
  const cruce1Lineas = [
    ...baseLimpia(),
    L('2026-12-02', 'gasto', 60, 'USD', 'Efectivo Zulu', 'Cafe de prueba'),
    L('2026-12-02', 'gasto', 60, 'USD', 'Efectivo Zulu', 'Cafe de prueba'),
    L('2026-12-20', 'gasto', 75, 'USD', 'Efectivo Zulu', 'Gasto asentado despues del corte'),
    { fecha: '2026-12-04', tipo: 'prestamo', monto: 90, moneda: 'USD', cuenta: '', nota: '' } as LineaLibro,
  ];
  const cruce1: LibroCorrupto = {
    id: 'cruce--exacta-futura-prestamo',
    hoy: HOY_DEL_CORPUS,
    lineas: cruce1Lineas,
    esperado: [
      esperadoDe('duplicada_exacta', [4, 5]),
      esperadoDe('fecha_futura', [6]),
      esperadoDe('prestamo_sin_nombre', [7]),
    ],
    acta: [
      { clase: 'duplicada_exacta', mutacion: 'cruce', lineas: [4, 5], descripcion: 'Par identico plantado dentro de un libro con mas clases.' },
      { clase: 'fecha_futura', mutacion: 'cruce', lineas: [6], descripcion: 'Movimiento posterior al corte, entre otras clases.' },
      { clase: 'prestamo_sin_nombre', mutacion: 'cruce', lineas: [7], descripcion: 'Prestamo sin contraparte, entre otras clases.' },
    ],
  };
  const cruce2Lineas = [
    ...baseLimpia(),
    L('2026-12-02', 'gasto', 60, 'USD', 'Efectivo Zulu', 'Cafe de prueba'),
    L('2026-12-02', 'gasto', 60, 'USD', 'Efectivo Zulu', 'cafe de prueba.'),
    L('2026-12-06', 'gasto', -25, 'USD', 'Efectivo Zulu', 'Gasto con monto roto'),
    L('2026-12-07', 'remesa', 110, 'USD', 'Banco Zulu', 'Remesa sin direccion'),
  ];
  const cruce2: LibroCorrupto = {
    id: 'cruce--cercana-roto-remesa',
    hoy: HOY_DEL_CORPUS,
    lineas: cruce2Lineas,
    esperado: [
      esperadoDe('duplicada_cercana', [4, 5]),
      esperadoDe('monto_roto', [6]),
      esperadoDe('remesa_sin_direccion', [7]),
    ],
    acta: [
      { clase: 'duplicada_cercana', mutacion: 'cruce', lineas: [4, 5], descripcion: 'Par cercano plantado dentro de un libro con mas clases.' },
      { clase: 'monto_roto', mutacion: 'cruce', lineas: [6], descripcion: 'Monto negativo, entre otras clases.' },
      { clase: 'remesa_sin_direccion', mutacion: 'cruce', lineas: [7], descripcion: 'Remesa desnuda, entre otras clases.' },
    ],
  };
  return [cruce1, cruce2];
}

/**
 * Los dos libros de la v2: montos que no son numeros finitos, plantados
 * en codigo. El auditor los caza como monto_roto segun su propia sonda
 * (verificada por el Juez · Circulo ❄️ al cerrar la v1); la v1 los dejo
 * fuera por una razon de transporte que no aplicaba, porque el
 * generador es codigo y nada pasa por JSON. Con estos dos libros la
 * direccion que el juez dejo nombrada queda ejecutada.
 */
function librosNoFinitos(): LibroCorrupto[] {
  const nan: LibroCorrupto = {
    id: 'monto_roto--nan',
    hoy: HOY_DEL_CORPUS,
    lineas: [
      ...baseLimpia(),
      L('2026-12-05', 'gasto', Number.NaN, 'USD', 'Efectivo Zulu', 'Gasto sin cifra'),
    ],
    esperado: [esperadoDe('monto_roto', [4])],
    acta: [
      { clase: 'monto_roto', mutacion: 'nan', lineas: [4], descripcion: 'Monto NaN: no es un numero finito.' },
    ],
  };
  const infinito: LibroCorrupto = {
    id: 'monto_roto--infinito',
    hoy: HOY_DEL_CORPUS,
    lineas: [
      ...baseLimpia(),
      L('2026-12-05', 'gasto', Number.POSITIVE_INFINITY, 'USD', 'Efectivo Zulu', 'Gasto sin techo'),
    ],
    esperado: [esperadoDe('monto_roto', [4])],
    acta: [
      { clase: 'monto_roto', mutacion: 'infinito', lineas: [4], descripcion: 'Monto Infinity: no es un numero finito.' },
    ],
  };
  return [nan, infinito];
}

/** El corpus entero: 32 libros de una clase, 2 limpios, 2 cruzados y 2 no finitos. 38 en total. */
export function generarCorpus(): LibroCorrupto[] {
  const libros: LibroCorrupto[] = [];
  for (const clase of CLASES) {
    for (const variante of variantesPara(clase)) {
      libros.push(libroDeUnaClase(clase, variante));
    }
  }
  libros.push(...librosLimpios());
  libros.push(...librosCruzados());
  libros.push(...librosNoFinitos());
  return libros;
}
