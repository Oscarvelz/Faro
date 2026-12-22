/**
 * Tipos del modelo propuesto del estado de sesion · duet/modelo-sesion
 *
 * Propuesta en papel: la forma plana de las piezas de esta linea,
 * como modelo ejecutable de la lectura. La casa, si el censo lo
 * sostiene, lo construye en su forma real (el registro de marcas
 * de la sesion, aparte del libro de hechos).
 */

export type ClaseMarca = 'foco' | 'tema' | 'cosa';

/** Una marca del registro de sesion, en la forma plana de esta linea. */
export interface MarcaSesion {
  readonly fecha: string;
  readonly clase?: string;
  readonly nombre?: string;
}

/** La sesion mas reciente, leida a hoy. */
export interface EstadoSesion {
  /** El dia de la sesion; null si no hay marcas en ningun dia. */
  readonly dia: string | null;
  /** Si la sesion leida es la de hoy o la de otro dia: se nombra, no se disfraza. */
  readonly esDeHoy: boolean;
  /** La ultima cosa marcada como foco ese dia; null si ninguna lo fue. */
  readonly foco: string | null;
  /** Los temas del dia, en el orden en que se tocaron, sin repetir. */
  readonly temas: readonly string[];
  /** Las cosas del dia, la ultima primero, sin repetir. */
  readonly cosas: readonly string[];
}

export interface Falta {
  readonly dato: 'fecha' | 'dato';
  readonly linea?: number;
  readonly detalle: string;
}

export interface ResultadoSesion {
  readonly sesion: EstadoSesion;
  readonly faltas: readonly Falta[];
  readonly conteos: {
    readonly marcasRegistro: number;
    readonly marcasSesion: number;
  };
}

/** Un caso del banco del lector: el registro, el hoy y la salida esperada, fijada a mano. */
export interface CasoBanco {
  readonly id: string;
  readonly descripcion: string;
  readonly registro: readonly MarcaSesion[];
  readonly hoy: string;
  readonly esperado: ResultadoSesion;
}

/** Una frase que usaria este destino: la frase, el dato del lector que consume y el caso que lo sostiene. */
export interface FraseBanco {
  readonly id: string;
  readonly es: string;
  readonly en: string;
  readonly dato: 'foco' | 'temas' | 'cosas';
  readonly casoId: string;
}
