// Tipos del módulo de derivadas del libro de Faro (primera tajada: formas D1, D2, D3).
// Objetos planos; ninguna clase, ningún estado.
// `Linea` y `Tasa` son copia de duet/contrafactual/tipos.ts (rama duet/contrafactual-v3);
// el resto es nuevo. Ver LEEME.md, «Lo copiado».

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

/** Una línea del libro de movimientos, tal como entra al módulo (la misma línea plana de los contrafactuales). */
export interface Linea {
  /** Fecha ISO: 'AAAA-MM-DD' o 'AAAA-MM-DDThh:mm…'. Solo se leen los 10 primeros caracteres. */
  readonly fecha: string;
  /** Monto. Se lee su valor absoluto; el sentido lo da el tipo. */
  readonly monto: number;
  /** Código de moneda: 'USD', 'NIO', 'MXN'… (se aceptan algunos alias, ver LEEME). */
  readonly moneda: string;
  readonly tipo: TipoLinea | string;
  /** Cuenta o destino, en texto libre. */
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
  /** Tasas disponibles. Si falta la necesaria, el resultado la nombra como faltante. */
  readonly tasas?: readonly Tasa[];
}

/** D1 ritmo, D2 parte, D3 diferencia (tajada 1); D4 proyección, D5 meta (tajada 2). */
export type Forma = 'ritmo' | 'parte' | 'diferencia' | 'proyeccion' | 'meta';

export type Idioma = 'es' | 'en';

/** Las clases de línea que este módulo cuenta. */
export type Clase = 'gasto' | 'ingreso' | 'ahorro';

export type Unidad = 'dia' | 'semana' | 'mes' | 'ano';

export type DatoFaltante =
  /** No hay ninguna línea de la clase pedida que case con las marcas, en todo el libro. */
  | 'gasto'
  | 'ingreso'
  | 'ahorro'
  /** D2: la frase no dice qué parte se mide. */
  | 'categoria'
  /** D1: la frase pide un promedio pero no por qué unidad (día, semana, mes, año). */
  | 'unidad'
  | 'periodo'
  | 'historial'
  | 'tasa'
  /** D2: el total es cero o no está en el libro. */
  | 'total'
  /** D4 (tajada 2): la frase no dice hasta cuándo proyectar, o no se resuelve. */
  | 'horizonte'
  /** D5 (tajada 2): la frase no dice la cifra de la meta. */
  | 'meta'
  /** D5 (tajada 2): la frase no dice para cuándo, no se resuelve, o ya pasó. */
  | 'fecha';

export interface Faltante {
  readonly dato: DatoFaltante;
  /** Explicación corta en el idioma de la pregunta. */
  readonly detalle: string;
}

export interface Dinero {
  readonly monto: number;
  readonly moneda: string;
}

export interface Ventana {
  /** Inclusive, 'AAAA-MM-DD'. */
  readonly desde: string;
  /** Inclusive, 'AAAA-MM-DD'. Nunca pasa de hoy. */
  readonly hasta: string;
  /** Días de la ventana, contando los dos extremos. */
  readonly dias: number;
  /** 'frase' si salió de la pregunta; 'tres_meses_por_omision' si la frase no traía periodo. */
  readonly origen: 'frase' | 'tres_meses_por_omision';
  /** El trozo de la frase que la dio, normalizado; vacío si fue por omisión. */
  readonly texto: string;
}

/** Una cifra del libro: su suma, de qué líneas sale y en qué ventana. */
export interface Cifra {
  readonly cifra: Dinero;
  readonly ventana: Ventana;
  /** Cuántas líneas del libro entraron en la cifra. */
  readonly lineas: number;
}

interface Comunes {
  readonly estado: 'calculado';
  readonly idioma: Idioma;
  /** La clase de líneas que mide la pregunta. */
  readonly clase: Clase;
  /** Las marcas con que se buscaron las líneas en cuenta/destino y nota; vacío = toda la clase. */
  readonly marcas: readonly string[];
  /** Los datos que el módulo leyó de la frase. */
  readonly supuesto: Readonly<Record<string, string | number>>;
  /** La cuenta en pasos, legible. */
  readonly pasos: readonly string[];
  /** Supuestos de cálculo declarados en este resultado. */
  readonly declaraciones: readonly string[];
  readonly resumen: string;
}

export interface ResultadoRitmo extends Comunes {
  readonly forma: 'ritmo';
  /** Total de la ventana ÷ días de la ventana × días de la unidad, a dos decimales. */
  readonly ritmo: Dinero;
  readonly unidad: Unidad;
  /** Días que vale la unidad en la cuenta (ver LEEME: mes y año son supuestos declarados). */
  readonly diasUnidad: number;
  /**
   * Qué división usó (toques 1 y 2, ley de la casa del 19 dic): 'meses' = total ÷ meses completos de la
   * ventana (ritmo mensual), × 12 para el ritmo anual, solo con ventana de meses completos;
   * 'dias' = total ÷ días × días de la unidad.
   */
  readonly division: 'meses' | 'dias';
  /** Meses completos de la ventana, cuando la división fue por meses. */
  readonly meses?: number;
  readonly total: Cifra;
}

export interface ResultadoParte extends Comunes {
  readonly forma: 'parte';
  readonly parte: Cifra;
  readonly total: Cifra;
  /** Clase de las líneas del total. */
  readonly claseTotal: Clase;
  /** parte ÷ total × 100, a un decimal. */
  readonly porcentaje: number;
}

export interface ResultadoDiferencia extends Comunes {
  readonly forma: 'diferencia';
  /** El primer periodo que nombra la frase. */
  readonly a: Cifra;
  /** El segundo periodo que nombra la frase. */
  readonly b: Cifra;
  /** a − b, siempre en ese orden, a dos decimales. */
  readonly diferencia: Dinero;
  /** Lo que la frase preguntó: «más» o «menos». */
  readonly sentido: 'mas' | 'menos';
}

// ---------------------------------------------------------------- tajada 2: la proyección

/** El horizonte de una proyección: un número de meses, o los días de mañana a una fecha (o N días/semanas). */
export interface Horizonte {
  readonly tipo: 'meses' | 'dias';
  readonly n: number;
  /** El trozo de la frase que lo dio, normalizado. */
  readonly texto: string;
  /** Fecha final, inclusive, cuando el horizonte llega a una fecha. */
  readonly hasta?: string;
}

/**
 * La base de toda proyección: sin ella la cifra no sale. La ventana medida, lo que sumó, el ritmo usado
 * (por mes o por día), la división de la D1 que lo dio y el horizonte.
 */
export interface BaseProyeccion {
  readonly ventana: Ventana;
  readonly total: Dinero;
  readonly lineas: number;
  readonly ritmo: Dinero;
  readonly ritmoPor: 'mes' | 'dia';
  readonly division: 'meses' | 'dias';
  readonly meses?: number;
  readonly horizonte: Horizonte;
}

export interface ResultadoProyeccion extends Comunes {
  readonly forma: 'proyeccion';
  /** Siempre true: esta cifra es una proyección, no una cifra del libro. */
  readonly esProyeccion: true;
  readonly proyectada: Dinero;
  readonly base: BaseProyeccion;
}

export interface ResultadoMeta extends Comunes {
  readonly forma: 'meta';
  readonly esProyeccion: true;
  readonly veredicto: 'llega' | 'no_llega';
  readonly meta: Dinero;
  /** La fecha de la meta, 'AAAA-MM-DD', resuelta contra hoy. */
  readonly fecha: string;
  /** El ahorro asentado hasta hoy que casa con las marcas. */
  readonly acumulado: { readonly cifra: Dinero; readonly lineas: number };
  /** acumulado + ritmo × horizonte. */
  readonly proyectada: Dinero;
  /** llega: proyectada − meta. */
  readonly margen?: Dinero;
  /** no llega: meta − proyectada. */
  readonly falta?: Dinero;
  readonly base: BaseProyeccion;
}

export type ResultadoCalculado = ResultadoRitmo | ResultadoParte | ResultadoDiferencia | ResultadoProyeccion | ResultadoMeta;

export interface ResultadoFaltaDato {
  readonly estado: 'falta_dato';
  readonly forma: Forma;
  readonly idioma: Idioma;
  /** En el orden de las cercas asentadas (ver LEEME). */
  readonly faltantes: readonly Faltante[];
  readonly supuesto: Readonly<Record<string, string | number>>;
  readonly resumen: string;
}

/** La puerta de no reconocido: la frase no es de este módulo. */
export interface ResultadoNoReconocido {
  readonly estado: 'no_reconocida';
  readonly idioma: Idioma;
  /** 'supuesto': frase de «si hubiera…», «si dejo de…», «if I had…», u otro supuesto; 'sin_forma': no casa con D1, D2 ni D3. */
  readonly razon: 'supuesto' | 'sin_forma';
  readonly motivo: string;
}

export type Resultado = ResultadoCalculado | ResultadoFaltaDato | ResultadoNoReconocido;
