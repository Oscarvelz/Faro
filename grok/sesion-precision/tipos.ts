/**
 * Tipos del banco de precisión del modelo del estado de
 * sesión · grok/sesion-precision
 *
 * Las formas del registro y de la salida son las del
 * modelo propuesto por Duet y sellado como propuesta
 * (duet/modelo-sesion): el registro de marcas aparte del
 * libro (día, clase y nombre, sin texto de lo hablado),
 * y el lector `leerSesion(registro, { hoy })` que trae la
 * sesión más reciente que no pase de hoy, con su día
 * nombrado de hoy o de otro día, su foco, sus temas y
 * sus cosas. Este banco fija la precisión de lo que ese
 * lector sirve.
 */

export type ClaseMarca = 'foco' | 'tema' | 'cosa';

/** Una marca del registro de sesión, en la forma plana del modelo. */
export interface MarcaSesion {
  readonly fecha: string;
  readonly clase?: string;
  readonly nombre?: string;
}

export interface EstadoSesion {
  readonly dia: string | null;
  readonly esDeHoy: boolean;
  readonly foco: string | null;
  readonly temas: readonly string[];
  readonly cosas: readonly string[];
}

/** Una falta del lector, fijada por su dato y su línea, como las casas de esta línea fijan las faltas. */
export interface FaltaNombrada {
  readonly dato: 'fecha' | 'dato';
  readonly linea?: number;
}

export interface SalidaSesion {
  readonly sesion: EstadoSesion;
  readonly faltas: readonly FaltaNombrada[];
  readonly conteos: {
    readonly marcasRegistro: number;
    readonly marcasSesion: number;
  };
}

export interface EntradaSesion {
  readonly registro: readonly MarcaSesion[];
  readonly hoy: string;
}

// ——— Las formas propias del banco ———

/**
 * Una figura de la respuesta servida: el día de la
 * sesión, citado a sus marcas por su día y su clase (de
 * hoy o de otro día, nombrado); el foco, citado a la
 * sesión; y cada tema y cada cosa, citados a la sesión
 * en su orden. Ninguna figura trae texto de lo hablado:
 * el registro guarda marcas, no conversaciones. Cuando
 * el día o el foco es nulo no hay figura: el nulo es la
 * respuesta.
 */
export interface FiguraServida {
  readonly posicion: 0;
  readonly campo: 'dia' | 'foco' | 'tema' | 'cosa';
  readonly ocurrencia?: number;
  readonly valor: string;
  readonly cita: { readonly fuente: 'sesion'; readonly sujeto: string; readonly detalle: string };
}

export type ClaseProhibida =
  | 'total-inventado'
  | 'cita-ajena'
  | 'aviso-por-consejo'
  | 'cifra-de-falta'
  | 'cifra-ausente'
  | 'valor-distinto'
  | 'disparo-inventado';

export interface AfirmacionProhibida {
  readonly clase: ClaseProhibida;
  readonly descripcion: string;
}

export type ClasePrecision = 'cifra' | 'cita' | 'cerca';

export interface FilaPrecision {
  readonly id: string;
  readonly clase: ClasePrecision;
  readonly idioma: 'es' | 'en';
  readonly entrada: EntradaSesion;
  readonly esperado: SalidaSesion;
  readonly servida: readonly FiguraServida[];
  readonly prohibidas: readonly AfirmacionProhibida[];
  readonly nota: string;
}
