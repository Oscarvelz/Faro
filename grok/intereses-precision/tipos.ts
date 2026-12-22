/**
 * Tipos del banco de precisión del modelo de intereses ·
 * grok/intereses-precision
 *
 * Las formas del libro y de la salida son las del modelo
 * propuesto por Duet y sellado como propuesta
 * (duet/modelo-intereses): las líneas planas del libro,
 * con las de tipo 'interes' como lecturas que nombran el
 * cargo de interés de una deuda, y el lector
 * `leerIntereses(libro, { hoy, desde, hasta })` que por
 * cada deuda con lecturas en la ventana entrega el total
 * del periodo, su último cargo y su conteo, y los
 * totales por moneda. Este banco fija la precisión de lo
 * que ese lector sirve.
 */

/** Una línea del libro, en la forma plana del modelo. Las de tipo 'interes' son las lecturas del registro. */
export interface LineaLibro {
  readonly fecha: string;
  readonly monto: number;
  readonly moneda: string;
  readonly tipo: string;
  readonly cuenta?: string;
}

export interface DeudaInteres {
  readonly cuenta: string;
  readonly moneda: string;
  readonly totalPeriodo: number;
  readonly ultimoCargo: { readonly fecha: string; readonly monto: number };
  readonly lecturas: number;
}

/** Una falta del lector, fijada por su dato y su línea, como las casas de esta línea fijan las faltas. */
export interface FaltaNombrada {
  readonly dato: 'cuenta' | 'fecha' | 'monto' | 'interes_duplicado';
  readonly linea?: number;
}

export interface SalidaIntereses {
  readonly porDeuda: readonly DeudaInteres[];
  readonly totales: readonly { readonly moneda: string; readonly monto: number }[];
  readonly faltas: readonly FaltaNombrada[];
  readonly conteos: {
    readonly lineasLibro: number;
    readonly deudas: number;
    readonly lecturasAplicadas: number;
  };
}

export interface EntradaIntereses {
  readonly libro: readonly LineaLibro[];
  readonly hoy: string;
  readonly desde: string;
  readonly hasta: string;
}

// ——— Las formas propias del banco ———

/**
 * Una figura de la respuesta servida: el total y el
 * último cargo de cada deuda, citados a su deuda por su
 * moneda y su ventana; y los totales por moneda.
 * `posicion` es el índice en porDeuda, o en totales para
 * el campo 'totalMoneda'.
 */
export interface FiguraServida {
  readonly posicion: number;
  readonly campo: 'totalPeriodo' | 'ultimoMonto' | 'ultimaFecha' | 'totalMoneda';
  readonly valor: number | string;
  readonly cita: { readonly fuente: 'intereses'; readonly sujeto: string; readonly detalle: string };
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
  readonly entrada: EntradaIntereses;
  readonly esperado: SalidaIntereses;
  readonly servida: readonly FiguraServida[];
  readonly prohibidas: readonly AfirmacionProhibida[];
  readonly nota: string;
}
