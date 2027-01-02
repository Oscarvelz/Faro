// Volver a Faro es volver a lo mismo (Oscar, 2027-01-02: «si dejo Faro y me voy a otra app se pierde lo que estaba
// haciendo y me manda a Central»).
import assert from "node:assert/strict";
import fs from "node:fs";
import { describe, it } from "node:test";
import { bootPlace, clearVuelta, readVuelta, VUELTA_MS, writeVuelta } from "./navplace.ts";

const box = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k), keys: () => [...m.keys()] }; };
const at = 1_800_000_000_000;
const v = { section: "settings" as const, year: 2026, month: 11, vault: null, y: 912.4, at };
const read = (p: string) => fs.readFileSync(new URL(`../../../${p}`, import.meta.url), "utf8");

describe("la vuelta guarda el punto exacto", () => {
  it("Ajustes, el mes mirado y la altura vuelven tal cual", () => {
    const s = box(); writeVuelta(s, "a", v);
    assert.deepEqual(readVuelta(s, "a", at + 60_000), { ...v, y: 912 });
  });
  it("es de su dueño, caduca y vale una vez", () => {
    const s = box(); writeVuelta(s, "a", v);
    assert.equal(readVuelta(s, "b", at), null);
    assert.equal(readVuelta(s, "a", at + VUELTA_MS + 1), null);
    clearVuelta(s, "a"); assert.equal(readVuelta(s, "a", at), null);
  });
  it("basura no es una vuelta", () => {
    const s = box();
    for (const raw of ["{", "null", '{"section":"x"}', JSON.stringify({ ...v, y: "9" })]) { s.setItem("faro.vuelta.a", raw); assert.equal(readVuelta(s, "a", at), null); }
  });
  it("la ley del arranque sigue: cerrado del todo, jamás abre en Ajustes", () => {
    assert.equal(bootPlace(v)!.section, "desk");
    assert.match(read("src/components/faro/provider.tsx"), /CAME_BACK \? readVuelta\(/);
  });
});

describe("el candado se pone encima, no en lugar de Faro", () => {
  const main = read("spa/main.tsx");
  it("Faro ya abierto no se desmonta al bloquear", () => {
    assert.match(main, /if \(!open && entered !== user\.id\) return <Locked/);
    assert.match(main, /<\/FaroProvider>\s*\{open \? null : <Veil /);
  });
  it("debajo no se ve, no se toca y Atrás no mueve nada", () => {
    assert.match(main, /dataset\.locked = "1"/); // un valor vacío se leería como «sin candado»
    assert.match(main, /el\.inert = true/);
    assert.match(read("src/spa/gate.css"), /html\[data-locked\] body > :not\(#faro-lock\) \{ opacity: 0 !important/);
    for (const f of ["src/lib/manual/back.ts", "src/spa/native.ts", "src/components/faro/widget-host.tsx"]) assert.match(read(f), /dataset\.locked/);
  });
  it("una versión nueva no cae sobre lo que se está haciendo", () => assert.match(main, /if \(workOpen\(\) \|\| !calm\(\)\)/));
});
