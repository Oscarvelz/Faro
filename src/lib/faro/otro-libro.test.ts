import { test } from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion, classifyBankQuestion } from "./ask2.ts";
import { createInitial, makeNamer } from "./defaults.ts";
import { passiveRecordFromCopy, withPassiveRecord } from "./exit.ts";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba.ts";
import type { Line } from "./types.ts";

/* LAS ESPECIES 21 Y 22 DEL LIBRO NUEVO: EL OTRO LIBRO Y
 * EL ARCHIVADO. La cifra del registro pasivo se lee del
 * registro (Pieza C8), no del libro vivo; la suma entre
 * los dos libros nombra las dos cifras; el libro que no
 * está aquí recibe su falta; el cambio de libro se
 * declara, y el dictado con destino a otro libro no se
 * asienta en este. */

function libroConRegistro() {
  const copia = createInitial("es", "oscuro");
  const mk = (over: Partial<Line>): Line => ({
    id: `p-${Math.random()}`, monthKey: "2026-09", currency: "USD", active: true, bookedOn: "2026-09-07",
    subId: "", kind: "expense-fixed", amountMinor: 0, concept: "", categoryId: "", ...over,
  } as Line);
  copia.months["2026-09"] = { lines: [mk({ concept: "Luz", amountMinor: 4000 }), mk({ concept: "Despensa", amountMinor: 6000 })] };
  const rec = passiveRecordFromCopy(copia, "Irene", "es", "2026-10-02T12:00:00.000Z", "reg-test");
  assert.ok(rec);
  return withPassiveRecord(libroPrueba(), rec);
}
const ctx = (s: ReturnType<typeof libroConRegistro>): any => ({ ledger: s, lang: "es", today: HOY_PRUEBA, display: "USD", makeId: () => "ol", now: `${HOY_PRUEBA}T12:00:00.000Z` });
const ask = (q: string, s = libroConRegistro()) => answerBankQuestion(s, KEY_PRUEBA, "es", makeNamer(s.structure, "es"), q, ctx(s), HOY_PRUEBA) as any;

test("la cifra del registro se lee del registro, con su dueño y su condición", () => {
  const r = ask("en el libro de Irene, ¿cuánto gastamos en septiembre?");
  assert.match(r.verdict, /En el libro de Irene, en septiembre de 2026 se gastó \$100 \(2 movimientos\)/);
  assert.match(r.verdict, /copia congelada/);
  assert.match(ask("¿cuánto gasté en luz en el libro de Irene en septiembre?").verdict, /se gastó \$40 \(1 movimiento\)/);
  assert.match(ask("¿cuánto se gastó en el libro archivado en septiembre?").verdict, /se gastó \$100/);
});

test("la suma entre los dos libros nombra las dos cifras", () => {
  /* el libro vivo gastó 2.768,43 en septiembre de 2026; el registro, 100 */
  const r = ask("¿cuánto gasté entre los dos libros en septiembre?");
  assert.match(r.verdict, /este libro, \$2,768\.43, y el libro de Irene, \$100; entre los dos, \$2,868\.43/);
});

test("el inventario y la falta del libro que no está aquí", () => {
  assert.match(ask("¿tengo libros archivados?").verdict, /en el Archivo guardas un registro: el libro de Irene/);
  assert.match(ask("¿cuánto gasté en mi otro libro este mes?").verdict, /Ese libro no está aquí/);
  assert.match(ask("cámbiame al otro libro").verdict, /El libro no se cambia desde el Asesor/);
});

test("el dictado con destino a otro libro no se asienta en este", () => {
  assert.equal(classifyBankQuestion("gasté 90 en café, ponlo en el otro libro").isQuestion, true);
  const r = ask("gasté 90 en café, ponlo en el otro libro");
  assert.match(r.verdict, /El libro no se cambia desde el Asesor/);
});

test("sin registro guardado, la cifra del archivado es su falta", () => {
  const s = libroPrueba();
  const r = answerBankQuestion(s, KEY_PRUEBA, "es", makeNamer(s.structure, "es"), "en el libro de Irene, ¿cuánto gastamos en septiembre?", ctx(s as any), HOY_PRUEBA) as any;
  assert.match(r.verdict, /No tienes ningún libro guardado en el Archivo/);
});
