/* EL ADAPTADOR DE LOS LECTORES QUE PROTEGEN EL ASENTADO
 * (Círculo ❄️, asiento 2026-12-20, en el patrón del
 * piloto de cifras y fechas): la casa habla con este
 * adaptador, nunca con los internos de los lectores.
 * Los lectores (lectores/, construidos por Grok y su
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
 * («1,250.50» = 1250.5) y la forma europea nula. El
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

export type SombraLectores = {
  cuota: boolean;
  transferencia: boolean;
  diaPago: boolean;
};

export function sombraLectoresDe(raw: string, lang: "es" | "en"): SombraLectores {
  return {
    cuota: leerCuota(raw, lang) !== null,
    transferencia: leerTransferencia(raw, lang) !== null,
    diaPago: leerDiaPago(raw, lang) !== null,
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
