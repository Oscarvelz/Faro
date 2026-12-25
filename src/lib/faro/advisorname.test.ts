// CERCA DEL NOMBRE DEL ASESOR (1.3.537; idea y fallos de Oscar del
// 2026-11-29): el Asesor nace con un nombre al que responde y la
// persona puede ponerle otro — también «Faro» — por el chat, con
// confirmación EN PRIMERA PERSONA, o en la ranura de su Cuenta. El
// nombre a solas nunca queda en silencio, y las preguntas sobre sí
// mismo se responden con honestidad cálida: es el Asesor interno de
// Faro, no un modelo externo. Este archivo es el censo del espacio
// lógico de la pieza: las variantes de decirlo, en los dos idiomas,
// quedan clavadas aquí, no sueltas.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, test } from "node:test";
import { answerBankQuestion } from "./ask2.ts";
import type { AskSelf, BankResult } from "./ask2.ts";
import {
  advisorNameOf, askTitle, cleanAdvisorName, defaultAdvisorName, greetCallLine,
  houseQuestion, renameAskBack, renameQuestion, selfIntro, summonLine,
} from "./advisorname.ts";
import { makeNamer } from "./defaults.ts";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba.ts";
import type { ParseCtx } from "./textparse.ts";

const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");

function ask(raw: string, lang: "es" | "en", self?: AskSelf): BankResult {
  const l = libroPrueba();
  const names = makeNamer(l.structure, lang);
  const ctx = { ledger: l, lang, today: HOY_PRUEBA, display: "USD", makeId: () => "q1", now: `${HOY_PRUEBA}T12:00:00.000Z` } as ParseCtx;
  return answerBankQuestion(l, KEY_PRUEBA, lang, names, raw, ctx, HOY_PRUEBA, undefined, undefined, undefined, null, undefined, self);
}
const verdict = (r: BankResult): string => (r.kind === "answer" ? r.verdict : "");
const renameOf = (r: BankResult) => (r.kind === "answer" ? r.rename : undefined);
const callOf = (r: BankResult) => (r.kind === "answer" ? r.nameCall : undefined);

describe("el nombre del Asesor · el lector y la limpieza", () => {
  test("el lector: la cuenta manda; vacío o ausente, el de nacimiento", () => {
    assert.equal(advisorNameOf({ advisorName: "Lumi" }), "Lumi");
    assert.equal(advisorNameOf({ advisorName: "  Lumi  " }), "Lumi");
    assert.equal(advisorNameOf({ advisorName: "" }), null);
    assert.equal(advisorNameOf({ advisorName: null }), null);
    assert.equal(advisorNameOf({}), null);
    assert.equal(advisorNameOf(null), null);
    assert.equal(defaultAdvisorName("es"), "Asesor");
    assert.equal(defaultAdvisorName("en"), "Advisor");
  });
  test("la limpieza: fuera comillas y cierre; «Faro» también es un nombre", () => {
    assert.equal(cleanAdvisorName("«Lumi»"), "Lumi");
    assert.equal(cleanAdvisorName("  Lumi.  "), "Lumi");
    assert.equal(cleanAdvisorName("Faro"), "Faro");
    assert.equal(cleanAdvisorName(""), null);
    assert.equal(cleanAdvisorName("   "), null);
    assert.equal(cleanAdvisorName("Capitán Faro"), "Capitán Faro");
  });
  test("la presentación: título, casa y firma — sin nombre, las formas de siempre", () => {
    // Enmienda 2026-12-21 (Oscar): la cabecera lleva su nombre solo,
    // en una línea — «Asesor», o el nombre que la persona le puso.
    // Enmienda 2026-12-24 (Oscar): sin nombre propio, la cabecera
    // dice «Asesor de Faro»; con nombre, el nombre solo, como antes.
    assert.equal(askTitle("es", null), "Asesor de Faro");
    assert.equal(askTitle("en", null), "Faro Advisor");
    assert.equal(askTitle("es", "Lumi"), "Lumi");
    assert.equal(askTitle("en", "Lumi"), "Lumi");
    assert.equal(houseQuestion("es", null), "¿Qué puede hacer el asesor?");
    assert.equal(houseQuestion("en", null), "What can the Advisor do?");
    assert.equal(houseQuestion("es", "Faro"), "¿Qué puede hacer Faro?");
    assert.equal(selfIntro("es", null), "");
    assert.equal(selfIntro("es", "Lumi"), "Soy Lumi. ");
    assert.equal(selfIntro("en", "Lumi"), "I'm Lumi. ");
  });
});

describe("el nombre del Asesor · la confirmación es en primera persona", () => {
  test("las variantes hablan como «yo», nunca como tercera persona", () => {
    for (const n of ["Lumi", "Faro", "Sol", "Capitán"]) {
      const es = renameQuestion("es", n);
      assert.ok(es.includes(`“${n}”`), es);
      assert.ok(!/tu Asesor/.test(es), es);
      assert.ok(/llam|mi nombre/.test(es), es);
      const en = renameQuestion("en", n);
      assert.ok(en.includes(`“${n}”`), en);
      assert.ok(/call me|my name|go by/.test(en), en);
      assert.ok(!/your Advisor/.test(en), en);
    }
    assert.equal(renameAskBack("es"), "¿Cómo quieres llamarme?");
    assert.equal(renameAskBack("en"), "What would you like to call me?");
  });
  test("el llamado corto se turna; el de llegada saluda por el tramo", () => {
    assert.equal(summonLine("es", "María", 0), "¿Sí, María?");
    assert.equal(summonLine("es", "María", 1), "Dime, María.");
    assert.equal(summonLine("es", null, 2), "Te escucho.");
    assert.equal(summonLine("en", "Mauricio", 0), "Yes, Mauricio?");
    assert.equal(summonLine("en", null, 3), "I'm here. What do you need?");
    assert.equal(summonLine("es", "María", 4), "¿Sí, María?", "la vuelta turna");
    // OLA 902 (fallo de Oscar, 2026-12-17): el nombre va tejido
    // DENTRO del saludo, con su admiración — no colgando al final
    // de la oferta.
    assert.equal(greetCallLine("es", "María", "morning"), "¡Buenos días, María! ¿Cómo puedo ayudarte?");
    assert.equal(greetCallLine("en", null, "night"), "Good evening. How can I help you?");
    assert.equal(greetCallLine("es", null, "afternoon"), "Buenas tardes. ¿Cómo puedo ayudarte?");
  });
});

describe("el nombre del Asesor · la puerta del renombre", () => {
  test("con nombre propuesto: nace el candidato y la pregunta en primera persona", () => {
    const r = ask("quiero llamarte Lumi", "es");
    assert.equal(renameOf(r)?.name, "Lumi");
    assert.equal(verdict(r), renameQuestion("es", "Lumi"));
    assert.equal(renameOf(ask("Quiero llamarte Lumí", "es"))?.name, "Lumí", "el acento del usuario llega entero");
    assert.equal(renameOf(ask("¿Puedo llamarte Lumi?", "es"))?.name, "Lumi");
    assert.equal(renameOf(ask("desde ahora te llamas Faro", "es"))?.name, "Faro");
    assert.equal(renameOf(ask("can I call you Lumi?", "en"))?.name, "Lumi");
    assert.equal(renameOf(ask("I want to change your name to Lumi", "en"))?.name, "Lumi");
    assert.equal(renameOf(ask("your new name is Sol", "en"))?.name, "Sol");
  });
  test("sin nombre: pregunta de vuelta, jamás guarda en silencio", () => {
    const r = ask("quiero ponerte un nombre", "es");
    assert.equal(renameOf(r)?.name, null);
    assert.equal(verdict(r), "¿Cómo quieres llamarme?");
    assert.equal(renameOf(ask("me aburrí de tu nombre", "es"))?.name, null);
    assert.equal(renameOf(ask("quiero llamarte", "es"))?.name, null);
    const en = ask("I want to call you", "en");
    assert.equal(renameOf(en)?.name, null);
    assert.equal(verdict(en), "What would you like to call me?");
    assert.equal(renameOf(ask("can I call you?", "en"))?.name, null);
  });
  test("la puerta no roba preguntas de dinero", () => {
    const r = ask("¿Cuánto debo?", "es");
    assert.equal(renameOf(r), undefined);
    assert.match(verdict(r), /7,197/);
    assert.equal(renameOf(ask("quiero saber cuánto debo", "es")), undefined);
    assert.equal(renameOf(ask("¿Cuánto gasté en comida?", "es")), undefined);
  });
});

describe("el nombre del Asesor · el llamado nunca queda en silencio", () => {
  test("el nombre a solas, en sus formas, siempre responde", () => {
    for (const raw of ["Faro", "¡Faro!", "Asesor", "asesor?", "oye Faro"]) {
      const r = ask(raw, "es");
      assert.equal(r.kind, "answer", raw);
      assert.equal(callOf(r)?.form, "summon", raw);
    }
    const en = ask("Advisor", "en");
    assert.equal(callOf(en)?.form, "summon");
    const named = ask("¡Lumi!", "es", { advisorName: "Lumi" });
    assert.equal(callOf(named)?.form, "summon");
    assert.equal(verdict(named), "¿Sí?");
    const hey = ask("oye Lumi", "es", { advisorName: "Lumi" });
    assert.equal(callOf(hey)?.form, "summon");
  });
  test("con el saludo pendiente, el llamado lo lleva dentro", () => {
    const r = ask("Lumi", "es", { advisorName: "Lumi", greetPending: true, callIndex: 0 });
    assert.equal(callOf(r)?.form, "greet");
    const r2 = ask("Lumi", "es", { advisorName: "Lumi", greetPending: false, callIndex: 2 });
    assert.equal(callOf(r2)?.form, "summon");
    assert.equal(callOf(r2)?.variant, 2, "la variante turna con la sesión");
  });
  test("el vocativo no rompe la pregunta que sigue", () => {
    const r = ask("Oye Lumi, ¿cuánto debo?", "es", { advisorName: "Lumi" });
    assert.equal(callOf(r), undefined);
    assert.match(verdict(r), /7,197/);
    const otro = ask("Carlos", "es", { advisorName: "Lumi" });
    assert.equal(callOf(otro), undefined, "el nombre de otra persona no es un llamado");
  });
});

describe("el nombre del Asesor · las preguntas sobre sí mismo", () => {
  test("su nombre: el elegido, o el de nacimiento con su puerta enseñada", () => {
    assert.match(verdict(ask("¿Cómo te llamas?", "es")), /Me llamo Asesor/);
    assert.match(verdict(ask("¿Cómo te llamas?", "es")), /quiero llamarte/);
    assert.match(verdict(ask("¿Cómo te llamas?", "es", { advisorName: "Lumi" })), /Me llamo Lumi/);
    assert.match(verdict(ask("What's your name?", "en", { advisorName: "Lumi" })), /My name is Lumi/);
  });
  test("el modelo: honestidad entera, en los dos idiomas", () => {
    const es = verdict(ask("¿Eres ChatGPT?", "es"));
    assert.match(es, /No soy ChatGPT ni Gemini/);
    assert.match(es, /Asesor interno de Faro/);
    assert.match(es, /sin enviar tus preguntas a servidores de modelos/);
    assert.match(verdict(ask("¿Qué modelo de lenguaje eres?", "es")), /No soy ChatGPT/);
    const en = verdict(ask("Are you Gemini?", "en"));
    assert.match(en, /not ChatGPT or Gemini/);
    assert.match(en, /built-in Advisor/);
  });
  test("la IA genérica no arrastra marcas, y «qué IA eres» ya no calla (fallo de Oscar, ola 539)", () => {
    // Fallo de Oscar (2026-11-30, con su captura): no hay
    // necesidad de mencionar a ChatGPT o Gemini cuando la
    // pregunta sobre IA es genérica. La honestidad es la misma;
    // los nombres solo salen cuando la pregunta los trae.
    const es = verdict(ask("¿Eres una IA?", "es"));
    assert.match(es, /inteligencia artificial/);
    assert.match(es, /Asesor interno de Faro/);
    assert.ok(!/ChatGPT|Gemini/.test(es), "la genérica no nombra marcas");
    assert.ok(!/ChatGPT|Gemini/.test(verdict(ask("¿Eres un robot?", "es"))), "el robot tampoco");
    const en = verdict(ask("Are you an AI?", "en"));
    assert.match(en, /artificial intelligence/);
    assert.ok(!/ChatGPT|Gemini/.test(en), "the generic one names no brands");
    // «¿Qué IA eres?» caía en silencio: es del mismo espacio.
    assert.match(verdict(ask("¿Qué IA eres?", "es")), /inteligencia artificial/);
    assert.match(verdict(ask("What AI are you?", "en")), /artificial intelligence/);
  });
  test("quién es, quién lo hizo, si es humano, dónde vive, sin internet", () => {
    assert.match(verdict(ask("¿Quién eres?", "es")), /Soy el Asesor de Faro/);
    assert.match(verdict(ask("Who are you?", "en")), /I'm Faro's Advisor/);
    assert.match(verdict(ask("¿Quién te hizo?", "es")), /Me hizo el equipo de Faro/);
    assert.match(verdict(ask("¿Eres humano?", "es")), /^No\./);
    assert.match(verdict(ask("¿Dónde vives?", "es")), /Vivo en tu teléfono/);
    assert.match(verdict(ask("¿Funcionas sin internet?", "es")), /no necesito internet/);
    assert.match(verdict(ask("Do you work offline?", "en")), /don't need the internet/);
  });
  test("la calidez corta: cómo está — y las gracias a solas callan (el turno nulo del hilo)", () => {
    assert.match(verdict(ask("¿Cómo estás?", "es")), /estoy listo/);
    assert.match(verdict(ask("How are you?", "en")), /always ready/);
    // «gracias» es el turno nulo registrado de la cerca del hilo
    // (ola 479): no es una pregunta sobre el Asesor y calla, para
    // que el seguimiento posterior acierte sobre el marco intacto.
    assert.equal(ask("gracias", "es").kind, "unknown");
    assert.equal(ask("thank you", "en").kind, "unknown");
  });
});

describe("el nombre del Asesor · las costuras", () => {
  test("la cuenta lo guarda, la Cuenta lo muestra, el motor no guarda nada", () => {
    const cloud = read("../../spa/cloud.ts");
    assert.ok(cloud.includes("advisor_name"), "el hogar es la cuenta (user_metadata)");
    assert.ok(cloud.includes("export async function saveAdvisorName"), "el guardián existe");
    const gates = read("../../spa/gates.tsx");
    assert.ok(gates.includes('data-anchor="aj-advisor-name"'), "la ranura vive en la Cuenta");
    assert.ok(gates.includes("saveAdvisorName"), "la ranura escribe en el mismo hogar");
    const screens = read("../../components/faro/screens.tsx");
    assert.ok(screens.includes("<AdvisorNameRow />"), "la fila se rinde junto a la del nombre de la persona");
    const ask2 = read("./ask2.ts");
    assert.ok(!ask2.includes("saveAdvisorName"), "el motor propone; guardar es de la caja y de Ajustes");
  });
  test("la caja lo presenta: título, casa, firma, llamado y el sí del renombre", () => {
    const box = read("../../components/faro/ask-box.tsx");
    assert.ok(box.includes("advisorNameOf(faroUser)"), "la caja lee el nombre de la cuenta");
    assert.ok(box.includes("askTitle(lang, advisorName)"), "el título lo gasta");
    assert.ok(box.includes("houseQuestion(lang, advisorName)"), "la pregunta de la casa lo gasta");
    assert.ok(box.includes("selfIntro(lang, advisorName) + c.intro"), "la presentación se firma con él");
    assert.ok(box.includes("summonLine(lang, personName"), "el llamado se compone al presentar, con el nombre de la persona");
    assert.ok(box.includes("greetCallLine(lang, personName"), "el llamado de llegada lleva el saludo");
    assert.ok(box.includes('data-anchor="ask-rename-yes"'), "el sí del renombre tiene su ficha");
    assert.ok(box.includes("saveAdvisorName(name)"), "el sí guarda en la cuenta");
  });
});
