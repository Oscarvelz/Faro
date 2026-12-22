/**
 * Tipos del modelo propuesto del registro de horas · duet/modelo-horas
 *
 * Propuesta en papel: la forma plana de las piezas de esta linea,
 * como modelo ejecutable de la lectura. La casa, si el censo lo
 * sostiene, lo construye en la forma real del libro (el asiento de
 * horas atado al trabajo, junto a su ingreso).
 */

/** Una linea del libro, en la forma plana de esta linea. Las de tipo 'horas' son los asientos del registro. */
export interface LineaLibro {
  readonly fecha: string;
  /** En los asientos de horas: la cantidad, que puede traer fraccion. En los movimientos: el monto. */
  readonly monto: number;
  readonly moneda: string;
  readonly tipo: string;
  readonly cuenta?: string;
  readonly hacia?: string;
  readonly direccion?: 'recibido' | 'enviado';
}

/** Un trabajo con horas en la ventana que se pidio. */
export interface TrabajoHoras {
  /** El nombre que se muestra: el de la primera escritura de la identidad. */
  readonly cuenta: string;
  /** La suma de las horas de la ventana. */
  readonly horas: number;
  /** Los dias distintos con asientos en la ventana. */
  readonly dias: number;
  readonly asientos: number;
  /** El ingreso del trabajo en la ventana, en su moneda; null si el trabajo trae mas de una moneda. */
  readonly moneda: string | null;
  /** El ingreso por hora de la ventana; null si falta el ingreso o las horas, o si hay dos monedas. */
  readonly porHora: number | null;
}

export interface Falta {
  readonly dato: 'cuenta' | 'fecha' | 'horas';
  readonly linea?: number;
  readonly detalle: string;
}

export interface ResultadoHoras {
  readonly porTrabajo: readonly TrabajoHoras[];
  readonly faltas: readonly Falta[];
  readonly conteos: {
    readonly lineasLibro: number;
    readonly trabajos: number;
    readonly asientosAplicados: number;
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
  readonly esperado: ResultadoHoras;
}

/** Una frase que usaria este destino: la frase, el dato del lector que consume y el caso que lo sostiene. */
export interface FraseBanco {
  readonly id: string;
  readonly es: string;
  readonly en: string;
  readonly dato: 'horas' | 'porHora' | 'dias';
  readonly casoId: string;
}
