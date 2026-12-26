/* EL «SÍ» ESCRITO (rama duet/si-asienta-v1, 2026-12-26).
 *
 * Ley 17 de la casa: un «sí» escrito asienta igual que el toque
 * cuando hay una confirmación pendiente; sin nada pendiente no
 * asienta nada.
 *
 * Dos decisiones de la caja (ask-box.tsx, función ask), puestas
 * aquí para que la prueba las vea sin pintar la caja:
 *
 *  1. siEscritoAsientaTarjeta: con la tarjeta del relato viva
 *     (borradores en pantalla), el «sí» escrito asienta por la
 *     costura del toque. Antes la caja apagaba la tarjeta y el
 *     «sí» caía en el acuse: nada quedaba escrito.
 *
 *  2. confirmacionCedeATarjeta: la libreta no escribe el libro
 *     (libreta.ts, cabecera). Si la cascada solo trae su
 *     «¿Lo asiento?» para el mismo dictado y la puerta desnuda
 *     guardó un borrador, la caja presenta la tarjeta: así el
 *     «sí» que sigue asienta de verdad (decisión 1) y la moneda
 *     es la del borrador, no la «$» del eco de la libreta.
 *
 * Lo que esta pieza NO toca: el «sí» a la confirmación de la
 * libreta cuando no hay borrador que asentar sigue diciendo
 * «asentado» sin escribir; qué debe decir es hueco de ley,
 * abierto y nombrado en el informe, no relleno aquí. */
import type { BankResult } from "./ask2.ts";
import { esAfirmacion, veredictoConfirmacion, type SesionHilo } from "./libreta.ts";

export function siEscritoAsientaTarjeta(tarjetaConBorradores: boolean, raw: string): boolean {
  return tarjetaConBorradores && esAfirmacion(raw);
}

export function confirmacionCedeATarjeta(r: BankResult, hiloTrasTurno: SesionHilo, hayBorradorDesnudo: boolean, lang: "es" | "en"): boolean {
  if (!hayBorradorDesnudo || r.kind !== "answer") return false;
  const b = hiloTrasTurno.borrador;
  if (!hiloTrasTurno.esperaConfirmacion || !b) return false;
  return r.verdict.endsWith(veredictoConfirmacion(b, lang).verdict);
}
