/**
 * FARO — ESCUDRIÑIO · FRENTES C Y F: persona, Asesor y saludos
 * (2026-12-04). Tres espacios no tenían respuesta propia: «¿cómo
 * me llamo yo?» caía en la ruta de Ajustes (eso es para «¿dónde
 * cambio mi nombre?»), «¿cuántos años tienes tú?» caía en la
 * abstención general, y los saludos y despedidas no tenían
 * espacio. El espacio social nace con repertorio (Frente F): la
 * variedad se MIDE aquí — la misma entrada con índices seguidos
 * da formas distintas. Las gracias a solas quedan fuera del
 * motor a propósito: son el turno nulo del hilo (ola 479) y las
 * acusa la caja con «Con gusto.» sin tocar el marco (1.3.609).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { answerBankQuestion } from "./ask2.ts";
import { createInitial, makeNamer } from "./defaults.ts";
import type { LedgerState } from "./types.ts";

const KEY = "2026-10";
const TODAY = "2026-10-22";

function libro(): LedgerState {
  const l = createInitial("es", "oscuro");
  l.settings.display = "USD";
  const line = (monthKey: string, day: string, amountMinor: number, kind: string, categoryId: string, concept: string) => {
    (l.months[monthKey] ??= { lines: [] }).lines.push({
      id: `${monthKey}-${concept}-${day}`, concept, bookedOn: `${monthKey}-${day}`, monthKey, active: true,
      amountMinor, currency: "USD", kind, categoryId, subId: "", storeId: "", seriesId: "",
      note: "", loanId: "", lentId: "", cardId: "", person: "", source: "manual", createdAt: `${monthKey}-${day}T12:00:00.000Z`,
    } as never);
  };
  line(KEY, "05", 150000, "income-fixed", "i-salario", "Salario");
  line(KEY, "10", 20000, "expense-variable", "f-alimentos", "Súper");
  return l;
}

type R = { kind: string; family?: string; verdict?: string; whoami?: boolean };
function ask(lang: "es" | "en", raw: string, callIndex = 0): R {
  const l = libro();
  return answerBankQuestion(l, KEY, lang, makeNamer(l.structure, lang), raw,
    { ledger: l, lang, today: TODAY, display: "USD", makeId: () => "q1", now: TODAY + "T12:00:00.000Z" }, TODAY, undefined, undefined, undefined, undefined, undefined, { callIndex }) as unknown as R;
}

describe("escudriñio · frente C: la frontera persona contra Faro mismo es el verbo", () => {
  it("«¿Cómo me llamo yo?» es persona: la respuesta del registro, no la ruta de Ajustes", () => {
    const r = ask("es", "¿Cómo me llamo yo?");
    assert.equal(r.family, "meta");
    assert.equal(r.whoami, true);
  });
  it("«¿Sabes mi nombre? ¿Cómo me llamo yo?» — la forma doblada también es persona", () => {
    const r = ask("es", "¿Sabes mi nombre? ¿Cómo me llamo yo?");
    assert.equal(r.whoami, true);
  });
  it("EN: «Do you know my name? What's my name?» — the doubled form is persona too", () => {
    assert.equal(ask("en", "Do you know my name? What's my name?").whoami, true);
  });
  it("control: «¿Dónde cambio mi nombre?» sigue en Faro mismo — preguntar por el lugar no es preguntar por el dato", () => {
    assert.equal(ask("es", "¿Dónde cambio mi nombre?").family, "faro-mismo");
    assert.equal(ask("en", "Where do I change my name?").family, "faro-mismo");
  });
  it("control: «¿Cómo te llamas tú?» sigue siendo el nombre del Asesor", () => {
    assert.match(ask("es", "¿Cómo te llamas tú?").verdict ?? "", /Me llamo Asesor/);
    assert.match(ask("en", "What is your name?").verdict ?? "", /My name is Advisor/);
  });
});

describe("escudriñio · frente C: el Asesor mismo se contesta con verdad corta", () => {
  it("«¿Cuántos años tienes tú?»: no tengo años — no es la abstención general", () => {
    const r = ask("es", "¿Cuántos años tienes tú?");
    assert.equal(r.family, "meta");
    assert.match(r.verdict ?? "", /No tengo años/);
  });
  it("EN: «How old are you?» — the same short truth", () => {
    assert.match(ask("en", "How old are you?").verdict ?? "", /I have no age/);
  });
  it("«¿Desde cuándo estás en mi teléfono?»: declara su dato ausente — ya no lo roba la antigüedad de las deudas", () => {
    const r = ask("es", "¿Desde cuándo estás en mi teléfono?");
    assert.equal(r.family, "meta");
    assert.match(r.verdict ?? "", /no vive en tu libro/);
  });
});

describe("escudriñio · frentes C y F: el espacio social, con repertorio medido", () => {
  it("el saludo a solas se devuelve en su forma y abre la puerta, sin cifras ni sugerencias de dinero", () => {
    for (const [raw, head] of [["Buenas noches", "Buenas noches."], ["Buenos días", "Buenos días."], ["Buenas tardes", "Buenas tardes."], ["Hola", "Hola."]] as const) {
      const r = ask("es", raw);
      assert.equal(r.family, "social", raw);
      assert.ok((r.verdict ?? "").startsWith(head), raw);
      assert.doesNotMatch(r.verdict ?? "", /\$/);
    }
    assert.equal(ask("en", "Good evening").family, "social");
    assert.equal(ask("en", "Hello").family, "social");
  });
  it("la despedida vive en el mismo espacio", () => {
    assert.equal(ask("es", "Hasta luego").family, "social");
    assert.equal(ask("es", "Nos vemos").family, "social");
    assert.equal(ask("en", "See you later").family, "social");
  });
  it("el plural inclusivo del anexo: «¿cómo estamos?» se resuelve a la persona y contesta en su forma", () => {
    const r = ask("es", "¿Cómo estamos?");
    assert.equal(r.family, "social");
    assert.match(r.verdict ?? "", /andamos|estamos|Vamos|Andamos/i);
    assert.equal(ask("en", "How are we doing?").family, "social");
  });
  it("el plural inclusivo con dominio: «¿cómo estamos con las finanzas?» se lee como su forma singular — síntesis, la misma lectura que «¿cómo voy?»", () => {
    const plural = ask("es", "¿Cómo estamos con las finanzas?");
    const singular = ask("es", "¿Cómo voy con mis finanzas?");
    assert.equal(plural.family, "sintesis");
    assert.equal(plural.verdict, singular.verdict);
    assert.equal(ask("en", "How are we doing with my finances?").family, "sintesis");
  });
  it("VARIEDAD REAL (Frente F): «Hola» con índices seguidos da al menos 3 formas distintas, y ninguna se repite seguida", () => {
    const forms: string[] = [];
    for (let i = 0; i < 8; i++) forms.push(ask("es", "Hola", i).verdict ?? "");
    assert.ok(new Set(forms).size >= 3, forms.join(" | "));
    for (let i = 1; i < forms.length; i++) assert.notEqual(forms[i], forms[i - 1]);
  });
  it("el saludo que abre una pregunta: saludo corto y la pregunta contestada, en ese orden", () => {
    const r = ask("es", "Buenas noches, ¿cuánto me queda?");
    assert.equal(r.family, "total");
    assert.ok((r.verdict ?? "").startsWith("Buenas noches. "));
    assert.match(r.verdict ?? "", /\$1,300(?!\d|\.\d|,\d{3})/);
  });
  it("control: «¿Cómo estás?» conserva su respuesta asentada del espejo — no entra al espacio nuevo", () => {
    assert.equal(ask("es", "¿Cómo estás?").family, "meta");
  });
  it("control de capas: «gracias» a solas calla en el motor — es el turno nulo del hilo y lo acusa la caja (1.3.609)", () => {
    assert.equal(ask("es", "Gracias").kind, "unknown");
  });
});
