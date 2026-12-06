import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
const FAMS = ["acciones","agenda","ahorros","calculadora","calendario","capacidades","cargo","comparar","compuesta","conteo","conversor","extremos","factibilidad","falta","faro-mismo","figurada","frontera","hipotetico","puente","sintesis"];
const mods = {};
for (const f of FAMS) mods[f] = await import(`./libro-${f}.mjs`);
function ask(fam, lang, raw) {
  const mod = mods[fam];
  const ledger = mod.fixture();
  const ctx = { ledger, lang, today: mod.TODAY, display: "USD", makeId: () => "q1", now: mod.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, mod.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, mod.TODAY, undefined, undefined, undefined);
  console.log(fam.toUpperCase(), lang.toUpperCase(), JSON.stringify(raw), "->", r.kind === "answer" ? r.family : r.kind, r.verdict ? "» " + String(r.verdict).replace(/\s+/g, " ").slice(0, 120) : "");
}
const cases = [
  ["acciones", "mándale algo a alguien", "send something to someone"],
  ["acciones", "¿cuándo le mandé por última vez a Carlos?", "when did I last send money to Carlos?"],
  ["agenda", "¿de cuánto es la cuota del préstamo del banco?", "how much is the bank loan payment?"],
  ["agenda", "a cuánto va a subir la luz en diciembre?", "how much is the electric bill going up in December?"],
  ["ahorros", "en qué banco tengo la plata del retiro?", "which bank is my retirement money in?"],
  ["ahorros", "¿cuánto vale ya mi póliza de seguro?", "how much is my insurance policy worth by now?"],
  ["calculadora", "5 por 15 más 3", "5 times 15 plus 3"],
  ["calculadora", "cuánto es la raíz cuadrada de 144", "what's the square root of 144"],
  ["calendario", "¿cuándo es mi cumpleaños?", "when's my birthday?"],
  ["capacidades", "¿cuánto gasté en la luz?", "how much did I spend on electricity?"],
  ["cargo", "¿cómo hago la disputa con el banco?", "how do I file a dispute with the bank?"],
  ["cargo", "cuánto me cobró amazon de envío", "how much did amazon charge me for shipping"],
  ["comparar", "¿gasté más este mes que en julio?", "did I spend more this month than in July?"],
  ["comparar", "¿gasto más que mis amigos?", "do I spend more than my friends?"],
  ["compuesta", "¿cuánto me cobra el banco de interés y cuándo termino de pagar?", "how much interest is the bank charging me and when do I finish paying?"],
  ["conteo", "cuántas cuentas tengo en el banco ese", "how many accounts do I have at that bank"],
  ["conteo", "cuántas tarjetas me van a aprobar", "how many cards am I going to get approved for"],
  ["conversor", "¿cuánto es 50 euros en córdobas?", "how much is 50 euros in córdobas?"],
  ["conversor", "a cuánto va a estar el dólar en diciembre", "what's the dollar going to be at in December"],
  ["extremos", "¿cuál fue mi gasto más caro pagando en efectivo?", "what was my priciest expense paid in cash?"],
  ["extremos", "¿Cuál es el gasto más grande que debería recortar?", "Which big expense should I cut?"],
  ["factibilidad", "¿Puedo pagar el mínimo de la tarjeta el 28?", "Can I pay the card minimum on the 28th?"],
  ["falta", "Pásale 50 a Carlos por transferencia", "Send Carlos 50 by transfer"],
  ["faro-mismo", "Cámbiame la renta a 500 en el libro", "Change my rent to 500 in the book"],
  ["faro-mismo", "¿Cómo hago para que me aprueben un préstamo?", "How do I get a loan approved?"],
  ["figurada", "¿Estuve palmado en julio?", "Was I broke in July?"],
  ["figurada", "¿Voy a estar palmado en enero?", "Am I going to be broke in January?"],
  ["frontera", "¿Qué es una hipoteca inversa?", "What's a reverse mortgage?"],
  ["hipotetico", "¿Qué pasaría si me saco la lotería?", "What would happen if I won the lottery?"],
  ["puente", "¿dónde veo lo que gasto en restaurantes?", "where do I see what I spend on restaurants?"],
  ["sintesis", "¿voy mejor que en agosto a estas alturas?", "am I doing better than in August at this point?"],
];
for (const [f, es, en] of cases) { ask(f, "es", es); ask(f, "en", en); }
