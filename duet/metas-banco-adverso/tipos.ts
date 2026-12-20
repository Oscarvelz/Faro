/**
 * Tipos del banco adverso del lector de metas · duet/metas-banco-adverso
 *
 * Las formas son las del lector atacado (duet/metas, cerrado en su
 * v1.1), copiadas para que este banco se sostenga solo: la entrada de
 * cada caso es un libro con su forma plana y sus dos anadidos, y la
 * salida esperada es la forma de su resultado, con las faltas fijadas
 * por su dato y su linea (el texto de la falta lo pone el modulo y no
 * se fija aqui).
 */

/** Una tasa dada: 1 `de` = `tasa` `a`. Nunca se invierte ni se encadena. */
export interface TasaAdversa {
  readonly de: string;
  readonly a: string;
  readonly tasa: number;
}

/** Una linea del libro atacado, con la forma del lector de metas. */
export interface LineaAdversa {
  readonly fecha: string;
  readonly monto: number;
  readonly moneda: string;
  readonly tipo: string;
  readonly cuenta?: string;
  readonly hacia?: string;
  readonly nota?: string;
  readonly tasas?: readonly TasaAdversa[];
  readonly meta?: string;
  readonly plazo?: string;
}

/** Una meta esperada, en la forma de la salida del lector. */
export interface MetaEsperada {
  readonly nombre: string;
  readonly objetivo: number;
  readonly apartado: number;
  readonly inicio: string;
  readonly plazo: string;
  readonly moneda: string;
}

/** Los datos que el lector nombra cuando algo no entra. */
export type DatoFaltanteAdverso =
  | 'nombre'
  | 'fecha'
  | 'plazo'
  | 'monto'
  | 'meta_duplicada'
  | 'meta'
  | 'tasa';

/** Una falta esperada: su dato y su linea. El texto no se fija. */
export interface FaltaEsperada {
  readonly dato: DatoFaltanteAdverso;
  readonly linea: number;
}

/** La salida esperada de un caso, en la forma del resultado del lector. */
export interface SalidaEsperada {
  readonly metas: readonly MetaEsperada[];
  readonly faltas: readonly FaltaEsperada[];
  readonly conteos: {
    readonly lineasLibro: number;
    readonly metas: number;
    readonly apartadosAplicados: number;
  };
}

/** Las familias de ataque de este banco, declaradas en su especificacion. */
export type FamiliaAdversa =
  | 'identidad_sucia'
  | 'duplicado_sucio'
  | 'plazo_que_no_mide'
  | 'tasa_trampa'
  | 'dato_que_no_es'
  | 'fecha_imposible';

/** Un caso del banco adverso: el libro entero y la salida esperada, fijada a mano. */
export interface CasoAdverso {
  readonly id: string;
  readonly familia: FamiliaAdversa;
  readonly descripcion: string;
  readonly libro: readonly LineaAdversa[];
  readonly esperado: SalidaEsperada;
}
