import test from "node:test";
import assert from "node:assert/strict";
import { cssLlano, flatten, weigh } from "./css-llano.mjs";

test("una lista de clases en la última pieza se escribe por separado", () => {
  assert.deepEqual(flatten('[data-theme="tron"] :is(.a, .b)::after'), ['[data-theme="tron"] .a::after', '[data-theme="tron"] .b::after']);
  assert.deepEqual(flatten("x button:is(.a,.b)"), ["x button.a", "x button.b"]);
  assert.deepEqual(flatten("x :is(.a, .b):is(.c, .d)"), ["x .a:is(.c, .d)", "x .b:is(.c, .d)"]);
});

test("una opción con ancestro propio no se ata al ancestro de la regla", () => {
  // «.seg button» dentro de :is() acepta un .seg por FUERA de x; «x .seg button» no lo aceptaría.
  assert.deepEqual(flatten("x :is(.seg button, .k b)"), ["x :is(.seg button)", "x :is(.k b)"]);
});

test("el peso de la regla se conserva en todas las opciones", () => {
  for (const sel of ["x :is(.a, b)", "x :is(.a:not(.g):not(.d), .seg button, .x):active", "x :is(.a, #b)", "x :is(strong, .num, small)", "x > :is(.a b c, .d.e)"]) {
    const out = flatten(sel);
    assert.ok(out.length > 1, sel);
    for (const one of out) assert.deepEqual(weigh(one), weigh(sel), `${sel} → ${one}`);
  }
  for (const one of flatten("x :where(.a, .b .c)")) assert.deepEqual(weigh(one), [0, 0, 1]);
});

test("lo que ya tiene cajón, o no se sabe pesar, queda igual", () => {
  for (const sel of [".k:is(.a, .b)", ".x .y", "x :is(.a)", "x :is(::before, .a)", "x :is(.a, :nth-child(2 of .b))", 'x :is([data-k="a,b"])']) assert.deepEqual(flatten(sel), [sel]);
});

test("la hoja: comentarios, comillas, @media y anidadas; los @keyframes no se tocan", () => {
  assert.equal(cssLlano('/* :is(.a, .b){ */@media (min-width:1px){x :is(.a,.b){content:"}:is(.c,.d){"}}'), '/* :is(.a, .b){ */@media (min-width:1px){x .a, x .b{content:"}:is(.c,.d){"}}');
  assert.equal(cssLlano(".p{color:red;& :is(.a,.b){top:0}}"), ".p{color:red;& .a, & .b{top:0}}");
  assert.equal(cssLlano("@keyframes k{from{top:0}to{top:1px}}.z{a:b}"), "@keyframes k{from{top:0}to{top:1px}}.z{a:b}");
  assert.equal(cssLlano("a{background:url(x;y{z)}"), "a{background:url(x;y{z)}");
});
