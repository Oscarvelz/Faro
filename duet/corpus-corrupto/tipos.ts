/**
 * Tipos del corpus de libros corruptos · duet/corpus-corrupto
 *
 * La forma de `LineaLibro` es la misma que recibe el auditor de
 * consistencia (grok/consistencia): el corpus existe para certificarlo,
 * asi que sus libros deben poder pasarse a `auditarLibro` sin adaptador.
 */

/** Linea del libro, con la forma exacta que audita el auditor. */
export type LineaLibro = {
  fecha: string;
  tipo: string;
  monto: number;
  moneda: string;
  cuenta?: string;
  nota?: string;
};

/** Las 8 clases que el auditor entregado (grok/consistencia-v1) detecta. */
export type ClaseContradiccion =
  | 'duplicada_exacta'
  | 'duplicada_cercana'
  | 'fecha_invalida'
  | 'fecha_futura'
  | 'monto_roto'
  | 'remesa_sin_direccion'
  | 'cuenta_en_dos_monedas'
  | 'prestamo_sin_nombre';

export type SeveridadEsperada = 'hecho' | 'sospecha';

/** Orden canonico de clases del auditor (1..8). */
export const ORDEN_CLASES: readonly ClaseContradiccion[] = [
  'duplicada_exacta',
  'duplicada_cercana',
  'fecha_invalida',
  'fecha_futura',
  'monto_roto',
  'remesa_sin_direccion',
  'cuenta_en_dos_monedas',
  'prestamo_sin_nombre',
];

export const SEVERIDAD_POR_CLASE: Readonly<Record<ClaseContradiccion, SeveridadEsperada>> = {
  duplicada_exacta: 'hecho',
  duplicada_cercana: 'sospecha',
  fecha_invalida: 'hecho',
  fecha_futura: 'hecho',
  monto_roto: 'hecho',
  remesa_sin_direccion: 'hecho',
  cuenta_en_dos_monedas: 'sospecha',
  prestamo_sin_nombre: 'hecho',
};

/** Como se obtuvo el especimen: la plantacion base o una de sus mutaciones. */
export type Mutacion =
  | 'ninguna'
  | 'base'
  | 'cifra_movida'
  | 'moneda_cambiada'
  | 'fecha_corrida'
  | 'cruce'
  | 'limpio'
  /** v2: el monto es NaN, plantado en codigo, sin pasar por JSON. */
  | 'nan'
  /** v2: el monto es Infinity, plantado en codigo, sin pasar por JSON. */
  | 'infinito';

/** Lo que el auditor deberia devolver por este libro, ni uno mas ni uno menos. */
export type HallazgoEsperado = {
  clase: ClaseContradiccion;
  severidad: SeveridadEsperada;
  /** Indices 0-based sobre `lineas`, de menor a mayor. */
  lineas: number[];
};

/** Acta de una plantacion: que se planto, donde, y por que deberia detectarse. */
export type ActaPlantacion = {
  clase: ClaseContradiccion;
  mutacion: Mutacion;
  lineas: number[];
  descripcion: string;
};

/** Un libro del corpus, con su acta y su salida esperada completas. */
export type LibroCorrupto = {
  id: string;
  /** Fecha de corte que debe pasarse al auditor como `opciones.hoy`. */
  hoy: string;
  lineas: LineaLibro[];
  esperado: HallazgoEsperado[];
  acta: ActaPlantacion[];
};
