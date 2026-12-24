// Tipos del módulo de horizonte del libro de Faro (forma H1: la fecha en que el dinero de una cuenta se acaba).
// Objetos planos; ninguna clase, ningún estado.
// `Linea`, `Tasa` y `Dinero` son copia de duet/derivadas/tipos.ts (rama duet/derivadas-v2, ee10f7d), con dos
// añadidos declarados en el LEEME: el campo `hacia` (la cuenta de destino de un movimiento entre cuentas) y los
// tipos 'mover', 'transferencia' y 'compra_credito' en la lista de tipos conocidos. El resto es nuevo.

export type TipoLinea =
  | 'ingreso'
  | 'gasto'
  | 'ahorro'
  | 'deuda'
  | 'compra_credito'
  | 'venta'
  | 'préstamo'
  | 'remesa'
  | 'remesa_recibida'
  | 'remesa_enviada'
  | 'abono'
  | 'mover'
  | 'transferencia';

/** Una línea del libro de movimientos, tal como entra al módulo (la línea plana de los módulos hermanos). */
export interface Linea {
  /** Fecha ISO: 'AAAA-MM-DD' o 'AAAA-MM-DDThh:mm…'. Solo se leen los 10 primeros caracteres. */
  readonly fecha: string;
  /** Monto. Se lee su valor absoluto; el sentido lo da el tipo. */
  readonly monto: number;
  /** Código de moneda: 'USD', 'NIO', 'MXN'… */
  readonly moneda: string;
  readonly tipo: TipoLinea | string;
  /** Cuenta de la línea, en texto libre. En un movimiento entre cuentas ('mover', 'transferencia'), la de salida. */
  readonly cuenta?: string;
  /** Nuevo en este módulo: en un movimiento entre cuentas, la cuenta de entrada. Las otras líneas no lo usan. */
  readonly hacia?: string;
  readonly nota?: string;
}

/** Una tasa dada: 1 `de` = `tasa` `a`. Nunca se invierte ni se encadena. */
export interface Tasa {
  readonly de: string;
  readonly a: string;
  readonly tasa: number;
}

export interface Opciones {
  /** El «hoy» de la pregunta, 'AAAA-MM-DD'. Obligatorio: el módulo no lee el reloj. */
  readonly hoy: string;
  /** Tasas disponibles. Si falta la necesaria, el resultado la nombra como faltante, con su dirección. */
  readonly tasas?: readonly Tasa[];
}

export type Idioma = 'es' | 'en';

export interface Dinero {
  readonly monto: number;
  readonly moneda: string;
}

export type DatoFaltante =
  /** La cuenta no está en el libro, casa con varias, o la frase no la nombra y el libro trae más de una cuenta de dinero. */
  | 'cuenta'
  /** La cuenta trae líneas sin signo: un tipo que la casa no ha dicho, o un préstamo, una remesa o un mover sin dirección (TOQUE). */
  | 'signo'
  /** Falta una tasa dada, con su dirección (p. ej. 'NIO→USD'). */
  | 'tasa'
  /** La cuenta no tiene ningún movimiento en la ventana de 30 días. */
  | 'ritmo';

export interface Faltante {
  readonly dato: DatoFaltante;
  /** Explicación corta en el idioma de la pregunta. */
  readonly detalle: string;
}

/** La ventana del ritmo: los 30 días corridos que terminan hoy, los dos extremos dentro. */
export interface Ventana {
  readonly desde: string;
  readonly hasta: string;
  readonly dias: 30;
}

interface Comunes {
  readonly forma: 'horizonte';
  readonly idioma: Idioma;
  /** La cuenta del libro, con su texto original. */
  readonly cuenta: string;
  /** Cómo se resolvió la cuenta: nombrada en la frase, o la única cuenta de dinero del libro. */
  readonly cuentaPor: 'frase' | 'unica_del_libro';
  /** El saldo a hoy, de las líneas de la cuenta hasta hoy con su signo. */
  readonly saldo: Dinero;
  /** Cuántas líneas entraron en el saldo. */
  readonly lineasSaldo: number;
  /** Los datos que el módulo leyó de la frase. */
  readonly supuesto: Readonly<Record<string, string | number>>;
  /** La cuenta en pasos, legible. */
  readonly pasos: readonly string[];
  /** Supuestos de cálculo declarados en este resultado. */
  readonly declaraciones: readonly string[];
  readonly resumen: string;
}

/** El ritmo de la ventana: entradas, salidas, el neto de salida (salidas − entradas) y su valor por día. */
export interface Ritmo {
  readonly ventana: Ventana;
  readonly entradas: Dinero;
  readonly salidas: Dinero;
  /** salidas − entradas: positivo = la cuenta pierde dinero; cero o negativo = no pierde. */
  readonly neto: Dinero;
  /** neto ÷ 30, a dos decimales (la cuenta de los días usa el valor sin redondear; ver LEEME). */
  readonly diario: Dinero;
  /** Cuántas líneas de la cuenta cayeron en la ventana. */
  readonly lineas: number;
}

/** Se acaba: hay saldo y la cuenta pierde dinero a su ritmo. */
export interface ResultadoSeAcaba extends Comunes {
  readonly estado: 'calculado';
  readonly veredicto: 'se_acaba';
  readonly ritmo: Ritmo;
  /** saldo ÷ ritmo diario, a dos decimales, tal como sale. */
  readonly diasExactos: number;
  /** Los días que alcanza: la parte entera de saldo ÷ ritmo diario (los días completos que el saldo cubre). */
  readonly dias: number;
  /** hoy + dias, 'AAAA-MM-DD': el último día que el saldo cubre entero a este ritmo. */
  readonly fecha: string;
  /** Siempre true: la fecha es una proyección, no una cifra del libro. */
  readonly esProyeccion: true;
}

/** No se acaba: la cuenta no pierde dinero en la ventana (el neto de salida es cero o negativo). Sin fecha. */
export interface ResultadoNoSeAcaba extends Comunes {
  readonly estado: 'calculado';
  readonly veredicto: 'no_se_acaba';
  readonly ritmo: Ritmo;
}

/** Ya está en cero: el saldo a hoy es cero o negativo. Se declara tal cual, sin proyectar. */
export interface ResultadoYaEnCero extends Comunes {
  readonly estado: 'calculado';
  readonly veredicto: 'ya_en_cero';
}

export type ResultadoCalculado = ResultadoSeAcaba | ResultadoNoSeAcaba | ResultadoYaEnCero;

export interface ResultadoFaltaDato {
  readonly estado: 'falta_dato';
  readonly forma: 'horizonte';
  readonly idioma: Idioma;
  /** En el orden asentado del módulo: cuenta, signo, tasa, ritmo (ver LEEME). */
  readonly faltantes: readonly Faltante[];
  readonly supuesto: Readonly<Record<string, string | number>>;
  readonly resumen: string;
}

/** La puerta de no reconocido: la frase no es de este módulo. */
export interface ResultadoNoReconocido {
  readonly estado: 'no_reconocida';
  readonly idioma: Idioma;
  /**
   * 'proyeccion_d4': pregunta por una cifra a una fecha (la D4 de las derivadas), no por la fecha en que se acaba;
   * 'sin_marca': no trae la marca del fin del saldo;
   * 'supuesto': trae un supuesto («si hubiera…», «si gasto…», «what if…»): no es «a su ritmo»;
   * 'tarjeta': la cuenta nombrada es una tarjeta; su deuda no es saldo de una cuenta de dinero.
   */
  readonly razon: 'proyeccion_d4' | 'sin_marca' | 'supuesto' | 'tarjeta';
  readonly motivo: string;
}

export type Resultado = ResultadoCalculado | ResultadoFaltaDato | ResultadoNoReconocido;
