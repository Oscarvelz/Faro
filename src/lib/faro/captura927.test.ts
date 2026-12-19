import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

// Ola 1.3.927 (Oscar, 2026-12-18): su Samsung guarda las fotos de la
// cámara en HEIC (20261217_185158.heic, 1,96 MB) y ningún navegador de
// Android puede abrir ese formato: la foto moría antes de que ningún
// lector viera un píxel, y la hoja solo sabía decir «No se leyó». Él
// mismo separó el fallo: una captura de pantalla de la misma foto, en
// formato normal, se leyó al instante. La cura: el formato se huele
// desde los primeros bytes antes de la escalera; el HEIC se convierte
// en el aparato con un decodificador empaquetado (libheif en wasm,
// activo perezoso con su propia caché en el SW, fuera del precache);
// y el formato que aun así no se abre viaja NOMBRADO en el resultado,
// para que la hoja lo diga y ofrezca la captura, en vez de callar.

import { sniffFormat } from "./formatos";

const enc = new TextEncoder();
const box = (brand: string) => new Uint8Array([...new Uint8Array([0, 0, 0, 24]), ...enc.encode("ftyp"), ...enc.encode(brand), 0, 0, 0, 0]);

test("927 · el olfato nombra cada formato desde sus bytes", () => {
  assert.equal(sniffFormat(new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 16])), "jpeg");
  assert.equal(sniffFormat(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])), "png");
  assert.equal(sniffFormat(new Uint8Array([...enc.encode("RIFF"), 0, 0, 0, 0, ...enc.encode("WEBP")])), "webp");
  assert.equal(sniffFormat(enc.encode("GIF89a")), "gif");
  assert.equal(sniffFormat(new Uint8Array([0x49, 0x49, 0x2a, 0x00])), "tiff");
  assert.equal(sniffFormat(new Uint8Array([0x4d, 0x4d, 0x00, 0x2a])), "tiff");
  assert.equal(sniffFormat(box("avif")), "avif");
  assert.equal(sniffFormat(enc.encode("solo texto, sin foto")), "unknown");
  assert.equal(sniffFormat(new Uint8Array([0xff, 0xd8])), "unknown");
  assert.equal(sniffFormat(new Uint8Array(0)), "unknown");
});

test("927 · las marcas de la familia HEIC caen en heic, y solo ellas", () => {
  for (const brand of ["heic", "heix", "hevc", "hevx", "heim", "heis", "hevm", "hevs", "mif1", "mif2", "msf1"]) {
    assert.equal(sniffFormat(box(brand)), "heic", brand);
  }
  assert.equal(sniffFormat(box("avis")), "avif");
  assert.equal(sniffFormat(box("mp42")), "unknown");
});

const formatos = readFileSync(new URL("./formatos.ts", import.meta.url), "utf8");
const scanrun = readFileSync(new URL("./scanrun.ts", import.meta.url), "utf8");
const sheet = readFileSync(new URL("../../components/faro/receipt-scan.tsx", import.meta.url), "utf8");
const sw = readFileSync(new URL("../../../public/sw.js", import.meta.url), "utf8");
const buildsh = readFileSync(new URL("../../../build.sh", import.meta.url), "utf8");

test("927 · los decodificadores son perezosos, viven en ./formatos/ y se leen de window", () => {
  assert.match(formatos, /new URL\("\.\/decoders\/", import\.meta\.url\)/);
  assert.match(formatos, /s\.src = DECODERS_BASE \+ name;/);
  assert.match(formatos, /loadScript\("heic2any\.min\.js"\)/);
  assert.match(formatos, /window as unknown as \{ heic2any\?: unknown \}/);
  assert.match(formatos, /toType: "image\/jpeg", quality: 0\.92/);
  assert.match(formatos, /loadScript\("pako\.min\.js"\)/);
  assert.match(formatos, /loadScript\("UTIF\.js"\)/);
  assert.match(formatos, /U\.toRGBA8\(page\)/);
});

test("927 · el escáner convierte el HEIC antes de la escalera y nombra el formato que no abre", () => {
  assert.match(scanrun, /import \{ decodeHeic, decodeTiff, sniffBlob \} from "\.\/formatos";/);
  assert.match(scanrun, /fmt === "heic"/);
  assert.match(scanrun, /work = await decodeHeic\(file\)/);
  assert.match(scanrun, /fail = unopenedFormat \? "format" : "open"/);
  assert.match(scanrun, /failFormat: unopenedFormat/);
});

test("927 · la hoja nombra el formato y ofrece la captura, en los dos idiomas", () => {
  assert.match(sheet, /failWhy\?: "open" \| "reader" \| "format"; failFormat\?: string/);
  assert.match(sheet, /Esa foto viene en formato/);
  assert.match(sheet, /Prueba con una captura de pantalla de la foto\./);
  assert.match(sheet, /That photo is in/);
  assert.match(sheet, /Try a screenshot of the photo\./);
});

test("927 · el decodificador queda fuera del precache y con su propia caché en el SW", () => {
  assert.match(buildsh, /\^decoders\$/);
  assert.match(sw, /url\.pathname\.includes\("\/decoders\/"\)/);
  assert.match(sw, /caches\.open\("decoders-1"\)/);
});
