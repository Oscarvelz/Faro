import { test } from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion } from "./ask2.ts";
import { makeNamer } from "./defaults.ts";
import { libroPrueba } from "./libro-prueba.ts";

/* LA ESPECIE 26 DEL LIBRO NUEVO: LA PUERTA QUE EL
 * MODO NO TIENE. El mapa de funciones no declaraba el
 * piso de importar (Completo en el registro), de las
 * tarjetas (Ritmo) ni nombraba dos puertas con asiento
 * propio — dar de alta un préstamo (Ritmo) y ocultar un
 * periodo (Completo) — y el Asesor mandaba a pantallas
 * que el modo de la persona no muestra, o describía el
 * Historial entero por la pregunta de ocultar. Los
 * pisos salen del registro de caras (mode.ts), la única
 * fuente: import.bank, cards.add, loans.add,
 * archive.hide-period. Sobre su piso, la puerta se
 * nombra entera, como siempre. */

const ask = (q: string, lang: "es" | "en", modo: "esencial" | "ritmo" | "completo") => {
  const s = libroPrueba();
  const r: any = answerBankQuestion(s, "2026-11", lang, makeNamer(s.structure, lang), q,
    { ledger: s, lang, today: "2026-11-28", display: "USD", makeId: () => "x", now: "2026-11-28T12:00:00.000Z" } as any,
    "2026-11-28", undefined, modo as any);
  return r?.verdict ?? "";
};

test("bajo su piso, la puerta nombra el piso y no manda a la pantalla", () => {
  assert.match(ask("¿cómo importo mi banco?", "es", "ritmo"), /Vive en Completo: en Ritmo no ves esa pantalla/);
  assert.match(ask("¿cómo importo mi banco?", "es", "esencial"), /Vive en Completo: en Esencial no ves esa pantalla/);
  assert.match(ask("¿cómo agrego una tarjeta?", "es", "esencial"), /Vive en Ritmo: en Esencial no ves esa pantalla/);
  assert.match(ask("where do I add a loan?", "en", "esencial"), /Add a loan.*It lives in Rhythm/s);
  assert.match(ask("where do I hide a period from history?", "en", "ritmo"), /Hide a period.*It lives in Complete/s);
});

test("sobre su piso, la puerta se sirve entera", () => {
  assert.match(ask("¿cómo importo mi banco?", "es", "completo"), /Importas en Importar del banco/);
  assert.match(ask("¿cómo agrego una tarjeta?", "es", "ritmo"), /Una tarjeta nueva nace en Cobros/);
  assert.match(ask("where do I hide a period from history?", "en", "completo"), /That lives on Folios \/ Historial · Hide period/);
});
