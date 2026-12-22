/**
 * Tipos del modelo propuesto del tramo declarado · duet/modelo-duraciones
 *
 * Propuesta en papel: la forma plana de las piezas de esta linea,
 * como modelo ejecutable de la lectura. La casa, si el censo lo
 * sostiene, lo construye en la forma real del libro (la declaracion
 * de tramo con su inicio en la fecha y su fin en el campo de
 * plazo, como el lector de metas guarda el limite).
 */

/** Una linea del libro, en la forma plana de esta linea. Las de tipo 'duracion' son las declaraciones de tramo. */
export interface LineaLibro {
  /** En las declaraciones de tramo: el dia de inicio. */
  readonly fecha: string;
  /** Solo en las declaraciones de tramo: el dia de fin. */
  readonly plazo?: string;
  readonly tipo: string;
  readonly cuenta?: string;
}

/** Una cosa con su tramo declarado, leido a hoy. */
export interface CosaDuracion {
  /** El nombre que se muestra: el de la primera escritura de la identidad. */
  readonly cuenta: string;
  readonly inicio: string;
  readonly fin: string;
  /** Los dias del tramo, de inicio a fin. */
  readonly diasTotales: number;
  /** Los dias que van a hoy: cero si no ha empezado, los del tramo si ya vencio. */
  readonly diasTranscurridos: number;
  /** Los que faltan para el fin: cero si ya vencio. */
  readonly diasRestantes: number;
  readonly estado: 'por_empezar' | 'en_curso' | 'vencida';
}

export interface Falta {
  readonly dato: 'cuenta' | 'fecha' | 'plazo' | 'duracion_duplicada';
  readonly linea?: number;
  readonly detalle: string;
}

export interface ResultadoDuraciones {
  readonly duraciones: readonly CosaDuracion[];
  readonly faltas: readonly Falta[];
  readonly conteos: {
    readonly lineasLibro: number;
    readonly cosas: number;
    readonly declaracionesAplicadas: number;
  };
}

/** Un caso del banco del lector: el libro, el hoy y la salida esperada, fijada a mano. */
export interface CasoBanco {
  readonly id: string;
  readonly descripcion: string;
  readonly libro: readonly LineaLibro[];
  readonly hoy: string;
  readonly esperado: ResultadoDuraciones;
}

/** Una frase que usaria este destino: la frase, el dato del lector que consume y el caso que lo sostiene. */
export interface FraseBanco {
  readonly id: string;
  readonly es: string;
  readonly en: string;
  readonly dato: 'fin' | 'diasTranscurridos' | 'diasRestantes';
  readonly casoId: string;
}
