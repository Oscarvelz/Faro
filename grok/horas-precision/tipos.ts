/**
 * Tipos del banco de precisión del modelo de horas ·
 * grok/horas-precision
 *
 * Las formas del libro y de la salida son las del modelo
 * propuesto por Duet y sellado como propuesta
 * (duet/modelo-horas): las líneas planas del libro, con
 * las de tipo 'horas' como asientos de un trabajo, y el
 * lector `leerHoras(libro, { hoy, desde, hasta })` que
 * por cada trabajo con horas en la ventana entrega su
 * total de horas, sus días y asientos, y su ingreso por
 * hora cuando la ventana trae los dos números en una
 * sola moneda. Este banco fija la precisión de lo que
 * ese lector sirve.
 */

/** Una línea del libro, en la forma plana del modelo. Las de tipo 'horas' son los asientos del registro. */
export interface LineaLibro {
  readonly fecha: string;
  readonly monto: number;
  readonly moneda: string;
  readonly tipo: string;
  readonly cuenta?: string;
  readonly hacia?: string;
  readonly direccion?: 'recibido' | 'enviado';
}

export interface TrabajoHoras {
  readonly cuenta: string;
  readonly horas: number;
  readonly dias: number;
  readonly asientos: number;
  readonly moneda: string | null;
  readonly porHora: number | null;
}

/** Una falta del lector, fijada por su dato y su línea, como las casas de esta línea fijan las faltas. */
export interface FaltaNombrada {
  readonly dato: 'cuenta' | 'fecha' | 'horas';
  readonly linea?: number;
}

export interface SalidaHoras {
  readonly porTrabajo: readonly TrabajoHoras[];
  readonly faltas: readonly FaltaNombrada[];
  readonly conteos: {
    readonly lineasLibro: number;
    readonly trabajos: number;
    readonly asientosAplicados: number;
  };
}

export interface EntradaHoras {
  readonly libro: readonly LineaLibro[];
  readonly hoy: string;
  readonly desde: string;
  readonly hasta: string;
}

// ——— Las formas propias del banco ———

/**
 * Una figura de la respuesta servida: las horas y los
 * días de cada trabajo, citados a sus asientos por la
 * ventana; y el por hora, solo cuando el esperado lo
 * trae, citado a la ventana y a su moneda. Cuando el
 * por hora es nulo no hay figura: el nulo es la
 * respuesta, y servir un número ahí es la prohibida.
 */
export interface FiguraServida {
  readonly posicion: number;
  readonly campo: 'horas' | 'dias' | 'porHora';
  readonly valor: number;
  readonly cita: { readonly fuente: 'horas'; readonly sujeto: string; readonly detalle: string };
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
  readonly entrada: EntradaHoras;
  readonly esperado: SalidaHoras;
  readonly servida: readonly FiguraServida[];
  readonly prohibidas: readonly AfirmacionProhibida[];
  readonly nota: string;
}
