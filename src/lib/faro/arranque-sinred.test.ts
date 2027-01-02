// El arranque sin internet y la subida sola (revisión del 2027-01-01). Cada prueba guarda un fallo ensayado en el
// navegador con la red cortada, colgada o a medias.
import assert from "node:assert/strict";
import fs from "node:fs";
import { describe, it } from "node:test";
import vm from "node:vm";

const read = (p: string) => fs.readFileSync(new URL(`../../../${p}`, import.meta.url), "utf8");
const sw = read("public/sw.js");
const VERSION = /VERSION\s*=\s*"([^"]+)"/.exec(sw)![1];
const HOME = "https://x.test/Faro/";
const abs = (u: string | { url: string }) => new URL(typeof u === "string" ? u : u.url, HOME).href;

/** El trabajador de verdad (public/sw.js) con un navegador mínimo de mentira. */
function worker(net: (url: string) => Promise<Response>, seed: Record<string, Record<string, string>> = {}) {
  const stores = new Map<string, Map<string, Response>>();
  const open = (n: string) => {
    if (!stores.has(n)) stores.set(n, new Map());
    const m = stores.get(n)!;
    return {
      match: async (r: string | { url: string }) => m.get(abs(r).split("?")[0])?.clone(),
      put: async (r: string | { url: string }, v: Response) => void m.set(abs(r), v),
      addAll: async (rs: (string | { url: string })[]) => {
        const got = await Promise.all(rs.map(async (r) => [abs(r), await net(abs(r))] as const));
        if (got.some(([, v]) => !v.ok)) throw new TypeError("addAll");
        for (const [u, v] of got) m.set(u, v);
      },
      keys: async () => [...m.keys()].map((url) => ({ url })),
    };
  };
  for (const [n, files] of Object.entries(seed)) for (const [f, body] of Object.entries(files)) void open(n).put(f, new Response(body));
  const on: Record<string, (e: unknown) => void> = {};
  const caches = {
    open: async (n: string) => open(n), keys: async () => [...stores.keys()], delete: async (n: string) => stores.delete(n),
    match: async (r: string | { url: string }) => { for (const n of stores.keys()) { const h = await open(n).match(r); if (h) return h; } return undefined; },
  };
  const self = { addEventListener: (k: string, f: (e: unknown) => void) => { on[k] = f; }, skipWaiting() {}, clients: { claim: async () => {} }, registration: { scope: HOME }, location: new URL(HOME) };
  class Req { url: string; constructor(u: string) { this.url = abs(u); } }
  vm.runInNewContext(sw, { self, caches, location: self.location, fetch: (r: string | { url: string }) => net(abs(r)), Request: Req, Response, URL, Set, Map, Promise, setTimeout, clearTimeout, console });
  return {
    stores,
    install: () => { let p: Promise<unknown> = Promise.resolve(); on.install({ waitUntil: (x: Promise<unknown>) => { p = x; } }); return p; },
    navigate: async (path: string) => { let p: Promise<Response> | undefined; on.fetch({ request: { url: abs(path), method: "GET", mode: "navigate", headers: new Headers() }, respondWith: (x: Promise<Response>) => { p = x; }, waitUntil() {} }); return (await p)!; },
  };
}
const page = (js: string) => `<script type="module" src="./${js}"></script>`;
const site = (over: Record<string, () => Response> = {}) => async (url: string) => {
  const f = url.slice(HOME.length) || "index.html";
  if (over[f]) return over[f]();
  if (f === "precache.json") return new Response(JSON.stringify(["./index.html", "./index-nuevo123.js"]));
  if (f === "index.html") return new Response(page("index-nuevo123.js"));
  return new Response("ok");
};

describe("Faro abre sin esperar a la red", () => {
  it("la app sale de su propia versión guardada, aunque la red esté colgada", async () => {
    const w = worker(() => new Promise(() => {}), { [VERSION]: { "./index.html": "MIA" } });
    assert.equal(await (await w.navigate("./")).text(), "MIA");
  });
  it("lo que conteste la red (otra versión, un error, el portal de un hotel) jamás reemplaza el index guardado", async () => {
    const w = worker(async () => new Response("Portal del hotel"), { [VERSION]: { "./index.html": "MIA" } });
    await w.navigate("./"); await new Promise((r) => setTimeout(r, 5));
    assert.equal(await (await w.navigate("./index.html")).text(), "MIA");
  });
  it("las páginas que no son la app siguen su camino", async () => {
    const w = worker(async (u) => new Response(u.includes("legal") ? "LEGAL" : "?"), { [VERSION]: { "./index.html": "MIA" } });
    assert.equal(await (await w.navigate("./legal/privacidad.html")).text(), "LEGAL");
  });
});

describe("una versión nueva entra entera o no entra", () => {
  it("entera: se instala", async () => {
    const w = worker(site()); await w.install();
    assert.ok(w.stores.get(VERSION)!.has(`${HOME}index-nuevo123.js`));
  });
  it("sin la lista de archivos: no se estrena", async () => {
    await assert.rejects(worker(site({ "precache.json": () => new Response("no", { status: 500 }) })).install());
  });
  it("con el index de otra versión: no se estrena ni deja restos", async () => {
    const w = worker(site({ "index.html": () => new Response(page("index-viejo999.js")) }));
    await assert.rejects(w.install()); assert.equal(w.stores.has(VERSION), false);
  });
});

describe("arranque y subida", () => {
  const main = read("spa/main.tsx"), prov = read("src/components/faro/provider.tsx"), cloud = read("src/spa/cloud.ts"), html = read("spa/index.html");
  it("la letra de Google no detiene la pantalla", () => assert.match(html, /fonts\.googleapis\.com[^>]*media="print"[^>]*onload=/));
  it("con el libro en el aparato no se espera a la sesión", () => assert.match(main, /faro\.pack\.\$\{known\.id\}[\s\S]{0,140}setBooted\(true\);\s*void \(async/));
  it("renovar la sesión no vuelve a pedir la huella", () => assert.match(main, /\}, \[user\?\.id\]\);/));
  it("toda llamada a la nube tiene techo", () => { assert.match(cloud, /global: \{ fetch: cloudFetch \}/); assert.match(cloud, /ctrl\.abort\(new DOMException/); });
  it("lo anotado durante una subida sigue pendiente", () => { assert.match(prov, /s\.ledger\.revision === sent \? \{ \.\.\.s, dirty: false \}/); assert.doesNotMatch(prov, /\(s \? \{ \.\.\.s, dirty: false \}/); });
  it("volver a Faro sube lo pendiente", () => assert.match(prov, /\} else void syncNow\(\);/));
});
