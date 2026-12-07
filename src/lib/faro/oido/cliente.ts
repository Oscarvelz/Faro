/**
 * oido/cliente.ts — el oído en el teléfono (2026-12-04, orden de Oscar).
 * Codificador multilingual-e5-base afinado, vocabulario podado y pesos
 * fp16 (236 MB): misma respuesta que el modelo grande en el 99–100 % de
 * las cinco manos selladas. Vive en ./oido/ junto a la app, fuera del
 * paquete y de precache.json: se baja SOLO cuando la persona lo pide.
 * El modelo (manifest, 5 trozos <50 MB, vocab, cabeza) vive en el cubículo
 * PRIVADO «oido» del Supabase de Faro (orden de Oscar, 2026-12-04): solo
 * quien inició sesión recibe enlaces firmados. En ./oido/ quedan solo los
 * archivos públicos de onnxruntime. Todo se guarda en la caché «oido-1»
 * con la clave estable ./oido/<versión>/<archivo>, nunca con el enlace firmado.
 */
import { OidoTokenizer, type OidoVocab } from "./tokenizer";
import { cabezaDe, familiasDe, type OidoCabeza, type OidoCabezaJson, type OidoFamilia } from "./cabeza";
import { supabase } from "@/spa/cloud";

const CACHE = "oido-1";
const FLAG = "faro.oido.instalado";
type Manifest = { version: string; bytes: number; parts: { f: string; n: number }[] };
type Ort = {
  env: { wasm: { wasmPaths?: string; numThreads?: number; proxy?: boolean } };
  InferenceSession: { create(b: Uint8Array, o: object): Promise<Sesion> };
  Tensor: new (t: string, d: BigInt64Array, dims: number[]) => unknown;
};
type Sesion = { run(f: Record<string, unknown>): Promise<Record<string, { data: Float32Array }>> };

const base = () => new URL("./oido/", document.baseURI).href;
let listo: Promise<{ ort: Ort; s: Sesion; tk: OidoTokenizer; h: OidoCabeza }> | null = null;

export function oidoInstalado(): boolean {
  try { return localStorage.getItem(FLAG) === "1"; } catch { return false; }
}
export function oidoDisponible(): boolean {
  return typeof caches !== "undefined" && typeof WebAssembly !== "undefined";
}
const BUCKET = "oido";
/** Enlace firmado (1 h) a un archivo del cubículo privado; exige sesión. */
/** Por qué falló la bajada, para decirlo con palabras ciertas (1.3.669, Oscar 2026-12-06:
 *  el aviso decía «Prueba con Wi‑Fi» aunque ya estaba en Wi‑Fi). */
export type OidoFallo = "sesion" | "espacio" | "red" | "servidor";
export class OidoError extends Error {
  constructor(public causa: OidoFallo, detalle: string) { super(detalle); }
}
async function firmarUna(f: string) {
  try { return await supabase.storage.from(BUCKET).createSignedUrl(f, 3600); }
  catch (e) { throw new OidoError("red", String(e)); }
}
async function firmado(f: string): Promise<string> {
  let { data, error } = await firmarUna(f);
  if (error || !data?.signedUrl) {
    // 1.3.670 (Oscar, 2026-12-06): el teléfono guardaba un pase vencido o de llaves viejas y el
    // servidor lo rechazaba. Antes de rendirse, renueva la sesión una vez y vuelve a firmar.
    const { data: nueva, error: sinRenovar } = await supabase.auth.refreshSession().catch((e) => ({ data: { session: null }, error: e }));
    if (sinRenovar || !nueva?.session) throw new OidoError("sesion", String(sinRenovar?.message ?? error?.message ?? "sin sesión"));
    ({ data, error } = await firmarUna(f));
    if (error || !data?.signedUrl) throw new OidoError("servidor", error?.message ?? "sin enlace");
  }
  return data.signedUrl;
}
/** fetch con dos reintentos: un corte de la red móvil no tumba toda la bajada. */
async function traer(f: string): Promise<Response> {
  let ultimo: unknown;
  for (let i = 0; i < 3; i++) {
    try {
      const res = await fetch(await firmado(f), { cache: "no-store" });
      if (res.ok && res.body) return res;
      ultimo = new OidoError("servidor", "oido " + res.status);
    } catch (e) { ultimo = e instanceof OidoError ? e : new OidoError("red", String(e)); }
    if (ultimo instanceof OidoError && ultimo.causa === "sesion") break;
    await new Promise((r) => setTimeout(r, 1500 * (i + 1)));
  }
  throw ultimo;
}
async function manifest(): Promise<Manifest> {
  return (await traer("manifest.json")).json();
}
async function guardar(c: Cache, url: string, r: Response): Promise<void> {
  try { await c.put(url, r); }
  catch (e) { throw new OidoError("espacio", String(e)); }
}

/** Clave local estable de un archivo de una versión del modelo. */
const clave = (v: string, f: string) => base() + v + "/" + f;

/** Baja el modelo de la versión del manifest y lo deja en la caché. onPaso recibe 0..1.
 *  El oído anterior sigue funcionando hasta el final; luego se borran sus archivos. */
export async function descargarOido(onPaso: (p: number) => void): Promise<void> {
  const m = await manifest();
  try { await navigator.storage?.persist?.(); } catch { /* sin permiso: sigue igual */ }
  try {
    const est = await navigator.storage?.estimate?.();
    if (est?.quota != null && est.usage != null && est.quota - est.usage < m.bytes * 1.1) throw new OidoError("espacio", "cuota");
  } catch (e) { if (e instanceof OidoError) throw e; }
  const c = await caches.open(CACHE);
  let hecho = 0;
  for (const p of m.parts) {
    const url = clave(m.version, p.f);
    const ya = await c.match(url);
    if (ya) { hecho += p.n; onPaso(hecho / m.bytes); continue; }
    const res = await traer(p.f);
    // 1.3.671 (Oscar, 2026-12-07: «me bota»): antes juntaba cada trozo de 47 MB en la memoria
    // de la página y luego lo copiaba otra vez; el teléfono cerraba Faro. Ahora el trozo corre
    // directo de la red a la caché, contando bytes por el camino, sin quedarse en la memoria.
    const contar = new TransformStream<Uint8Array, Uint8Array>({
      transform(trozo, ctl) { hecho += trozo.byteLength; onPaso(Math.min(1, hecho / m.bytes)); ctl.enqueue(trozo); },
    });
    const antes = hecho;
    try {
      await c.put(url, new Response(res.body!.pipeThrough(contar), { headers: { "content-type": "application/octet-stream" } }));
    } catch (e) {
      hecho = antes;
      try { await c.delete(url); } catch { /* nada guardado */ }
      const t = String(e);
      throw new OidoError(/quota|space|storage/i.test(t) ? "espacio" : "red", t);
    }
  }
  for (const f of ["vocab.json", "cabeza.json"]) {
    const url = clave(m.version, f);
    if (!(await c.match(url))) {
      await guardar(c, url, await traer(f));
    }
  }
  await guardar(c, base() + "manifest.json", new Response(JSON.stringify(m), { headers: { "content-type": "application/json" } }));
  const vivo = base() + m.version + "/";
  for (const k of await c.keys()) {
    if (!k.url.startsWith(vivo) && k.url !== base() + "manifest.json") await c.delete(k);
  }
  listo = null;
  localStorage.setItem(FLAG, "1");
}

/** true cuando el cubículo tiene un oído más nuevo que el del teléfono (pide sesión e internet). */
export async function oidoNuevoDisponible(): Promise<boolean> {
  try {
    const c = await caches.open(CACHE);
    const mc = await c.match(base() + "manifest.json");
    if (!mc) return false;
    const local = ((await mc.json()) as Manifest).version;
    return (await manifest()).version !== local;
  } catch { return false; }
}

async function cargar() {
  const c = await caches.open(CACHE);
  const mc = await c.match(base() + "manifest.json");
  if (!mc) { localStorage.removeItem(FLAG); throw new Error("oido incompleto"); }
  const { version, parts } = (await mc.json()) as Manifest;
  // 1.3.671: un solo búfer del tamaño final; cada trozo se copia y se suelta (antes había dos copias enteras).
  const total = parts.reduce((a, p) => a + p.n, 0);
  const modelo = new Uint8Array(total);
  let o = 0;
  for (const p of parts) {
    const r = await c.match(clave(version, p.f));
    if (!r) { localStorage.removeItem(FLAG); throw new Error("oido incompleto"); }
    const b = new Uint8Array(await r.arrayBuffer());
    if (o + b.byteLength > total) { localStorage.removeItem(FLAG); throw new Error("oido incompleto"); }
    modelo.set(b, o); o += b.byteLength;
  }
  if (o !== total) { localStorage.removeItem(FLAG); throw new Error("oido incompleto"); }
  const leer = async (f: string) => {
    const r = await c.match(clave(version, f));
    if (!r) { localStorage.removeItem(FLAG); throw new Error("oido incompleto"); }
    return r.json();
  };
  const ort = (await import(/* @vite-ignore */ `${base()}ort.wasm.min.mjs`)) as Ort;
  ort.env.wasm.wasmPaths = base();
  ort.env.wasm.numThreads = 1;
  ort.env.wasm.proxy = true;
  const s = await ort.InferenceSession.create(modelo, { executionProviders: ["wasm"] });
  const tk = new OidoTokenizer((await leer("vocab.json")) as OidoVocab);
  const h = cabezaDe((await leer("cabeza.json")) as OidoCabezaJson);
  return { ort, s, tk, h };
}

/** Las familias que el oído oye en el texto, de la más probable a la menos. */
export async function oir(texto: string): Promise<OidoFamilia[]> {
  if (!listo) listo = cargar().catch((e) => { listo = null; throw e; });
  const { ort, s, tk, h } = await listo;
  const ids = tk.encode("query: " + texto);
  const a = BigInt64Array.from(ids.map((x) => BigInt(x)));
  const r = await s.run({
    ids: new ort.Tensor("int64", a, [1, ids.length]),
    mask: new ort.Tensor("int64", new BigInt64Array(ids.length).fill(1n), [1, ids.length]),
  });
  return familiasDe(h, r.v.data);
}

/** La corrección de la persona (tocó otra tarjeta): voz nueva, solo en el aparato. */
export function guardarCorreccion(texto: string, oida: string, elegida: string): void {
  try {
    const k = "faro.oido.correcciones";
    const l = JSON.parse(localStorage.getItem(k) || "[]") as unknown[];
    l.push({ t: texto, oida, elegida, d: new Date().toISOString() });
    localStorage.setItem(k, JSON.stringify(l.slice(-500)));
  } catch { /* sin espacio: se pierde una corrección, nunca la respuesta */ }
}
