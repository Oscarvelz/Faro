/** Idioma de lectura. Cualquier otro valor en tiempo de ejecución produce `null`. */
export type Idioma = 'es' | 'en';

/**
 * Día de semana canónico. Ambos idiomas (`es` y `en`) mapean al mismo
 * enumerado español: `Monday` / `Mondays` → `'lunes'`, `Friday` → `'viernes'`.
 */
export type DiaDeSemana =
  | 'lunes'
  | 'martes'
  | 'miércoles'
  | 'jueves'
  | 'viernes'
  | 'sábado'
  | 'domingo';

/**
 * Una sola lectura de día de pago: día del mes `1..31`, o un día de semana.
 * Nunca un par, un ritmo ni una fecha de calendario.
 */
export type LecturaDiaPago = { diaDelMes: number } | { diaDeSemana: DiaDeSemana };
