/**
 * Tipos del banco adverso del lector de corte · duet/corte-banco-adverso
 *
 * Las formas son las del lector atacado (duet/corte, cerrado en su
 * v1.1), copiadas para que este banco se sostenga solo: la entrada de
 * cada caso es un libro con su forma plana y su anadido, mas el dia
 * de la pregunta, y la salida esperada es la forma de su resultado,
 * con las faltas fijadas por su dato y su linea o su cuenta (el texto
 * de la falta lo pone el modulo y no se fija aqui).
 */

/** Una tasa dada: 1 `de` = `tasa` `a`. Nunca se invierte ni se encadena. */
export interface TasaAdversa {
  readonly de: string;
  readonly a: string;
  readonly tasa: number;
}

/** Una linea del libro atacado, con la forma del lector de corte. */
export interface LineaAdversa {
  readonly fecha: string;
  readonly monto: number;
  readonly moneda: string;
  readonly tipo: string;
  readonly cuenta?: string;
  readonly hacia?: string;
  readonly nota?: string;
  readonly tasas?: readonly TasaAdversa[];
  readonly corte?: number;
}

/** Una tarjeta esperada, en la forma de la salida del lector. */
export interface TarjetaEsperada {
  readonly nombre: string;
  readonly saldo: number;
  readonly corte: number;
  readonly moneda: string;
}

/** Los datos que el lector nombra cuando algo no entra. */
export type DatoFaltanteAdverso =
  | 'cuenta'
  | 'corte'
  | 'tarjeta_duplicada'
  | 'fecha'
  | 'monto'
  | 'tasa';

/** Una falta esperada: su dato, y su linea o su cuenta. El texto no se fija. */
export interface FaltaEsperada {
  readonly dato: DatoFaltanteAdverso;
  readonly linea?: number;
  readonly cuenta?: string;
}

/** La salida esperada de un caso, en la forma del resultado del lector. */
export interface SalidaEsperada {
  readonly tarjetas: readonly TarjetaEsperada[];
  readonly faltas: readonly FaltaEsperada[];
  readonly conteos: {
    readonly lineasLibro: number;
    readonly tarjetas: number;
    readonly lineasDeuda: number;
  };
}

/** Las familias de ataque de este banco, declaradas en su especificacion. */
export type FamiliaAdversa =
  | 'duplicado_sucio'
  | 'dato_que_falta'
  | 'cifras_al_reves'
  | 'fecha_que_no_es'
  | 'tasa_trampa'
  | 'identidad_sucia'
  | 'dato_que_no_es';

/** Un caso del banco adverso: el libro entero, el dia de la pregunta y la salida esperada, fijada a mano. */
export interface CasoAdverso {
  readonly id: string;
  readonly familia: FamiliaAdversa;
  readonly descripcion: string;
  readonly libro: readonly LineaAdversa[];
  readonly hoy: string;
  readonly esperado: SalidaEsperada;
}
