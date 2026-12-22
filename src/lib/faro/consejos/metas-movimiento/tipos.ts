/**
 * Tipos de la meta sin movimiento · duet/metas-movimiento
 *
 * La entrada es la salida del lector de metas extendida con la fecha
 * del ultimo apartado, en la forma que la ESPECIFICACION.md de esta
 * carpeta declara.
 */

/** Una meta tal como sale del lector extendido: con la fecha de su ultimo apartado, o nulo si no tiene ninguno. */
export interface MetaMovimientoVista {
  readonly nombre: string;
  readonly objetivo: number;
  readonly ahorrado: number;
  readonly fechaInicio: string;
  readonly fechaLimite: string;
  /** La fecha del ultimo apartado aplicado a esta meta, o null si nunca recibio uno. */
  readonly ultimoApartado: string | null;
}

export interface Opciones {
  /** El dia de la pregunta. La pieza no lee el reloj. */
  readonly hoy: string;
  /** El tramo sin movimiento que dispara, en dias. Variable declarada: lo fija quien corre la pieza. */
  readonly diasTramo: number;
}

export interface ConsejoMetaSinMovimiento {
  readonly tipo: 'meta_sin_movimiento';
  readonly nombre: string;
  readonly objetivo: number;
  readonly ahorrado: number;
  /** El ultimo apartado, o null si la meta nunca recibio uno. */
  readonly ultimoApartado: string | null;
  /** La fecha desde la que se mide el tramo: el ultimo apartado, o el inicio si no hay ninguno. */
  readonly desde: string;
  readonly diasSinMovimiento: number;
}

export interface Falta {
  readonly dato: 'ultimo_apartado';
  /** Indice 0-based dentro de la lista de metas. */
  readonly indice?: number;
  readonly detalle: string;
}

export interface Resultado {
  readonly consejos: readonly ConsejoMetaSinMovimiento[];
  readonly faltas: readonly Falta[];
  readonly conteos: { readonly disparados: number };
}

/** Un caso del banco de esta pieza: la entrada entera y la salida esperada, fijada a mano. */
export interface CasoBanco {
  readonly id: string;
  readonly descripcion: string;
  readonly metas: readonly MetaMovimientoVista[];
  readonly opciones: Opciones;
  readonly esperado: Resultado;
}

/** Un caso de la voz: un consejo de esta pieza y su frase exacta en los dos idiomas. */
export interface CasoVoz {
  readonly id: string;
  readonly consejo: ConsejoMetaSinMovimiento;
  readonly es: string;
  readonly en: string;
}

export type Idioma = 'es' | 'en';
