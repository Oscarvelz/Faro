/**
 * Tipos del banco de precisión del modelo de saldos ·
 * grok/saldos-precision
 *
 * Las formas del libro y de la salida son las del modelo
 * propuesto por Duet y sellado como propuesta
 * (duet/modelo-saldos): las líneas planas del libro, con
 * las de tipo 'saldo' como lecturas que anclan su cuenta,
 * y el lector `leerSaldos(libro, { hoy })` que por cada
 * cuenta y moneda con lectura entrega el declarado de la
 * lectura vigente, la diferencia en la lectura y el saldo
 * anclado. Este banco fija la precisión de lo que ese
 * lector sirve.
 */

/** Una línea del libro, en la forma plana del modelo: el monto de un movimiento es absoluto y el signo lo da el tipo. */
export interface LineaLibro {
  readonly fecha: string;
  readonly monto: number;
  readonly moneda: string;
  readonly tipo: string;
  readonly cuenta?: string;
  readonly hacia?: string;
  readonly direccion?: 'recibido' | 'enviado';
}

export interface PosicionSaldo {
  readonly cuenta: string;
  readonly moneda: string;
  readonly declarado: number;
  readonly fechaLectura: string;
  readonly diferenciaEnLectura: number;
  readonly saldo: number;
  readonly lecturas: number;
}

/** Una falta del lector, fijada por su dato y su línea, como las casas de esta línea fijan las faltas. */
export interface FaltaNombrada {
  readonly dato: 'cuenta' | 'fecha' | 'monto' | 'saldo_duplicado';
  readonly linea?: number;
}

export interface SalidaSaldos {
  readonly saldos: readonly PosicionSaldo[];
  readonly faltas: readonly FaltaNombrada[];
  readonly conteos: {
    readonly lineasLibro: number;
    readonly posiciones: number;
    readonly lecturasAplicadas: number;
  };
}

export interface EntradaSaldos {
  readonly libro: readonly LineaLibro[];
  readonly hoy: string;
}

// ——— Las formas propias del banco ———

/**
 * Una figura de la respuesta servida: el declarado, su
 * fecha, la diferencia y el saldo anclado de cada
 * posición, citados a la lectura por su cuenta.
 */
export interface FiguraServida {
  readonly posicion: number;
  readonly campo: 'declarado' | 'fechaLectura' | 'diferencia' | 'saldo';
  readonly valor: number | string;
  readonly cita: { readonly fuente: 'saldos'; readonly sujeto: string; readonly detalle: string };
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
  readonly entrada: EntradaSaldos;
  readonly esperado: SalidaSaldos;
  readonly servida: readonly FiguraServida[];
  readonly prohibidas: readonly AfirmacionProhibida[];
  readonly nota: string;
}
