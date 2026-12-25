/* H9 EN SU FORMA CORTA (2026-12-25): la puerta sin marco de la
 * descomposición (answerFollowUp, RE_DECOMP_F con pocas palabras)
 * servía la fila sin categoría como si fuera una categoría y se
 * detenía — el resto nombrado del cierre de huecos2 del Corredor
 * («¿en qué gasto más?» en P7 servía «Sin categoría: C$9,240» sin
 * nombrar la mayor categoría verdadera). Las formas corren por la
 * puerta verdadera del seguimiento, sobre el libro de prueba con
 * líneas sin categoría plantadas. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { answerFollowUp } from "./ask2";
import { cabezaOidoCargar } from "./cabeza-oido";
import { cabezaFormaCargar } from "./cabeza-forma";
import { cabezaFamiliaSegundaCargar } from "./cabeza-familia-segunda";
import { cabezaCiudadanoCargar } from "./cabeza-ciudadano";
import { makeNamer } from "./defaults";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba";

const R = new URL("../../../public/", import.meta.url).pathname;
cabezaOidoCargar(JSON.parse(readFileSync(R + "cabeza-oido/pesos.json", "utf8")));
cabezaFormaCargar(JSON.parse(readFileSync(R + "cabeza-forma/pesos.json", "utf8")));
cabezaFamiliaSegundaCargar(JSON.parse(readFileSync(R + "cabeza-familia-segunda/pesos.json", "utf8")));
cabezaCiudadanoCargar(JSON.parse(readFileSync(R + "cabeza-ciudadano/pesos.json", "utf8")));

function libroConSuelto(minor: number) {
  const s = libroPrueba();
  const ej = s.months[KEY_PRUEBA].lines.find((l) => l.active && !l.rest && l.kind.startsWith("expense"));
  assert.ok(ej);
  s.months[KEY_PRUEBA].lines.push({ ...ej!, id: "h9-suelto", amountMinor: minor, concept: "Gasto suelto H9", categoryId: "", subId: "" });
  return s;
}

function seguimiento(s: ReturnType<typeof libroPrueba>, raw: string, lang: "es" | "en" = "es") {
  const r = answerFollowUp(s, KEY_PRUEBA, lang, makeNamer(s.structure, lang), raw,
    { display: s.settings.display, rateE4: 366243, nowMin: 600, role: "owner" } as never,
    HOY_PRUEBA, null);
  assert.equal(r?.kind, "answer", `«${raw}» no dio respuesta`);
  return (r as { verdict: string }).verdict;
}

test("lo sin categoría mayor se nombra como lo que es y la mayor verdadera va detrás (ES)", () => {
  const v = seguimiento(libroConSuelto(150000), "¿en qué gasto más?");
  assert.match(v, /lo que más se lleva no es una categoría: es lo sin categoría, \$1,500/);
  assert.match(v, /La mayor categoría verdadera es Casa: \$1,085\.99/);
});

test("la misma forma en inglés", () => {
  const v = seguimiento(libroConSuelto(150000), "what did i spend the most on?", "en");
  assert.match(v, /what takes the most is not a category: it's the uncategorized, \$1,500/);
  assert.match(v, /The biggest true category is Home: \$1,085\.99/);
});

test("con la categoría verdadera mayor, la forma de hoy se queda y lo sin categoría se nombra aparte", () => {
  const v = seguimiento(libroConSuelto(60000), "¿en qué gasto más?");
  assert.match(v, /^Este mes, tu mayor gasto es Casa: \$1,085\.99\./);
  assert.match(v, /Aparte, lo sin categoría suma \$600: no entra en ninguna categoría\./);
});

test("sin líneas sueltas, la respuesta es la de siempre, sin aparte", () => {
  const v = seguimiento(libroPrueba(), "¿en qué gasto más?");
  assert.equal(v, "Este mes, tu mayor gasto es Casa: $1,085.99.");
});
