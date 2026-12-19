// Tipos del módulo de contrafactuales de Faro (primera tajada).
// Objetos planos; ninguna clase, ningún estado. La adaptación a los tipos
// reales de la app se hace en casa (ver LEEME.md, «Supuestos sobre el libro»).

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

/** Una línea del libro de movimientos, tal como entra al módulo. */
export interface Linea {
  /** Fecha ISO: 'AAAA-MM-DD' o 'AAAA-MM-DDThh:mm…'. Solo se leen los 10 primeros caracteres. */
  readonly fecha: string;
  /** Monto positivo. El signo lo da el tipo (ver LEEME). */
  readonly monto: number;
  /** Código de moneda: 'USD', 'NIO', 'MXN'… (se aceptan algunos alias, ver LEEME). */
  readonly moneda: string;
  readonly tipo: TipoLinea | string;
  /** Cuenta o destino, en texto libre. */
  readonly cuenta?: string;
  readonly nota?: string;
}

/** Una tasa dada por la persona o por la app: 1 `de` = `tasa` `a`. Nunca se invierte. */
export interface Tasa {
  readonly de: string;
  readonly a: string;
  readonly tasa: number;
}

/**
 * Contexto que pasa la casa (toque del 19 dic, pedido por el asiento temprano).
 * Cada dato se usa solo donde la frase calla, y cada uso se declara en el resultado.
 */
export interface ContextoCasa {
  /**
   * Moneda por omisión, p. ej. 'USD'. Se aplica solo a un monto de la frase que no trae
   * moneda, y solo si todas las líneas legibles del libro están en esa moneda.
   * «Pesos» no es un monto sin moneda: queda como PESOS.
   */
  readonly monedaPorOmision?: string;
  /**
   * Dónde medir cuando la frase no lo dice (formas 2 y 5): una cuenta del libro por su
   * nombre, o lo ahorrado / lo gastado (solo forma 5).
   */
  readonly puntoDeMedida?: { readonly cuenta: string } | { readonly medida: 'ahorro' | 'gasto' };
}

export interface Opciones {
  /** El «hoy» de la pregunta, 'AAAA-MM-DD'. Obligatorio: el módulo no lee el reloj. */
  readonly hoy: string;
  /** Tasas disponibles. Si falta la necesaria, el resultado la nombra como faltante. */
  readonly tasas?: readonly Tasa[];
  /** Contexto de la casa (opcional). Sin él, el módulo se comporta como antes del toque. */
  readonly contexto?: ContextoCasa;
}

export type Forma =
  | 'ahorro_periodico'
  | 'deposito_unico'
  | 'ingreso_hipotetico'
  | 'porcentaje_ingresos'
  | 'hecho_negado'
  | 'cese'
  | 'categoria_negada'
  | 'abono_deuda';

export type Idioma = 'es' | 'en';

export type DatoFaltante =
  | 'monto'
  | 'moneda'
  | 'periodo'
  | 'horas'
  | 'tarifa'
  | 'cuenta'
  | 'tasa'
  | 'porcentaje'
  | 'base_del_porcentaje'
  | 'saldo'
  | 'hecho'
  | 'gasto'
  | 'historial'
  | 'deuda';

export interface Faltante {
  readonly dato: DatoFaltante;
  /** Explicación corta en el idioma de la pregunta. */
  readonly detalle: string;
}

export interface Dinero {
  readonly monto: number;
  readonly moneda: string;
}

export interface Periodo {
  /** Inclusive, 'AAAA-MM-DD'. */
  readonly desde: string;
  /** Inclusive, 'AAAA-MM-DD'. */
  readonly hasta: string;
  /** 'frase' si salió de la pregunta; 'mes_en_curso_por_omision' si la frase no traía periodo. */
  readonly origen: 'frase' | 'mes_en_curso_por_omision';
  /** El trozo de la frase que lo dio, normalizado; vacío si fue por omisión. */
  readonly texto: string;
}

/** La cifra real comparable, cuando el libro la trae. */
export interface Real {
  readonly disponible: boolean;
  /** Presente si disponible. */
  readonly cifra?: Dinero;
  /** Qué mide, en palabras: p. ej. 'ahorro registrado en el periodo'. */
  readonly mide: string;
  /** Cuántas líneas del libro entraron en la cifra. */
  readonly lineas: number;
  /** Si no está disponible, por qué (en el idioma de la pregunta). */
  readonly motivo?: string;
}

export interface ResultadoCalculado {
  readonly estado: 'calculado';
  readonly forma: Forma;
  readonly idioma: Idioma;
  /** La cifra hipotética que la pregunta pide. */
  readonly hipotetica: Dinero;
  /** La cifra real comparable (lo que de verdad pasó), cuando el libro la trae. */
  readonly real: Real;
  /** hipotética − real, solo si las dos existen en la misma moneda. */
  readonly diferencia?: Dinero;
  readonly periodo?: Periodo;
  /** Los datos que el módulo leyó de la frase. */
  readonly supuesto: Readonly<Record<string, string | number>>;
  /** La cuenta en pasos, legible. */
  readonly pasos: readonly string[];
  /** Supuestos de cálculo declarados en este resultado. */
  readonly declaraciones: readonly string[];
  readonly resumen: string;
}

export interface ResultadoFaltaDato {
  readonly estado: 'falta_dato';
  readonly forma: Forma;
  readonly idioma: Idioma;
  readonly faltantes: readonly Faltante[];
  readonly supuesto: Readonly<Record<string, string | number>>;
  readonly resumen: string;
}

export interface ResultadoNoAplica {
  readonly estado: 'no_es_contrafactual' | 'forma_no_reconocida';
  readonly idioma: Idioma;
  readonly motivo: string;
}

export type Resultado = ResultadoCalculado | ResultadoFaltaDato | ResultadoNoAplica;
