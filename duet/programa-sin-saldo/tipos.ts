/**
 * Tipos del programa que viene sin saldo · duet/programa-sin-saldo
 *
 * La vista es la salida del calculo de proyeccion cuya forma declaro
 * el Constructor (FORMA-CALCULO-PROGRAMA-SIN-SALDO, 2026-12-21),
 * declarada aqui desde su forma para que la carpeta se sostenga
 * sola. Esta pieza no calcula: consume la vista y sostiene las
 * abstenciones de la forma.
 */

/** El libre de hoy con su moneda, tal como el calculo lo compone del libro. */
export interface LibreVista {
  readonly monto: number;
  /** La moneda de exhibicion del libro: la moneda del libre y de los montos de la vista. */
  readonly moneda: string;
}

/** Un programa del mes de proyeccion, con el veredicto del calculo. */
export interface ProgramaVista {
  /** El nombre del programa, tal como el libro lo nombra. */
  readonly nombre: string;
  /** La clase del programa, tal como el libro la nombra. */
  readonly clase: string;
  /** El monto, en la moneda del libre. */
  readonly monto: number;
  /** La fecha del programa dentro del mes de proyeccion, AAAA-MM-DD. */
  readonly fecha: string;
  readonly veredicto: 'sin_saldo' | 'cubierto';
}

export type FaltaVista =
  /** El libre no se compuso: sin veredictos, con la falta nombrada. */
  | { readonly dato: 'libre' }
  /** Un programa sin veredicto porque el libro no declara la tasa de su moneda. */
  | { readonly dato: 'tasa'; readonly nombre: string };

export interface VistaProgramaSinSaldo {
  /** El libre de hoy, o null cuando no se compuso (su falta viaja en faltas). */
  readonly libre: LibreVista | null;
  readonly programas: readonly ProgramaVista[];
  readonly faltas: readonly FaltaVista[];
}

export interface ConsejoProgramaSinSaldo {
  readonly tipo: 'programa_sin_saldo';
  readonly nombre: string;
  readonly clase: string;
  readonly monto: number;
  /** La moneda del libre: la moneda del monto y del libre. */
  readonly moneda: string;
  readonly fecha: string;
  /** El libre de hoy contra el que el calculo midio el veredicto. */
  readonly libre: number;
}

export interface Falta {
  readonly dato: 'libre' | 'tasa';
  /** El nombre del programa, solo en la falta de tasa. */
  readonly nombre?: string;
  readonly detalle: string;
}

export interface ResultadoPrograma {
  readonly consejos: readonly ConsejoProgramaSinSaldo[];
  readonly faltas: readonly Falta[];
  readonly conteos: { readonly disparados: number };
}

/** Un caso del banco de esta pieza: la vista entera (o su ausencia) y la salida esperada, fijada a mano. */
export interface CasoBanco {
  readonly id: string;
  readonly descripcion: string;
  readonly vista: VistaProgramaSinSaldo | undefined;
  readonly esperado: ResultadoPrograma;
}

/** Un caso de la voz: un consejo de esta pieza y su frase exacta en los dos idiomas. */
export interface CasoVoz {
  readonly id: string;
  readonly consejo: ConsejoProgramaSinSaldo;
  readonly es: string;
  readonly en: string;
}

export type Idioma = 'es' | 'en';
