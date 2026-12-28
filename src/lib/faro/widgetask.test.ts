// La cola de preguntas del widget (Tiempo 2c): el lector de la cola y
// la respuesta sin caja. Datos sintéticos.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { readFileSync } from "node:fs";
import { createInitial, makeNamer } from "./defaults.ts";
import { answerWidgetPregunta, parseWidgetPreguntas, todayLocalOf } from "./widgetask.ts";
import type { Line, LedgerState } from "./types.ts";

const line = (p: Partial<Line> & Pick<Line, "id" | "kind" | "amountMinor" | "monthKey">): Line => ({
  seriesId: p.id, concept: p.id, currency: "USD", active: true, note: "", categoryId: "", subId: "", recurring: false,
  storeId: "", providerId: "", productCode: "", productUrl: "", cadence: "", nextDue: "", aprBps: 0, balanceMinor: null,
  balanceCurrency: "USD", icon: "", history: [], ...p,
});

function ledger(): LedgerState {
  const init = createInitial("es", "tron");
  let s: LedgerState = { ...init, settings: { ...init.settings, display: "USD", rateE4: 366243 } };
  const nov: Line[] = [
    line({ id: "sueldo", kind: "income-fixed", amountMinor: 320000, monthKey: "2026-11" }),
    line({ id: "renta", kind: "expense-fixed", amountMinor: 95000, categoryId: "f-casa", subId: "f.casa.renta", monthKey: "2026-11" }),
    line({ id: "super", kind: "expense-variable", amountMinor: 42050, categoryId: "v-casa", monthKey: "2026-11" }),
  ];
  s = { ...s, months: { "2026-11": { lines: nov } } };
  return s;
}

describe("widgetask: el lector de la cola", () => {
  it("lee las bien formadas y deja fuera lo dañado", () => {
    const raw = JSON.stringify([
      { id: "12345678-aaaa", q: "  ¿Cuánto gasté este mes? ", day: "2026-11-06", at: "2026-11-06T10:00:00.000Z" },
      { id: "x", q: "sin id utilizable" },
      { id: "12345678-bbbb", q: "   " },
      { q: "sin id" },
      "basura",
      null,
    ]);
    const out = parseWidgetPreguntas(raw);
    assert.equal(out.length, 1);
    assert.equal(out[0].id, "12345678-aaaa");
    assert.equal(out[0].q, "¿Cuánto gasté este mes?");
    assert.equal(out[0].day, "2026-11-06");
  });

  it("lo que no es un array JSON no es ninguna pregunta", () => {
    assert.deepEqual(parseWidgetPreguntas(""), []);
    assert.deepEqual(parseWidgetPreguntas("no json"), []);
    assert.deepEqual(parseWidgetPreguntas("{}"), []);
    assert.deepEqual(parseWidgetPreguntas("[]"), []);
  });

  it("el día local es el del teléfono, no el de UTC", () => {
    assert.equal(todayLocalOf(new Date(2026, 10, 6, 23, 30)), "2026-11-06");
    assert.equal(todayLocalOf(new Date(2026, 0, 1, 0, 15)), "2026-01-01");
  });
});

describe("widgetask: la respuesta sin caja", () => {
  it("una pregunta de dinero se contesta y queda lista para el registro", () => {
    const s = ledger();
    const names = makeNamer(s.structure, "es");
    const entry = answerWidgetPregunta(s, "2026-11", "es", names, "¿Cuánto gasté este mes?", new Date(2026, 10, 6, 12, 0));
    assert.ok(entry, "la respuesta debe ser registrable");
    assert.equal(entry.q, "¿Cuánto gasté este mes?");
    assert.equal(entry.day, "2026-11-06");
    assert.ok(entry.verdict.length > 0);
  });
});

describe("widgetask: las puertas de la cámara y la pregunta", () => {
  const host = readFileSync(new URL("../../components/faro/widget-host.tsx", import.meta.url), "utf8");
  const screens = readFileSync(new URL("../../components/faro/screens.tsx", import.meta.url), "utf8");

  it("el destino «camera» del widget cae en Central con el tema del escáner", () => {
    assert.match(host, /camera: \{ screen: "desk" \}/);
    assert.match(host, /camera: "escanear"/);
    assert.match(host, /go === "camera"\) pressScanDoor\(\)/);
  });

  it("Central escucha el evento que abre su propio visor", () => {
    assert.match(host, /new Event\("faro-open-scan"\)/);
    assert.match(screens, /addEventListener\("faro-open-scan"/);
    assert.match(screens, /fireDoorRef\.current\("scan", "out"\)/);
  });

  it("la recogida de preguntas vive en el anfitrión, con su ack", () => {
    assert.match(host, /peekPreguntas/);
    assert.match(host, /ackPreguntas/);
    assert.match(host, /parseWidgetPreguntas/);
    assert.match(host, /answerWidgetPregunta/);
  });
});
