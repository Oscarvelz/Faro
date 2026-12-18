import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

/* OLA 908 · LA CÁMARA Y LA GALERÍA DE ESCANEAR NO ABRÍAN (fallo de
 * Oscar, 2026-12-17, con su foto del menú Cámara/Imágenes: «Ni la
 * camara ni la galeria funcionan»). La causa, probada en el banco con
 * toques reales: el menú de Escanear vive en un portal con su velo
 * (.scn-pop-scrim), y los guardianes de «toque fuera» de la ventana
 * rápida y del selector de captura (pointerdown en captura sobre
 * document, en screens.tsx) eximían las hojas completas (.scn-scrim)
 * y las hojas de captura (.fit-scrim) pero NO el velo del menú. El
 * toque sobre Cámara o Imágenes caía en el pointerdown, el guardián
 * lo leía como «fuera» y cerraba la hoja anfitriona — con el menú y
 * la entrada de escaneo dentro — antes de que el click llegara al
 * botón: el input de archivo nunca recibía su click y el selector
 * del teléfono nunca abría. Con click sintético (sin pointerdown) el
 * mismo camino sí disparaba el input: por eso el fallo solo se veía
 * con el dedo. La cura nombra .scn-pop-scrim en las dos exenciones,
 * como la casa ya hizo con .fit-scrim el 2026-12-13. */

const screens = readFileSync(new URL("../../components/faro/screens.tsx", import.meta.url), "utf8");
const scan = readFileSync(new URL("../../components/faro/receipt-scan.tsx", import.meta.url), "utf8");

test("908 · el menú Cámara/Imágenes vive en el velo .scn-pop-scrim", () => {
  assert.ok(scan.includes('className="scn-pop-scrim"'), "el velo del menú de Escanear es .scn-pop-scrim");
  assert.ok(scan.includes('data-opt="camera"') && scan.includes('data-opt="images"'), "las dos opciones viven dentro del menú");
});

test("908 · los dos guardianes de toque fuera eximen el velo del menú", () => {
  const guards = screens.split("\n").filter((l) => l.includes('closest(".scn-scrim")'));
  assert.equal(guards.length, 2, "hay exactamente dos guardianes con la exención de las hojas");
  for (const g of guards) {
    assert.ok(g.includes('closest(".scn-pop-scrim")'), "cada guardián nombra .scn-pop-scrim");
    assert.ok(g.includes('closest(".fit-scrim")'), "la exención del 2026-12-13 sigue en pie");
    assert.ok(g.includes('closest(".lens-corner")'), "la exención de las esquinas sigue en pie");
  }
});

test("908 · el menú sigue cerrando al tocar su velo, no al tocar una opción", () => {
  assert.ok(
    scan.includes('if (e.target === e.currentTarget) { e.preventDefault(); onClose(); }'),
    "el velo solo cierra cuando el toque cae en el velo mismo",
  );
  assert.ok(scan.includes("onCamera()") && scan.includes("onImages()"), "las opciones llaman su puerta");
});
