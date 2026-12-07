// sonda-cifras8c — ola 668: qué leen amountsIn y verbAmounts en los
// textos sellados de S-01 y S-04 (rótulos y tokens).
import { amountsIn } from "../src/lib/faro/ask2.ts";

for (const raw of [
  "si pago 100 de luz y 60 de agua cuanto me queda",
  "if i pay 100 for power and 60 for water how much is left",
  "If I've got 200 and spend 75 of it, how much is left?",
  "If I have 500 and I spend 200, how much do I have left?",
]) {
  const am = amountsIn(raw, "USD");
  console.log("RAW:", raw);
  console.log("  amountsIn:", JSON.stringify(am.map((a) => ({ minor: a.minor, cur: a.currency, label: a.label }))));
}
