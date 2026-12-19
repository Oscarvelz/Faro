// captura930 — la clase 17 de la ley de envoltorio: PÁRRAFO CENTRADO
// (Oscar, 2026-12-18, con su captura de la ventana «Eliminar este
// período»: «esa justificación central de texto no me gusta. Se ve
// extraña y no me gusta cómo cuadra»). El texto corrido de una ventana
// o de una tarjeta se justifica a la izquierda; el centrado queda para
// títulos, rótulos, cifras y la línea suelta. La centra que la 1.3.409
// puso en el cuerpo del diálogo queda revertida para el texto corrido;
// el sello, el título y los botones de esa ventana no se mueven.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const SRC = new URL("../../", import.meta.url).pathname;
const read = (rel: string) => readFileSync(join(SRC, rel), "utf8");

function allCss(dir: string): string[] {
  const out: string[] = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...allCss(p));
    else if (e.name.endsWith(".css")) out.push(readFileSync(p, "utf8"));
  }
  return out;
}

test("captura930 · el cuerpo de la ventana de confirmación va a la izquierda", () => {
  const styles = read("styles.css");
  assert.match(styles, /\.ask-body \{[^}]*text-align: left;/, "el cuerpo, a la izquierda en la regla base");
  assert.match(styles, /\.ask-type-hint \{[^}]*text-align: left;/, "la nota de la puerta escrita, también: es texto corrido");
  const finish = read("components/faro/finish.css");
  assert.ok(finish.includes(".ask > .ask-body { max-width: none; margin-top: 6px; text-align: left; }"), "la regla de alcance de finish.css dice lo mismo, no lo contrario");
});

test("captura930 · el pie de la puerta de entrada va a la izquierda", () => {
  const gate = read("spa/gate.css");
  assert.match(gate, /\.gate-foot \{[^}]*text-align: left;/, "la nota al pie de la puerta es un párrafo: a la izquierda");
});

test("captura930 · ningún CSS vuelve a centrar esos textos", () => {
  for (const css of allCss(SRC)) {
    assert.ok(!/\.ask-body \{[^}]*text-align: center/.test(css), "ask-body nunca centrado");
    assert.ok(!/\.ask-type-hint \{[^}]*text-align: center/.test(css), "ask-type-hint nunca centrado");
    assert.ok(!/\.gate-foot \{[^}]*text-align: center/.test(css), "gate-foot nunca centrado");
  }
});

test("captura930 · lo demás de la ventana no se movió", () => {
  const styles = read("styles.css");
  assert.match(styles, /\.ask \{[^}]*justify-items: center;/, "la composición de la ventana (sello y título) queda como estaba");
  assert.match(styles, /\.ask-title \{/, "el título sigue con su regla propia");
});

// La segunda mitad de la orden (Oscar, 2026-12-18, 21:49): «eso es
// demasiado texto, las personas no van a leerlo. Si bien puedes decir
// lo mismo con poco texto o separarlo en textos más cortos. Tal como
// hicimos con el manual.» La ventana pinta el cuerpo en párrafos
// cortos separados (el salto doble es el corte), y los cuerpos largos
// del censo (los de más de ~150 caracteres entre las 77 confirmaciones)
// quedaron cortados así en los dos idiomas.
test("captura930 · la ventana pinta el cuerpo en párrafos separados", () => {
  const provider = read("components/faro/provider.tsx");
  assert.ok(provider.includes("confirmState.body.split(/\\n{2,}/)"), "el cuerpo se corta en párrafos por el salto doble");
  assert.ok(provider.includes("ask-bodies"), "los párrafos viven en su rejilla con aire entre ellos");
  const styles = read("styles.css");
  assert.match(styles, /\.ask-bodies \{[^}]*display: grid; gap: 8px;/, "el aire entre párrafos es de la casa");
  const finish = read("components/faro/finish.css");
  assert.ok(finish.includes(".ask > .ask-bodies"), "el envoltorio de párrafos abarca las dos columnas de la ventana, como el cuerpo que reemplaza");
});

test("captura930 · los cuerpos largos del censo quedaron cortos y cortados", () => {
  const i18n = read("lib/faro/i18n.ts");
  // RE-FIJADO 1.3.936 (declarado): las tres llaves de borrado del Archivo
  // salieron del censo de cuerpos de texto porque sus ventanas tomaron la
  // forma de partes del mockup de Oscar; su contenido vive ahora en las
  // llaves cortas arch.del.part1/sub, arch.backup y arch.rhythm, cercadas
  // por captura936.
  const keys = ["widget.pin.ask.body", "hide.cat.body", "hide.sub.body", "hide.item.body"];
  for (const k of keys) {
    const vals = [...i18n.matchAll(new RegExp(`"${k}": "((?:[^"\\\\]|\\\\.)*)"`, "g"))].map((m) => m[1]);
    assert.equal(vals.length, 2, `${k} existe en los dos idiomas`);
    for (const v of vals) {
      assert.ok(v.includes("\\n\\n"), `${k} viene cortado en párrafos`);
      for (const par of v.split("\\n\\n")) assert.ok(par.length <= 170, `${k}: ningún párrafo pasa de 170 caracteres (${par.length})`);
    }
  }
  assert.ok(!i18n.includes("Esto no se puede deshacer."), "el «no se puede deshacer» salió: «para siempre» ya lo dice");
  for (const f of ["components/faro/sample-mode.tsx", "components/faro/bank-settings.tsx", "components/faro/due-alerts-row.tsx", "components/faro/notices-fold.tsx"]) {
    assert.ok(read(f).includes("\\n\\n"), `${f}: su cuerpo largo también va cortado`);
  }
});

test("captura930 · la línea de los libros solo entra si el período toca alguno", () => {
  // RE-FIJADO 1.3.936 (declarado): la línea de libros ya no es un hueco
  // del cuerpo de texto; es una parte con su icono (arch.books) que se
  // compone solo cuando el período toca libros. La ley no cambia: con
  // la lista vacía la ventana nunca dice «Libros que toca: .».
  const archivo = read("components/faro/archivo.tsx");
  assert.ok(archivo.includes('"arch.books"'), "la línea de libros vive en su propia llave de parte");
  assert.ok(archivo.includes("e.months.length"), "la parte se compone solo con libros presentes: nunca «Libros que toca: .»");
});
