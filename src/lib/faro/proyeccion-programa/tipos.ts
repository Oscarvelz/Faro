/* LOS TIPOS DEL CÁLCULO DE PROYECCIÓN DEL PROGRAMA
 * SIN SALDO (Constructor, 2026-12-21). La forma que los
 * declara vive en integracion/
 * FORMA-CALCULO-PROGRAMA-SIN-SALDO.md, asentada ante el
 * Corredor contra su examen sellado
 * (custodia-examen-proyeccion). La pieza calcula y
 * entrega la vista; no compone frases ni responde
 * preguntas: la voz es del consejo que se escribirá
 * contra esta salida en el Círculo ❄️. */

export type ClasePrograma =
  | "fijo"
  | "suscripcion"
  | "cuota"
  | "minimo"
  | "remesa"
  | "regalo";

export type VeredictoPrograma = "sin_saldo" | "cubierto";

export interface ProgramaProyectado {
  /** El nombre tal como el libro lo nombra. */
  readonly nombre: string;
  readonly clase: ClasePrograma;
  /** El monto en la moneda de exhibición del libro, en
   * mayores con a lo sumo dos decimales: la cifra que el
   * libro declara, convertida con su tasa cuando la
   * declaración es en otra moneda. */
  readonly monto: number;
  /** La fecha de la ocurrencia dentro del mes de
   * proyección, AAAA-MM-DD. */
  readonly fecha: string;
  /** El día declarado, 1-31. */
  readonly dia: number;
  /** El veredicto contra el libre de hoy; null cuando el
   * libre no se compuso y ningún veredicto se emite. */
  readonly veredicto: VeredictoPrograma | null;
}

export interface FaltaProyeccion {
  /** Qué dato faltó: el libre, o la tasa de un programa. */
  readonly dato: "libre" | "tasa";
  /** El programa afectado cuando la falta es suya. */
  readonly programa?: string;
  readonly detalle: string;
}

export interface VistaProyeccion {
  readonly forma: "proyeccion-programa";
  readonly hoy: string;
  /** El mes proyectado, AAAA-MM: el siguiente al de hoy. */
  readonly mesProyeccion: string;
  /** La moneda de exhibición del libro. */
  readonly moneda: string;
  /** El libre de hoy: la queda del mes en curso (entrado
   * menos salido menos apartado, en la moneda de
   * exhibición). null cuando no se compone: su falta va
   * en faltas y ningún programa trae veredicto. */
  readonly libre: number | null;
  readonly programas: readonly ProgramaProyectado[];
  readonly faltas: readonly FaltaProyeccion[];
}
