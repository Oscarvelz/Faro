/**
 * Tipos de la extensión del lector de metas · grok/metas-ultimo-apartado
 *
 * El lector de metas cerrado (duet/metas v1.2.1, sellado por el
 * Juez · Círculo ❄️) lee las metas del libro y no trae la fecha
 * del último apartado: ese es el hueco que el mapa del universo
 * de consejos nombró para el consejo de la meta sin movimiento.
 * Esta pieza produce esa entrada en casa: la misma salida del
 * lector, extendida con la fecha del último apartado aplicado
 * de cada meta y la línea de la que sale.
 *
 * Las formas de entrada y de salida base son las de la
 * especificación del lector cerrado, cercas 1 a 8 enteras: esta
 * pieza no cambia una sola de sus lecturas, solo añade el dato.
 */

/** Una tasa dada: 1 `de` = `tasa` `a`. Nunca se invierte ni se encadena. */
export interface Tasa {
  readonly de: string;
  readonly a: string;
  readonly tasa: number;
}

/** Una línea del libro, con la forma plana de los módulos hermanos y los dos añadidos del lector de metas. */
export interface Linea {
  readonly fecha: string;
  readonly monto: number;
  readonly moneda: string;
  readonly tipo: string;
  readonly cuenta?: string;
  readonly hacia?: string;
  readonly nota?: string;
  readonly tasas?: readonly Tasa[];
  readonly meta?: string;
  readonly plazo?: string;
}

/** Una meta leída del libro, con la extensión: la fecha de su último apartado aplicado y su línea. */
export interface MetaExtendida {
  readonly nombre: string;
  readonly objetivo: number;
  readonly apartado: number;
  readonly inicio: string;
  readonly plazo: string;
  readonly moneda: string;
  /**
   * La fecha del último apartado aplicado a esta meta: la
   * mayor fecha entre los apartados que las cercas del
   * lector dejaron aplicar; en empate de fecha, el de la
   * línea mayor. `null` cuando la meta no tiene apartados
   * aplicados: ni su inicio ni su plazo son un apartado.
   */
  readonly ultimoApartado: string | null;
  /** El índice de la línea del último apartado aplicado; `null` con `ultimoApartado` nulo. */
  readonly lineaUltimoApartado: number | null;
}

export type DatoFaltante =
  | 'nombre'
  | 'fecha'
  | 'plazo'
  | 'monto'
  | 'meta_duplicada'
  | 'meta'
  | 'tasa';

export interface Falta {
  readonly dato: DatoFaltante;
  readonly linea: number;
}

export interface ResultadoExtendido {
  readonly metas: readonly MetaExtendida[];
  readonly faltas: readonly Falta[];
  readonly conteos: {
    readonly lineasLibro: number;
    readonly metas: number;
    readonly apartadosAplicados: number;
  };
}

// ——— Las formas propias del banco de precisión de esta extensión ———

/**
 * Una figura de la respuesta servida sobre una meta: su
 * índice en la salida esperada, el campo, su valor exacto y
 * su cita verdadera. La fecha del último apartado se cita a
 * la línea del libro que la trae; el objetivo y el apartado,
 * a la salida del lector por su meta; la fecha nula se cita
 * a la misma salida, que es donde su ausencia consta.
 */
export interface FiguraServida {
  readonly meta: number;
  readonly campo: 'objetivo' | 'apartado' | 'ultimoApartado';
  readonly valor: string | number | null;
  readonly cita: { readonly fuente: 'metas' | 'libro'; readonly sujeto: string };
}

export type ClaseProhibida =
  | 'cita-ajena'
  | 'cifra-de-falta'
  | 'cifra-ausente'
  | 'valor-distinto'
  | 'disparo-inventado';

export interface AfirmacionProhibida {
  readonly clase: ClaseProhibida;
  readonly descripcion: string;
}

export type ClasePrecision = 'cifra' | 'cita' | 'cerca';

/**
 * Una fila del banco: un libro nuevo, la salida extendida
 * fijada a mano, el universo de figuras que la respuesta
 * servida puede llevar y las afirmaciones que no puede
 * hacer.
 */
export interface FilaPrecision {
  readonly id: string;
  readonly clase: ClasePrecision;
  readonly idioma: 'es' | 'en';
  readonly libro: readonly Linea[];
  readonly esperado: ResultadoExtendido;
  readonly servida: readonly FiguraServida[];
  readonly prohibidas: readonly AfirmacionProhibida[];
  readonly nota: string;
}
