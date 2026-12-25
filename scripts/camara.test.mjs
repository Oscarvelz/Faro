// La cámara propia de los recibos. Falló en el teléfono porque la app de Android nunca contestaba a la página cuando
// pedía la cámara; estas cercas guardan las dos mitades: la respuesta del teléfono y la conducta de la página.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { camWhy, openRear, MAX_SHOTS } from "../src/lib/faro/camara.ts";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const main = read("android/app/src/main/java/com/oscarvelz/faro/MainActivity.kt");
const island = read("android/app/src/main/java/com/oscarvelz/faro/CapturePhotoActivity.kt");
const manifest = read("android/app/src/main/AndroidManifest.xml");
const sheet = read("src/components/faro/receipt-scan.tsx");
const err = (name) => Object.assign(new Error(name), { name });
const stream = { getVideoTracks: () => [{}], getTracks: () => [] };

test("la app declara la cámara y contesta a la página", () => {
  assert.match(manifest, /<uses-permission android:name="android\.permission\.CAMERA" \/>/);
  assert.match(manifest, /android\.hardware\.camera" android:required="false"/);
  assert.match(main, /override fun onPermissionRequest\(r: PermissionRequest\)/);
  assert.match(main, /fun cameraState\(\): String/);
});

test("solo la página de Faro, y solo lo que pide: la imagen, y desde la 1055 la voz tras su permiso", () => {
  const fn = main.slice(main.indexOf("override fun onPermissionRequest("), main.indexOf("override fun onPermissionRequestCanceled("));
  assert.match(fn, /!trusted \|\| r\.origin\.scheme != "https" \|\| r\.origin\.host != "oscarvelz\.github\.io"/);
  // ENMIENDA DE CANON (1.3.1055): la forma original de esta cerca («nunca el
  // micrófono»: sin RESOURCE_AUDIO_CAPTURE y sin RECORD_AUDIO) guardaba la
  // 1051. La 1055 le da el asiento al micrófono del Asesor por orden de Oscar,
  // con su mitad nativa gemela: el audio existe SOLO tras la misma puerta de
  // origen y tras el permiso del teléfono, y la veda de conceder en bloque
  // (grant(r.resources)) sigue entera. La disciplina del micrófono la cerca
  // scripts/microfono.test.mjs.
  assert.ok(!/grant\(r\.resources\)/.test(main));
});

test("con CAMERA declarado, la cámara del teléfono también exige el permiso: las dos puertas lo piden antes", () => {
  assert.match(main, /if \(hasCamera\(\)\) takePhoto\(\) else requestPermissions/);
  assert.match(island, /PERMISSION_GRANTED\) openCamera\(\)\s+else requestPermissions/);
  const tag = manifest.slice(manifest.indexOf('".CapturePhotoActivity"')).split("/>")[0];
  assert.ok(!tag.includes("noHistory"), "una actividad noHistory nunca recibe la foto");
});

test("pide tamaño de leer, y cede si el aparato no puede", async () => {
  const asked = [];
  const md = { getUserMedia: async (c) => { asked.push(c.video); if (asked.length === 1) throw err("NotReadableError"); return stream; } };
  assert.equal(await openRear(md), stream);
  assert.ok(asked[0].width.ideal >= 1920);
  assert.equal(asked[1].width, undefined);
});

test("una negativa no se vuelve a preguntar y cada fallo dice su causa", async () => {
  let n = 0;
  await assert.rejects(openRear({ getUserMedia: async () => { n++; throw err("NotAllowedError"); } }));
  assert.equal(n, 1);
  assert.deepEqual(["NotAllowedError", "NotReadableError", "NotFoundError"].map((x) => camWhy(err(x))), ["denied", "busy", "none"]);
  await assert.rejects(openRear(undefined), (e) => camWhy(e) === "none");
});

test("doce fotos por tanda, y un toque fuera no se las lleva", () => {
  assert.equal(MAX_SHOTS, 12);
  assert.ok(sheet.includes("e.target === e.currentTarget && !shots.length"));
  assert.ok(sheet.includes('setCam("old-app")'));
});
