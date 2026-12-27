// captura936 — la ventana de iconos de los borrados del Archivo
// (Oscar, 2026-12-18/19, con su mockup: «Mira este makup instead of
// bullet points. Out law! It makes sense! Icons and better more
// professional look!»). La forma asentada tras sus ocho rondas de
// fotos, y aprobada con su «Ok. Así queda»:
// — el sello y el título vuelven al centro, con el subtítulo «Esta
//   acción no se puede deshacer» calzado bajo el mismo ancho del
//   título (medido en el banco: título 220.7px, subtítulo 219.7px
//   a .87rem; lo pidió al revés de agrandarlo, corregido en su ronda);
// — el hecho principal va en tarjeta: su icono de tarjeta en rojo
//   difuminado, sin losa ni marco («el rojo como difuminado encima,
//   no como marco rojo»), la primera línea «Perderás de forma
//   permanente:» y la cantidad debajo en el MISMO color, tamaño y
//   peso, como continuación tras los dos puntos, con las cifras de
//   Entró y Salió en pastillas;
// — cada consecuencia con su icono en su fila: los libros que toca
//   (solo si toca alguno), la copia de seguridad, el ritmo de gasto;
// — «Descargar mi libro primero» se hace botón entero con su icono
//   (la flecha de la derecha salió por innecesaria; tras las rondas
//   de especial y de sólido, el botón volvió a su estilo original —
//   la placa entera del acento — con las letras en negro, Oscar,
//   2026-12-26);
// — la losa del bote es la esquina izquierda de la tarjeta (Oscar,
//   2026-12-26, con su rectángulo rojo): pegada a su borde, a todo
//   su alto, con el glifo centrado en la columna de los iconos de
//   las filas de abajo; el glifo es el bote que Oscar mandó en su
//   recorte, ubicado con la máquina desde su imagen, para las
//   tres tarjetas; el botón de peligro dice solo «Eliminar» en
//   las tres ventanas (2026-12-26) y su letra va en negro, el
//   color del fondo (orden final del mismo día, tras la del
//   blanco);
// — el marco de la ventana se publica, pero no en rojo: ni el filete
//   mezclado con el tono de peligro ni, en Tron, el marco completo
//   del armado con su ciclo de luz entran en esta forma;
// — el sello de emergencia lleva un triángulo de advertencia mejor
//   (el de esquinas redondeadas) y un difuminado rojo amplio y suave
//   alrededor, no un anillo: el halo cerrado que se probó salió por
//   su palabra, y el difuminado del tope también; lo que queda es la
//   luz ancha sobre el botón;
// — las demás ventanas de confirmación no se mueven: sin partes,
//   la ventana de siempre con su cuerpo de texto.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const SRC = new URL("../../", import.meta.url).pathname;
const read = (rel: string) => readFileSync(join(SRC, rel), "utf8");

function vals(i18n: string, k: string): string[] {
  return [...i18n.matchAll(new RegExp(`"${k}": "((?:[^"\\\\]|\\\\.)*)"`, "g"))].map((m) => m[1]);
}

test("captura936 · el proveedor trae la forma de partes y el subtítulo", () => {
  const provider = read("components/faro/provider.tsx");
  assert.ok(provider.includes("type ConfirmPart = { icon: \"card\" | \"cloud\" | \"chart\" | \"book\""), "la parte trae su icono cerrado");
  assert.ok(provider.includes("subtitle?: string"), "la ventana admite subtítulo");
  assert.ok(provider.includes("parts?: ConfirmPart[]"), "la ventana admite partes");
  assert.ok(provider.includes("const PART_ICONS"), "los iconos de las partes viven en el proveedor");
  for (const ic of ["card:", "cloud:", "chart:", "book:"]) assert.ok(provider.includes(ic), `el icono ${ic} existe`);
  assert.ok(provider.includes("confirmState.parts ? ("), "con partes manda la forma nueva");
  assert.ok(provider.includes("askp-card") && provider.includes("askp-row"), "la primera parte es tarjeta y las demás filas");
  assert.ok(provider.includes("askp-sub"), "la tarjeta admite su segunda línea");
  assert.ok(provider.includes("askp-pill"), "las cifras van en pastillas");
  assert.ok(provider.includes("ask-bodies"), "sin partes, la ventana de texto sigue en pie");
  assert.ok(provider.includes("m21.73 18-8-14a2"), "el sello de peligro dibuja el triángulo de advertencia mejorado");
});

test("captura936 · la composición: centro arriba, marco sin rojo, luz ancha en el sello", () => {
  const finish = read("components/faro/finish.css");
  assert.match(finish, /\.ask\.is-parts \{[^}]*border-color: var\(--line\);/, "el marco de la ventana es el filete neutro, no el rojo");
  assert.match(finish, /\.ask\.is-parts > \.ask-seal \{[^}]*justify-self: center;/, "el sello vuelve al centro en esta forma");
  assert.match(finish, /\.ask\.is-parts > \.ask-title \{[^}]*text-align: center;/, "el título vuelve al centro en esta forma");
  assert.match(finish, /\.ask\.is-parts > \.ask-sub \{[^}]*font-size: \.87rem;/, "el subtítulo va calzado bajo el ancho del título");
  assert.match(finish, /\.ask\.is-parts\.is-danger > \.ask-seal \{ box-shadow: 0 0 46px 8px[^}]*0 0 110px 18px/, "el sello lleva el difuminado rojo amplio, en dos capas suaves");
  const temas = read("components/faro/hist-temas.css");
  assert.ok(temas.includes('[data-theme="tron"] .ask.is-parts'), "en Tron la forma manda sobre el traje");
  assert.match(temas, /\[data-theme="tron"\] \.ask\.is-parts:has\(\.ask-btn\.is-danger:not\(:disabled\)\)::after \{ content: none; \}/, "el ciclo de luz del armado no entra en esta forma");
});

test("captura936 · la tarjeta: el texto solo en su caja premium, con la letra crecida en equilibrio", () => {
  const finish = read("components/faro/finish.css");
  const provider = read("components/faro/provider.tsx");
  const tarjeta = provider.slice(provider.indexOf('className="askp-card"'), provider.indexOf('className="askp-card"') + 200);
  assert.ok(!tarjeta.includes("askp-ico"), "la tarjeta ya no pinta la pastilla: el texto se defiende solo (Oscar, 2026-12-26)");
  assert.ok(!finish.includes(".askp-ico"), "no queda regla de la pastilla en la hoja: salió entera");
  assert.match(finish, /\.askp-card \{[^}]*grid-template-columns: minmax\(0, 1fr\);/, "la tarjeta es una sola columna de texto");
  assert.match(finish, /\.askp-card \{[^}]*border: 1px solid color-mix\(in oklab, var\(--bad\) 45%, transparent\);/, "la caja lleva el borde del peligro al 45, el número de la casa (Oscar, 2026-12-26: «More like this one»)");
  assert.match(finish, /\.askp-card \{[^}]*linear-gradient\(180deg, color-mix\(in oklab, var\(--bad\) 13%, var\(--surface-2\)\), var\(--surface-2\)\);/, "la caja lleva el tinte del peligro al 13, desvanecido sobre su superficie");
  assert.match(finish, /\.askp-card \{[^}]*box-shadow: 0 0 18px color-mix\(in oklab, var\(--bad\) 16%, transparent\);/, "la caja lleva su halo suave");
  assert.ok(!finish.includes(".askp-card::before"), "la línea sin caja quedó fuera: Oscar se quedó con la caja");
  assert.match(finish, /\.askp-card \.askp-text \{ color: var\(--bad\); font-weight: 700; font-size: 1rem;/, "el encabezado de la pérdida va en rojo al 1rem: la letra crecida para equilibrar la caja (Oscar, 2026-12-26)");
  assert.match(finish, /\.askp-sub \{[^}]*color: var\(--fg\);[^}]*font-size: \.88rem;[^}]*font-weight: 550;/, "el detalle sube al .88 con el encabezado");
  assert.ok(provider.includes("askp-sign"), "el signo de la pastillita se pinta en su propio círculo (Oscar, 2026-12-26)");
  assert.match(finish, /\.askp-sign \{[^}]*border: 1px solid[^}]*border-radius: 999px;/, "el más y el menos llevan su círculo de borde, para no parecer secundarios en su fila");
  assert.match(finish, /\.askp-pill \{ display: inline-flex; align-items: center;/, "el icono va centrado con su texto dentro de la burbuja: la pastilla es fila flexible (Oscar, 2026-12-26)");
  assert.ok(provider.includes('M4.3 5.9h15.2'), "el bote medido con la máquina queda en la librería de iconos, fuera de la tarjeta por orden de Oscar (2026-12-26): asa de medio punto, tapa del 4.3 al 19.5, cuerpo al 5.9-18.0 y dos rayas medidas");
  const extra = provider.slice(provider.indexOf('className="ask-extra"'), provider.indexOf('className="ask-extra"') + 700);
  assert.ok(!extra.includes("m9.5 5.5"), "la salida amable ya no lleva la flecha de la derecha (Oscar, 2026-12-26: «esto es innecesario»)");
  assert.match(finish, /\.ask\.is-parts > \.ask-extra \{[^}]*background: var\(--accent\);[^}]*color: var\(--accent-fg\);[^}]*border: 0;/, "la salida amable lleva su estilo original: la placa entera del acento, sin borde, con las letras en negro del accent-fg (Oscar, 2026-12-26)");
  const styles = read("styles.css");
  assert.match(styles, /\.ask-btn\.is-danger \{ background: var\(--bad\); color: var\(--bg\); \}/, "la letra del botón de peligro va en negro, el color del fondo (Oscar, 2026-12-26: «Vuelve eliminar para siempre en negro»)");
});

test("captura936 · las tres ventanas del Archivo componen sus partes", () => {
  const archivo = read("components/faro/archivo.tsx");
  assert.ok(archivo.includes('subtitle: t("ask.undo")'), "las tres llevan el subtítulo de lo irreversible");
  assert.ok(archivo.includes('t("arch.del.part1")') && archivo.includes('t("arch.del.sub")'), "el período: su línea y su cantidad");
  assert.ok(archivo.includes('t("arch.delSel.part1")') && archivo.includes('t("arch.delSel.sub")'), "la selección: su línea y su cantidad");
  assert.ok(archivo.includes('t("arch.delOne.part1")') && archivo.includes('t("arch.delOne.sub")'), "la línea sola: su línea y su detalle");
  assert.ok(archivo.includes('icon: "cloud"') && archivo.includes('t("arch.backup")'), "la copia va en su fila con su nube");
  assert.ok(archivo.includes('icon: "chart"') && archivo.includes('t("arch.rhythm")'), "el ritmo va en su fila con su gráfica");
  assert.ok(archivo.includes('icon: "book"') && archivo.includes('t("arch.books")'), "los libros van en su fila con su libro");
  assert.ok(archivo.includes('`+ ${t("hist.in")}:') && archivo.includes('`− ${t("hist.out")}:'), "las pastillas dicen Entró y Salió con su signo, + y −, en neutro (Oscar, 2026-12-26)");
  assert.ok(!archivo.includes("arch.del.body") && !archivo.includes("arch.delSel.body") && !archivo.includes("arch.delOne.body"), "ninguna ventana compone ya el cuerpo corrido viejo");
});

test("captura936 · las llaves nuevas dicen lo asentado, cortas y en los dos idiomas", () => {
  const i18n = read("lib/faro/i18n.ts");
  for (const k of ["arch.del.part1", "arch.delSel.part1", "arch.delOne.part1"]) {
    assert.deepEqual(vals(i18n, k), ["Esto desaparece permanentemente.", "This disappears permanently."], `${k}: la línea asentada en los dos idiomas`);
  }
  assert.deepEqual(vals(i18n, "ask.undo"), ["Esta acción no se puede deshacer", "This action cannot be undone"], "el subtítulo, en los dos idiomas");
  for (const k of ["arch.del.sub", "arch.delSel.sub", "arch.delOne.sub", "arch.backup", "arch.rhythm", "arch.books"]) {
    const vs = vals(i18n, k);
    assert.equal(vs.length, 2, `${k} existe en los dos idiomas`);
    for (const v of vs) assert.ok(v.length <= 90, `${k} es corta (${v.length})`);
  }
  for (const k of ["arch.del.body", "arch.delSel.body", "arch.delOne.body"]) {
    assert.equal(vals(i18n, k).length, 0, `${k} salió del diccionario`);
  }
});
