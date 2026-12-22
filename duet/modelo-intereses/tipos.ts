/**
 * Tipos del modelo propuesto del registro de intereses · duet/modelo-intereses
 *
 * Propuesta en papel: la forma plana de las piezas de esta linea,
 * como modelo ejecutable de la lectura. La casa, si el censo lo
 * sostiene, lo construye en la forma real del libro (la lectura por
 * deuda con su dia, su monto y su origen, como las de tarjeta).
 */

/** Una linea del libro, en la forma plana de esta linea. Las de tipo 'interes' son las lecturas del registro. */
export interface LineaLibro {
  readonly fecha: string;
  readonly monto: number;
  readonly moneda: string;
  readonly tipo: string;
  readonly cuenta?: string;
}

/** Una deuda con lecturas de interes en la ventana que se pidio. */
export interface DeudaInteres {
  /** El nombre que se muestra: el de la primera escritura de la identidad. */
  readonly cuenta: string;
  readonly moneda: string;
  /** La suma de los cargos de la ventana. */
  readonly totalPeriodo: number;
  /** Su lectura mas reciente de la ventana. */
  readonly ultimoCargo: { readonly fecha: string; readonly monto: number };
  readonly lecturas: number;
}

export interface Falta {
  readonly dato: 'cuenta' | 'fecha' | 'monto' | 'interes_duplicado';
  readonly linea?: number;
  readonly detalle: string;
}

export interface ResultadoIntereses {
  readonly porDeuda: readonly DeudaInteres[];
  /** Los totales del periodo por moneda, sumados de las mismas lecturas. */
  readonly totales: readonly { readonly moneda: string; readonly monto: number }[];
  readonly faltas: readonly Falta[];
  readonly conteos: {
    readonly lineasLibro: number;
    readonly deudas: number;
    readonly lecturasAplicadas: number;
  };
}

/** Un caso del banco del lector: el libro, la ventana y la salida esperada, fijada a mano. */
export interface CasoBanco {
  readonly id: string;
  readonly descripcion: string;
  readonly libro: readonly LineaLibro[];
  readonly hoy: string;
  readonly desde: string;
  readonly hasta: string;
  readonly esperado: ResultadoIntereses;
}

/** Una frase que usaria este destino: la frase, el dato del lector que consume y el caso que lo sostiene. */
export interface FraseBanco {
  readonly id: string;
  readonly es: string;
  readonly en: string;
  readonly dato: 'totalPeriodo' | 'ultimoCargo' | 'totales';
  readonly casoId: string;
}
