import { foldQ } from "../src/lib/faro/lexicon.ts";
import { repairGateTypos, normalizeEs } from "../src/lib/faro/ask2.ts";
for (const raw of ["¿cuánto le voy a deber en marzo?", "¿cuánto deberé en marzo?", "how much will I owe in march?", "How much will I have in the emergency fund by December?", "how much will the fund have in January?"]) {
  console.log(raw, "=>", JSON.stringify(normalizeEs(repairGateTypos(foldQ(raw), false, "es"))));
}
