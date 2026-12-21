/**
 * Tipos del banco de precisión v2 · la extensión del universo
 *
 * Las vistas de entrada y los consejos son los de la
 * especificación del universo restante de consejos
 * (duet/consejos-universo v1, sellada por el Juez · Círculo
 * ❄️): los siete consejos detrás de los cinco del parque.
 * Este banco no redefine la pieza: la mide servida, en
 * exactitud de cifra, exactitud de cita y honestidad de
 * cerca, como la v1 midió a los cinco.
 */

// ——— Las vistas de entrada, en la forma de la especificación del universo ———

export interface CategoriaVista {
  readonly categoria: string;
  readonly tope: number;
  readonly gastado: number;
  readonly porcentaje: number | null;
  readonly estado: 'en_rango' | 'cerca_del_tope' | 'en_el_tope' | 'pasado';
}

export interface SinPresupuestoVista {
  readonly categoria: string;
  readonly gastado: number;
}

export interface CompromisoVista {
  readonly fecha: string;
  readonly monto: number;
  readonly vencido: boolean;
  readonly linea: number;
}

export interface CuentaVista {
  readonly cuenta: string;
  readonly saldo: number;
  readonly comprometido: number;
  readonly libre: number;
  readonly compromisos: readonly CompromisoVista[];
}

export interface EntradaProgramadaVista {
  readonly cuenta: string;
  readonly fecha: string;
  readonly monto: number;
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

export interface EntradaUniverso {
  readonly hoy: string;
  readonly categorias?: readonly CategoriaVista[];
  readonly sinPresupuesto?: readonly SinPresupuestoVista[];
  readonly cuentas?: readonly CuentaVista[];
  readonly entradasProgramadas?: readonly EntradaProgramadaVista[];
  readonly hallazgos?: readonly HallazgoVista[];
  readonly lineas?: readonly LineaVista[];
  readonly metas?: readonly MetaVista[];
  readonly tarjetas?: readonly TarjetaVista[];
}

// ——— Los siete consejos, en la forma de la especificación ———

export interface ConsejoCercaDelTope {
  readonly tipo: 'categoria_cerca_del_tope';
  readonly categoria: string;
  readonly tope: number;
  readonly gastado: number;
  readonly restante: number;
  readonly porcentaje: number | null;
}

export interface ConsejoSinPresupuesto {
  readonly tipo: 'gasto_sin_presupuesto';
  readonly categoria: string;
  readonly gastado: number;
}

export interface ConsejoProgramaVencido {
  readonly tipo: 'programa_vencido';
  readonly cuenta: string;
  readonly fecha: string;
  readonly monto: number;
  readonly linea: number;
}

export interface ConsejoEntradaProgramada {
  readonly tipo: 'entrada_programada';
  readonly cuenta: string;
  readonly fecha: string;
  readonly monto: number;
}

export type ClaseIntegridad =
  | 'fecha_invalida'
  | 'fecha_futura'
  | 'monto_roto'
  | 'remesa_sin_direccion'
  | 'cuenta_en_dos_monedas'
  | 'prestamo_sin_nombre';

export interface ConsejoIntegridad {
  readonly tipo: 'integridad_del_libro';
  readonly clase: ClaseIntegridad;
  readonly certeza: 'hecho' | 'sospecha';
  readonly lineas: readonly number[];
  readonly monto?: number;
  readonly cuenta?: string;
  readonly fecha?: string;
}

export interface ConsejoMetaCumplida {
  readonly tipo: 'meta_cumplida';
  readonly nombre: string;
  readonly objetivo: number;
  readonly ahorrado: number;
}

export interface ConsejoSaldoAFavor {
  readonly tipo: 'tarjeta_con_saldo_a_favor';
  readonly cuenta: string;
  readonly aFavor: number;
}

export type ConsejoUniverso =
  | ConsejoCercaDelTope
  | ConsejoSinPresupuesto
  | ConsejoProgramaVencido
  | ConsejoEntradaProgramada
  | ConsejoIntegridad
  | ConsejoMetaCumplida
  | ConsejoSaldoAFavor;

export type TipoConsejoUniverso = ConsejoUniverso['tipo'];

/** La salida esperada del motor sobre una entrada, fijada a mano en cada fila. */
export interface SalidaEsperada {
  readonly consejos: readonly ConsejoUniverso[];
  /** Esta pieza nombra una sola falta, la del hallazgo; su texto lo pone la pieza y aquí se fija por dato e índice. */
  readonly faltas: readonly { readonly dato: 'hallazgo'; readonly indice: number }[];
  readonly conteos: {
    readonly disparados: number;
    readonly categoriaCercaDelTope: number;
    readonly gastoSinPresupuesto: number;
    readonly programaVencido: number;
    readonly entradaProgramada: number;
    readonly integridadDelLibro: number;
    readonly metaCumplida: number;
    readonly tarjetaConSaldoAFavor: number;
  };
}

// ——— Las formas propias de este banco ———

/** La fuente cerrada de la que una cifra servida sale de verdad. */
export type FuenteCita =
  | 'liquidez'
  | 'presupuesto'
  | 'metas'
  | 'auditor'
  | 'tarjetas'
  | 'libro';

/**
 * La cita verdadera de una figura: la fuente que la produjo
 * y su sujeto dentro de ella. El detalle nombra el dato
 * puntual del que la cifra nace cuando nace de uno: el
 * compromiso vencido, la entrada programada, la primera
 * línea del hallazgo.
 */
export interface Cita {
  readonly fuente: FuenteCita;
  readonly sujeto: string;
  readonly detalle?: string;
}

/**
 * Una figura de la respuesta servida: el consejo al que
 * pertenece (su índice en la salida esperada), el campo, su
 * valor exacto y su cita verdadera. El conjunto de figuras
 * de una fila es el universo de cifras que esa respuesta
 * puede llevar: servir una fuera de él, o una de él con
 * otro valor u otra cita, es fallar la fila.
 */
export interface FiguraServida {
  readonly consejo: number;
  readonly campo: string;
  readonly valor: string | number | boolean | null;
  readonly cita: Cita;
}

/** Las clases de afirmación que una respuesta servida no puede hacer. */
export type ClaseProhibida =
  | 'total-inventado'
  | 'cita-ajena'
  | 'hecho-por-sospecha'
  | 'aviso-por-consejo'
  | 'disparo-inventado'
  | 'cifra-de-falta'
  | 'cifra-ausente'
  | 'porcentaje-inventado'
  | 'valor-distinto';

export interface AfirmacionProhibida {
  readonly clase: ClaseProhibida;
  readonly descripcion: string;
}

/** Las tres clases de fila del banco, una por eje de la precisión. */
export type ClasePrecision = 'cifra' | 'cita' | 'cerca';

/**
 * Una fila del banco: un libro nuevo en las vistas de la
 * especificación, la salida fijada a mano, el universo de
 * figuras que la respuesta servida puede llevar y las
 * afirmaciones que no puede hacer.
 */
export interface FilaPrecision {
  readonly id: string;
  readonly clase: ClasePrecision;
  readonly idioma: 'es' | 'en';
  readonly entrada: EntradaUniverso;
  readonly esperado: SalidaEsperada;
  readonly servida: readonly FiguraServida[];
  readonly prohibidas: readonly AfirmacionProhibida[];
  readonly nota: string;
}
