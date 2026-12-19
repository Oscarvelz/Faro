// Tipos del módulo de liquidación del libro de Faro (forma P1: el fin de una deuda a abono fijo).
// Objetos planos; ninguna clase, ningún estado.
// Copias declaradas (ver LEEME, «Lo copiado»): `Linea`, `Tasa` y `Dinero` de duet/derivadas/tipos.ts (rama
// duet/derivadas-v2, ee10f7d), sin cambios en sus campos; `Idioma` y `Operacion` de duet/reparto/tipos.ts (rama
// duet/reparto-v1, 40eb673), que la lectura de cifras copiada necesita. El resto es nuevo.

export type Idioma = 'es' | 'en';

/** Las operaciones de la calculadora (copia): la lectura de cifras copiada reconoce sus operadores. */
export type Operacion = 'porcentaje' | 'fraccion' | 'suma' | 'resta' | 'multiplicacion' | 'division';

export type TipoLinea =
  | 'ingreso'
  | 'gasto'
  | 'ahorro'
  | 'deuda'
  | 'venta'
  | 'préstamo'
  | 'remesa'
  | 'remesa_recibida'
  | 'remesa_enviada'
  | 'abono';

/** Una línea del libro de movimientos, tal como entra al módulo (la línea plana de los módulos hermanos). */
export interface Linea {
  /** Fecha ISO: 'AAAA-MM-DD' o 'AAAA-MM-DDThh:mm…'. Solo se leen los 10 primeros caracteres. */
  readonly fecha: string;
  /** Monto. Se lee su valor absoluto; el sentido lo da el tipo. */
  readonly monto: number;
  /** Código de moneda: 'USD', 'NIO', 'MXN'… */
  readonly moneda: string;
  readonly tipo: TipoLinea | string;
  /** La cuenta, la tarjeta o la persona de la línea, en texto libre. */
  readonly cuenta?: string;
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

export interface Dinero {
  readonly monto: number;
  readonly moneda: string;
}

export type DatoFaltante =
  /** La frase no nombra la deuda y el libro trae varias; la nombrada no está en el libro; o casa con varias. */
  | 'entidad'
  /** La entidad está en el libro pero no trae líneas de deuda; o trae líneas de otro tipo que no sé si suben o bajan lo que se debe. */
  | 'deuda'
  /** Falta una tasa dada, con su dirección (p. ej. 'USD→NIO'). */
  | 'tasa'
  /** El abono de la frase no se lee (ambiguo, sin frecuencia, otra frecuencia, cero), o el libro no da un ritmo de abonos. */
  | 'abono'
  /** Solo en la forma inversa: la frase no trae plazo, o el plazo es cero, no entero, o en pasado sin rueda posible. */
  | 'plazo';

export interface Faltante {
  readonly dato: DatoFaltante;
  /** Explicación corta en el idioma de la pregunta. */
  readonly detalle: string;
}

/** La ventana del ritmo de abonos: la de la D1 por omisión, los tres meses completos antes del mes de hoy. */
export interface VentanaRitmo {
  readonly desde: string;
  readonly hasta: string;
  readonly meses: number;
}

/** El plazo de la forma inversa: cuántos pagos caben, y de dónde sale la cuenta. */
export interface Plazo {
  /** Número de pagos del plazo. */
  readonly pagos: number;
  /** 'conteo': la frase lo cuenta («en 12 meses», «in a year»); 'mes_nombrado': la frase nombra el mes («en diciembre», «by December»). */
  readonly origen: 'conteo' | 'mes_nombrado';
  /** El texto leído de la frase. */
  readonly texto: string;
  /** Con origen 'mes_nombrado': el mes (1-12) y el año en que cae el último pago. */
  readonly mes?: number;
  readonly anio?: number;
  /** Con origen 'mes_nombrado': true si el mes nombrado rodó al año siguiente (ver `leerPlazo`). */
  readonly rueda?: boolean;
}

/** El abono mensual usado y su origen. */
export interface Abono {
  /** El abono al mes en la moneda de la deuda, a dos decimales: la cifra de cada pago completo. */
  readonly mensual: Dinero;
  /** 'frase': la frase lo nombra; 'ritmo_del_libro': la D1 sobre los abonos de la entidad, copiada y declarada;
   *  'plazo': la forma inversa lo calcula de la deuda y el plazo. */
  readonly origen: 'frase' | 'ritmo_del_libro' | 'plazo';
  /** Con origen 'plazo': el plazo del que el abono sale. */
  readonly plazo?: Plazo;
  /** Con origen 'frase': la cifra tal como vino, en su moneda (antes de convertir), y el texto leído. */
  readonly leido?: { readonly cifra: Dinero; readonly texto: string; readonly monedaDeLaFrase: boolean; readonly tasa: number };
  /** Con origen 'ritmo_del_libro': la ventana, lo abonado en ella y cuántas líneas. */
  readonly ritmo?: { readonly ventana: VentanaRitmo; readonly total: Dinero; readonly lineas: number };
}

interface Comunes {
  /** 'liquidacion': la forma directa (la frase da el abono y se pide la fecha); 'liquidacion_inversa': la frase
   *  da el plazo y se pide el abono (corrección de la v1, orden de la casa). */
  readonly forma: 'liquidacion' | 'liquidacion_inversa';
  readonly idioma: Idioma;
  /** La entidad de la deuda (la tarjeta o la persona), con el texto de su cuenta en el libro. */
  readonly entidad: string;
  /** Cómo se resolvió: nombrada en la frase, o la única deuda del libro. */
  readonly entidadPor: 'frase' | 'unica_del_libro';
  /** La deuda de hoy: lo registrado menos lo abonado, hasta hoy. Puede ser cero o negativa (abonado de más). */
  readonly deuda: Dinero;
  readonly registrado: Dinero;
  readonly abonado: Dinero;
  /** Cuántas líneas entraron en la deuda. */
  readonly lineasDeuda: number;
  /** Los datos que el módulo leyó de la frase. */
  readonly supuesto: Readonly<Record<string, string | number>>;
  readonly pasos: readonly string[];
  readonly declaraciones: readonly string[];
  readonly resumen: string;
}

/** La deuda se liquida: hay deuda y hay abono. */
export interface ResultadoSeLiquida extends Comunes {
  readonly estado: 'calculado';
  readonly veredicto: 'se_liquida';
  readonly abono: Abono;
  /** Número de pagos: la deuda entre el abono, hacia arriba (el último puede ser menor). */
  readonly pagos: number;
  /** Pagos de la cifra completa del abono. Igual a `pagos` si la cuenta es exacta; uno menos si no. */
  readonly pagosCompletos: number;
  /** El último pago: el abono si es exacto; lo que queda si no. */
  readonly ultimoPago: Dinero;
  readonly exacto: boolean;
  /** Solo en la forma inversa: el plazo del que salió el abono. */
  readonly plazo?: Plazo;
  /** La fecha del primer pago (hoy + 1 mes) y la del último (hoy + `pagos` meses), con la regla del día del LEEME. */
  readonly primerPago: string;
  readonly fechaUltimoPago: string;
  /** Siempre true: esta pieza liquida sin interés porque el libro no trae tasas. */
  readonly sinInteres: true;
  /** Siempre true: las fechas son una proyección a abono fijo, no cifras del libro. */
  readonly esProyeccion: true;
}

/** La deuda ya está en cero: no hay pagos que hacer. */
export interface ResultadoYaEnCero extends Comunes {
  readonly estado: 'calculado';
  readonly veredicto: 'ya_en_cero';
}

/** Lo abonado pasa lo registrado: la deuda es negativa y el exceso se nombra. Sin pagos. */
export interface ResultadoAFavor extends Comunes {
  readonly estado: 'calculado';
  readonly veredicto: 'a_favor';
  /** Lo abonado de más, en positivo. */
  readonly exceso: Dinero;
}

export type ResultadoCalculado = ResultadoSeLiquida | ResultadoYaEnCero | ResultadoAFavor;

export interface ResultadoFaltaDato {
  readonly estado: 'falta_dato';
  readonly forma: 'liquidacion' | 'liquidacion_inversa';
  readonly idioma: Idioma;
  /** En el orden asentado del módulo: entidad (sola); deuda, tasa, abono (en la inversa: plazo en el lugar del abono) (ver LEEME). */
  readonly faltantes: readonly Faltante[];
  readonly supuesto: Readonly<Record<string, string | number>>;
  readonly resumen: string;
}

/** La puerta de no reconocido: la frase no es de este módulo, o pide lo que su contrato no cubre. */
export interface ResultadoNoReconocido {
  readonly estado: 'no_reconocida';
  readonly idioma: Idioma;
  /**
   * 'supuesto': un contrafactual («si hubiera abonado…»): es de los contrafactuales;
   * 'horizonte': pregunta cuándo se acaba un saldo que se gasta: es del horizonte;
   * 'proyeccion_d4': pide una cifra a una fecha («¿cuánto deberé en marzo?»): es de la D4 de las derivadas;
   * 'sin_marca': no pregunta por el fin de una deuda que se abona;
   * 'interes': nombra una tasa de interés, que no está en el contrato de esta pieza.
   */
  readonly razon: 'supuesto' | 'horizonte' | 'proyeccion_d4' | 'sin_marca' | 'interes';
  readonly motivo: string;
}

export type Resultado = ResultadoCalculado | ResultadoFaltaDato | ResultadoNoReconocido;
