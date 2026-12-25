/**
 * voz.test — LA CERCA DEL ASIENTO DEL MICRÓFONO (Oscar, 2026-12-24).
 *
 * Lo que se cerca es lo puro: la unión de lo dictado (ninguna parte
 * dos veces, ningún espacio colgando), el idioma de la escucha y la
 * cara honesta de cada fallo (el silencio también es una respuesta:
 * no haber hablado no es un error).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { textoDictado, vozFallo, vozIdioma } from "./voz.ts";

test("la unión: la base, lo cerrado y lo provisional, una vez cada uno", () => {
  assert.equal(textoDictado("", "", ""), "");
  assert.equal(textoDictado("¿Cuánto gasté", "", ""), "¿Cuánto gasté");
  assert.equal(textoDictado("", "en comida", ""), "en comida");
  assert.equal(textoDictado("¿Cuánto gasté", "en comida", "este mes"), "¿Cuánto gasté en comida este mes");
  assert.equal(textoDictado("  ¿Cuánto gasté  ", "  en comida ", "  "), "¿Cuánto gasté en comida");
  assert.equal(textoDictado("", "", "¿Cómo voy?"), "¿Cómo voy?");
});

test("el idioma de la escucha es el de la app", () => {
  assert.equal(vozIdioma("es"), "es-US");
  assert.equal(vozIdioma("en"), "en-US");
});

test("la cara honesta: cada fallo con nombre dice el suyo", () => {
  assert.match(vozFallo("not-allowed", "es") ?? "", /permiso de micrófono/);
  assert.match(vozFallo("service-not-allowed", "en") ?? "", /microphone permission/);
  assert.match(vozFallo("network", "es") ?? "", /necesita conexión/);
  assert.match(vozFallo("audio-capture", "es") ?? "", /No se encontró un micrófono/);
  assert.match(vozFallo("language-not-supported", "es") ?? "", /no pudo empezar/);
});

test("el silencio no es un error: no hablar y parar no dicen nada", () => {
  assert.equal(vozFallo("no-speech", "es"), null);
  assert.equal(vozFallo("aborted", "en"), null);
});
