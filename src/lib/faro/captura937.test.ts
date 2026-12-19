// captura937 — dos refinos de Oscar desde su teléfono sobre la
// ventana de la 936 en vivo (2026-12-19, con sus fotos):
// 1. En la tarjeta de borrar UNA línea, la fecha iba dentro del
//    paréntesis con el monto (««Nómina» ($0, Martes, 1 de
//    diciembre)»): «la fecha debe ir separada del monto. Abajo.
//    Como texto secundario. Como tu lo haces, sin mucho énfasis.»
//    La fecha baja a su propia línea secundaria bajo la cantidad.
// 2. La pastilla del monto de las filas de movimientos llevaba un
//    salmón fijo para todo gasto (#ff9d7a / #ffb59c): «la paleta de
//    colores para el dígito, y su burbuja, no se ve bien». La
//    pastilla toma el tono propio de la línea (su --selc, el de su
//    placa) en el tinte de la casa: fondo al 13%, letra en el tono
//    pleno. Lo que entra sigue en verde y el traspaso en el acento.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const SRC = new URL("../../", import.meta.url).pathname;
const read = (rel: string) => readFileSync(join(SRC, rel), "utf8");

function vals(i18n: string, k: string): string[] {
  return [...i18n.matchAll(new RegExp(`"${k}": "((?:[^"\\\\]|\\\\.)*)"`, "g"))].map((m) => m[1]);
}

test("captura937 · la fecha de la línea baja separada del monto", () => {
  const i18n = read("lib/faro/i18n.ts");
  assert.deepEqual(vals(i18n, "arch.delOne.sub"), ["«{concept}» ({amount})", "“{concept}” ({amount})"], "el paréntesis lleva el concepto y el monto, sin la fecha");
  const archivo = read("components/faro/archivo.tsx");
  assert.ok(archivo.includes("note: dayLabel(lang, movementDate(one))"), "la fecha viaja como nota secundaria de la tarjeta");
  assert.ok(!archivo.includes('.replace("{day}"'), "ninguna ventana compone la fecha dentro del texto del monto");
  const provider = read("components/faro/provider.tsx");
  assert.ok(provider.includes("note?: string"), "la parte admite su nota secundaria");
  assert.ok(provider.includes("askp-note"), "la nota se pinta bajo la segunda línea de la tarjeta");
  const finish = read("components/faro/finish.css");
  assert.match(finish, /\.askp-note \{[^}]*color: var\(--muted\);[^}]*font-size: \.85rem;[^}]*font-weight: 400;/, "la nota es texto secundario: apagada, menor y sin peso");
});

test("captura937 · la meta del período se parte en hechos y contexto", () => {
  const archivo = read("components/faro/archivo.tsx");
  assert.ok(archivo.includes('className="arch-meta arch-meta-sub"'), "el contexto de la tarjeta vive en su propia línea");
  const css = read("components/faro/historial.css");
  assert.match(css, /\.arch-meta-sub \{[^}]*color: var\(--faint\);[^}]*font-size: \.82rem;/, "la línea de contexto es la más quieta de la tarjeta");
});

test("captura937 · la tarjeta nombrada lleva su icono y el contexto su bombilla", () => {
  const archivo = read("components/faro/archivo.tsx");
  assert.ok(archivo.includes('e.span.label ? <PiecePlate small color="var(--muted)" icon="Landmark" /> : null'), "la fuente nombrada abre con la placa del banco");
  assert.ok(archivo.includes('<Glyph name="Lightbulb" className="arch-meta-ico" />'), "el texto de contexto abre con su icono secundario");
  const css = read("components/faro/historial.css");
  assert.match(css, /\.arch-meta \{[^}]*line-height: 1\.35;/, "la línea de hechos respira menos");
  assert.match(css, /\.arch-meta-sub \{[^}]*margin-top: 0;/, "la línea de contexto va arrimada a la cabecera");
  // Los montos bajan debajo del texto con icono secundario, y ese
  // texto aparece en una sola línea (Oscar, 2026-12-19).
  const iSub = archivo.indexOf('className="arch-meta arch-meta-sub"');
  const iLines = archivo.indexOf('className="arch-lines"');
  const iFacts = archivo.indexOf('className="arch-band"');
  assert.ok(iSub > -1 && iLines > iSub && iFacts > iLines, "el orden asentado: contexto, la línea, la banda");
  assert.ok(archivo.includes('day: "numeric", month: "long"'), "la fecha de la línea va sin el día de la semana");
  assert.match(css, /\.arch-meta-sub > span \{[^}]*white-space: nowrap;/, "el texto del icono secundario no se parte en dos líneas");
  assert.match(css, /\.arch-band \{[^}]*margin: 6px 0 0;[^}]*display: flex;/, "la banda corre al ancho de la tarjeta de abajo");
  assert.match(css, /\.arch-band-cell \+ \.arch-band-cell \{ border-left: 1px solid color-mix\(in oklab, var\(--fg\) 16%, transparent\); \}/, "las divisiones verticales de la banda se leen");
  assert.ok(archivo.includes('className="arch-band"') && archivo.includes('"arch.span.mov1"') && archivo.includes('"arch.span.in"') && archivo.includes('"arch.span.out"'), "la banda lleva sus tres celdas: movimientos, entró, salió");
});

test("captura937 · la lista del Archivo se separa por aire, no por una raya", () => {
  const css = read("components/faro/historial.css");
  assert.ok(!css.includes(".arch-lines { border-top"), "la raya que se leía como suciedad no existe");
  assert.match(css, /\.arch-lines \{ margin-top: 2px; \}/, "la tarjeta sube hacia su meta y se despega de los botones");
  assert.match(css, /\.arch-origin \{[^}]*display: inline-flex; align-items: center; line-height: 1;/, "el texto de la burbuja va centrado de verdad");
  assert.match(css, /\.arch-acts \{[^}]*margin-top: 6px;/, "los botones del fondo respiran debajo de la tarjeta");
  assert.match(css, /\.arch-band \{[^}]*background: color-mix\(in oklab, var\(--fg\) 5%, transparent\);/, "la banda lleva el envoltorio sutil de la casa");
  assert.match(css, /\.arch-band \{[^}]*border: 1px solid color-mix\(in oklab, var\(--fg\) 16%, transparent\);/, "la banda lleva el borde entero de la tarjeta, no solo los separadores");
  assert.match(css, /\.arch-card \{[^}]*padding: 16px 14px;/, "la tarjeta principal respira más alto");
  assert.match(css, /\.arch-lines \.hist-row \{ border-color: color-mix\(in oklab, var\(--fg\) 16%, transparent\); \}/, "el recuadro de la línea en el Archivo tiene su punto más de contraste");
  assert.match(css, /\.arch-origin \{[^}]*padding: 4px 8px 2px;/, "el texto de la burbuja baja un tantito y se centra");
  const temas = read("components/faro/hist-temas.css");
  assert.ok(!temas.includes('.arch-lines {\n  border-top-color'), "la regla de piedra ya no pinta una raya muerta");
});

test("captura937 · la pastilla del monto viste el color de su línea", () => {
  const css = read("components/faro/historial.css");
  assert.ok(!css.includes("#ff9d7a") && !css.includes("#ffb59c"), "el salmón fijo salió del CSS");
  assert.match(css, /\.hist-row-amt \{ background: color-mix\(in oklab, var\(--selc, var\(--fg\)\) 13%, transparent\); color: var\(--selc, var\(--fg\)\); \}/, "la pastilla toma el tono de la línea al 13% con la letra en el tono pleno");
  assert.match(css, /\.hist-row-amt\.is-in \{[^}]*var\(--good\)/, "lo que entra sigue en verde");
  assert.match(css, /\.hist-row-amt\.is-xfer \{[^}]*var\(--accent\)/, "el traspaso sigue en el acento");
  const hist = read("components/faro/historial.tsx");
  assert.ok(hist.includes('style={{ "--selc": tone } as CSSProperties}'), "la fila del Historial entrega siempre su tono, no solo al seleccionar");
  const archivo = read("components/faro/archivo.tsx");
  assert.ok(archivo.includes('"--selc": tone'), "la fila del Archivo ya entregaba su tono");
});
