// CAPTURA 928 · LAS PUERTAS DE BORRADO DE FOLIOS (orden de Oscar, 2026-12-18,
// con sus dos capturas de la ventana «Eliminar este período»): para eliminar
// cualquier cosa dentro del Archivo de Folios NO hace falta escribir el correo
// completo; basta la ventana de confirmación. El correo escrito queda SOLO
// para eliminar la cuenta entera, «para actividades más drásticas», y allí se
// escribe LETRA POR LETRA: pegarlo o elegirlo del teclado cuando lo ofrece no
// cuenta, y la ventana lo dice con una nota visible. Esta cerca fija las tres
// piezas: el Archivo sin puerta escrita en sus dos caminos de borrado
// (período y líneas), la cuenta como única casa de la puerta, y el campo que
// rechaza el salto de más de una letra con su nota pintada.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";

const root = path.join(process.cwd(), "src");
const archivo = fs.readFileSync(path.join(root, "components/faro/archivo.tsx"), "utf8");
const provider = fs.readFileSync(path.join(root, "components/faro/provider.tsx"), "utf8");
const gates = fs.readFileSync(path.join(root, "spa/gates.tsx"), "utf8");
const words = fs.readFileSync(path.join(root, "spa/words.ts"), "utf8");
const topics = fs.readFileSync(path.join(root, "lib/manual/topics.ts"), "utf8");
const guion = fs.readFileSync(path.join(root, "lib/faro/guion.ts"), "utf8");

describe("captura 928 · dentro del Archivo basta la ventana", () => {
  it("ningún borrado del Archivo lleva la puerta escrita", () => {
    assert.ok(!archivo.includes("typeText"), "ni el período ni las líneas piden el correo");
    assert.ok(!archivo.includes("useFaroUser"), "el Archivo ya no necesita saber el correo de la sesión");
  });

  it("los dos caminos conservan la ventana entera: peligro y salida amable", () => {
    const peligros = archivo.match(/danger: true/g) ?? [];
    assert.ok(peligros.length >= 2, "período y líneas siguen siendo ventanas de peligro");
    const salidas = archivo.match(/extraRun: \(\) => exportJson\(\)/g) ?? [];
    assert.ok(salidas.length >= 2, "«Descargar mi libro primero» vive en las dos ventanas");
  });
});

describe("captura 928 · la cuenta es la única casa de la puerta, letra por letra", () => {
  it("gates.tsx es el único typeText de la app y trae su nota", () => {
    assert.match(gates, /typeText: user\.email \|\| undefined/);
    assert.match(gates, /typeNote: w\("acct\.typeNote"\)/);
  });

  it("la nota existe en los dos idiomas y dice la regla", () => {
    // ENMIENDA DE CANON (1.3.1088): la nota bajo el campo queda en su
    // forma reducida, «Escribe tu correo letra por letra.» / «Type your
    // email letter by letter.», la forma final que Oscar aprobó foto a
    // foto en el paquete de las tres ventanas de borrado de la línea
    // Windows el 2026-12-26, posterior a la orden de esta captura
    // (2026-12-18). La ley de la 928 queda entera: la puerta escrita
    // vive solo en las puertas drásticas (la cuenta y, por el mismo
    // paquete, el libro entero), el campo sigue rechazando el salto,
    // el pegado y el arrastre, y el Archivo sigue sin puerta escrita.
    assert.match(words, /"acct\.typeNote": "Escribe tu correo letra por letra\."/);
    assert.match(words, /"acct\.typeNote": "Type your email letter by letter\."/);
  });

  it("el Manual y el guion enseñan la ley nueva, no el ritual viejo", () => {
    assert.ok(!topics.includes("el botón se arma solo cuando escribes el correo"), "el Manual ya no arma el botón del Archivo con el correo");
    assert.ok(!topics.includes("eliminar es para siempre y pide tu correo escrito"), "ni en el resumen del tema");
    assert.match(topics, /eliminar es para siempre y pide solo tu confirmación/);
    assert.ok(!guion.includes("La puerta pide tu correo escrito a mano"), "el guion de Folios ya no enseña el correo en esta puerta");
    assert.match(guion, /el correo, solo al borrar la cuenta/);
  });

  it("el campo rechaza el salto, el pegado y el arrastre; y pinta la nota bajo el campo", () => {
    assert.match(provider, /if \(v\.length > confirmTyped\.length \+ 1\) return;/, "más de una letra de golpe no entra");
    assert.match(provider, /onPaste=\{\(e\) => e\.preventDefault\(\)\}/);
    assert.match(provider, /onDrop=\{\(e\) => e\.preventDefault\(\)\}/);
    assert.match(provider, /\{confirmState\.typeNote \? <p className="ask-type-hint">\{confirmState\.typeNote\}<\/p> : null\}/, "la nota se pinta solo cuando la ventana la trae");
  });
});
