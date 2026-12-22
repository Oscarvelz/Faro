/**
 * Tipos del modelo propuesto de la meta con plazo · duet/modelo-metas-plazo
 *
 * Propuesta en papel: la forma plana de las piezas de esta linea,
 * como modelo ejecutable de la lectura. La casa, si el censo lo
 * sostiene, lo construye en la forma real del libro (el campo de
 * plazo en la linea de la meta, junto a su blanco).
 */

/** Una linea del libro, en la forma plana de esta linea. */
export interface LineaLibro {
  readonly fecha: string;
  readonly monto: number;
  readonly moneda: string;
  readonly tipo: string;
  /** Solo en las lineas de tipo 'meta': el nombre de la meta. */
  readonly meta?: string;
  /** Solo en las lineas de tipo 'meta': el dia del plazo. */
  readonly plazo?: string;
  /** En los apartados: el nombre de la meta que nombran. */
  readonly hacia?: string;
}

/** Una meta con plazo declarado, leida a hoy. */
export interface MetaConPlazo {
  readonly nombre: string;
  readonly moneda: string;
  readonly blanco: number;
  readonly apartado: number;
  /** El blanco menos el apartado, en cero si ya paso. */
  readonly restante: number;
  readonly inicio: string;
  readonly plazo: string;
  /** Los dias que quedan hasta el plazo, en cero si ya vencio. */
  readonly diasRestantes: number;
  /** Lo que falta partido por los dias que quedan; null si vencio sin cumplir. */
  readonly ritmoDiarioNecesario: number | null;
  readonly estado: 'cumplida' | 'en_curso' | 'vencida';
}

export interface Falta {
  readonly dato: 'meta' | 'fecha' | 'monto' | 'plazo' | 'meta_duplicada';
  readonly linea?: number;
  readonly detalle: string;
}

export interface ResultadoMetasPlazo {
  readonly metas: readonly MetaConPlazo[];
  readonly faltas: readonly Falta[];
  readonly conteos: {
    readonly lineasLibro: number;
    readonly metas: number;
    readonly declaracionesAplicadas: number;
  };
}

/** Un caso del banco del lector: el libro, el hoy y la salida esperada, fijada a mano. */
export interface CasoBanco {
  readonly id: string;
  readonly descripcion: string;
  readonly libro: readonly LineaLibro[];
  readonly hoy: string;
  readonly esperado: ResultadoMetasPlazo;
}

/** Una frase que usaria este destino: la frase, el dato del lector que consume y el caso que lo sostiene. */
export interface FraseBanco {
  readonly id: string;
  readonly es: string;
  readonly en: string;
  readonly dato: 'restante' | 'ritmoDiarioNecesario' | 'estado';
  readonly casoId: string;
}
