// Tipos del módulo calculadora de Faro (primera tajada).
// Objetos planos; ninguna clase, ningún estado. Todo es nuevo: nada se copia de los módulos hermanos.

export type Idioma = 'es' | 'en';

/** Las seis operaciones del encargo. */
export type Operacion = 'porcentaje' | 'fraccion' | 'suma' | 'resta' | 'multiplicacion' | 'division';

/** Una cifra tal como se leyó de la frase. */
export interface Cifra {
  /** Su valor (la lectura es exacta; aquí va como número de JavaScript). */
  readonly valor: number;
  /** El trozo de la frase que la dio, normalizado (sin tildes ni signos). */
  readonly texto: string;
  /** 'digitos', 'palabras' o 'mixta' («3 mil»). */
  readonly lectura: 'digitos' | 'palabras' | 'mixta';
  /** La moneda nombrada junto a la cifra («$», «dólares», «córdobas»…), o null. */
  readonly moneda: string | null;
}

export interface ResultadoCalculado {
  readonly estado: 'calculado';
  readonly idioma: Idioma;
  readonly operacion: Operacion;
  /**
   * porcentaje: [porcentaje, base]; fraccion: [numerador, denominador, base];
   * suma, resta, multiplicacion, division: [primera cifra, segunda cifra].
   */
  readonly operandos: readonly number[];
  /** La operación leída, en palabras canónicas del idioma: «15 por ciento de 2.300», «2.300 entre 4», «half of 450». */
  readonly leido: string;
  /** El resultado a dos decimales (mitad lejos del cero). */
  readonly resultado: number;
  /** true si el valor exacto no cabe en dos decimales y se redondeó. */
  readonly redondeado: boolean;
  /** El valor exacto como fracción en su mínima expresión: «345», «100/3», «-75». */
  readonly exacto: string;
  /** La moneda nombrada en la frase, si la hay (una sola); el módulo no convierte nada. */
  readonly moneda: string | null;
  /** La operación con su paso: «15 por ciento de 2.300 = 0,15 × 2.300 = 345». */
  readonly paso: string;
  /** Las cifras leídas de la frase, en orden. */
  readonly cifras: readonly Cifra[];
  /** Supuestos y decisiones declarados en este resultado. */
  readonly declaraciones: readonly string[];
  readonly resumen: string;
}

export type DatoFaltante =
  /** El porcentaje no trae su cifra («el por ciento de 2.300»). */
  | 'porcentaje'
  /** El porcentaje o la fracción no traen la cifra de la que se sacan («el 15 por ciento», «la mitad de»). */
  | 'base'
  /** La operación de dos cifras no trae la primera («entre 4»). */
  | 'primer_operando'
  /** La operación de dos cifras no trae la segunda («2.300 entre»). */
  | 'segundo_operando'
  /** La división es por cero: no tiene resultado; falta un divisor distinto de cero. */
  | 'divisor_distinto_de_cero';

export interface ResultadoFaltaDato {
  readonly estado: 'falta_dato';
  readonly idioma: Idioma;
  readonly operacion: Operacion;
  readonly faltante: DatoFaltante;
  /** Lo que sí se leyó de la operación. */
  readonly leido: string;
  readonly cifras: readonly Cifra[];
  /** Explicación corta en el idioma de la frase. */
  readonly detalle: string;
  readonly resumen: string;
}

export type RazonNoReconocida =
  /** «si hubiera…», «si no hubiera…», «si dejo de…», «if I had…»: la frase es de los contrafactuales. */
  | 'supuesto'
  /** Dos operaciones o más en la frase: este módulo no encadena; quien llama decide. */
  | 'cadena'
  /** El porcentaje o la fracción se sacan de algo que no es una cifra de la frase («de mis ingresos»). */
  | 'base_fuera_de_la_frase'
  /** La operación de dos cifras tiene un lado que no es una cifra de la frase («mi sueldo menos 125»). */
  | 'operando_fuera_de_la_frase'
  /** «¿Qué porcentaje es 345 de 2.300?»: forma que el encargo no lista. */
  | 'forma_fuera_del_encargo'
  /** Una cifra en dígitos cuyos separadores no se resuelven en el idioma de la frase («2,300» en español). */
  | 'cifra_ambigua'
  /** La frase trae una cifra que no es operando de la operación. */
  | 'cifra_suelta'
  /** Las cifras nombran dos monedas distintas: la cuenta necesitaría una tasa. */
  | 'dos_monedas'
  /** La frase no trae ninguna operación con cifras. */
  | 'sin_operacion';

/** La puerta de no reconocido: la frase no es de este módulo, o el módulo no la toma. */
export interface ResultadoNoReconocido {
  readonly estado: 'no_reconocida';
  readonly idioma: Idioma;
  readonly razon: RazonNoReconocida;
  /** El dueño de la frase, cuando se sabe: el módulo hermano, o «quien_llama» en la cadena. */
  readonly dueno?: 'contrafactual' | 'derivadas' | 'quien_llama';
  readonly motivo: string;
}

export type Resultado = ResultadoCalculado | ResultadoFaltaDato | ResultadoNoReconocido;
