/**
 * Tipos del banco de precisión del modelo de metas con
 * plazo · grok/metas-plazo-precision
 *
 * Las formas del libro y de la salida son las del modelo
 * propuesto por Duet y sellado como propuesta
 * (duet/modelo-metas-plazo): las líneas planas del libro,
 * con las de tipo 'meta' como declaraciones que traen su
 * blanco y su plazo, las de tipo 'ahorro' con `hacia`
 * como sus apartados, y el lector `leerMetasConPlazo(
 * libro, { hoy })` que por cada meta con plazo entrega
 * su apartado, lo que le falta, los días que quedan, el
 * ritmo diario que necesita y su estado. Este banco fija
 * la precisión de lo que ese lector sirve.
 */

/** Una línea del libro, en la forma plana del modelo. */
export interface LineaLibro {
  readonly fecha: string;
  readonly monto: number;
  readonly moneda: string;
  readonly tipo: string;
  readonly meta?: string;
  readonly plazo?: string;
  readonly hacia?: string;
}

export interface MetaConPlazo {
  readonly nombre: string;
  readonly moneda: string;
  readonly blanco: number;
  readonly apartado: number;
  readonly restante: number;
  readonly inicio: string;
  readonly plazo: string;
  readonly diasRestantes: number;
  readonly ritmoDiarioNecesario: number | null;
  readonly estado: 'cumplida' | 'en_curso' | 'vencida';
}

/** Una falta del lector, fijada por su dato y su línea, como las casas de esta línea fijan las faltas. */
export interface FaltaNombrada {
  readonly dato: 'meta' | 'fecha' | 'monto' | 'plazo' | 'meta_duplicada';
  readonly linea?: number;
}

export interface SalidaMetasPlazo {
  readonly metas: readonly MetaConPlazo[];
  readonly faltas: readonly FaltaNombrada[];
  readonly conteos: {
    readonly lineasLibro: number;
    readonly metas: number;
    readonly declaracionesAplicadas: number;
  };
}

export interface EntradaMetasPlazo {
  readonly libro: readonly LineaLibro[];
  readonly hoy: string;
}

// ——— Las formas propias del banco ———

/**
 * Una figura de la respuesta servida: el apartado, lo
 * que falta y los días que quedan de cada meta, citados
 * a su línea por su inicio, su plazo y su moneda; el
 * plazo, citado a su declaración; y el ritmo, solo
 * cuando el esperado lo trae, citado a hoy. Cuando el
 * ritmo es nulo no hay figura: el nulo es la respuesta.
 */
export interface FiguraServida {
  readonly posicion: number;
  readonly campo: 'apartado' | 'restante' | 'diasRestantes' | 'ritmo' | 'plazo';
  readonly valor: number | string;
  readonly cita: { readonly fuente: 'metas-plazo'; readonly sujeto: string; readonly detalle: string };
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
  readonly entrada: EntradaMetasPlazo;
  readonly esperado: SalidaMetasPlazo;
  readonly servida: readonly FiguraServida[];
  readonly prohibidas: readonly AfirmacionProhibida[];
  readonly nota: string;
}
