/** Idioma de lectura. Cualquier otro valor en tiempo de ejecución produce `null`. */
export type Idioma = 'es' | 'en';

/**
 * Unidad de duración. Los valores son ASCII: `dias` y `anos` van sin tilde ni eñe.
 * Nunca se convierte de una unidad a otra.
 */
export type UnidadDuracion =
  | 'minutos'
  | 'horas'
  | 'dias'
  | 'semanas'
  | 'meses'
  | 'anos';

/** Lectura limpia de una sola duración. `cantidad` es siempre `> 0`. */
export type ResultadoDuracion = {
  cantidad: number;
  unidad: UnidadDuracion;
};

/** Género gramatical de la unidad en español, para `medio`/`media`. */
export type GeneroUnidad = 'm' | 'f';

export type UnidadLeida = {
  unidad: UnidadDuracion;
  genero: GeneroUnidad;
};
