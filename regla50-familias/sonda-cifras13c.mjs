// sonda-cifras13c — amountsIn sobre las formas de S-05 y S-07.
import { amountsIn } from "../src/lib/faro/ask2.ts";
for (const t of [
  "¿De dónde sale ese 1,000 de ahorros que me diste?",
  "Where does that 1,000 in savings come from?",
  "me pusiste que me quedan 290.01, por qué?",
  "you said i have 290.01 left, why?",
]) console.log(JSON.stringify(t), "→", JSON.stringify(amountsIn(t, "USD")));
