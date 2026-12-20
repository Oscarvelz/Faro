/** Idioma del fragmento. Cualquier otro valor devuelve `null`. */
export type Idioma = 'es' | 'en';

/** Los lectores cerrados que el componedor compone. */
export type LectorId = 'cifras' | 'fechas' | 'rangos' | 'relativas' | 'correcciones';

/**
 * Un segmento de la composición: el lector que lo leyó, el
 * fragmento (en el pliegue de la casa) y su lectura, en la
 * forma de retorno de ese lector.
 */
export interface SegmentoComposicion {
  lector: LectorId;
  fragmento: string;
  lectura: unknown;
}

/** Opciones: el `hoy` civil (ISO) contra el que fechas lee. */
export interface OpcionesComponer {
  hoy: string;
}
