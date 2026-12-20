/** Idioma del fragmento. Cualquier otro valor devuelve `null`. */
export type Idioma = 'es' | 'en';

/**
 * La modalidad del hecho que un fragmento declara:
 * - `pasado`: el hecho se afirma como ocurrido (verbo de
 *   pasado del censo o ancla de tiempo pasada).
 * - `negacion`: el hecho se afirma como no ocurrido.
 * - `futuro`: el hecho se anuncia como plan o compromiso
 *   («voy a…», ancla de tiempo futura que abre).
 * - `condicional`: el hecho cuelga de una condición («si…»).
 * - `deseo`: el hecho se quiere sin plan («quiero…», «ojalá…»).
 * - `pregunta`: el fragmento pregunta, no afirma.
 * Sin señal declarada, el lector devuelve `null`: la
 * afirmación sin marca la trata el asiento que compone,
 * no este lector.
 */
export type Modalidad = 'pasado' | 'negacion' | 'futuro' | 'condicional' | 'deseo' | 'pregunta';
