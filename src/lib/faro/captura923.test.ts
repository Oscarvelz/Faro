// CAPTURA 923 · TUS PREGUNTAS (1.3.923): el registro de las respuestas
// del Asesor. La cerca clava: la captura desde el resultado final (la
// clave y las cifras de la misma maquinaria, nunca raspadas), qué NO
// se registra (trato social, flujos meta, la propia memoria), el
// borrado con su lápida, la limpieza con las fijadas exentas, la
// búsqueda por pregunta y por tema, la serie por clave, la puerta de
// forma del libro (isLedgerDeep) y la familia Memoria contestando SOLO
// desde el registro — con sus tres líneas honestas: la cita, el «ya no
// está» y el «no me preguntaste nada». Y la cerca negativa: una
// pregunta del libro con día («¿cuánto gasté ayer?») NO es memoria.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, test } from "node:test";
import { answerBankQuestion, type BankResult } from "./ask2.ts";
import { appendEntry, askRecordOf, cleanRecord, entryFromResult, latestOfKey, removeEntry, searchRecord, seriesOf, setPinned } from "./askrecord.ts";
import { isLedgerDeep, makeNamer } from "./defaults.ts";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba.ts";
import type { ParseCtx } from "./textparse.ts";
import type { AskEntry, LedgerState } from "./types.ts";

const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");

function ask(state: LedgerState, raw: string, lang: "es" | "en" = "es"): BankResult {
  const names = makeNamer(state.structure, lang);
  const ctx = { ledger: state, lang, today: HOY_PRUEBA, display: "USD", makeId: () => "q1", now: `${HOY_PRUEBA}T12:00:00.000Z` } as ParseCtx;
  return answerBankQuestion(state, KEY_PRUEBA, lang, names, raw, ctx, HOY_PRUEBA);
}
const verdict = (r: BankResult): string => (r.kind === "answer" ? r.verdict : "");
const family = (r: BankResult): string => (r.kind === "answer" ? String(r.family) : r.kind);

const entry = (over: Partial<AskEntry>): AskEntry => ({
  id: "e1", at: "2026-11-27T10:00:00.000Z", day: "2026-11-27",
  q: "¿cuánto me queda?", verdict: "Te quedan $123.45 en total.", note: null,
  key: { family: "left", source: ["libros.lineas"], period: { kind: "month", key: "2026-11", label: "noviembre" }, months: null, filterLabel: null },
  figures: [{ label: "Te queda", minor: 12345 }], currency: "USD",
  ...over,
});

describe("captura923 · la captura desde el resultado", () => {
  test("una respuesta del libro se vuelve entrada literal, con su clave y sus cifras", () => {
    const l = libroPrueba();
    const r = ask(l, "¿cuánto me queda?");
    assert.equal(r.kind, "answer");
    const e = entryFromResult("¿cuánto me queda?", r, new Date("2026-11-28T12:00:00"));
    assert.ok(e);
    assert.equal(e.q, "¿cuánto me queda?");
    assert.equal(e.verdict, verdict(r));
    assert.equal(e.key.family, family(r));
    assert.equal(e.day, "2026-11-28");
    const wantFigs: { label: string; minor: number }[] = [];
    if (r.kind === "answer") {
      for (const p of [...r.pieces, ...(r.figure?.points ?? [])]) {
        if (!wantFigs.some((f) => f.label === p.label && f.minor === p.minor)) wantFigs.push({ label: p.label, minor: p.minor });
      }
    }
    assert.deepEqual(e.figures, wantFigs);
  });
  test("el trato social y la propia memoria no se registran", () => {
    const social: BankResult = { kind: "answer", family: "social", verdict: "¡Buenos días!", pieces: [], note: null, source: [], lines: 0 };
    assert.equal(entryFromResult("hola", social, new Date()), null);
    const mem: BankResult = { kind: "answer", family: "memoria", verdict: "El martes te dije…", pieces: [], note: null, source: ["registro"], lines: 0 };
    assert.equal(entryFromResult("¿qué me dijiste?", mem, new Date()), null);
    assert.equal(entryFromResult("¿y eso?", { kind: "unknown" }, new Date()), null);
  });
});

describe("captura923 · el registro y sus operaciones", () => {
  test("borrar deja lápida sin contenido; la fijada sobrevive a la limpieza", () => {
    let s = libroPrueba();
    s = appendEntry(s, entry({ id: "a", day: "2026-11-10", at: "2026-11-10T10:00:00.000Z" }));
    s = appendEntry(s, entry({ id: "b", day: "2026-11-27" }));
    s = appendEntry(s, entry({ id: "c", day: "2026-11-05", at: "2026-11-05T10:00:00.000Z" }));
    s = setPinned(s, "a", true)!;
    const cleaned = cleanRecord({ ...s, askRecordKeepDays: 7 }, new Date("2026-11-28T12:00:00"))!;
    assert.deepEqual(askRecordOf(cleaned).map((e) => e.id), ["a", "b"]);
    assert.equal(cleaned.askRecordCleaned?.n, 1);
    assert.deepEqual(cleaned.askRecordGone, [{ day: "2026-11-05", n: 1 }]);
    const s2 = removeEntry(cleaned, "b")!;
    assert.deepEqual(askRecordOf(s2).map((e) => e.id), ["a"]);
    assert.deepEqual(s2.askRecordGone, [{ day: "2026-11-05", n: 1 }, { day: "2026-11-27", n: 1 }]);
    assert.equal(removeEntry(s2, "zzz"), null);
  });
  test("la limpieza sin fijar sí cobra, y cuenta", () => {
    let s = libroPrueba();
    s = appendEntry(s, entry({ id: "vieja", day: "2026-11-01", at: "2026-11-01T10:00:00.000Z" }));
    s = appendEntry(s, entry({ id: "nueva", day: "2026-11-27" }));
    const cleaned = cleanRecord({ ...s, askRecordKeepDays: 7 }, new Date("2026-11-28T12:00:00"))!;
    assert.deepEqual(askRecordOf(cleaned).map((e) => e.id), ["nueva"]);
    assert.equal(cleaned.askRecordCleaned?.n, 1);
    assert.deepEqual(cleaned.askRecordGone, [{ day: "2026-11-01", n: 1 }]);
    assert.equal(cleanRecord(s, new Date("2026-11-28T12:00:00")), null);
  });
  test("la búsqueda casa con la pregunta y con el tema de la familia, en los dos idiomas", () => {
    const entries = [entry({ id: "a" }), entry({ id: "b", q: "¿cuánto gasté en comida?", verdict: "Gastaste $40.00 en comida.", key: { family: "spend", source: [], period: null, months: null, filterLabel: null }, figures: [] })];
    assert.deepEqual(searchRecord(entries, "queda").map((e) => e.id), ["a"]);
    assert.deepEqual(searchRecord(entries, "spending").map((e) => e.id), ["b"]);
    assert.deepEqual(searchRecord(entries, "comida").map((e) => e.id), ["b"]);
  });
  test("la serie y el eco viven de la clave: misma familia y período, otro día", () => {
    const entries = [
      entry({ id: "a", day: "2026-11-20", at: "2026-11-20T10:00:00.000Z" }),
      entry({ id: "b", day: "2026-11-27" }),
      entry({ id: "c", day: "2026-11-27", key: { family: "spend", source: [], period: null, months: null, filterLabel: null } }),
    ];
    assert.deepEqual(seriesOf(entries, entries[0].key).map((e) => e.id), ["b", "a"]);
    assert.equal(latestOfKey(entries, entries[0].key, "2026-11-27T09:00:00.000Z")?.id, "a");
  });
});

describe("captura923 · la puerta de forma del libro", () => {
  test("un registro bien formado pasa; una cifra torcida tumba el pack", () => {
    const l = libroPrueba();
    const good = JSON.parse(JSON.stringify(appendEntry(l, entry({})))) as LedgerState;
    assert.equal(isLedgerDeep(good), true);
    const bad = JSON.parse(JSON.stringify(appendEntry(l, entry({})))) as unknown as { askRecord: { figures: { minor: unknown }[] }[] };
    bad.askRecord[0].figures[0].minor = "12345";
    assert.equal(isLedgerDeep(bad), false);
  });
});

describe("captura923 · la familia Memoria contesta solo desde el registro", () => {
  const seeded = (): LedgerState => appendEntry(libroPrueba(), entry({}));
  test("la cita: el monto que me diste ayer vuelve literal, con su día", () => {
    const r = ask(seeded(), "¿qué monto me diste ayer?");
    assert.equal(family(r), "memoria");
    assert.ok(verdict(r).includes("Te quedan $123.45 en total."));
    assert.ok(verdict(r).includes("¿cuánto me queda?"));
  });
  test("en inglés: what amount did you give me yesterday", () => {
    const r = ask(seeded(), "what amount did you give me yesterday?", "en");
    assert.equal(family(r), "memoria");
    assert.ok(verdict(r).includes("Te quedan $123.45 en total."));
  });
  test("nunca preguntado: la línea honesta con su día", () => {
    const r = ask(seeded(), "¿qué monto me diste el martes?");
    assert.equal(family(r), "memoria");
    assert.ok(verdict(r).includes("No me preguntaste nada el"));
    assert.ok(verdict(r).includes("martes"));
  });
  test("borrado: la lápida convierte el nunca en «ya no está»", () => {
    let s = seeded();
    s = removeEntry(s, "e1")!;
    const r = ask(s, "¿qué monto me diste ayer?");
    assert.equal(family(r), "memoria");
    assert.ok(verdict(r).includes("ya no está en tus preguntas"));
  });
  test("varias candidatas el mismo día: se presentan, no se adivina", () => {
    let s = seeded();
    s = appendEntry(s, entry({ id: "e2", q: "¿cuánto gasté en comida?", verdict: "Gastaste $40.00 en comida.", figures: [{ label: "Comida", minor: 4000 }] }));
    const r = ask(s, "¿qué monto me diste ayer?");
    assert.equal(family(r), "memoria");
    assert.ok(verdict(r).includes("2 preguntas"));
    assert.ok(verdict(r).includes("¿cuánto gasté en comida?"));
  });
  test("la cerca negativa: «¿cuánto gasté ayer?» es del libro, no memoria", () => {
    const r = ask(seeded(), "¿cuánto gasté ayer?");
    assert.notEqual(family(r), "memoria");
  });
  test("«¿qué te pregunté ayer?» cuenta las preguntas de ese día", () => {
    const r = ask(seeded(), "¿qué te pregunté ayer?");
    assert.equal(family(r), "memoria");
    assert.ok(verdict(r).includes("¿cuánto me queda?"));
  });
});

describe("captura923 · las costuras en el código", () => {
  test("la caja captura por la puerta guardada y la cabecera lleva la puerta del registro", () => {
    const box = read("../../components/faro/ask-box.tsx");
    assert.ok(box.includes("entryFromResult(clean, r, new Date())"));
    assert.ok(box.includes('data-anchor="ask-record-open"'));
    assert.ok(box.includes('data-anchor="ask-echo"'));
    assert.ok(box.includes("pendingEchoRef"));
  });
  test("la página lleva su promesa y la consecuencia del borrado, en llano", () => {
    const page = read("../../components/faro/ask-record.tsx");
    assert.ok(page.includes("El Asesor recuerda sus respuestas mientras vivan aquí. Si borras una, queda olvidada."));
    assert.ok(page.includes("Si borras esto, el Asesor ya no recordará esta respuesta."));
    assert.ok(page.includes("Preguntar de nuevo con los datos de hoy"));
    assert.ok(page.includes("gesturedRef"));
  });
});
