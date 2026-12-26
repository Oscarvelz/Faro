/* ARMA el examen de dejar-2. Hoy, 17 de febrero de 2027. m: meses que se piden; h: hasta el fin de ese mes de 2027. */
import { writeFileSync } from "node:fs"; import { hasta, verdad } from "../verdad.ts"; type F = [string, string, string, string, { m?: number; h?: number }];
const Q: Record<"es" | "en", F[]> = {
  es: [
    ["ahorro", "N1", "internet", "si ya no pagara el internet, ¿cuánto dinero me ahorraría en medio año?", { m: 6 }],
    ["ahorro", "N2", "telefono", "estoy pensando en dar de baja el teléfono, ¿cuánto me ahorro?", { m: 1 }],
    ["ahorro", "N3", "agua", "si no tuviera que pagar el agua, ¿cuánto ahorraría en un año entero?", { m: 12 }],
    ["ahorro", "N4", "alquiler", "digamos que dejo el alquiler: ¿cuánto junto de aquí a finales de septiembre?", { h: 9 }],
    ["ahorro", "N1", "alquiler", "oye, ¿cuánta plata me ahorraría cada mes si no pagara la renta?", { m: 1 }],
    ["ahorro", "N2", "telefono", "calcúlame cuánto ahorro en 5 meses sin el celular", { m: 5 }],
    ["ahorro", "N3", "internet", "si doy de baja el internet de la casa, ¿cuánto me ahorro en 18 meses?", { m: 18 }],
    ["ahorro", "N4", "telefono", "ando con la idea de quitar el teléfono, ¿cuánto dinero ahorraría al año?", { m: 12 }],
    ["ahorro", "N3", "alquiler", "si no pago más alquiler, ¿cuánto me ahorro en tres años?", { m: 36 }],
    ["ahorro", "N1", "internet", "dime cuánto guardaría en 10 meses si me quito el internet", { m: 10 }],
    ["costo", "N1", "alquiler", "¿cuánto me sale el alquiler por año?", { m: 12 }],
    ["costo", "N2", "telefono", "¿cuánto me cobran de teléfono al año?", { m: 12 }],
    ["costo", "N3", "internet", "¿cuánto es eso del internet en un año completo?", { m: 12 }],
    ["costo", "N4", "alquiler", "¿cuánto pago de renta en dos años?", { m: 24 }],
    ["costo", "N3", "agua", "dime cuánto me cuesta el agua anualmente", { m: 12 }],
    ["costo", "N2", "alquiler", "¿cuánto dinero se va en la renta cada año?", { m: 12 }],
  ],
  en: [
    ["ahorro", "S1", "internet", "if I no longer paid for the internet, how much money would I save in half a year?", { m: 6 }],
    ["ahorro", "S2", "telefono", "I'm thinking about getting rid of the phone, how much would I save?", { m: 1 }],
    ["ahorro", "S4", "agua", "if I didn't have to pay for water, how much would I save in a whole year?", { m: 12 }],
    ["ahorro", "S3", "alquiler", "let's say I stop paying rent: how much do I save by the end of September?", { h: 9 }],
    ["ahorro", "S1", "alquiler", "hey, how much money would I save each month if I didn't pay rent?", { m: 1 }],
    ["ahorro", "S2", "telefono", "tell me how much I save in 5 months without the phone", { m: 5 }],
    ["ahorro", "S3", "internet", "if I scrap the house internet, how much do I save over 18 months?", { m: 18 }],
    ["ahorro", "S4", "agua", "I'm considering cutting the water, how much money would that save me a year?", { m: 12 }],
    ["ahorro", "S1", "alquiler", "if we never paid rent again, how much would I save in three years?", { m: 36 }],
    ["ahorro", "S3", "telefono", "so how much would I keep in my pocket in 10 months if the phone goes?", { m: 10 }],
    ["costo", "S1", "alquiler", "what does the rent run me per year?", { m: 12 }],
    ["costo", "S2", "telefono", "how much am I charged for the phone every year?", { m: 12 }],
    ["costo", "S3", "internet", "how much is the internet bill for a whole year?", { m: 12 }],
    ["costo", "S4", "alquiler", "how much do I pay in rent over two years?", { m: 24 }],
    ["costo", "S4", "agua", "tell me what the water costs me annually", { m: 12 }],
    ["costo", "S2", "alquiler", "how much money goes to rent each year?", { m: 12 }],
  ],
};
const N: Record<"es" | "en", string[]> = {
  es: ["si este mes no pago el internet, ¿cuánto me ahorro?", "¿cuánto llevo pagado de alquiler?", "si dejo de comprar ropa, ¿cuánto me ahorro en medio año?", "¿puedo dejar de pagar el internet?", "¿cuánto me ahorro si pago el alquiler por adelantado?", "¿cuánto pagaba de alquiler hace un año?", "si el alquiler sube 100, ¿cuánto pago al año?", "¿cuánto gasto al año?", "no quiero pagar internet", "¿cuánto me ahorro si comparto el alquiler?"],
  en: ["if I don't pay the internet this month, how much do I save?", "how much rent have I paid so far?", "if I stop buying clothes, how much do I save in half a year?", "can I stop paying for the internet?", "how much do I save if I pay the rent in advance?", "how much was I paying in rent a year ago?", "if the rent goes up 100, how much do I pay a year?", "how much do I spend a year?", "I don't want to pay for internet", "how much do I save if I share the rent?"],
};
const LL: any = { es: ["N1", "N3"], en: ["S1", "S3"] }, O: any[] = [];
for (const lang of ["es", "en"] as const) {
  let n = 0; const pon = (clase: string, libro: string, q: string, clave: any) => O.push({ id: `D2-${lang}-${String(++n).padStart(3, "0")}`, lang, clase, libro, q, clave });
  for (const [t, l, k, q, x] of Q[lang]) pon(t, l, q, { t, ...verdad(l, k, x.m ?? hasta(l, k, x.h!)) });
  N[lang].forEach((q, i) => pon("que no cambie", LL[lang][i % 2], q, { t: "igual" }));
}
writeFileSync(new URL("examen.jsonl", import.meta.url), O.map((o) => JSON.stringify(o)).join("\n") + "\n"); console.log(O.length);
