/**
 * Tipos del modelo propuesto del saldo declarado · duet/modelo-saldos
 *
 * Propuesta en papel: la forma plana de las piezas de esta linea,
 * como modelo ejecutable de la lectura. La casa, si el censo lo
 * sostiene, lo construye en la forma real del libro (la lectura de
 * tarjeta estirada a toda cuenta, cifras en menores).
 */

/** Una linea del libro, en la forma plana de esta linea: el monto es absoluto y el signo lo da el tipo. */
export interface LineaLibro {
  readonly fecha: string;
  readonly monto: number;
  readonly moneda: string;
  readonly tipo: string;
  readonly cuenta?: string;
  readonly hacia?: string;
  readonly direccion?: 'recibido' | 'enviado';
}

/** Una posicion de saldo declarado: una cuenta en una moneda, con su lectura vigente. */
export interface PosicionSaldo {
  /** El nombre que se muestra: el de la primera escritura de la identidad. */
  readonly cuenta: string;
  readonly moneda: string;
  /** El saldo declarado por la lectura vigente, con su signo. */
  readonly declarado: number;
  /** El dia de la lectura vigente. */
  readonly fechaLectura: string;
  /** Lo que los movimientos suman hasta el dia de la lectura, menos el declarado: cero, cuadra. */
  readonly diferenciaEnLectura: number;
  /** El declarado mas los movimientos posteriores al dia de la lectura. */
  readonly saldo: number;
  /** Cuantas lecturas de la posicion entraron hasta hoy. */
  readonly lecturas: number;
}

export interface Falta {
  readonly dato: 'cuenta' | 'fecha' | 'monto' | 'saldo_duplicado';
  readonly linea?: number;
  readonly detalle: string;
}

export interface ResultadoSaldos {
  readonly saldos: readonly PosicionSaldo[];
  readonly faltas: readonly Falta[];
  readonly conteos: {
    readonly lineasLibro: number;
    readonly posiciones: number;
    readonly lecturasAplicadas: number;
  };
}

/** Un caso del banco del lector: el libro entero y la salida esperada, fijada a mano. */
export interface CasoBanco {
  readonly id: string;
  readonly descripcion: string;
  readonly libro: readonly LineaLibro[];
  readonly hoy: string;
  readonly esperado: ResultadoSaldos;
}

/** Una frase que usaria este destino: la frase, el dato del lector que consume y el caso que lo sostiene. */
export interface FraseBanco {
  readonly id: string;
  readonly es: string;
  readonly en: string;
  readonly dato: 'declarado' | 'diferenciaEnLectura' | 'saldo';
  readonly casoId: string;
}
