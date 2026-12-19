// Tipos del módulo reparto de Faro (primera tajada: R1 y R2).
// Objetos planos; ninguna clase, ningún estado. `Idioma`, `Operacion` y `Cifra` son copia declarada de
// duet/calculadora/tipos.ts (8c5fed1), que la lectura de cifras copiada necesita; el resto es nuevo.

export type Idioma = 'es' | 'en';

/** Las operaciones de la calculadora (copia): la lectura copiada reconoce sus operadores, y la cadena los nombra. */
export type Operacion = 'porcentaje' | 'fraccion' | 'suma' | 'resta' | 'multiplicacion' | 'division';

/** Una cifra tal como se leyó de la frase (copia). */
export interface Cifra {
  readonly valor: number;
  /** El trozo de la frase que la dio, normalizado (sin tildes ni signos). */
  readonly texto: string;
  readonly lectura: 'digitos' | 'palabras' | 'mixta';
  /** La moneda nombrada junto a la cifra, o null. */
  readonly moneda: string | null;
}

/** Una parte del reparto. */
export interface Parte {
  /** El nombre tal como vino en la frase («Carlos», «yo», «mí», «me»), o null si las partes vinieron por número. */
  readonly nombre: string | null;
  /** R2: la fracción leída en su mínima expresión («1/2», «1/3»); null en la R1 y en el resto calculado. */
  readonly fraccion: string | null;
  /** R2: la fracción como se dijo («la mitad», «un tercio», «half», «a third»); null si no hay. */
  readonly fraccionLeida: string | null;
  /** true solo para «el resto» de la R2: total menos las partes nombradas. */
  readonly calculada: boolean;
  /** Lo que toca, a dos decimales. */
  readonly monto: number;
  /** El valor exacto antes de llevarlo a dos decimales, como fracción en su mínima expresión («900/7», «450»). */
  readonly exacto: string;
  /** true si `monto` no es el valor exacto (se cortó al centavo, o, en el resto, lleva el redondeo de las otras). */
  readonly redondeado: boolean;
}

export interface Reconciliacion {
  /** La suma de los montos de todas las partes, a dos decimales. */
  readonly sumaPartes: number;
  /** Lo que sobra por llevar las partes a dos decimales: no se reparte en silencio ni se carga a nadie. */
  readonly sobrante: number;
  /** R2 sin «resto»: lo que las fracciones nombradas no cubren (a dos decimales). 0 en la R1. */
  readonly sinAsignar: number;
  readonly total: number;
  /** sumaPartes + sobrante + sinAsignar = total, al centavo. Siempre true; la prueba lo comprueba. */
  readonly cierra: boolean;
}

export interface ResultadoRepartido {
  readonly estado: 'repartido';
  readonly idioma: Idioma;
  /** R1: partes iguales; R2: fracciones nombradas. */
  readonly forma: 'R1' | 'R2';
  /** R1: de dónde salió el número de partes: la lista nombrada o el número dicho. R2: 'fracciones'. */
  readonly origenPartes: 'lista' | 'numero' | 'fracciones';
  readonly total: number;
  /** La cantidad escrita con los separadores del idioma («2.300,50», «2,300.50»). */
  readonly totalTexto: string;
  /** La moneda nombrada junto a la cantidad («USD», «NIO»…), o null si la frase no nombra ninguna. */
  readonly moneda: string | null;
  readonly numeroPartes: number;
  /** R1: lo que toca a cada parte (a dos decimales, cortado hacia abajo). null en la R2. */
  readonly porParte: number | null;
  readonly partes: readonly Parte[];
  readonly reconciliacion: Reconciliacion;
  readonly cifras: readonly Cifra[];
  /** Supuestos y decisiones declarados en este resultado. */
  readonly declaraciones: readonly string[];
  /** Una línea: «900 USD entre 3 (Carlos, Luis, yo): tocan 300 a cada uno; no sobra nada.» */
  readonly resumen: string;
}

export type DatoFaltante =
  /** La frase reparte pero no trae la cantidad, y no nombra de dónde sale («reparte entre Carlos y Luis»). */
  | 'cantidad'
  /** La frase reparte pero no dice entre cuántas partes («reparto 900, ¿cuánto toca a cada uno?», «entre mis hijos»). */
  | 'partes';

export interface ResultadoFaltaDato {
  readonly estado: 'falta_dato';
  readonly idioma: Idioma;
  readonly forma: 'R1' | 'R2';
  readonly faltante: DatoFaltante;
  readonly detalle: string;
  readonly resumen: string;
}

export type RazonNoReconocida =
  /** «si hubiera repartido…», «if I had split…»: supuesto de los contrafactuales. */
  | 'supuesto'
  /** La frase no reparte: no trae marca de reparto ni partes («¿cuánto es 2300 entre 4?» es de la calculadora). */
  | 'sin_reparto'
  /** Reparte y además opera (sobre una parte, o antes de repartir): este módulo no encadena. */
  | 'cadena'
  /** Lo que se reparte no es una cifra de la frase («repartí lo del sueldo entre mis hijos»): la base la pone quien llama. */
  | 'base_fuera_de_la_frase'
  /** Una sola parte no es reparto. */
  | 'una_sola_parte'
  /** R2: las fracciones nombradas pasan del entero; una parte negativa no se inventa. */
  | 'fracciones_exceden_el_entero'
  /** Las partes no se dejan leer sin adivinar (una cifra dentro de un nombre, «con Carlos», dos «resto»…). */
  | 'partes_no_reconocidas'
  /** Una forma que el encargo no lista: partes por porcentaje («el 50 % para Carlos»). Hueco para la casa. */
  | 'forma_fuera_del_encargo'
  /** La cantidad trae más de dos decimales: los montos de la casa van a dos decimales. */
  | 'cantidad_con_mas_de_dos_decimales'
  /** Una cifra en dígitos cuyos separadores no se resuelven en el idioma de la frase (copia de la calculadora). */
  | 'cifra_ambigua'
  /** La frase trae una cifra que no es ni la cantidad ni el número de partes. */
  | 'cifra_suelta';

export interface ResultadoNoReconocido {
  readonly estado: 'no_reconocida';
  readonly idioma: Idioma;
  readonly razon: RazonNoReconocida;
  /** Quién toma la frase, cuando se sabe: el módulo hermano, o quien llama. */
  readonly dueno?: 'contrafactual' | 'calculadora' | 'quien_llama';
  /** En la cadena: las operaciones leídas, en orden («repartir», «la mitad», «por ciento»…). */
  readonly operaciones?: readonly string[];
  /** En el exceso: cuánto pasan del entero las fracciones, como fracción y como monto a dos decimales. */
  readonly exceso?: { readonly fraccion: string; readonly monto: number };
  readonly motivo: string;
}

export type Resultado = ResultadoRepartido | ResultadoFaltaDato | ResultadoNoReconocido;
