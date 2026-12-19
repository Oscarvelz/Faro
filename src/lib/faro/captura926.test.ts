// CAPTURA 926 · LA FOTO DE VARIAS FOTOS (1.3.926): el escáner no abría
// en el teléfono de Oscar la foto de su recibo, por ninguna de las tres
// vías, mientras la misma foto se abría entera en el banco. La foto es
// un MPO: el JPEG del recibo seguido de una segunda foto pequeña (el
// modo movimiento/retrato de su cámara). La cerca clava el corte: la
// caminata de segmentos llega al SOS sin escanear cargas (la miniatura
// EXIF no finge el final), el final es el primer FF D9 de los datos de
// entropía (con sus FF00 rellenos y sus reinicios FFD0–D7 dentro), un
// JPEG solo se declara entero, lo que no es JPEG no se corta, y draw()
// consulta el corte ANTES de las vías.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, test } from "node:test";
import { primaryJpegEnd } from "./scanrun.ts";

/** Un arroyo JPEG mínimo y válido en estructura: SOI, un APP0, un SOS
 * con su cabecera, datos de entropía con un FF00 relleno y un reinicio
 * FFD0, y el EOI. `extra` va tras el EOI (la segunda foto del MPO). */
function arroyo(extra: number[] = []): Uint8Array {
  return new Uint8Array([
    0xff, 0xd8, // SOI
    0xff, 0xe0, 0x00, 0x04, 0xaa, 0xbb, // APP0, largo 4
    0xff, 0xda, 0x00, 0x08, 0x01, 0x01, 0x00, 0x00, 0x3f, 0x00, // SOS, largo 8
    0x11, 0x22, 0xff, 0x00, 0x33, 0xff, 0xd0, 0x44, // entropía: relleno y reinicio
    0xff, 0xd9, // EOI
    ...extra,
  ]);
}

describe("captura926 · el corte de la primera foto", () => {
  test("un JPEG solo se declara entero: el final es su propio largo", () => {
    const b = arroyo();
    assert.equal(primaryJpegEnd(b), b.length);
  });

  test("con una segunda foto detrás, el final es el EOI de la primera", () => {
    const uno = arroyo();
    const dos = arroyo([0xff, 0xd8, 0xff, 0xd9]); // la segunda foto, entera
    assert.equal(primaryJpegEnd(dos), uno.length);
  });

  test("la miniatura EXIF dentro de un segmento no finge el final", () => {
    // APP1 cuya carga ES un JPEG diminuto con su propio EOI: la caminata
    // salta la carga por su largo y el final sigue siendo el de verdad.
    const thumb = [0xff, 0xd8, 0xff, 0xd9];
    const b = new Uint8Array([
      0xff, 0xd8,
      0xff, 0xe1, 0x00, 0x06, ...thumb, // APP1, largo 6 (2 del largo + 4 de carga)
      0xff, 0xda, 0x00, 0x08, 0x01, 0x01, 0x00, 0x00, 0x3f, 0x00,
      0x11, 0xff, 0xd9,
      0x99, 0x99,
    ]);
    assert.equal(primaryJpegEnd(b), b.length - 2);
  });

  test("lo que no es JPEG no se corta", () => {
    assert.equal(primaryJpegEnd(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])), 0); // PNG
    assert.equal(primaryJpegEnd(new Uint8Array([0xff, 0xd8])), 0); // corto
    assert.equal(primaryJpegEnd(new Uint8Array([])), 0);
  });

  test("un JPEG truncado, sin EOI, no se corta", () => {
    const b = arroyo().slice(0, -2); // sin el EOI final
    assert.equal(primaryJpegEnd(b), 0);
  });

  test("un segmento con largo imposible detiene la caminata", () => {
    const b = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x01, 0xaa, 0xff, 0xd9]);
    assert.equal(primaryJpegEnd(b), 0);
  });

  test("la fuente: draw() consulta el corte antes que las vías", () => {
    const src = readFileSync(new URL("./scanrun.ts", import.meta.url), "utf8");
    const corte = src.indexOf("primaryJpegSlice(file)");
    const vias = src.indexOf("roads(sliced)");
    assert.ok(corte > 0 && vias > corte, "el corte se consulta y su forma se prueba primero");
    assert.ok(src.includes("if (!src) src = await roads(file);"), "el archivo entero se prueba después");
  });
});
