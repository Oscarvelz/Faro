// sonda-cifras14b — el fold de la forma inglesa de S-gustos-05.
import { foldQ } from "../src/lib/faro/lexicon.ts";
import { repairGateTypos, normalizeEs } from "../src/lib/faro/ask2.ts";
const raw = "Can I blow a grand on fun stuff this month?";
const f1 = foldQ(raw);
const f2 = repairGateTypos(f1, undefined, "en");
const f3 = normalizeEs(f2, "en");
console.log("foldQ:", JSON.stringify(f1));
console.log("repair:", JSON.stringify(f2));
console.log("normalize:", JSON.stringify(f3));
console.log("test a grand:", /\b(mil|a grand)\b/.test(f3), /\b(mil|a grand)\b/.test(f2));
