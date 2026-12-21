/**
 * Tipos del universo restante de consejos · duet/consejos-universo
 *
 * Las proyecciones de entrada son las de los modulos cerrados, en la
 * forma que la ESPECIFICACION.md de esta carpeta declara. Esta pieza
 * es sucesora del parque de los cinco: no los sustituye ni cambia una
 * de sus cercas.
 */

export interface CategoriaVista {
  readonly categoria: string;
  readonly tope: number;
  readonly gastado: number;
  readonly porcentaje: number | null;
  readonly estado: 'en_rango' | 'cerca_del_tope' | 'en_el_tope' | 'pasado';
}

/** El gasto de una categoria sin tope declarado, tal como la salida del presupuesto lo reporta aparte. */
export interface SinPresupuestoVista {
  readonly categoria: string;
  readonly gastado: number;
}

/** Un compromiso tal como sale de la liquidez, con su marca de vencido y su linea. */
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

/** Una entrada programada de la ventana, con su cuenta, tal como el parque la junta desde la liquidez. */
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
  /** El dia de la pregunta. La pieza no lee el reloj. */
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

/** Las clases de hallazgo que este consejo cubre: las que los cinco no usan. */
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
  /** El monto de la primera linea, solo si es finito. */
  readonly monto?: number;
  /** La cuenta de la primera linea, solo si la nombra. */
  readonly cuenta?: string;
  /** La fecha de la primera linea, tal como esta escrita, solo si la trae. */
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
  /** El absoluto del saldo negativo de la tarjeta, al centavo. */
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

export interface Falta {
  readonly dato: 'hallazgo';
  /** Indice 0-based dentro de la lista de hallazgos. */
  readonly indice?: number;
  readonly detalle: string;
}

export interface ResultadoUniverso {
  readonly consejos: readonly ConsejoUniverso[];
  readonly faltas: readonly Falta[];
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

/** Un caso del banco de esta pieza: la entrada entera y la salida esperada, fijada a mano. */
export interface CasoBanco {
  readonly id: string;
  readonly descripcion: string;
  readonly entrada: EntradaUniverso;
  readonly esperado: ResultadoUniverso;
}

/** Un caso de la voz: un consejo de esta pieza y su frase exacta en los dos idiomas. */
export interface CasoVoz {
  readonly id: string;
  readonly consejo: ConsejoUniverso;
  readonly es: string;
  readonly en: string;
}

export type Idioma = 'es' | 'en';
