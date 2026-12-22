/** Idioma de respuesta. El turno puede imponerlo; ver `resolverIdioma`. */
export type Idioma = 'es' | 'en';

/** Las diez familias de forma social pura. */
export type Familia =
  | 'saludo'
  | 'despedida'
  | 'agradecimiento'
  | 'apertura'
  | 'buenosDeseos'
  | 'respuestaGracias'
  | 'felicitacion'
  | 'disculpa'
  | 'chequeo'
  | 'deseoOcasion';

/**
 * Contexto mínimo del turno. El módulo no decide si es el primer
 * saludo o la primera despedida: esos flags llegan ya resueltos.
 */
export interface ContextoCordial {
  /** Nombre de la persona, si se conoce. Vacío o nulo = sin nombre. */
  readonly nombre?: string | null;
  /**
   * Idioma de la sesión. Se usa solo cuando el turno no determina
   * la lengua por sí mismo (formas compartidas como «hey»).
   */
  readonly idioma: Idioma;
  /** Verdadero solo en el primer saludo de la sesión. */
  readonly primerSaludo: boolean;
  /** Verdadero solo en la primera despedida de la sesión. */
  readonly primeraDespedida: boolean;
  /** Índice entero de rotación. Nunca se usa azar interno. */
  readonly indice: number;
  /**
   * Cierre de la sesión. Si es verdadero, «buenas noches» y
   * «good night» (y sus variantes dictadas) se contestan como
   * despedida. Omitido o falso: se conserva el trato de v1.
   */
  readonly cierre?: boolean;
}

export interface FormaDetectada {
  readonly familia: Familia;
  /** Idioma que el propio turno declara, o `ambos` si es compartida. */
  readonly idiomaTurno: Idioma | 'ambos';
  readonly forma: string;
}
