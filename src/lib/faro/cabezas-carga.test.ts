// Las cabezas llegan por el trabajador (cabezas-carga.ts): lo que sale del empaque debe ser, número por número y llave
// por llave, lo mismo que JSON.parse entregaba, y ningún voto puede cambiar.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { EMPACAR, desempacar } from "./cabezas-carga.ts";
import { cabezaOidoCargar, cabezaOidoCerca, cabezaOidoProbabilidades, type PesosOido } from "./cabeza-oido.ts";
import { cabezaFormaCargar, cabezaFormaProbabilidades, type PesosForma } from "./cabeza-forma.ts";
import { cabezaFamiliaSegundaCargar, cabezaFamiliaSegundaProbabilidades, type PesosFamiliaSegunda } from "./cabeza-familia-segunda.ts";

const empacar = (0, eval)(EMPACAR) as (p: unknown) => { pesos: unknown; cesion: ArrayBuffer[] };
const leer = (c: string) => JSON.parse(fs.readFileSync(new URL(`../../../public/${c}/pesos.json`, import.meta.url), "utf8")) as unknown;
/** El viaje completo, con el mismo cambio de dueño que hace postMessage. */
const viaje = (p: unknown) => {
  const { pesos, cesion } = empacar(p);
  return desempacar(structuredClone(pesos, { transfer: cesion }), async () => Infinity);
};

function igual(a: unknown, b: unknown, donde: string): void {
  if (Array.isArray(a)) {
    const v = b as ArrayLike<unknown>;
    assert.equal(v.length, a.length, donde);
    for (let i = 0; i < a.length; i++) {
      if (typeof a[i] === "object") igual(a[i], v[i], `${donde}[${i}]`);
      else if (!Object.is(a[i], v[i])) assert.fail(`${donde}[${i}]: ${String(a[i])} / ${String(v[i])}`);
    }
  } else if (a && typeof a === "object") {
    const ka = Object.keys(a), kb = Object.keys(b as object);
    assert.equal(kb.length, ka.length, donde);
    for (let i = 0; i < ka.length; i++) if (ka[i] !== kb[i]) assert.fail(`${donde}: llave ${i}`);
    assert.equal(Object.getPrototypeOf(b), Object.prototype, donde);
    for (const k of ka) {
      const x = (a as Record<string, unknown>)[k], y = (b as Record<string, unknown>)[k];
      if (x && typeof x === "object") igual(x, y, `${donde}.${k}`);
      else if (!Object.is(x, y)) assert.fail(`${donde}.${k}`);
    }
  } else assert.ok(Object.is(a, b), donde);
}

const TURNOS = [
  "¿cuánto gasté en comida este mes?", "anota 200 córdobas en gasolina", "how much did I spend last week", "¿puedo gastar 500 en ropa?",
  "le presté 300 a mi hermano", "quita el pago del agua", "constructor __proto__ toString", "", "¿y el mes pasado?", "ahorré 1,500 para la meta del viaje",
  "record 45 dollars for lunch", "cuándo termino de pagar la tarjeta", "compara enero con febrero", "12 13 14 de cada 100",
];

for (const c of ["cabeza-ciudadano", "cabeza-oido", "cabeza-forma", "cabeza-familia-segunda"]) {
  test(`${c}: el viaje no cambia un número ni una llave`, async () => { igual(leer(c), await viaje(leer(c)), c); });
}

test("los votos son los mismos, doble por doble", async () => {
  const votar = () => TURNOS.map((q) => [
    cabezaOidoCerca(q), cabezaOidoProbabilidades(q), cabezaFormaProbabilidades("", q),
    cabezaFamiliaSegundaProbabilidades("", q), cabezaFamiliaSegundaProbabilidades(TURNOS[0]!, q),
  ]);
  cabezaOidoCargar(leer("cabeza-oido") as PesosOido);
  cabezaFormaCargar(leer("cabeza-forma") as PesosForma);
  cabezaFamiliaSegundaCargar(leer("cabeza-familia-segunda") as PesosFamiliaSegunda);
  const antes = votar();
  cabezaOidoCargar(await viaje(leer("cabeza-oido")) as PesosOido);
  cabezaFormaCargar(await viaje(leer("cabeza-forma")) as PesosForma);
  cabezaFamiliaSegundaCargar(await viaje(leer("cabeza-familia-segunda")) as PesosFamiliaSegunda);
  assert.deepStrictEqual(votar(), antes);
});

test("las tajadas ceden el hilo y no pierden nada", async () => {
  const p = { v: Object.fromEntries(Array.from({ length: 5000 }, (_, i) => [`k${i} ñ`, i / 7])) };
  let pausas = 0;
  const { pesos } = empacar(structuredClone(p));
  igual(p, await desempacar(pesos, async () => { pausas++; return 0; }), "tajadas");
  assert.ok(pausas > 30, `pausas: ${pausas}`);
});
