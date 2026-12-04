/* LIBRO DE PRESUPUESTO — el tope fijado y su cuenta.
 * KEY 2026-10 · TODAY 2026-10-22 · display USD.
 *
 * Se apoya en el libro de seguimiento y le FIJA dos topes, como
 * los fija el usuario en la ficha de la categoría: Alimentos
 * con tope de $300 — el súper de octubre lleva $340, pasado por
 * $40 — y Casa con tope de $600 — lleva $499.99 (la renta de
 * $450 y el internet de $49.99), con $100.01 de margen. Las
 * demás categorías quedan sin tope: su pregunta recibe la voz
 * de la cerca, la ausencia dicha con la mitad contada. */
import { fixture as base } from "./libro-seguimiento.mjs";

export const KEY = "2026-10";
export const TODAY = "2026-10-22";

export function fixture() {
  const l = base();
  const ali = l.structure.categories.find((x) => x.id === "f-alimentos");
  ali.capMinor = 30000; ali.capCurrency = "USD";
  const casa = l.structure.categories.find((x) => x.id === "f-casa");
  casa.capMinor = 60000; casa.capCurrency = "USD";
  return l;
}

export const CIFRAS = {};
