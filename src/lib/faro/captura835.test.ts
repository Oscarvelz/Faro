import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createInitial, makeNamer } from "./defaults.ts";
import { answerBankQuestion } from "./ask2.ts";

/* OLAS 835 a 837 (capturas de Oscar, 2026-12-10 08:58).
 * 835: «Respect al ano pasado, Como voy» recibió la lectura del
 * mes. La ñ ya vivía plegada a n; la brecha era el año comparado,
 * que ninguna rama medía, y «¿voy mejor que el año pasado?» se
 * contestaba contra el mes pasado. 836: la ficha seleccionada
 * apagada (el colocador de la pastilla no oía la bóveda) y el
 * recuadro blanco del navegador. 837: el aviso del candado en una
 * línea y la flechita de cada palanca en el color de su ficha. */

const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");

function libro() {
  const l = createInitial("es", "oscuro");
  const line = (partial: Record<string, unknown>) => ({
    seriesId: partial.id, currency: "USD", active: true, note: "",
    categoryId: "", subId: "", recurring: false, storeId: "", providerId: "",
    productCode: "", productUrl: "", cadence: "", nextDue: "", aprBps: 0,
    balanceMinor: null, balanceCurrency: "USD", icon: "", history: [], ...partial,
  });
  // 2025 a esta fecha (10 de diciembre): entraron $2,000, salieron
  // $1,200, dejaba $800. Una línea de después del tramo no entra.
  l.months["2025-03"] = { lines: [
    line({ id: "s25", kind: "income-fixed", concept: "Salario", amountMinor: 200000, bookedOn: "2025-03-05", monthKey: "2025-03" }),
    line({ id: "r25", kind: "expense-fixed", concept: "Renta", amountMinor: 120000, categoryId: "f-casa", bookedOn: "2025-03-01", monthKey: "2025-03" }),
  ] } as never;
  l.months["2025-12"] = { lines: [
    line({ id: "tarde25", kind: "expense-fixed", concept: "Salida", amountMinor: 50000, bookedOn: "2025-12-28", monthKey: "2025-12" }),
  ] } as never;
  // 2026: entraron $3,000, salieron $1,610, deja $1,390.
  l.months["2026-10"] = { lines: [
    line({ id: "s26", kind: "income-fixed", concept: "Salario", amountMinor: 300000, bookedOn: "2026-10-05", monthKey: "2026-10" }),
    line({ id: "r26", kind: "expense-fixed", concept: "Renta", amountMinor: 161000, categoryId: "f-casa", bookedOn: "2026-10-01", monthKey: "2026-10" }),
  ] } as never;
  l.settings.display = "USD";
  return l;
}

function ask(lang: "es" | "en", raw: string) {
  const ledger = libro();
  return answerBankQuestion(ledger, "2026-12", lang, makeNamer(ledger.structure, lang), raw,
    { ledger, lang, today: "2026-12-10", display: "USD", makeId: () => "q1", now: "2026-12-10T12:00:00.000Z" } as never, "2026-12-10");
}

test("835 · el año se mide contra el año pasado a igual tramo, con ñ y sin ñ", () => {
  for (const q of ["Respect al ano pasado, Como voy", "Respecto al año pasado, ¿cómo voy?", "¿Voy mejor que el año pasado?", "voy mejor que el ano pasado"]) {
    const r = ask("es", q);
    assert.equal(r.kind, "answer", q);
    assert.equal("family" in r ? r.family : "", "sintesis", q);
    const v = "verdict" in r ? r.verdict : "";
    assert.ok(v.includes("A igual tramo, vas mejor que el año pasado"), `${q}: ${v}`);
    assert.ok(v.includes("$3,000") && v.includes("$1,610") && v.includes("$1,390"), `${q}: lo de este año`);
    assert.ok(v.includes("$2,000") && v.includes("$1,200") && v.includes("$800"), `${q}: el tramo pasado, sin la línea de después`);
    assert.ok(v.includes("$590") && v.includes("a tu favor"), `${q}: la diferencia`);
    assert.ok(!v.includes("mes pasado"), `${q}: el período no se cambia en silencio`);
  }
  const en = ask("en", "how am I doing compared to last year?");
  assert.equal(en.kind, "answer");
  assert.ok(("verdict" in en ? en.verdict : "").includes("Over the same stretch"), "el gemelo inglés");
});

test("835 · la ñ y la n contestan lo mismo en las puertas de siempre", () => {
  const pares: [string, string][] = [
    ["feliz cumpleaños", "feliz cumpleanos"],
    ["¿Cuánto gasté este año?", "cuanto gaste este ano"],
    ["¿Cómo voy este año?", "como voy este ano"],
  ];
  for (const [con, sin] of pares) {
    const a = ask("es", con), b = ask("es", sin);
    assert.equal(a.kind, b.kind, con);
    assert.equal("verdict" in a ? a.verdict : "", "verdict" in b ? b.verdict : "", `${con} = ${sin}`);
  }
});

test("836 · la pastilla oye la bóveda y el toque no deja recuadro blanco", () => {
  const shell = read("../../components/faro/shell.tsx");
  assert.ok(shell.includes("}, [ui.section, vault, hub, ready, !!session]);"), "el colocador principal oye la bóveda, como ya la oía el de SectionView");
  assert.ok(shell.includes("ro836.observe(root)"), "y la barra se vigila por tamaño");
  const css = read("../../styles.css");
  assert.ok(css.includes(':focus:not(:focus-visible) { outline: none; }'), "el dedo no deja el anillo de fábrica");
  assert.ok(css.includes(":focus-visible { outline: 2px solid var(--accent);"), "el teclado lo conserva en el acento del tema");
  assert.ok(css.includes("@media (pointer: coarse)"), "y en el teléfono el recuadro no vuelve en ningún color");
});

test("837 · el aviso del candado en una línea y la flechita en el color de su ficha", () => {
  const css = read("../../styles.css");
  assert.ok(css.includes(".lever-note { grid-column: 1 / -1; margin: 0; font-size: min(.82rem, 3.6vw); opacity: .85; white-space: nowrap; }"), "una línea, la letra baja lo justo");
  assert.ok(css.includes("html body .vault-lever > .fold-chev { color: var(--seg, var(--accent));"), "la flechita toma el tono de su ficha");
  assert.ok(!css.includes(":is(.span-cut, .vault-lever, .save-more) .fold-chev"), "el morado general ya no la pinta");
  const tron = read("../../components/faro/tron.css");
  assert.ok(!tron.includes(":is(.span-cut, .vault-lever) .fold-chev"), "ni en Tron");
  const i18n = read("./i18n.ts");
  assert.ok(i18n.includes('"lever.locked.note": "Toca el candado para desbloquear la palanca."'), "dicho en corto, como lo escribió Oscar");
  assert.ok(i18n.includes('"lever.locked.note": "Tap the lock to unlock the lever."'), "y en inglés");
});
