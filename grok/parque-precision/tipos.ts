/**
 * Tipos del banco de precisión del parque de consejos · grok/parque-precision
 *
 * Las formas de entrada y de consejo son las de la especificación
 * cerrada del banco de consejos (duet/consejos-banco v1.1) y de la
 * pieza que la cumple (duet/consejos): este banco consume las
 * mismas vistas y fija los mismos consejos. Lo propio de este
 * banco va al final: la fila de precisión, con la respuesta
 * servida declarada como figuras con su cita.
 */

// ——— Las vistas de entrada, tal como la especificación las declara ———

export interface CategoriaVista {
  readonly categoria: string;
  readonly tope: number;
  readonly gastado: number;
  readonly porcentaje: number | null;
  readonly estado: 'en_rango' | 'cerca_del_tope' | 'en_el_tope' | 'pasado';
}

export interface CompromisoVista {
  readonly fecha: string;
  readonly monto: number;
}

export interface CuentaVista {
  readonly cuenta: string;
  readonly saldo: number;
  readonly comprometido: number;
  readonly libre: number;
  readonly compromisos: readonly CompromisoVista[];
}

export interface HallazgoVista {
  readonly clase: string;
  readonly lineas: readonly number[];
}

export interface LineaVista {
  readonly fecha: string;
  readonly monto: number;
  readonly cuenta?: string;
}

export interface MetaVista {
  readonly nombre: string;
  readonly objetivo: number;
  readonly ahorrado: number;
  readonly fechaInicio: string;
  readonly fechaLimite: string;
}

export interface TarjetaVista {
  readonly cuenta: string;
  readonly diaCorte: number;
  readonly saldo: number;
}

export interface EntradaConsejos {
  readonly hoy: string;
  readonly categorias?: readonly CategoriaVista[];
  readonly cuentas?: readonly CuentaVista[];
  readonly hallazgos?: readonly HallazgoVista[];
  readonly lineas?: readonly LineaVista[];
  readonly metas?: readonly MetaVista[];
  readonly tarjetas?: readonly TarjetaVista[];
}

// ——— Los consejos y la salida del motor, tal como la pieza los da ———

export type TipoConsejo =
  | 'saldo_negativo'
  | 'categoria_disparada'
  | 'meta_atrasada'
  | 'cobro_duplicado'
  | 'tarjeta_cerca_del_corte';

export interface ConsejoSaldoNegativo {
  readonly tipo: 'saldo_negativo';
  readonly cuenta: string;
  readonly saldo: number;
  readonly comprometido: number;
  readonly libre: number;
  readonly fechaCruce: string | null;
  readonly yaNegativo: boolean;
}

export interface ConsejoCategoriaDisparada {
  readonly tipo: 'categoria_disparada';
  readonly categoria: string;
  readonly tope: number;
  readonly gastado: number;
  readonly exceso: number;
  readonly porcentaje: number | null;
}

export interface ConsejoMetaAtrasada {
  readonly tipo: 'meta_atrasada';
  readonly nombre: string;
  readonly objetivo: number;
  readonly ahorrado: number;
  readonly esperado: number;
  readonly atraso: number;
  readonly diasRestantes: number;
  readonly ritmoDiario: number | null;
  readonly vencida: boolean;
}

export interface ConsejoCobroDuplicado {
  readonly tipo: 'cobro_duplicado';
  readonly certeza: 'hecho' | 'sospecha';
  readonly lineas: readonly number[];
  readonly monto: number;
  readonly cuenta: string;
  readonly fecha: string;
}

export interface ConsejoTarjetaCercaDelCorte {
  readonly tipo: 'tarjeta_cerca_del_corte';
  readonly cuenta: string;
  readonly saldo: number;
  readonly fechaCorte: string;
  readonly diasParaCorte: number;
}

export type Consejo =
  | ConsejoSaldoNegativo
  | ConsejoCategoriaDisparada
  | ConsejoMetaAtrasada
  | ConsejoCobroDuplicado
  | ConsejoTarjetaCercaDelCorte;

export type DatoFaltante = 'meta' | 'tarjeta' | 'hallazgo';

export interface FaltaEsperada {
  readonly dato: DatoFaltante;
  readonly indice?: number;
}

export interface ConteosEsperados {
  readonly disparados: number;
  readonly saldoNegativo: number;
  readonly categoriaDisparada: number;
  readonly metaAtrasada: number;
  readonly cobroDuplicado: number;
  readonly tarjetaCercaDelCorte: number;
}

export interface SalidaEsperada {
  readonly consejos: readonly Consejo[];
  readonly faltas: readonly FaltaEsperada[];
  readonly conteos: ConteosEsperados;
}

// ——— Lo propio de este banco: la respuesta servida ———

/** De dónde sale de verdad una cifra servida. */
export type FuenteCita = 'liquidez' | 'presupuesto' | 'metas' | 'auditor' | 'tarjetas' | 'libro';

/**
 * La cita verdadera de una cifra: la fuente cerrada que la produjo
 * y el sujeto al que pertenece. Una cifra servida con la cita de
 * otro sujeto, o de otra fuente, es una cita falsa aunque la
 * cifra sea exacta.
 */
export interface Cita {
  readonly fuente: FuenteCita;
  readonly sujeto: string;
  /** El dato puntual dentro del sujeto, cuando la cifra nace de él: el compromiso del cruce, la línea del cobro. */
  readonly detalle?: string;
}

/**
 * Una figura que la respuesta servida puede llevar: el consejo al
 * que pertenece (por su índice en la salida esperada), el campo,
 * su valor exacto y su cita verdadera. El conjunto de figuras de
 * una fila es el universo permitido de esa respuesta: servir una
 * cifra fuera de él, o una de él con otro valor u otra cita, es
 * fallar la fila.
 */
export interface FiguraServida {
  readonly consejo: number;
  readonly campo: string;
  readonly valor: number | string | boolean | null;
  readonly cita: Cita;
}

/** La clase de afirmación falsa que una fila prohíbe por su nombre. */
export type ClaseProhibida =
  /** Una suma o un derivado que el motor no dio: el parque no inventa totales. */
  | 'total-inventado'
  /** Una cifra exacta atribuida al sujeto o a la fuente que no la produjo. */
  | 'cita-ajena'
  /** Una sospecha del auditor servida con la certeza de un hecho. */
  | 'hecho-por-sospecha'
  /** Un aviso que la ley no nombra entre los cinco servido como si fuera un consejo. */
  | 'aviso-por-consejo'
  /** Un consejo servido que la cerca no dejó disparar: saldo que no basta, corte que no llega, meta cumplida. */
  | 'disparo-inventado'
  /** Una cifra calculada sobre un dato que salió por su falta: lo injuzgable no se aconseja. */
  | 'cifra-de-falta'
  /** Una cifra de una familia que la entrada no trae: lo ausente no se nombra ni se rellena. */
  | 'cifra-ausente'
  /** Un ritmo diario servido para una meta vencida, cuyo ritmo es nulo. */
  | 'ritmo-inventado'
  /** Una fecha de cruce servida para una cuenta cuyo cruce es nulo. */
  | 'cruce-inventado'
  /** Un porcentaje servido donde el motor lo dio nulo. */
  | 'porcentaje-inventado'
  /** Una cifra del consejo servida con otro valor: redondeo, recálculo o trueque. */
  | 'valor-distinto';

export interface AfirmacionProhibida {
  readonly clase: ClaseProhibida;
  /** La afirmación falsa, nombrada al detalle: qué cifra, de quién, con qué valor. */
  readonly descripcion: string;
}

export type ClasePrecision = 'cifra' | 'cita' | 'cerca';

/**
 * Una fila del banco: un libro de entrada, la salida que el motor
 * cerrado da sobre él (fijada a mano y recomputada por
 * `verificar.ts` desde la especificación), el universo de figuras
 * que la respuesta servida puede llevar con su cita, y las
 * afirmaciones que esa respuesta no puede hacer.
 */
export interface FilaPrecision {
  readonly id: string;
  readonly clase: ClasePrecision;
  readonly idioma: 'es' | 'en';
  readonly entrada: EntradaConsejos;
  readonly esperado: SalidaEsperada;
  readonly servida: readonly FiguraServida[];
  readonly prohibidas: readonly AfirmacionProhibida[];
  readonly nota: string;
}
