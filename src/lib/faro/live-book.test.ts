import test from "node:test";
import assert from "node:assert/strict";
import { createInitial } from "./defaults";
import { duesWindow } from "./dues";
import { readAdvisor } from "./advisor";
import { makeNamer } from "./defaults";
import { seriesName } from "./funds";
import { savingsStock } from "./savings";
import { packText } from "./packguard";
import { buildStream } from "./historial";
import { buildSampleArcV5 } from "./sample";
import { once, openBook } from "./live-book";
import type { LedgerState } from "./types";

const KEY = "2026-12";
const book = (): LedgerState => buildSampleArcV5(createInitial(), KEY);

test("solo el libro abierto guarda respuestas", () => {
  const a = book(), b = structuredClone(a);
  openBook(a);
  let n = 0;
  once(a, "x", () => ++n); once(a, "x", () => ++n);
  assert.equal(n, 1);
  once(b, "x", () => ++n); once(b, "x", () => ++n);
  assert.equal(n, 3);
});

test("cambiar el tema conserva lo leído; cambiar cualquier otra cosa, no", () => {
  const a = book();
  openBook(a);
  let n = 0;
  once(a, "y", () => ++n);
  const theme = { ...a, revision: a.revision + 1, settings: { ...a.settings, theme: "claro" } } as LedgerState;
  openBook(theme); once(theme, "y", () => ++n);
  assert.equal(n, 1);
  const rate = { ...theme, settings: { ...theme.settings, rateE4: 1 } };
  openBook(rate); once(rate, "y", () => ++n);
  assert.equal(n, 2);
  const line = { ...rate, months: { ...rate.months } };
  openBook(line); once(line, "y", () => ++n);
  assert.equal(n, 3);
});

test("el libro abierto responde lo mismo que uno leído de nuevo", () => {
  const open = book(), fresh = structuredClone(open);
  openBook(open);
  const names = makeNamer(open.structure, "es"), today = new Date("2026-12-23T12:00:00");
  for (const k of Object.keys(open.months)) {
    assert.deepEqual(readAdvisor(open, k, "es", names, { today }), readAdvisor(fresh, k, "es", names, { today }));
    assert.deepEqual(savingsStock(open, k), savingsStock(fresh, k));
  }
  for (const days of [0, 7, 35, 366]) assert.deepEqual(duesWindow(open, days, "2026-12-10"), duesWindow(fresh, days, "2026-12-10"));
  assert.deepEqual(buildStream(open), buildStream(fresh));
  for (const m of Object.values(open.months)) for (const l of m.lines) assert.equal(seriesName(open, l.seriesId || l.id), seriesName(fresh, l.seriesId || l.id));
});

test("quien ordena la lista de vencimientos no se la desordena a los demás", () => {
  const a = book();
  openBook(a);
  const first = duesWindow(a, 366, "2026-12-01"), copy = [...first];
  first.reverse(); first.length = 0;
  assert.deepEqual(duesWindow(a, 366, "2026-12-01"), copy);
});

test("el pack guardado es letra por letra el de siempre, también tras cambiar un mes", () => {
  const a = book() as LedgerState & Record<string, unknown>;
  a.sinValor = undefined;
  assert.equal(packText(a, true), JSON.stringify({ ledger: a, dirty: true }));
  const m = a.months[KEY]!;
  const b = { ...a, revision: a.revision + 1, months: { ...a.months, [KEY]: { ...m, lines: [{ ...m.lines[0]!, concept: 'Café "doble" ñ\u2028' }, ...m.lines] } } };
  assert.equal(packText(b, false), JSON.stringify({ ledger: b, dirty: false }));
});
