/** Idioma del fragmento. */
export type Idioma = 'es' | 'en';

/** Los lectores de la casa contra los que el banco compone. */
export type LectorId = 'cifras' | 'fechas' | 'rangos' | 'relativas' | 'correcciones';

/**
 * Las clases de composición del banco:
 * - `dos-movimientos`: dos asientos en un respiro.
 * - `movimiento-y-correccion`: un asiento y su corrección.
 * - `correccion-y-movimiento`: la corrección abre y el asiento nuevo sigue.
 * - `cantidad-compuesta`: una lectura se compone de dos (relativa con base, rango dentro del asiento, fecha con cifra).
 * - `dato-y-pregunta`: un dato y una pregunta en un respiro; el dato se lee, la pregunta no es de este banco.
 * - `falso-compuesto`: parece dos piezas y es una sola lectura, o ninguna; la cerca contra el corte ingenuo.
 * - `tentacion`: el lector codicioso tragaría el fragmento entero con una lectura falsa; el banco nombra la lectura justa.
 */
export type ClaseCompuesta =
  | 'dos-movimientos'
  | 'movimiento-y-correccion'
  | 'correccion-y-movimiento'
  | 'cantidad-compuesta'
  | 'dato-y-pregunta'
  | 'falso-compuesto'
  | 'tentacion';

/** Una pieza de la descomposición: el lector, su fragmento y su lectura esperada, en la forma de retorno de ese lector. */
export interface SegmentoEsperado {
  lector: LectorId;
  fragmento: string;
  esperado: unknown;
}

/**
 * Una fila del banco. `esperado` nombra siempre la lectura
 * justa (el blanco de la composición). `estado` dice si los
 * lectores de hoy, tal como están cerrados, ya la producen
 * (`cierra-hoy`) o si la fila nombra una brecha de la clase
 * de composición (`brecha`). `entero` es la tentación: lo que
 * el lector más tentado debe dar sobre el fragmento entero.
 * Las fechas relativas se fijan contra el `hoy` declarado
 * del banco (2026-12-19).
 */
export interface FilaCompuesta {
  id: string;
  clase: ClaseCompuesta;
  idioma: Idioma;
  frase: string;
  estado: 'cierra-hoy' | 'brecha';
  entero: { lector: LectorId; esperado: unknown } | null;
  segmentos: SegmentoEsperado[];
  nota: string;
}
