// Tipos del módulo de comparaciones del libro de Faro (primera tajada: formas C1, C2, C3).
// Objetos planos; ninguna clase, ningún estado.
// `Linea`, `Tasa` y `Opciones` son copia de duet/derivadas/tipos.ts (rama duet/derivadas-v1, 66f5493),
// que a su vez copia duet/contrafactual/tipos.ts; el resto es nuevo. Ver LEEME.md, «Lo copiado».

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

/** Una línea del libro de movimientos, tal como entra al módulo (la misma línea plana de los módulos hermanos). */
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

/** C1 = dos frentes en un periodo; C2 = dos ciudadanos; C3 = dos cuentas; C4 = un frente contra su costumbre (tajada 2). */
export type Forma = 'frentes' | 'ciudadanos' | 'cuentas' | 'costumbre';

export type Idioma = 'es' | 'en';

/** Las clases de línea que mide la forma C1. */
export type Clase = 'gasto' | 'ingreso' | 'ahorro';

/**
 * Qué cifra se compara en cada lado.
 * C1: 'gasto' | 'ingreso' | 'ahorro' (total del frente en la ventana).
 * C2: 'por_cobrar' (lo que la persona te debe), 'prestado' (lo que le prestaste, bruto),
 *     'por_pagar' (lo que le debes), 'recibido' (lo que te prestó, bruto).
 * C3: 'saldo' (suma con signo de la cuenta), 'deuda_tarjeta' (deuda − abono de la cuenta).
 */
export type Medida = Clase | 'por_cobrar' | 'prestado' | 'por_pagar' | 'recibido' | 'saldo' | 'deuda_tarjeta';

export type DatoFaltante =
  /** La frase no trae los dos lados que compara. */
  | 'lado'
  /** C1: un frente sin ninguna línea de su clase en todo el libro (gasto, ingreso, ahorro). */
  | 'gasto'
  | 'ingreso'
  | 'ahorro'
  /** C2 y C3: ninguno de los dos lados trae líneas en el libro. */
  | 'registro'
  /** C2: el nombre casa con varias personas del libro. */
  | 'ciudadano'
  /** C3: el nombre casa con varias cuentas del libro. */
  | 'cuenta'
  /** C2 y C3: el lado trae líneas cuyo tipo no dice si suben o bajan lo que se debe. */
  | 'deuda'
  /** C3: la cuenta trae líneas cuyo tipo no dice si suman o restan al saldo. */
  | 'saldo'
  /** C2: la frase pregunta por dos personas pero no qué se mide (debe, prestó…). */
  | 'medida'
  | 'periodo'
  | 'historial'
  | 'tasa';

export interface Faltante {
  readonly dato: DatoFaltante;
  /** El lado al que toca: 'a' (el primero que nombra la frase), 'b' (el segundo) o null (los dos o ninguno). En la C4: 'a' = el periodo medido, 'b' = la ventana base de la costumbre. */
  readonly lado: 'a' | 'b' | null;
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
  /**
   * 'frase': salió del periodo de la pregunta (en C2/C3, para un saldo o una deuda, es el corte: desde el inicio del libro hasta el fin del periodo);
   * 'tres_meses_por_omision': C1 sin periodo; 'todo_el_libro': C2/C3 sin periodo (del inicio del libro a hoy);
   * 'base_costumbre': C4, los tres meses completos anteriores al periodo medido (tajada 2).
   */
  readonly origen: 'frase' | 'tres_meses_por_omision' | 'todo_el_libro' | 'base_costumbre';
  /** El trozo de la frase que la dio, normalizado; vacío si no salió de la frase. */
  readonly texto: string;
}

/** Un lado de la comparación. */
export interface Lado {
  /** El lado como lo nombra la frase, normalizado (sin tildes, sin artículos ni preposiciones). */
  readonly nombre: string;
  /** Las palabras con que se buscó en el libro. */
  readonly marcas: readonly string[];
  /** Su cifra en la moneda de la comparación, a dos decimales. Siempre presente: también en el empate y en el cero declarado. */
  readonly cifra: Dinero;
  /** Cuántas líneas del libro entraron en la cifra. */
  readonly lineas: number;
  /**
   * 'libro': la cifra sale de líneas en la ventana; 'cero_en_ventana': el lado trae líneas en el libro pero ninguna en la ventana (cero declarado);
   * 'sin_registro': C2/C3, el lado no trae ninguna línea en el libro y compara contra cero (declarado).
   */
  readonly registro: 'libro' | 'cero_en_ventana' | 'sin_registro';
  /** C3: la cuenta del libro que casó con el nombre. */
  readonly cuenta?: string;
}

export interface ResultadoComparado {
  readonly estado: 'comparado';
  readonly forma: Forma;
  readonly idioma: Idioma;
  readonly medida: Medida;
  /** El primer lado que nombra la frase. */
  readonly a: Lado;
  /** El segundo lado que nombra la frase. */
  readonly b: Lado;
  /** La ventana declarada, la misma para los dos lados. */
  readonly ventana: Ventana;
  /** Lo que preguntó la frase: «más» o «menos». */
  readonly sentido: 'mas' | 'menos';
  /** El lado de la cifra mayor, o 'empate'. */
  readonly mayor: 'a' | 'b' | 'empate';
  /** El lado que responde la pregunta (el mayor si dice «más», el menor si dice «menos»), o 'empate'. */
  readonly respuesta: 'a' | 'b' | 'empate';
  /** |a − b|, a dos decimales (0 en el empate). */
  readonly diferencia: Dinero;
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
  /** null si ni siquiera se sabe qué forma (falta un lado). */
  readonly forma: Forma | null;
  readonly idioma: Idioma;
  /** En el orden declarado en el LEEME, lado por lado. */
  readonly faltantes: readonly Faltante[];
  readonly supuesto: Readonly<Record<string, string | number>>;
  readonly resumen: string;
}

/** La puerta de no reconocido: la frase no es de este módulo. */
export interface ResultadoNoReconocido {
  readonly estado: 'no_reconocida';
  readonly idioma: Idioma;
  /**
   * 'supuesto': frase de «si hubiera…», «si dejo de…», «if I had…» u otro supuesto (contrafactuales);
   * 'derivadas': dos periodos de un mismo frente (forma D3 de las derivadas);
   * 'sin_forma': no compara dos lados nombrados.
   */
  readonly razon: 'supuesto' | 'derivadas' | 'sin_forma';
  /** El módulo hermano al que pertenece, cuando se sabe. */
  readonly modulo?: 'contrafactual' | 'derivadas';
  readonly motivo: string;
}

// ---------------------------------------------------------------- tajada 2 · forma C4

/** C4: la cifra del frente en el periodo que nombra la frase. */
export interface LadoMedido {
  readonly cifra: Dinero;
  /** El periodo medido (origen 'frase'), cortado en hoy si pasa de hoy. */
  readonly ventana: Ventana;
  readonly lineas: number;
  /** 'libro': hay líneas en el periodo; 'cero_medido': ninguna, con la ventana base cubierta (cero declarado, no es falta). */
  readonly registro: 'libro' | 'cero_medido';
}

/** C4: el ritmo típico del frente, por la ley de la D1, llevado a la medida del periodo medido. */
export interface LadoTipico {
  readonly cifra: Dinero;
  /** La ventana base: los tres meses completos anteriores al periodo medido. */
  readonly ventana: Ventana;
  /** El total del frente en la ventana base. */
  readonly total: Dinero;
  readonly lineas: number;
  /** 'meses': periodo medido de meses completos → total ÷ 3 × meses medidos; 'dias': total ÷ días base × días medidos. */
  readonly division: 'meses' | 'dias';
  /** Meses completos del periodo medido, cuando la división fue por meses. */
  readonly meses?: number;
  readonly diasBase: number;
  readonly diasMedidos: number;
}

export interface ResultadoCostumbre {
  readonly estado: 'comparado';
  readonly forma: 'costumbre';
  readonly idioma: Idioma;
  readonly clase: Clase;
  /** El frente como lo nombra la frase, normalizado; vacío = toda la clase (declarado). */
  readonly frente: string;
  readonly marcas: readonly string[];
  readonly medido: LadoMedido;
  readonly tipico: LadoTipico;
  readonly sentido: 'mas' | 'menos';
  /** Cuál cifra es mayor, o 'empate' (iguales a dos decimales). */
  readonly mayor: 'medido' | 'tipico' | 'empate';
  /** La respuesta a la pregunta: 'si' (fue más, o menos, que de costumbre, como pregunta la frase), 'no' o 'empate'. */
  readonly respuesta: 'si' | 'no' | 'empate';
  /** |medido − típico|, a dos decimales. */
  readonly diferencia: Dinero;
  readonly supuesto: Readonly<Record<string, string | number>>;
  readonly pasos: readonly string[];
  readonly declaraciones: readonly string[];
  readonly resumen: string;
}

export type Resultado = ResultadoComparado | ResultadoCostumbre | ResultadoFaltaDato | ResultadoNoReconocido;
