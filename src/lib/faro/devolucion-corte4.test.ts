/* LA DEVOLUCIÓN DEL CORTE 4 (2026-12-25): el fallo 41 en la
 * puerta de historia. Cuando lo asentado en el periodo bajo el
 * filtro vive en UNA sola moneda distinta de la pantalla, la
 * cifra se sirve en su moneda y la convertida ADEMÁS, nombrada;
 * servir solo la convertida la multiplicaba o dividía por la
 * tasa (el espécimen del Corredor en el libro adversario:
 * «¿cuánto gasté en tomates?» servía C$439.49 por $12
 * asentados). Las formas son las cinco del acta de cierre del
 * corte 4, corridas por el camino entero: dictado, asiento y
 * pregunta. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { answerBankQuestion } from "./ask2";
import { createInitial, makeNamer } from "./defaults";
import { HOY_PRUEBA, KEY_PRUEBA } from "./libro-prueba";
import { parseRelato } from "./relato";
import { settleRelatoDrafts } from "./relato-settle";

type Vista = "USD" | "NIO";

function libroCon(vista: Vista, dictados: string[], lang: "es" | "en" = "es") {
  const s = createInitial(lang, "claro");
  s.settings.display = vista;
  let st = s;
  for (const d of dictados) {
    const r = parseRelato(st, KEY_PRUEBA, lang, makeNamer(st.structure, lang), d, HOY_PRUEBA);
    assert.equal(r.kind, "drafts", `el dictado «${d}» no dio borrador`);
    if (r.kind === "drafts") st = settleRelatoDrafts(st, r.drafts, lang);
  }
  return st;
}

function pregunta(st: ReturnType<typeof createInitial>, vista: Vista, raw: string, lang: "es" | "en" = "es") {
  const r = answerBankQuestion(st, KEY_PRUEBA, lang, makeNamer(st.structure, lang), raw,
    { ledger: st, lang, today: HOY_PRUEBA, display: vista, makeId: () => "q1", now: `${HOY_PRUEBA}T12:00:00.000Z` },
    HOY_PRUEBA, undefined, undefined, [], null, null, undefined, undefined);
  assert.equal(r.kind, "answer", `«${raw}» no dio respuesta`);
  return r.kind === "answer" ? r.verdict : "";
}

test("la cifra asentada en dólares se sirve en dólares en el libro en córdobas, con la vista nombrada", () => {
  const st = libroCon("NIO", ["compré 12 dólar en tomates"]);
  const v = pregunta(st, "NIO", "¿cuánto gasté en tomates este mes?");
  assert.match(v, /gastaste \$12 en Tomates \(1 gasto\)\. En córdobas son C\$439\.49\./);
});

test("la cifra asentada en córdobas se sirve en córdobas en el libro en dólares, con la vista nombrada", () => {
  const st = libroCon("USD", ["bought 300 NIO on the gardener"], "en");
  const v = pregunta(st, "USD", "how much did I spend on the gardener this month?", "en");
  assert.match(v, /you spent C\$300 on Gardener \(1 expense\)\. In dollars that's \$8\.19\./);
});

test("la aduana en dólares y los ingresos por su fuente, en su moneda", () => {
  const a = libroCon("NIO", ["compré USD 18.25 en la aduana"]);
  assert.match(pregunta(a, "NIO", "¿cuánto gasté en la aduana este mes?"), /gastaste \$18\.25 en Aduana \(1 gasto\)\. En córdobas son C\$668\.39\./);
  const m = libroCon("NIO", ["cobré USD 32 de la mercadería"]);
  assert.match(pregunta(m, "NIO", "¿cuánto me entró de la mercadería?"), /entraron \$32 en Mercaderia \(1 ingreso\)\. En córdobas son C\$1,171\.98\./);
  const k = libroCon("NIO", ["me pagaron 60 bucks de la consultoría"]);
  assert.match(pregunta(k, "NIO", "¿cuánto me entró de la consultoría?"), /entraron \$60 en Consultoria \(1 ingreso\)\. En córdobas son C\$2,197\.46\./);
});

test("los controles no se mueven: misma moneda, alberca mezclada y moneda nombrada en la pregunta", () => {
  const misma = libroCon("NIO", ["gasté 12 córdobas en tomates"]);
  assert.equal(pregunta(misma, "NIO", "¿cuánto gasté en tomates este mes?"),
    "En este mes gastaste C$12 en Tomates (1 gasto).");
  const mezclada = libroCon("NIO", ["compré 12 dólar en tomates", "gasté 100 córdobas en tomates"]);
  const vm = pregunta(mezclada, "NIO", "¿cuánto gasté en tomates este mes?");
  assert.match(vm, /gastaste C\$100 y \$12 en Tomates \(2 gastos\)\. En total, convertido a córdobas con la tasa de tu libro \(36\.6243 córdobas por dólar\), son C\$539\.49\./); // forma de la ley 41 (ENMIENDA DE CANON 1.3.1188): lo anotado primero en sus monedas, el C$539.49 como total convertido nombrado
  assert.doesNotMatch(vm, /En córdobas son/);
  const nombrada = libroCon("NIO", ["compré 12 dólar en tomates"]);
  const vn = pregunta(nombrada, "NIO", "¿cuánto gasté en tomates en dólares?");
  assert.match(vn, /gastaste \$12 en Tomates \(1 gasto\)\. En córdobas, los de tu libro, son C\$439\.49\./);
});
