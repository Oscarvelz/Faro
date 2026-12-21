/**
 * Tipos de la voz de los consejos · duet/consejos-voz
 *
 * Las formas del consejo son las de la pieza cerrada (duet/consejos),
 * copiadas aqui para que esta carpeta se sostenga sola. La voz recibe
 * un consejo ya disparado y devuelve la frase exacta que el Asesor
 * dira, en el idioma que se le pida.
 */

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

/** El idioma de la frase servida. */
export type Idioma = 'es' | 'en';

/** Las formas de los bancos, para la prueba de cobertura de la bateria. */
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

export interface FaltaBanco {
  readonly dato: 'meta' | 'tarjeta' | 'hallazgo';
  readonly indice?: number;
  readonly detalle: string;
}

export interface Conteos {
  readonly disparados: number;
  readonly saldoNegativo: number;
  readonly categoriaDisparada: number;
  readonly metaAtrasada: number;
  readonly cobroDuplicado: number;
  readonly tarjetaCercaDelCorte: number;
}

export interface ResultadoConsejos {
  readonly consejos: readonly Consejo[];
  readonly faltas: readonly FaltaBanco[];
  readonly conteos: Conteos;
}

export interface CasoBanco {
  readonly id: string;
  readonly descripcion: string;
  readonly entrada: EntradaConsejos;
  readonly esperado: ResultadoConsejos;
}

export interface FaltaEsperada {
  readonly dato: 'meta' | 'tarjeta' | 'hallazgo';
  readonly indice?: number;
}

export interface SalidaEsperadaAdversa {
  readonly consejos: readonly Consejo[];
  readonly faltas: readonly FaltaEsperada[];
  readonly conteos: Conteos;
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

export interface CasoAdverso {
  readonly id: string;
  readonly familia: FamiliaAdversa;
  readonly descripcion: string;
  readonly entrada: EntradaConsejos;
  readonly esperado: SalidaEsperadaAdversa;
}

/** Un caso de la voz: un consejo y su frase exacta en los dos idiomas, fijada a mano. */
export interface CasoVoz {
  readonly id: string;
  readonly consejo: Consejo;
  readonly es: string;
  readonly en: string;
}
