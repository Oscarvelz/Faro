/**
 * Tipos del ritmo de gasto por categoria · duet/ritmo-categoria
 *
 * La entrada trae el umbral como variable declarada: es el numero
 * que la firma de la ley tiene que dar, y esta pieza no trae valor
 * por defecto para el.
 */

export interface CategoriaVista {
  readonly categoria: string;
  readonly tope: number;
  readonly gastado: number;
  readonly porcentaje: number | null;
  readonly estado: 'en_rango' | 'cerca_del_tope' | 'en_el_tope' | 'pasado';
}

export interface EntradaRitmo {
  /** El dia de la pregunta. La pieza no lee el reloj. */
  readonly hoy: string;
  readonly periodoInicio: string;
  readonly periodoFin: string;
  /** El margen declarado, como fraccion del tope. Obligatorio: sin un numero valido la pieza no dispara y lo nombra. */
  readonly umbral: number;
  readonly categorias: readonly CategoriaVista[];
}

export interface ConsejoSobreRitmo {
  readonly tipo: 'categoria_sobre_ritmo';
  readonly categoria: string;
  readonly tope: number;
  readonly gastado: number;
  /** Lo que el ritmo recto pide a hoy, al centavo. */
  readonly esperado: number;
  /** gastado menos esperado, al centavo. */
  readonly exceso: number;
  /** El umbral aplicado, tal como se dio: viaja en el consejo para que la frase lo declare. */
  readonly umbral: number;
}

export interface Falta {
  readonly dato: 'umbral' | 'periodo';
  readonly detalle: string;
}

export interface ResultadoRitmo {
  readonly consejos: readonly ConsejoSobreRitmo[];
  readonly faltas: readonly Falta[];
  readonly conteos: { readonly disparados: number };
}

/** Un caso del banco de esta pieza: la entrada entera y la salida esperada, fijada a mano. */
export interface CasoBanco {
  readonly id: string;
  readonly descripcion: string;
  readonly entrada: EntradaRitmo;
  readonly esperado: ResultadoRitmo;
}

/** Un caso de la voz: un consejo de esta pieza y su frase exacta en los dos idiomas. */
export interface CasoVoz {
  readonly id: string;
  readonly consejo: ConsejoSobreRitmo;
  readonly es: string;
  readonly en: string;
}

export type Idioma = 'es' | 'en';
