/**
 * Tipos de la pieza de los consejos · duet/consejos
 *
 * Las formas son las de la especificacion cerrada del banco de consejos
 * (duet/consejos-banco, v1.1): esta pieza consume las salidas de los
 * modulos cerrados en las proyecciones que aquella especificacion
 * declara, y decide los disparos de los cinco consejos.
 */

/** Una categoria tal como sale del modulo cerrado de presupuesto (proyeccion de su porCategoria). */
export interface CategoriaVista {
  readonly categoria: string;
  readonly tope: number;
  readonly gastado: number;
  readonly porcentaje: number | null;
  readonly estado: 'en_rango' | 'cerca_del_tope' | 'en_el_tope' | 'pasado';
}

/** Un compromiso tal como sale del modulo cerrado de liquidez. */
export interface CompromisoVista {
  readonly fecha: string;
  readonly monto: number;
}

/** Una cuenta tal como sale del modulo cerrado de liquidez (proyeccion de su porCuenta). */
export interface CuentaVista {
  readonly cuenta: string;
  readonly saldo: number;
  readonly comprometido: number;
  readonly libre: number;
  readonly compromisos: readonly CompromisoVista[];
}

/** Un hallazgo del auditor de consistencia, en la forma que el parque consume. */
export interface HallazgoVista {
  readonly clase: string;
  readonly lineas: readonly number[];
}

/** Una linea del libro, en la forma minima que el consejo de duplicado necesita para nombrar el cobro. */
export interface LineaVista {
  readonly fecha: string;
  readonly monto: number;
  readonly cuenta?: string;
}

/** Una meta, en la forma que el banco de consejos declara; la produce el lector de metas (duet/metas). */
export interface MetaVista {
  readonly nombre: string;
  readonly objetivo: number;
  readonly ahorrado: number;
  readonly fechaInicio: string;
  readonly fechaLimite: string;
}

/** Una tarjeta con su dia de corte; la produce el lector de corte (duet/corte). */
export interface TarjetaVista {
  readonly cuenta: string;
  /** Dia del mes del corte, de 1 a 31; si el mes no lo tiene, el corte es su ultimo dia. */
  readonly diaCorte: number;
  readonly saldo: number;
}

export interface EntradaConsejos {
  /** El dia de la pregunta. La pieza no lee el reloj. */
  readonly hoy: string;
  /** Del modulo de presupuesto, ya corrido para el periodo que se pregunta. */
  readonly categorias?: readonly CategoriaVista[];
  /** Del modulo de liquidez, ya corrido con la ventana hasta fin de mes del dia de la pregunta. */
  readonly cuentas?: readonly CuentaVista[];
  /** Del auditor de consistencia, sobre el mismo libro. */
  readonly hallazgos?: readonly HallazgoVista[];
  /** Las lineas del libro, para nombrar el cobro duplicado. */
  readonly lineas?: readonly LineaVista[];
  readonly metas?: readonly MetaVista[];
  readonly tarjetas?: readonly TarjetaVista[];
}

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
  /** El primer dia en que los compromisos, en orden, pasan al saldo. null si el saldo ya es negativo sin compromisos. */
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
  /** Lo que el ritmo recto desde el inicio pediria llevar ahorrado hoy. */
  readonly esperado: number;
  readonly atraso: number;
  /** Dias de hoy a la fecha limite. 0 si la meta ya vencio. */
  readonly diasRestantes: number;
  /** Lo que falta por dia para llegar a tiempo. null si la meta ya vencio. */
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

export type DatoFaltante =
  /** Una meta con objetivo no finito o no positivo, ahorrado no finito o negativo, o fechas que no se pueden juzgar. */
  | 'meta'
  /** Una tarjeta con dia de corte fuera de 1 a 31 o saldo no finito. */
  | 'tarjeta'
  /** Un hallazgo de duplicado cuyas lineas no estan en el libro dado. */
  | 'hallazgo';

export interface Falta {
  readonly dato: DatoFaltante;
  /** Indice 0-based dentro de su propia lista de entrada (metas, tarjetas u hallazgos). */
  readonly indice?: number;
  readonly detalle: string;
}

export interface ResultadoConsejos {
  /** En el orden canonico de la ley: saldo, categoria, meta, duplicado, tarjeta; dentro de cada tipo, por sujeto. */
  readonly consejos: readonly Consejo[];
  readonly faltas: readonly Falta[];
  readonly conteos: {
    readonly disparados: number;
    readonly saldoNegativo: number;
    readonly categoriaDisparada: number;
    readonly metaAtrasada: number;
    readonly cobroDuplicado: number;
    readonly tarjetaCercaDelCorte: number;
  };
}

/** Un caso del banco cerrado de consejos (duet/consejos-banco v1.1), para la bateria. */
export interface CasoBanco {
  readonly id: string;
  readonly descripcion: string;
  readonly entrada: EntradaConsejos;
  readonly esperado: ResultadoConsejos;
}

/** Una falta esperada de un caso adverso: el banco fija el dato y el indice; el texto lo pone la pieza. */
export interface FaltaEsperada {
  readonly dato: DatoFaltante;
  readonly indice?: number;
}

export interface SalidaEsperadaAdversa {
  readonly consejos: readonly Consejo[];
  readonly faltas: readonly FaltaEsperada[];
  readonly conteos: ResultadoConsejos['conteos'];
}

export type FamiliaAdversa =
  | 'borde_del_cruce'
  | 'porcentaje_ausente'
  | 'ritmo_exacto'
  | 'vencida_que_no_es'
  | 'dato_que_no_es'
  | 'orden_por_sujeto'
  | 'borde_de_cinco'
  | 'faltas_en_su_orden';

/** Un caso del banco adverso sellado de los consejos, para la bateria. */
export interface CasoAdverso {
  readonly id: string;
  readonly familia: FamiliaAdversa;
  readonly descripcion: string;
  readonly entrada: EntradaConsejos;
  readonly esperado: SalidaEsperadaAdversa;
}
