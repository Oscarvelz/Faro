/**
 * Tipos del banco de precisión del modelo de duraciones ·
 * grok/duraciones-precision
 *
 * Las formas del libro y de la salida son las del modelo
 * propuesto por Duet y sellado como propuesta
 * (duet/modelo-duraciones): las líneas planas del libro,
 * con las de tipo 'duracion' como declaraciones del
 * tramo de una cosa (su inicio en la fecha y su fin en
 * el plazo), y el lector `leerDuraciones(libro, { hoy })`
 * que por cada cosa con tramo entrega sus dos días, los
 * días del tramo, los transcurridos, los restantes y su
 * estado. Este banco fija la precisión de lo que ese
 * lector sirve.
 */

/** Una línea del libro, en la forma plana del modelo. Las de tipo 'duracion' son las declaraciones de tramo. */
export interface LineaLibro {
  readonly fecha: string;
  readonly plazo?: string;
  readonly tipo: string;
  readonly cuenta?: string;
}

export interface CosaDuracion {
  readonly cuenta: string;
  readonly inicio: string;
  readonly fin: string;
  readonly diasTotales: number;
  readonly diasTranscurridos: number;
  readonly diasRestantes: number;
  readonly estado: 'por_empezar' | 'en_curso' | 'vencida';
}

/** Una falta del lector, fijada por su dato y su línea, como las casas de esta línea fijan las faltas. */
export interface FaltaNombrada {
  readonly dato: 'cuenta' | 'fecha' | 'plazo' | 'duracion_duplicada';
  readonly linea?: number;
}

export interface SalidaDuraciones {
  readonly duraciones: readonly CosaDuracion[];
  readonly faltas: readonly FaltaNombrada[];
  readonly conteos: {
    readonly lineasLibro: number;
    readonly cosas: number;
    readonly declaracionesAplicadas: number;
  };
}

export interface EntradaDuraciones {
  readonly libro: readonly LineaLibro[];
  readonly hoy: string;
}

// ——— Las formas propias del banco ———

/**
 * Una figura de la respuesta servida: los días del
 * tramo, los transcurridos y los restantes de cada cosa,
 * citados a su tramo por su inicio, su fin y su estado;
 * y el fin, citado a su declaración. No hay figura de
 * duración guardada: la duración sale de los dos días.
 */
export interface FiguraServida {
  readonly posicion: number;
  readonly campo: 'fin' | 'diasTotales' | 'diasTranscurridos' | 'diasRestantes';
  readonly valor: number | string;
  readonly cita: { readonly fuente: 'duraciones'; readonly sujeto: string; readonly detalle: string };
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
  readonly entrada: EntradaDuraciones;
  readonly esperado: SalidaDuraciones;
  readonly servida: readonly FiguraServida[];
  readonly prohibidas: readonly AfirmacionProhibida[];
  readonly nota: string;
}
