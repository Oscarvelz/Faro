import { Caja, instalarCabezas } from "./motor.ts";
import { HOY } from "./libros.ts";
instalarCabezas();
const casos: [string, string][] = [["p1", "gaste 1500 en la cooperativa"], ["p2", "paid Rudy 200"], ["p2", "le pague 200 a Rudy"], ["p6", "gaste 2200 en la microfinanciera"], ["p6", "pague la cuota de 2200"], ["p8", "le pague 500 a Chayo"], ["p9", "le pague 5000 cordobas a mi tia"], ["p9", "pague 150 de los muebles"], ["p4", "pague 1800 de la cuota de avanz"], ["p7", "paid the car note 410"], ["p9", "pague 300 de la capital one"], ["p2", "pague 120 de la discover"], ["p4", "pague 150 de la bac"]];
for (const [p, q] of casos) {
  const mod = await import(`./${p}.ts`); const P = mod[p]();
  const caja = new Caja(P.libro.build(), P.libro.lang, HOY, "2026-12-24T14:00:00Z");
  const s: any = caja.turno(q);
  const d = (s.drafts ?? []).map((x: any) => ({ op: x.op, amt: x.amountMinor / 100, cur: x.currency, cat: x.categoryId, sub: x.subId, concept: x.concept, cardId: x.cardId }));
  let tras = "";
  if (caja.asentar()) { const L = caja.ledger; const ls = Object.values(L.months).flatMap((m: any) => m.lines).filter((l: any) => l.bookedOn === HOY); tras = JSON.stringify(ls.map((l: any) => ({ kind: l.kind, concept: l.concept, amt: l.amountMinor / 100, cat: l.categoryId, loanId: l.loanId, cardId: l.cardId }))); }
  console.log(p, "|", q, "|", JSON.stringify(d), "| asentado:", tras);
}
