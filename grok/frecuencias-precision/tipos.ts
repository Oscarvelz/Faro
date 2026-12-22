/**
 * Tipos del banco de precisión del modelo de frecuencias ·
 * grok/frecuencias-precision
 *
 * Las formas del libro y de la salida son las del modelo
 * propuesto por Duet y sellado como propuesta
 * (duet/modelo-frecuencias): las líneas planas del libro,
 * con las de tipo 'programa' que traen `cada` como
 * declaraciones del patrón de una cosa (su intervalo, su
 * unidad y su ancla en la fecha), y el lector
 * `leerFrecuencias(libro, { hoy, desde, hasta })` que por
 * cada cosa entrega su patrón, sus ocurrencias en la
 * ventana, la próxima y las veces. Este banco fija la
 * precisión de lo que ese lector sirve.
 */

export type UnidadFrecuencia = 'dias' | 'semanas' | 'meses' | 'anos';

/** Una línea del libro, en la forma plana del modelo. Las de tipo 'programa' con `cada` son las declaraciones. */
export interface LineaLibro {
  readonly fecha: string;
  readonly tipo: string;
  readonly cuenta?: string;
  readonly cada?: number;
  readonly unidad?: string;
}

export interface CosaFrecuencia {
  readonly cuenta: string;
  readonly cada: number;
  readonly unidad: UnidadFrecuencia;
  readonly ocurrencias: readonly string[];
  readonly proxima: string;
  readonly veces: number;
}

/** Una falta del lector, fijada por su dato y su línea, como las casas de esta línea fijan las faltas. */
export interface FaltaNombrada {
  readonly dato: 'cuenta' | 'fecha' | 'frecuencia' | 'frecuencia_duplicada';
  readonly linea?: number;
}

export interface SalidaFrecuencias {
  readonly frecuencias: readonly CosaFrecuencia[];
  readonly faltas: readonly FaltaNombrada[];
  readonly conteos: {
    readonly lineasLibro: number;
    readonly cosas: number;
    readonly declaracionesAplicadas: number;
  };
}

export interface EntradaFrecuencias {
  readonly libro: readonly LineaLibro[];
  readonly hoy: string;
  readonly desde: string;
  readonly hasta: string;
}

// ——— Las formas propias del banco ———

/**
 * Una figura de la respuesta servida: el intervalo de
 * cada cosa, citado a su patrón; cada ocurrencia de la
 * ventana, citada a su patrón en esa ventana; la próxima,
 * citada a su patrón calculado a hoy; y las veces,
 * citadas a la ventana. Ninguna ocurrencia se cita a una
 * fecha guardada: el patrón es la única fuente.
 */
export interface FiguraServida {
  readonly posicion: number;
  readonly campo: 'cada' | 'ocurrencia' | 'proxima' | 'veces';
  readonly ocurrencia?: number;
  readonly valor: number | string;
  readonly cita: { readonly fuente: 'frecuencias'; readonly sujeto: string; readonly detalle: string };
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
  readonly entrada: EntradaFrecuencias;
  readonly esperado: SalidaFrecuencias;
  readonly servida: readonly FiguraServida[];
  readonly prohibidas: readonly AfirmacionProhibida[];
  readonly nota: string;
}
