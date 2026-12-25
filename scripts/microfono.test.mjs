// El micrófono del Asesor (1.3.1055). El dictado del sistema vive en la página (SpeechRecognition), pero sin la
// mitad nativa la vista web nunca recibe la voz: estas cercas guardan la disciplina del shell — solo la página
// de Faro, solo tras el permiso del teléfono, nunca en bloque — y la cara honesta de la página.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { vozDisponible, vozIdioma, textoDictado, vozFallo } from "../src/lib/faro/voz.ts";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const main = read("android/app/src/main/java/com/oscarvelz/faro/MainActivity.kt");
const manifest = read("android/app/src/main/AndroidManifest.xml");
const fn = main.slice(main.indexOf("override fun onPermissionRequest("), main.indexOf("override fun onPermissionRequestCanceled("));

test("la app declara el micrófono sin exigirlo al aparato", () => {
  assert.match(manifest, /<uses-permission android:name="android\.permission\.RECORD_AUDIO" \/>/);
  assert.match(manifest, /android\.hardware\.microphone" android:required="false"/);
});

test("el audio solo entra por la misma puerta que la imagen: origen de Faro y https", () => {
  assert.match(fn, /!trusted \|\| r\.origin\.scheme != "https" \|\| r\.origin\.host != "oscarvelz\.github\.io"/);
  assert.match(fn, /RESOURCE_AUDIO_CAPTURE/);
  assert.ok(!/grant\(r\.resources\)/.test(main), "nunca se concede en bloque lo que la página pida");
});

test("sin el permiso del teléfono no hay concesión: se pregunta primero y la petición espera", () => {
  assert.match(fn, /wantAudio && !hasMic\(\)/);
  assert.match(fn, /requestPermissions\(arrayOf\(android\.Manifest\.permission\.RECORD_AUDIO\), RQ_MIC_VIEW\)/);
  assert.match(main, /RQ_MIC_VIEW -> \{/);
  assert.match(main, /private fun hasMic\(\)/);
});

test("la página: sin dictado en la vista, la puerta no se pinta; cada fallo nombra su causa", () => {
  assert.equal(vozDisponible(), false);
  assert.equal(vozIdioma("es"), "es-US");
  assert.equal(vozIdioma("en"), "en-US");
  assert.equal(textoDictado("gasté 40", "en el súper", ""), "gasté 40 en el súper");
  assert.equal(textoDictado("", "¿cuánto debo?", ""), "¿cuánto debo?");
  assert.match(vozFallo("not-allowed", "es"), /permiso de micrófono/);
  assert.match(vozFallo("network", "en"), /needs a connection/);
  assert.equal(vozFallo("no-speech", "es"), null);
  assert.equal(vozFallo("aborted", "en"), null);
});
