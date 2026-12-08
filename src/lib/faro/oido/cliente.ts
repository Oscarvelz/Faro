/**
 * oido/cliente.ts — el oído en el teléfono (2026-12-04, orden de Oscar).
 * Codificador multilingual-e5-base afinado, vocabulario podado y pesos
 * fp16 (236 MB): misma respuesta que el modelo grande en el 99–100 % de
 * las cinco manos selladas. Vive en ./oido/ junto a la app, fuera del
 * paquete y de precache.json: se baja SOLO cuando la persona lo pide.
 * El modelo (manifest, 5 trozos <50 MB, vocab, cabeza) vive en el cubículo
 * PRIVADO «oido» del Supabase de Faro (orden de Oscar, 2026-12-04): solo
 * quien inició sesión recibe enlaces firmados. En ./oido/ quedan solo los
 * archivos públicos de onnxruntime. Los archivos chicos se guardan en la
 * caché «oido-1» con la clave estable ./oido/<versión>/<archivo>, nunca
 * con el enlace firmado; los trozos del modelo viven en el disco del
 * origen (OPFS, ola 681), bajados por tajadas y reanudables al byte.
 */
import { OidoTokenizer, type OidoVocab } from "./tokenizer";
import { cabezaDe, familiasDe, type OidoCabeza, type OidoCabezaJson, type OidoFamilia } from "./cabeza";
import { BajadaError, bajarPorTajadas, type DestinoTajadas, type RespuestaRango } from "./bajada";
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
/** La negativa de firmar, leída con cuidado: el error de Supabase trae su
 *  estado y su mensaje en campos que varían; se lee lo que haya. */
function detalleFirma(error: unknown): string {
  const e = error as { statusCode?: unknown; status?: unknown; message?: unknown } | null;
  const st = e?.statusCode ?? e?.status;
  const msg = typeof e?.message === "string" ? e.message : String(error ?? "");
  return (st != null ? `estado ${st}: ` : "") + (msg || "sin mensaje");
}
/** ¿La negativa suena a pase rechazado (la sesión) y no a servidor caído? */
function esRechazoDePase(error: unknown): boolean {
  const e = error as { statusCode?: unknown; status?: unknown; message?: unknown } | null;
  const st = Number(e?.statusCode ?? e?.status ?? 0);
  if (st === 401 || st === 403) return true;
  const msg = typeof e?.message === "string" ? e.message : "";
  return /jwt|token|auth|permission|unauthor|forbidden|not authorized|invalid.*(key|token|claim)|row-level|rls/i.test(msg);
}
async function firmado(f: string): Promise<string> {
  let { data, error } = await firmarUna(f);
  if (error || !data?.signedUrl) {
    // 1.3.670 (Oscar, 2026-12-06): el teléfono guardaba un pase vencido o de llaves viejas y el
    // servidor lo rechazaba. Antes de rendirse, renueva la sesión una vez y vuelve a firmar.
    const { data: nueva, error: sinRenovar } = await supabase.auth.refreshSession().catch((e) => ({ data: { session: null }, error: e }));
    if (sinRenovar || !nueva?.session) throw new OidoError("sesion", String(sinRenovar?.message ?? error?.message ?? "sin sesión"));
    ({ data, error } = await firmarUna(f));
    if (error || !data?.signedUrl) {
      // 1.3.700 (Oscar, 2026-12-07): su teléfono seguía sin bajar la mente y el aviso solo
      // decía «el servidor no respondió», sin la respuesta verdadera del servidor. Antes de
      // rendirse, la sesión se RELEE del almacén y se firma una vez más (la renovación puede
      // haber dejado el cliente con el pase anterior en la mano); y la negativa final se
      // nombra por lo que es: si el servidor rechazó el pase, la causa es la sesión — su
      // aviso ya manda entrar de nuevo, que es la cura de un pase podrido — y el detalle
      // viaja entero en el error para que el aviso lo enseñe.
      await supabase.auth.getSession().catch(() => null);
      ({ data, error } = await firmarUna(f));
      if (error || !data?.signedUrl) throw new OidoError(esRechazoDePase(error) ? "sesion" : "servidor", detalleFirma(error ?? "sin enlace"));
    }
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

/* OLA 681 (2026-12-07, orden de Oscar: «le doy a descargar, Faro me saca y
 * pregunta por mi fingerprint; una y otra vez, sin descargar nada»): los
 * trozos ya no corren enteros por la página hasta la caché. Bajan por
 * tajadas de 4 MiB (bajada.ts) a un archivo del disco del origen (OPFS):
 * la memoria viva es una tajada, cada tajada anexada queda guardada aunque
 * la página muera, y el intento siguiente reanuda en el byte exacto. La
 * caché de siempre sigue siendo la casa de los archivos chicos y la caída
 * de los trozos que una versión anterior ya bajó enteros. Sin OPFS (un
 * WebView viejo), la bajada corre por el camino de la 671, intacto.
 * Los tipos de abajo son estructurales y mínimos: no dependen de que la
 * librería DOM del compilador conozca OPFS. */
type OpfsWritable = {
  seek(n: number): Promise<void>;
  write(d: Uint8Array): Promise<void>;
  truncate(n: number): Promise<void>;
  close(): Promise<void>;
};
type OpfsFile = {
  getFile(): Promise<{ size: number; arrayBuffer(): Promise<ArrayBuffer> }>;
  createWritable(o?: { keepExistingData?: boolean }): Promise<OpfsWritable>;
};
type OpfsDir = {
  getDirectoryHandle(n: string, o?: { create?: boolean }): Promise<OpfsDir>;
  getFileHandle(n: string, o?: { create?: boolean }): Promise<OpfsFile>;
  removeEntry(n: string, o?: { recursive?: boolean }): Promise<void>;
  keys(): AsyncIterableIterator<string>;
};

async function raizOpfs(): Promise<OpfsDir | null> {
  try {
    const s = navigator.storage as unknown as { getDirectory?: () => Promise<OpfsDir> };
    if (!s?.getDirectory) return null;
    return await s.getDirectory();
  } catch { return null; }
}

async function dirVersion(raiz: OpfsDir, version: string): Promise<OpfsDir> {
  const oido = await raiz.getDirectoryHandle("oido", { create: true });
  return oido.getDirectoryHandle(version, { create: true });
}

/** El destino de tajadas sobre un archivo OPFS: cada anexar cierra el
 *  flujo, y al cerrar, lo escrito queda asentado en el disco. */
function destinoOpfs(fh: OpfsFile): DestinoTajadas {
  return {
    size: async () => (await fh.getFile()).size,
    truncar: async (n) => { const w = await fh.createWritable(); await w.truncate(n); await w.close(); },
    anexar: async (buf) => {
      const w = await fh.createWritable({ keepExistingData: true });
      await w.seek((await fh.getFile()).size);
      await w.write(buf);
      await w.close();
    },
  };
}

/** Un pedido con Range sobre el enlace firmado. El 206 trae la tajada ya
 *  leída (≤ 4 MiB); el 200 (el servidor no honra rangos) pasa el cuerpo
 *  como flujo para que corra al disco sin asentarse en la memoria. */
async function pedirRango(url: string, desde: number, hasta: number): Promise<RespuestaRango> {
  let res: Response;
  try {
    res = await fetch(url, { headers: { Range: `bytes=${desde}-${hasta}` }, cache: "no-store" });
  } catch (e) { throw new BajadaError("red", String(e)); }
  if (res.status === 206) {
    const cr = res.headers.get("content-range");
    const m = cr ? /bytes (\d+)-/.exec(cr) : null;
    return { status: 206, cuerpo: new Uint8Array(await res.arrayBuffer()), rangoInicio: m ? Number(m[1]) : null };
  }
  if (res.status === 200) return { status: 200, cuerpoFlujo: res.body };
  return { status: res.status };
}

/** Los bytes de un trozo guardados en OPFS, si están y cuadran. */
async function leerParteOpfs(version: string, f: string, n: number): Promise<Uint8Array | null> {
  const raiz = await raizOpfs();
  if (!raiz) return null;
  try {
    const dir = await dirVersion(raiz, version);
    const fh = await dir.getFileHandle(f);
    const file = await fh.getFile();
    if (file.size !== n) return null;
    return new Uint8Array(await file.arrayBuffer());
  } catch { return null; }
}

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
  const raiz = await raizOpfs();
  const dir = raiz ? await dirVersion(raiz, m.version).catch(() => null) : null;
  let hecho = 0;
  for (const p of m.parts) {
    const url = clave(m.version, p.f);
    const ya = await c.match(url);
    if (ya) { hecho += p.n; onPaso(hecho / m.bytes); continue; }
    if (dir) {
      // OLA 681: el camino del disco — tajadas con Range a OPFS.
      const fh = await dir.getFileHandle(p.f, { create: true });
      const destino = destinoOpfs(fh);
      const previo = await destino.size();
      if (previo === p.n) { hecho += p.n; onPaso(hecho / m.bytes); continue; }
      hecho += Math.min(previo, p.n);
      onPaso(Math.min(1, hecho / m.bytes));
      try {
        await bajarPorTajadas({
          total: p.n,
          destino,
          urlInicial: await firmado(p.f),
          refrescarUrl: () => firmado(p.f),
          pedir: pedirRango,
          alAvanzar: (n) => { hecho += n; onPaso(Math.min(1, hecho / m.bytes)); },
        });
      } catch (e) {
        if (e instanceof BajadaError) throw new OidoError(e.causa, e.message);
        throw e;
      }
      continue;
    }
    const res = await traer(p.f);
    // 1.3.671 (Oscar, 2026-12-07: «me bota»): antes juntaba cada trozo de 47 MB en la memoria
    // de la página y luego lo copiaba otra vez; el teléfono cerraba Faro. Ahora el trozo corre
    // directo de la red a la caché, contando bytes por el camino, sin quedarse en la memoria.
    // OLA 681: este camino queda como la caída cuando el aparato no tiene OPFS.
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
  if (raiz) {
    // OLA 681: el mismo barrido en el disco — las versiones viejas del oído salen.
    try {
      const oidoDir = await raiz.getDirectoryHandle("oido");
      for await (const nombre of oidoDir.keys()) {
        if (nombre !== m.version) await oidoDir.removeEntry(nombre, { recursive: true });
      }
    } catch { /* el barrido del disco es cortesía: la bajada ya quedó */ }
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
    // OLA 681: el trozo vive en el disco (OPFS) si la bajada nueva lo dejó
    // ahí; la caché guarda los que una versión anterior bajó enteros.
    let b = await leerParteOpfs(version, p.f, p.n);
    if (!b) {
      const r = await c.match(clave(version, p.f));
      if (!r) { localStorage.removeItem(FLAG); throw new Error("oido incompleto"); }
      b = new Uint8Array(await r.arrayBuffer());
    }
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
