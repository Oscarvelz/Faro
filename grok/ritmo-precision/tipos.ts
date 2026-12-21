/**
 * Tipos del banco de precisión del ritmo de gasto por
 * categoría · grok/ritmo-precision
 *
 * El consejo del ritmo aplica el ritmo recto de las metas
 * al gasto de una categoría contra su tope, según el día
 * del periodo. Su única entrada abierta es la ley del
 * umbral: a qué distancia del ritmo dispara, que firma
 * Oscar. Este banco se construye entero con el umbral como
 * variable declarada: fija cada cifra del ritmo al centavo
 * y al día, y por categoría el valor crítico de cada
 * magnitud, de modo que la firma cierre el banco sin banco
 * nuevo: firmado el umbral en cualquiera de las magnitudes,
 * el disparo de cada fila se decide contra su crítico.
 */

/** Una categoría del presupuesto en el periodo, en la proyección que el ritmo consume. */
export interface CategoriaRitmo {
  readonly categoria: string;
  readonly tope: number;
  readonly gastado: number;
}

export interface EntradaRitmo {
  readonly hoy: string;
  /** El periodo del presupuesto: su primer día y su último día. */
  readonly periodo: { readonly inicio: string; readonly fin: string };
  readonly categorias: readonly CategoriaRitmo[];
}

/**
 * El ritmo de una categoría, fijado entero: lo que el
 * módulo del presupuesto da (tope, gastado), lo que el
 * ritmo recto manda (el esperado a hoy, la desviación
 * contra él y el restante contra el tope) y los críticos:
 * el valor de cada magnitud contra el que la ley del
 * umbral, al firmarse, decide el disparo (dispara si el
 * umbral firmado es menor que el crítico, en la magnitud
 * que la ley nombre; un crítico nulo no dispara en esa
 * magnitud con ningún umbral).
 */
export interface RitmoCategoria {
  readonly categoria: string;
  readonly tope: number;
  readonly gastado: number;
  readonly esperadoRitmo: number;
  readonly desviacion: number;
  readonly restante: number;
  readonly porcentajeDelTope: number | null;
  readonly porcentajeDelRitmo: number | null;
  readonly criticos: {
    readonly desviacion: number;
    readonly porcentajeDelTope: number | null;
    readonly porcentajeDelRitmo: number | null;
  };
}

export interface SalidaRitmo {
  /** Los ritmos juzgables, en el orden por categoría. */
  readonly ritmos: readonly RitmoCategoria[];
  /** Las categorías que este consejo no mide porque los cinco ya las nombran. */
  readonly excluidas: readonly { readonly categoria: string; readonly razon: 'pasada' }[];
  /** La categoría presente pero injuzgable, por su índice en la entrada. */
  readonly faltas: readonly { readonly dato: 'categoria'; readonly indice: number }[];
}

// ——— Las formas propias del banco ———

export interface FiguraServida {
  readonly ritmo: number;
  readonly campo: string;
  readonly valor: number | null;
  readonly cita: { readonly fuente: 'presupuesto'; readonly sujeto: string; readonly detalle?: string };
}

export type ClaseProhibida =
  | 'total-inventado'
  | 'cita-ajena'
  | 'aviso-por-consejo'
  | 'disparo-inventado'
  | 'cifra-de-falta'
  | 'valor-distinto';

export interface AfirmacionProhibida {
  readonly clase: ClaseProhibida;
  readonly descripcion: string;
}

export type ClasePrecision = 'cifra' | 'cita' | 'cerca';

export interface FilaPrecision {
  readonly id: string;
  readonly clase: ClasePrecision;
  readonly idioma: 'es' | 'en';
  readonly entrada: EntradaRitmo;
  readonly esperado: SalidaRitmo;
  readonly servida: readonly FiguraServida[];
  readonly prohibidas: readonly AfirmacionProhibida[];
  readonly nota: string;
}
