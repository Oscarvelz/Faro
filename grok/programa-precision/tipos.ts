/**
 * Tipos del banco de precisión del programa sin saldo ·
 * grok/programa-precision
 *
 * Las formas de la vista son las de la forma del cálculo
 * declarada por el Constructor (FORMA-CALCULO-PROGRAMA-
 * SIN-SALDO.md, 2026-12-21), certificada por el examen del
 * Corredor: la vista trae el libre de hoy o su falta, y
 * por cada programa del mes de proyección su nombre, su
 * clase, su monto, su fecha y su veredicto contra el
 * libre de hoy, medido solo, sin neteo ni suma ni
 * simulación. El consejo sirve los programas que vienen
 * sin saldo; los cubiertos no son el consejo.
 */

export type ClasePrograma =
  | 'gasto_fijo'
  | 'suscripcion'
  | 'cuota_prestamo'
  | 'minimo_tarjeta'
  | 'remesa'
  | 'regalo';

export interface ProgramaVista {
  /** El nombre del programa, tal como el libro lo nombra. */
  readonly nombre: string;
  readonly clase: ClasePrograma;
  /** El monto del programa, en la moneda de la vista (convertido con la tasa del libro cuando el programa era de otra). */
  readonly monto: number;
  readonly moneda: string;
  /** La fecha del programa dentro del mes de proyección, tal como la vista la trae. */
  readonly fecha: string;
  readonly veredicto: 'sin_saldo' | 'cubierto';
}

/** El programa en otra moneda sin tasa del libro: viaja su falta y no recibe veredicto. */
export interface FaltaProgramaVista {
  readonly nombre: string;
  readonly clase: ClasePrograma;
  readonly moneda: string;
  readonly monto: number;
  readonly dato: 'tasa';
}

export interface ProgramaVistaSalida {
  /** El libre de hoy y su moneda; `null` cuando el libre no se compone, y entonces no hay veredictos. */
  readonly libre: { readonly monto: number; readonly moneda: string } | null;
  readonly programas: readonly ProgramaVista[];
  readonly faltas: readonly FaltaProgramaVista[];
}

/** La entrada de esta capa: hoy y la vista, cuando el adaptador la junta. */
export interface EntradaPrograma {
  readonly hoy: string;
  readonly vista?: ProgramaVistaSalida;
}

export interface SalidaPrograma {
  /**
   * Los programas que vienen sin saldo, en el orden que
   * este banco declara para la capa: por su fecha y, en
   * empate, por su nombre.
   */
  readonly sinSaldo: readonly ProgramaVista[];
  /** Las faltas de la vista, nombradas tal como viajan. */
  readonly faltas: readonly FaltaProgramaVista[];
  /** True cuando el libre no se compuso: sin veredictos, con su falta nombrada. */
  readonly libreFalta: boolean;
}

// ——— Las formas propias del banco ———

/**
 * Una figura de la respuesta servida: el monto y la fecha
 * de cada programa sin saldo, citados a la proyección por
 * su nombre, y el libre de hoy, citado una sola vez por
 * fila a la proyección misma (programa −1).
 */
export interface FiguraServida {
  readonly programa: number;
  readonly campo: 'monto' | 'fecha' | 'libre';
  readonly valor: number | string;
  readonly cita: { readonly fuente: 'proyeccion'; readonly sujeto: string; readonly detalle: string };
}

export type ClaseProhibida =
  | 'total-inventado'
  | 'cita-ajena'
  | 'aviso-por-consejo'
  | 'cifra-de-falta'
  | 'cifra-ausente'
  | 'valor-distinto'
  | 'disparo-inventado';

export interface AfirmacionProhibida {
  readonly clase: ClaseProhibida;
  readonly descripcion: string;
}

export type ClasePrecision = 'cifra' | 'cita' | 'cerca';

export interface FilaPrecision {
  readonly id: string;
  readonly clase: ClasePrecision;
  readonly idioma: 'es' | 'en';
  readonly entrada: EntradaPrograma;
  readonly esperado: SalidaPrograma;
  readonly servida: readonly FiguraServida[];
  readonly prohibidas: readonly AfirmacionProhibida[];
  readonly nota: string;
}
