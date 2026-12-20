/** Idioma de lectura. Cualquier otro valor en tiempo de ejecución produce `null`. */
export type Idioma = 'es' | 'en';

/** `hoy` es obligatorio y tiene que ser una fecha ISO real `YYYY-MM-DD`. */
export type OpcionesLeerFecha = { hoy: string; idioma: Idioma };

/** Un día suelto, o un periodo cerrado `[desde, hasta]`. Fechas siempre ISO. */
export type ResultadoFecha = { fecha: string } | { desde: string; hasta: string };

/** Fecha civil gregoriana. Sin hora y sin zona. */
export type FechaCivil = {
  anio: number;
  mes: number;
  dia: number;
};
