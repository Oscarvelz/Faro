/* EL ADAPTADOR DE LOS LECTORES QUE PROTEGEN EL ASENTADO
 * (Círculo ❄️, asiento 2026-12-20, en el patrón del
 * piloto de cifras y fechas): la casa habla con este
 * adaptador, nunca con los internos de los lectores.
 * Los lectores (lectores/, construidos por la casa y su
 * relevo, verificados por el Juez ❄️) no se editan.
 *
 * TRES LECTORES EN SOMBRA: cuotas, transferencias y
 * día de pago leen la frase entera del relato y su
 * lectura queda asentada en sombraLectores contra cada
 * resultado, sin servir nada: ninguna rama lee ese
 * campo para asentar ni se muestra en ninguna
 * superficie. Protegen midiendo: cuando su cuenta en
 * suelo vivo lo pida, su alza se decide sobre ella.
 *
 * EL CUARTO, EL DE CIFRAS, YA SIRVE: por decisión del
 * comandante con la medida de la sombra fresca (la
 * clase de los separadores cerrada, 88,0% → 98,6%
 * sobre comparables; lo dependiente del idioma, 437 →
 * 0), la tabla española del lector de cifras es la que
 * lee los montos en dígitos del relato en español: la
 * coma de miles en grupos estrictos de tres, el punto
 * decimal de 1 o 2 dígitos, la forma mixta leída entera
 * («1,250.50» = 1250.5) y — por el fallo del comandante
 * en la 1.3.964, que ganó la cerca de la ola 702 — el
 * punto en grupos de tres también de miles, con la
 * compuesta europea leída entera («2.400,50» = 2400.5). El
 * relato la consume por esta boca: valorCifraEs lee un
 * token de dígitos por la tabla del lector, con una
 * frase portadora mínima. Las palabras-número siguen
 * con la tabla de la casa (parseWordNumber): el toque
 * firmado es la tabla de dígitos, y así queda
 * declarado. El camino inglés no se toca. */
import { leerCuota } from "./lectores/cuotas/index.ts";
import { leerTransferencia } from "./lectores/transferencias/index.ts";
import { leerDiaPago } from "./lectores/diapago/index.ts";
import { leerCifra } from "./lectores/cifras/index.ts";
import { leerHora } from "./lectores/horas/index.ts";
import { leerDuracion } from "./lectores/duraciones/index.ts";
import { leerFrecuencia } from "./lectores/frecuencias/index.ts";
import { leerCambio } from "./lectores/cambio/index.ts";
import { leerSaldo } from "./lectores/saldos/index.ts";
import { leerDeuda } from "./lectores/deudas/index.ts";
import { resolverNombre } from "./lectores/nombres/index.ts";
import { leerProgramaRecurrente } from "./lectores/programas/index.ts";
import { leerInteres } from "./lectores/intereses/index.ts";
import { leerAproximacion } from "./lectores/aproximaciones/index.ts";

export type SombraLectores = {
  cuota: boolean;
  transferencia: boolean;
  diaPago: boolean;
  /* EL RESTO DEL INVENTARIO (asiento 2026-12-20, sobre
   * la base 965): los lectores aprobados que no
   * viajaron en el primer bloque se sientan en la
   * misma sombra, cada uno leyendo la frase entera y
   * asentando si leyó, sin servir nada. El de nombres
   * resuelve contra los candidatos que la casa le pasa
   * (categorías, subcategorías, tarjetas y personas del
   * registro); el de programas recibe el hoy del
   * relato. */
  hora: boolean;
  duracion: boolean;
  frecuencia: boolean;
  cambio: boolean;
  saldo: boolean;
  deuda: boolean;
  nombre: boolean;
  programa: boolean;
  interes: boolean;
  aproximacion: boolean;
};

export function sombraLectoresDe(raw: string, lang: "es" | "en", hoy?: string, candidatos?: readonly string[]): SombraLectores {
  return {
    cuota: leerCuota(raw, lang) !== null,
    transferencia: leerTransferencia(raw, lang) !== null,
    diaPago: leerDiaPago(raw, lang) !== null,
    hora: leerHora(raw, lang) !== null,
    duracion: leerDuracion(raw, lang) !== null,
    frecuencia: leerFrecuencia(raw, lang) !== null,
    cambio: leerCambio(raw, lang) !== null,
    saldo: leerSaldo(raw, lang) !== null,
    deuda: leerDeuda(raw, lang) !== null,
    nombre: candidatos && candidatos.length > 0 ? resolverNombre(raw, candidatos) !== null : false,
    programa: leerProgramaRecurrente(raw, lang, hoy) !== null,
    interes: leerInteres(raw, lang) !== null,
    aproximacion: leerAproximacion(raw, lang) !== null,
  };
}

/* El valor de un token de dígitos en español, por la
 * tabla del lector de cifras. Null cuando el lector se
 * abstiene: ese token no es una cifra en español. */
export function valorCifraEs(tok: string): number | null {
  const leida = leerCifra(`${tok} dólares`, "es");
  if (!leida) return null;
  return Number.isFinite(leida.valor) && leida.valor > 0 ? leida.valor : null;
}

/* LA PRIMERA ALZA DEL RESTO (piloto de la familia de
 * deudas, Constructor 2026-12-21, sobre la base 978):
 * el lector de deudas SIRVE donde la casa calla. La
 * cerca es la ley de la casa, no la del lector:
 * - solo se consulta cuando el relato de la casa no
 *   produjo borradores: el lector no compite por la
 *   frase, la sirve donde la casa se abstuvo;
 * - la moneda tiene que ser de las del libro (USD o
 *   NIO): la del lector es un universo más ancho y lo
 *   que el libro no puede guardar no se propone;
 * - sin sujeto no hay borrador: la casa no asienta un
 *   préstamo sin nombre («sin el nombre no lo
 *   asiento»), y su pregunta queda en pie;
 * - si el sujeto es una tarjeta del libro, la deuda
 *   es el saldo de esa tarjeta, no un préstamo de una
 *   persona: el lector se abstiene y la casa sigue.
 * Lo que sale es la materia del borrador de préstamo
 * con la forma exacta del camino de la casa; el
 * relato arma el borrador, que es su tipo. */
export type DeudaServida = {
  debtSide: "debo" | "me-deben";
  amountMinor: number;
  currency: "USD" | "NIO";
  concept: string;
};

/* LA SEGUNDA ALZA (la familia de programas, por su
 * punto de cadencia, Constructor 2026-12-21): el
 * lector de programas sirve SU RITMO donde la tabla
 * de cadencias de la casa se abstiene. No arma el
 * borrador: la maquinaria del programa de la casa lo
 * arma con su verbo, su concepto y su archivo, como
 * cuando su tabla acierta; el lector solo suple la
 * cadencia que la tabla no leyó. El mapa del ritmo al
 * modelo de la casa es exacto o no es:
 * - semana a 1 → weekly; mes a 1 → monthly; año a 1
 *   → yearly; día a 15 → biweekly (la quincena de la
 *   casa corre de 15 en 15, su propio paso);
 * - cualquier otro intervalo (cada 2 semanas, cada 3
 *   meses) no cabe en el modelo de cadencia de la
 *   casa y el lector se abstiene: no se redondea un
 *   ritmo a otro;
 * - el ancla de día de semana acompaña al weekly y
 *   la de día de mes al monthly; el ancla de fecha de
 *   inicio no cabe en el golpe de cadencia y abstiene
 *   la lectura entera, para no perderla en silencio.
 * La forma que sale es la del golpe de cadencia de la
 * casa, declarada aquí porque es el adaptador quien
 * traduce. */
export type CadenciaServida = {
  cadence: "weekly" | "biweekly" | "monthly" | "yearly";
  dayOfMonth: number | null;
  weekday: number | null;
  monthDay: { m: number; d: number } | null;
};

const DIA_SEMANA_NUM: Record<string, number> = {
  domingo: 0, lunes: 1, martes: 2, miercoles: 3, jueves: 4, viernes: 5, sabado: 6,
};

export function cadenciaServidaDe(clausula: string, lang: "es" | "en"): CadenciaServida | null {
  const leida = leerProgramaRecurrente(clausula, lang);
  if (!leida) return null;
  let cadence: CadenciaServida["cadence"] | null = null;
  if (leida.ritmo.unidad === "semana" && leida.ritmo.cada === 1) cadence = "weekly";
  else if (leida.ritmo.unidad === "mes" && leida.ritmo.cada === 1) cadence = "monthly";
  else if (leida.ritmo.unidad === "anio" && leida.ritmo.cada === 1) cadence = "yearly";
  else if (leida.ritmo.unidad === "dia" && leida.ritmo.cada === 15) cadence = "biweekly";
  if (!cadence) return null;
  let weekday: number | null = null;
  let dayOfMonth: number | null = null;
  if (leida.ancla) {
    if (leida.ancla.tipo === "fecha_inicio") return null;
    if (leida.ancla.tipo === "dia_semana") {
      if (cadence !== "weekly") return null;
      weekday = DIA_SEMANA_NUM[leida.ancla.dia] ?? null;
      if (weekday === null) return null;
    }
    if (leida.ancla.tipo === "dia_mes") {
      if (cadence !== "monthly") return null;
      dayOfMonth = leida.ancla.dia;
    }
  }
  return { cadence, dayOfMonth, weekday, monthDay: null };
}

export function deudaServidaDe(raw: string, lang: "es" | "en", tarjetas: readonly string[]): DeudaServida | null {
  const leida = leerDeuda(raw, lang);
  if (!leida) return null;
  if (leida.moneda !== "USD" && leida.moneda !== "NIO") return null;
  if (!leida.sujeto) return null;
  const sujeto = leida.sujeto.trim();
  if (!sujeto) return null;
  if (tarjetas.some((t) => t === sujeto)) return null;
  /* El sujeto que se tragó la instrucción del dictado
   * («anota q Camila me debe…»: el lector leyó «anota
   * q camila» como persona) no es un nombre: la
   * palabra de instrucción al frente, o la «q» suelta
   * del «que» dictado, delatan el prefijo dentro del
   * sujeto, y el lector se abstiene. */
  const palabras = sujeto.split(" ");
  if (palabras.some((p) => p === "q")) return null;
  if (["anota", "apunta", "pon", "registra", "agrega", "anotar", "apuntar"].includes(palabras[0])) return null;
  const amountMinor = Math.round(leida.cantidad * 100);
  if (!Number.isFinite(amountMinor) || amountMinor <= 0) return null;
  return {
    debtSide: leida.direccion === "debo" ? "debo" : "me-deben",
    amountMinor,
    currency: leida.moneda,
    concept: sujeto.charAt(0).toUpperCase() + sujeto.slice(1),
  };
}
