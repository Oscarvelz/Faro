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
async function firmado(f: string): Promise<string> {
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(f, 3600);
  if (error || !data?.signedUrl) throw new Error("oido sin sesión");
  return data.signedUrl;
}
async function manifest(): Promise<Manifest> {
  return (await fetch(await firmado("manifest.json"), { cache: "no-store" })).json();
}

/** Clave local estable de un archivo de una versión del modelo. */
const clave = (v: string, f: string) => base() + v + "/" + f;

/** Baja el modelo de la versión del manifest y lo deja en la caché. onPaso recibe 0..1.
 *  El oído anterior sigue funcionando hasta el final; luego se borran sus archivos. */
export async function descargarOido(onPaso: (p: number) => void): Promise<void> {
  const m = await manifest();
  const c = await caches.open(CACHE);
  let hecho = 0;
  for (const p of m.parts) {
    const url = clave(m.version, p.f);
    const ya = await c.match(url);
    if (ya) { hecho += p.n; onPaso(hecho / m.bytes); continue; }
    const res = await fetch(await firmado(p.f), { cache: "no-store" });
    if (!res.ok || !res.body) throw new Error("oido " + res.status);
    const rd = res.body.getReader();
    const trozos: Uint8Array[] = [];
    for (;;) {
      const { done, value } = await rd.read();
      if (done) break;
      trozos.push(value);
      hecho += value.byteLength;
      onPaso(Math.min(1, hecho / m.bytes));
    }
    await c.put(url, new Response(new Blob(trozos as BlobPart[]), { headers: { "content-type": "application/octet-stream" } }));
  }
  for (const f of ["vocab.json", "cabeza.json"]) {
    const url = clave(m.version, f);
    if (!(await c.match(url))) {
      const r = await fetch(await firmado(f), { cache: "no-store" });
      if (!r.ok) throw new Error("oido " + r.status);
      await c.put(url, r);
    }
  }
  await c.put(base() + "manifest.json", new Response(JSON.stringify(m), { headers: { "content-type": "application/json" } }));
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
  const bufs: ArrayBuffer[] = [];
  for (const p of parts) {
    const r = await c.match(clave(version, p.f));
    if (!r) { localStorage.removeItem(FLAG); throw new Error("oido incompleto"); }
    bufs.push(await r.arrayBuffer());
  }
  const total = bufs.reduce((a, b) => a + b.byteLength, 0);
  const modelo = new Uint8Array(total);
  let o = 0;
  for (const b of bufs) { modelo.set(new Uint8Array(b), o); o += b.byteLength; }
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
