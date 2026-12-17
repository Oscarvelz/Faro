import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { socialKindOf, socialLine, weaveFarewellName, weaveGreetingName } from "./social.ts";

/* OLA 902 · EL FRENTE SOCIAL CÁLIDO (fallo de Oscar, 2026-12-17,
 * con su foto: el Asesor contestó «Buenos días. ¿En qué te ayudo?»
 * sin su nombre). Lo que él mandó, en sus tres piezas:
 * 1. El primer saludo de la conversación lleva el nombre tejido
 *    DENTRO del saludo — «¡Buenos días, Oscar! ¿En qué te ayudo?» —
 *    y la primera despedida también, en voz baja.
 * 2. El saludo con nombre lleva la admiración, el énfasis que él
 *    vio en Gemini («¡Buenos días, Oscar!»).
 * 3. El repertorio del trato crece AL FINAL de cada lista: las
 *    formas asentadas no se mueven ni cambian de índice, para que
 *    lo que se está midiendo del Asesor actual no cambie.
 * El tejido vive en social.ts y lo aplica la caja al presentar:
 * el motor no conoce el nombre y ningún veredicto suyo cambia. */

test("902 · la forma exacta de Oscar: el nombre dentro del buenos días, con admiración", () => {
  assert.equal(
    weaveGreetingName(socialLine("es", "dias", 0), "Oscar", "es"),
    "¡Buenos días, Oscar! ¿En qué te ayudo?",
  );
  assert.equal(
    weaveGreetingName(socialLine("en", "dias", 0), "Oscar", "en"),
    "Good morning, Oscar! How can I help?",
  );
});

test("902 · toda forma de saludo del repertorio se teje sin artefactos, en los dos idiomas", () => {
  for (const lang of ["es", "en"] as const) {
    for (const kind of ["hola", "dias", "tardes", "noches", "buenas"] as const) {
      for (let v = 0; v < 8; v++) {
        const line = socialLine(lang, kind, v);
        const woven = weaveGreetingName(line, "Ana", lang);
        assert.ok(woven, `${lang}/${kind}/${v}: «${line}» debe tejerse`);
        assert.ok(woven.includes(", Ana!"), `${lang}/${kind}/${v}: el nombre con admiración — «${woven}»`);
        assert.ok(!woven.includes(", ,") && !woven.includes("..") && !woven.includes("!."), `${lang}/${kind}/${v}: sin artefactos — «${woven}»`);
        if (lang === "es") assert.ok(woven.startsWith("¡"), `${lang}/${kind}/${v}: abre con ¡ — «${woven}»`);
        if (lang === "en") assert.ok(!woven.includes("¡"), `${lang}/${kind}/${v}: el inglés no abre con ¡ — «${woven}»`);
      }
    }
  }
});

test("902 · lo que sigue a la cabeza pasa a su propia frase tras el nombre", () => {
  assert.equal(
    weaveGreetingName("Buenos días, aquí estoy. ¿Qué necesitas?", "Oscar", "es"),
    "¡Buenos días, Oscar! Aquí estoy. ¿Qué necesitas?",
  );
  assert.equal(
    weaveGreetingName("Hola, qué bueno que vienes. ¿En qué te ayudo?", "Oscar", "es"),
    "¡Hola, Oscar! Qué bueno que vienes. ¿En qué te ayudo?",
  );
  assert.equal(
    weaveGreetingName("Good morning, I'm here. What do you need?", "Oscar", "en"),
    "Good morning, Oscar! I'm here. What do you need?",
  );
});

test("902 · el prefijo de saludo ante una pregunta real se teje igual", () => {
  assert.equal(
    weaveGreetingName("Buenas noches. Tu libro va así.", "Oscar", "es"),
    "¡Buenas noches, Oscar! Tu libro va así.",
  );
  assert.equal(
    weaveGreetingName("Good evening. Your book looks like this.", "Oscar", "en"),
    "Good evening, Oscar! Your book looks like this.",
  );
});

test("902 · la despedida lleva el nombre en voz baja, sin admiración", () => {
  assert.equal(
    weaveFarewellName(socialLine("es", "despedida", 0), "Oscar", "es"),
    "Hasta luego, Oscar. Aquí sigo cuando vuelvas.",
  );
  assert.equal(
    weaveFarewellName("Hasta luego, cuídate.", "Oscar", "es"),
    "Hasta luego, Oscar. Cuídate.",
  );
  assert.equal(
    weaveFarewellName(socialLine("en", "despedida", 0), "Oscar", "en"),
    "See you later, Oscar. I'll be here when you're back.",
  );
  for (const lang of ["es", "en"] as const) {
    for (let v = 0; v < 6; v++) {
      const woven = weaveFarewellName(socialLine(lang, "despedida", v), "Ana", lang);
      assert.ok(woven && woven.includes(", Ana.") && !woven.includes("!"), `${lang}/despedida/${v}: tejida y en voz baja — «${woven}»`);
    }
  }
});

test("902 · sin nombre no se teje nada, y lo que no es saludo ni despedida queda intacto", () => {
  assert.equal(weaveGreetingName(socialLine("es", "dias", 0), null, "es"), null);
  assert.equal(weaveFarewellName(socialLine("es", "despedida", 0), null, "es"), null);
  assert.equal(weaveGreetingName(socialLine("es", "quetal", 0), "Oscar", "es"), null);
  assert.equal(weaveGreetingName(socialLine("es", "estamos", 0), "Oscar", "es"), null);
  assert.equal(weaveGreetingName(socialLine("es", "celebracion", 0), "Oscar", "es"), null);
  assert.equal(weaveGreetingName("Te quedan 42,501 pesos este mes.", "Oscar", "es"), null);
  assert.equal(weaveFarewellName(socialLine("es", "dias", 0), "Oscar", "es"), null);
});

test("902 · las formas asentadas no se mueven: el repertorio crece solo al final", () => {
  assert.equal(socialLine("es", "dias", 0), "Buenos días. ¿En qué te ayudo?");
  assert.equal(socialLine("es", "dias", 1), "Buenos días, aquí estoy. ¿Qué necesitas?");
  assert.equal(socialLine("es", "dias", 2), "Buenos días. Dime, te escucho.");
  assert.equal(socialLine("es", "hola", 0), "Hola. ¿En qué te ayudo?");
  assert.equal(socialLine("es", "hola", 4), "Hola, qué bueno que vienes. ¿En qué te ayudo?");
  assert.equal(socialLine("es", "despedida", 3), "Hasta luego, cuídate.");
  assert.equal(socialLine("en", "noches", 2), "Good evening. Tell me, I'm listening.");
  // Y las formas nuevas viven tras las asentadas:
  assert.equal(socialLine("es", "dias", 3), "Buenos días. ¿Qué revisamos hoy?");
  assert.equal(socialLine("es", "despedida", 4), "Hasta pronto. Aquí sigo.");
  assert.equal(socialLine("en", "hola", 5), "Hello. What shall we look at today?");
});

test("902 · la ontología del trato oye tres saludos más, sin robar palabras del libro", () => {
  assert.equal(socialKindOf("muy buenas", "es"), "buenas");
  assert.equal(socialKindOf("saludos", "es"), "hola");
  assert.equal(socialKindOf("good day", "en"), "dias");
  assert.equal(socialKindOf("saldo", "es"), null);
  assert.equal(socialKindOf("queda", "es"), null);
});

test("902 · la caja teje al presentar, con su presupuesto de una vez por clase", () => {
  const box = readFileSync(new URL("../../components/faro/ask-box.tsx", import.meta.url), "utf8");
  assert.ok(box.includes("weaveGreetingName(r.verdict, personName, lang)"), "la caja teje el saludo con el nombre de la cuenta");
  assert.ok(box.includes("weaveFarewellName(r.verdict, personName, lang)"), "la caja teje la despedida con el nombre de la cuenta");
  assert.ok(box.includes("namedGreetRef") && box.includes("namedFarewellRef"), "cada clase gasta su nombre una sola vez por conversación");
});
