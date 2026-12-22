/**
 * Tipos del banco de precisión del modelo de cambio ·
 * grok/cambio-precision
 *
 * Las formas del libro y de la salida son las del modelo
 * propuesto por Duet y sellado como propuesta
 * (duet/modelo-cambio): las líneas planas del libro, con
 * las de tipo 'tasa' como lecturas de un registro que
 * guarda la historia, y el lector `leerTasas(libro,
 * { hoy, de, a })` que por el par pedido entrega la
 * vigente, la serie y la variación. Este banco fija la
 * precisión de lo que ese lector sirve.
 */

/** Una línea del libro, en la forma plana del modelo. Las de tipo 'tasa' son las lecturas del registro. */
export interface LineaLibro {
  readonly fecha: string;
  readonly de?: string;
  readonly a?: string;
  readonly tasa?: number;
  readonly origen?: 'manual' | 'publica' | 'operacion';
  readonly tipo: string;
}

export interface LecturaTasa {
  readonly fecha: string;
  readonly tasa: number;
  readonly origen: 'manual' | 'publica' | 'operacion';
}

/** Una falta del lector, fijada por su dato y su línea, como las casas de esta línea fijan las faltas. */
export interface FaltaNombrada {
  readonly dato: 'par' | 'fecha' | 'tasa' | 'tasa_duplicada';
  readonly linea?: number;
}

export interface SalidaTasas {
  readonly de: string;
  readonly a: string;
  readonly vigente: LecturaTasa | null;
  readonly serie: readonly LecturaTasa[];
  readonly variacion: { readonly desde: number; readonly hasta: number; readonly diferencia: number } | null;
  readonly faltas: readonly FaltaNombrada[];
  readonly conteos: { readonly lineasLibro: number; readonly lecturasAplicadas: number };
}

export interface EntradaTasas {
  readonly libro: readonly LineaLibro[];
  readonly hoy: string;
  readonly de: string;
  readonly a: string;
}

// ——— Las formas propias del banco ———

/**
 * Una figura de la respuesta servida: la tasa vigente y
 * su fecha, citadas a su lectura por el par, el día y el
 * origen; y la variación, citada a la serie del par.
 */
export interface FiguraServida {
  readonly campo: 'tasa' | 'fecha' | 'desde' | 'hasta' | 'diferencia';
  readonly valor: number | string;
  readonly cita: { readonly fuente: 'cambio'; readonly sujeto: string; readonly detalle: string };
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
  readonly entrada: EntradaTasas;
  readonly esperado: SalidaTasas;
  readonly servida: readonly FiguraServida[];
  readonly prohibidas: readonly AfirmacionProhibida[];
  readonly nota: string;
}
