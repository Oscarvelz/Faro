/** Línea del libro tal como llega al auditor. El módulo no la muta. */
export type LineaLibro = {
  fecha: string;
  tipo: string;
  monto: number;
  moneda: string;
  cuenta?: string;
  nota?: string;
};

export type DireccionDeudaDicha = 'debo' | 'me_deben';

export type DichoSaldo = {
  clase: 'saldo';
  /** Nombre de la cuenta tal como la leyó el lector de saldos. */
  nombre: string;
  cantidad: number;
  moneda: string;
  /** Fecha ISO `YYYY-MM-DD` del saldo dicho, o `null` (usa `hoy`). */
  fecha: string | null;
};

export type DichoDeuda = {
  clase: 'deuda';
  /** Dirección de la deuda dicha: lo que se debe (`debo`) o lo que le deben (`me_deben`). */
  direccion: DireccionDeudaDicha;
  /** Sujeto (tarjeta, cuenta o persona) tal como lo leyó el lector de deudas. */
  nombre: string;
  cantidad: number;
  moneda: string;
  /** Fecha ISO `YYYY-MM-DD` de corte del dicho, o `null` (usa `hoy`). */
  fecha: string | null;
};

export type Dicho = DichoSaldo | DichoDeuda;

/** `hoy` es la fecha de corte ISO `YYYY-MM-DD`. El auditor no consulta el reloj. */
export type OpcionesAuditoria = {
  hoy: string;
  dichos?: readonly Dicho[];
};

export type ClaseHallazgo =
  | 'duplicada_exacta'
  | 'duplicada_cercana'
  | 'fecha_invalida'
  | 'fecha_futura'
  | 'monto_roto'
  | 'remesa_sin_direccion'
  | 'cuenta_en_dos_monedas'
  | 'prestamo_sin_nombre'
  | 'mover_sin_pareja'
  | 'piernas_con_monto_distinto'
  | 'abono_que_pasa'
  | 'programa_vencido_sin_hecho'
  | 'saldo_dicho_contra_libro'
  | 'deuda_dicha_contra_libro';

export type SeveridadHallazgo = 'hecho' | 'sospecha';

export type Hallazgo = {
  clase: ClaseHallazgo;
  severidad: SeveridadHallazgo;
  /** Índices 0-based en el arreglo `lineas` recibido, ordenados de menor a mayor. */
  lineas: number[];
  detalle: string;
};

/** Orden canónico de clases (1..14). El desempate interno es por `lineas`. */
export const ORDEN_CLASES: readonly ClaseHallazgo[] = [
  'duplicada_exacta',
  'duplicada_cercana',
  'fecha_invalida',
  'fecha_futura',
  'monto_roto',
  'remesa_sin_direccion',
  'cuenta_en_dos_monedas',
  'prestamo_sin_nombre',
  'mover_sin_pareja',
  'piernas_con_monto_distinto',
  'abono_que_pasa',
  'programa_vencido_sin_hecho',
  'saldo_dicho_contra_libro',
  'deuda_dicha_contra_libro',
];

/**
 * Tipos de movimiento que pueden emitir `fecha_futura`.
 * `programa` queda fuera a propósito.
 */
export const TIPOS_MOVIMIENTO: readonly string[] = [
  'ingreso',
  'gasto',
  'venta',
  'prestamo',
  'deuda',
  'abono',
  'ahorro',
  'remesa enviada',
  'remesa recibida',
  'mover',
];
