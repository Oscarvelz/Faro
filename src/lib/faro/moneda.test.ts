// BATERÍA · CORTE DE LA MONEDA (frente de los libros sellados,
// 2026-12-24): las cuatro especies medidas sobre el banco sellado
// sobre la 1.3.1040, cazadas en su raíz — la cifra de una
// tarjeta se sirve en la moneda de la tarjeta; el signo $
// nombra su moneda al dictar; «dollars» es palabra de moneda
// en los dos lectores; los pesos no se convierten sin tasa.
import { test } from "node:test";
import assert from "node:assert/strict";
import { amountsIn, answerBankQuestion } from "./ask2.ts";
import { parseRelato } from "./relato.ts";
import { createInitial, makeNamer } from "./defaults.ts";
import { putCard } from "./cards.ts";
import { libroPrueba, HOY_PRUEBA, KEY_PRUEBA } from "./libro-prueba.ts";

const HOY = HOY_PRUEBA, KEY = KEY_PRUEBA;

/* El libro del instrumento: vista NIO, tasa 36.70, una
 * tarjeta en dólares con saldo $185.40 y mínimo $25, y una
 * en córdobas con saldo C$1,000. */
function libroMoneda() {
  let s = createInitial("es", "oscuro");
  s = putCard(s, { id: "tc", name: "Tarjeta Clásica", issuer: "", mark: "", color: "", network: "visa", last4: "9876", currency: "USD", limitMinor: 100000, dueDay: 15, aprBps: 0, autopay: null, rewards: "", snaps: [{ on: "2026-11-20", at: "2026-11-20T12:00:00.000Z", balanceMinor: 18540, minMinor: 2500, src: "manual" }] });
  s = putCard(s, { id: "tn", name: "Tarjeta Local", issuer: "", mark: "", color: "", network: "visa", last4: "5555", currency: "NIO", limitMinor: 5000000, dueDay: 20, aprBps: 0, autopay: null, rewards: "", snaps: [{ on: "2026-11-20", at: "2026-11-20T12:00:00.000Z", balanceMinor: 100000, minMinor: 5000, src: "manual" }] });
  s.settings.display = "NIO";
  s.settings.rateE4 = 367000;
  return s;
}
function preguntar(state: any, display: "USD" | "NIO", lang: "es" | "en", raw: string): any {
  const names = makeNamer(state.structure, lang);
  const ctx = { ledger: state, lang, today: HOY, display, makeId: () => "q1", now: `${HOY}T12:00:00.000Z` };
  return answerBankQuestion(state, KEY, lang, names, raw, ctx, HOY);
}
const v = (r: any) => (r.kind === "answer" ? String(r.verdict) : `(${r.kind})`);

test("el lector de montos oye «dollars» como dólar, con cualquier vista", () => {
  assert.equal(amountsIn("250 dollars", "NIO")[0].currency, "USD");
  assert.equal(amountsIn("250 dollars", "USD")[0].currency, "USD");
  assert.equal(amountsIn("250 dollars in cordobas", "NIO")[0].currency, "USD");
  assert.equal(amountsIn("gasté $15 en comida", "NIO")[0].currency, "USD");
  assert.equal(amountsIn("gasté 500 pesos en comida", "USD")[0].currency, "NIO");
  assert.equal(amountsIn("gasté 500 córdobas en comida", "USD")[0].currency, "NIO");
});

test("el relato oye el signo: $ es dólar y c$ es córdoba al dictar", () => {
  const s = libroMoneda();
  const names = makeNamer(s.structure, "es");
  const d1: any = parseRelato(s, KEY, "es", names, "gasté $15 en comida", HOY);
  assert.equal(d1.kind, "drafts");
  assert.equal(d1.drafts[0].currency, "USD");
  assert.equal(d1.drafts[0].amountMinor, 1500);
  const d2: any = parseRelato(s, KEY, "es", names, "gasté c$200 en comida", HOY);
  assert.equal(d2.drafts[0].currency, "NIO");
  const d3: any = parseRelato(s, KEY, "es", names, "gasté 200 en comida", HOY);
  assert.equal(d3.drafts[0].currency, "NIO");
  // La moneda de la frase sigue mandando sobre la que no se nombra.
  const d4: any = parseRelato(s, KEY, "es", names, "compré un pollo por 20 pesos y una licuadora por 300", HOY);
  assert.ok(d4.drafts.every((d: any) => d.currency === "NIO"));
});

test("la tarjeta nombrada se sirve en su moneda, no en la de la vista", () => {
  const s = libroMoneda();
  const r = preguntar(s, "NIO", "es", "cuánto debo en la tarjeta clásica");
  assert.match(v(r), /\$185\.40/);
  assert.doesNotMatch(v(r), /C\$185/);
  const m = preguntar(s, "NIO", "es", "cuál es el pago mínimo de la tarjeta clásica y cuándo vence");
  assert.match(v(m), /\$25/);
  assert.doesNotMatch(v(m), /C\$25\b/);
});

test("el total convierte y la parte de cada tarjeta se nombra en su moneda", () => {
  const s = libroMoneda();
  // 185.40 × 36.70 = 6,804.18; más los C$1,000 de la local.
  const t = preguntar(s, "NIO", "es", "cuánto debo en total");
  assert.match(v(t), /C\$7,804\.18/);
  const q = preguntar(s, "NIO", "es", "a quién le debo");
  assert.match(v(q), /\$185\.40/);
  assert.match(v(q), /C\$1,000/);
});

test("el hipotético sobre la tarjeta corre en la moneda de la tarjeta", () => {
  const s = libroMoneda();
  const r = preguntar(s, "NIO", "es", "si pago $10 más de la tarjeta clásica, cuánto debería");
  assert.match(v(r), /\$175\.40/);
  assert.doesNotMatch(v(r), /C\$185/);
});

test("el conversor: dollars ya no se convierte al revés", () => {
  const s = libroMoneda();
  const r = preguntar(s, "NIO", "es", "250 dollars in cordobas");
  assert.match(v(r), /\$250 son C\$9,175/);
  const r2 = preguntar(s, "NIO", "es", "cuánto son 250 dólares en córdobas");
  assert.match(v(r2), /\$250 son C\$9,175/);
});

test("el conversor: los pesos se nombran y se declinan, sin tasa inventada", () => {
  const s = libroMoneda();
  const r = preguntar(s, "NIO", "es", "cuánto son 100 pesos en dólares");
  assert.match(v(r), /no los convierto/);
  assert.doesNotMatch(v(r), /C\$100 son/);
  const en = preguntar(s, "NIO", "en", "how much is 100 pesos in dollars");
  assert.match(v(en), /don't convert/);
  // «pesos nicaragüenses» SÍ es el córdoba en el habla: convierte.
  const ni = preguntar(s, "NIO", "es", "cuánto son 100 pesos nicaragüenses en dólares");
  assert.match(v(ni), /C\$100 son \$2\.72/);
  // La invitada sin tasa sigue con su honesta de siempre.
  const eu = preguntar(s, "NIO", "es", "cuánto son 100 euros en dólares");
  assert.match(v(eu), /necesito su tasa/);
});

test("el libro en dólares no se mueve: la visa se sirve como siempre", () => {
  const s = libroPrueba();
  const names = makeNamer(s.structure, "es");
  const ctx = { ledger: s, lang: "es" as const, today: HOY, display: "USD" as const, makeId: () => "q1", now: `${HOY}T12:00:00.000Z` };
  const r: any = answerBankQuestion(s, KEY, "es", names, "cuánto debo en la visa", ctx, HOY);
  assert.match(v(r), /\$645/);
  const t: any = answerBankQuestion(s, KEY, "es", names, "cuánto debo en total", ctx, HOY);
  assert.match(v(t), /\$7,197/);
});
