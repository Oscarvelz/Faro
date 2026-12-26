/** Idioma de lectura. Cualquier otro valor en tiempo de ejecución produce `null`. */
export type Idioma = 'es' | 'en';

/** Reloj de 24 horas ya resuelto. `hora` siempre `HH:MM` con cero a la izquierda. */
export type ResultadoHora = { hora: string };

/** Meridiano nombrado o reloj AM/PM. */
export type Meridiano =
  | 'am'
  | 'pm'
  | 'madrugada'
  | 'manana'
  | 'mediodia'
  | 'tarde'
  | 'noche'
  | 'morning'
  | 'afternoon'
  | 'evening'
  | 'night'
  | 'noon'
  | 'midnight';

/** Lectura interna antes de formatear. */
export type Reloj = {
  horas: number;
  minutos: number;
};
