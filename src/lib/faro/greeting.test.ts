import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dayPartOf, greetKey, greetingLine } from "./greeting.ts";

/* 1.3.535 · EL SALUDO DEL ASESOR (pedido de Oscar): al abrir Preguntar,
 * el Asesor saluda según la hora — buenos días, buenas tardes, buenas
 * noches — una vez por tramo del día, no a cada pregunta. Con nombre
 * elegido, el saludo lo lleva; sin nombre, saluda igual. */

const at = (h: number, min = 0, day = 29) => new Date(2026, 10, day, h, min);

test("saludo · los tramos del día, en sus bordes exactos", () => {
  assert.equal(dayPartOf(at(4, 59)), "night");
  assert.equal(dayPartOf(at(5, 0)), "morning");
  assert.equal(dayPartOf(at(11, 59)), "morning");
  assert.equal(dayPartOf(at(12, 0)), "afternoon");
  assert.equal(dayPartOf(at(18, 59)), "afternoon");
  assert.equal(dayPartOf(at(19, 0)), "night");
  assert.equal(dayPartOf(at(0, 30)), "night");
});

test("saludo · la línea, en ambos idiomas, con nombre y sin él", () => {
  // OLA 902 (fallo de Oscar, 2026-12-17): con nombre, el saludo
  // lleva la admiración — «¡Buenos días, Oscar!» — el énfasis que
  // él vio en Gemini y mandó para este frente. Sin nombre, la
  // línea queda como siempre.
  assert.equal(greetingLine("es", "Oscar", "morning"), "¡Buenos días, Oscar!");
  assert.equal(greetingLine("es", "Oscar", "afternoon"), "¡Buenas tardes, Oscar!");
  assert.equal(greetingLine("es", "Oscar", "night"), "¡Buenas noches, Oscar!");
  assert.equal(greetingLine("es", null, "afternoon"), "Buenas tardes.");
  assert.equal(greetingLine("en", "Oscar", "morning"), "Good morning, Oscar!");
  assert.equal(greetingLine("en", "Oscar", "afternoon"), "Good afternoon, Oscar!");
  // En inglés la noche saluda «Good evening»: «good night» es despedida.
  assert.equal(greetingLine("en", "Oscar", "night"), "Good evening, Oscar!");
  assert.equal(greetingLine("en", null, "night"), "Good evening.");
});

test("saludo · la marca cambia con el tramo, con el día y con el idioma — y solo con eso", () => {
  const base = greetKey(at(10), "es");
  assert.equal(greetKey(at(11, 30), "es"), base, "el mismo tramo no vuelve a saludar");
  assert.notEqual(greetKey(at(13), "es"), base, "otro tramo sí");
  assert.notEqual(greetKey(at(10, 0, 30), "es"), base, "otro día, el mismo tramo, sí");
  assert.notEqual(greetKey(at(10), "en"), base, "cambiar de idioma vuelve a saludar");
});

test("saludo · la caja lo presenta al abrir, en reposo, y marca el tramo", () => {
  const askbox = readFileSync(new URL("../../components/faro/ask-box.tsx", import.meta.url), "utf8");
  assert.match(askbox, /shouldGreet\(now, lg\)/, "la caja pregunta si toca saludar");
  assert.match(askbox, /markGreeted\(now, lg\)/, "y marca el tramo al saludar");
  assert.match(askbox, /data-anchor="ask-greet"/, "el saludo se rinde en su renglón");
});
