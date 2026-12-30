/**
 * La llegada de las cabezas, fuera del hilo de la pantalla.
 *
 * Los pesos (~19 MB de JSON entre las cuatro) se leían con r.json() en el mismo hilo que mueve la pantalla, justo en la
 * primera entrada al Asesor: más de un segundo de tareas de hasta 350 ms (a 4x) con la página recién llegada. Y cada
 * sesión nueva del libro, con la primera lectura aún en camino, volvía a pedirlos todos.
 *
 * Ahora un trabajador los descarga y los lee; las matrices llegan como Float64Array, que cambian de dueño sin copiarse, y
 * los vocabularios como un solo texto que aquí se vuelve objeto en tajadas cortas, cuando la pantalla descansa. Los
 * números son los mismos dobles y las llaves las mismas: ningún voto cambia. Se piden una sola vez; si el trabajador no
 * puede nacer o falla, se leen como siempre, y sin red la cabeza no vota, también como siempre.
 */
import { cabezaOidoCargar, cabezaOidoLista, type PesosOido } from "./cabeza-oido.ts";
import { cabezaCiudadanoCargar, cabezaCiudadanoLista, type PesosCiudadano } from "./cabeza-ciudadano.ts";
import { cabezaFormaCargar, cabezaFormaLista, type PesosForma } from "./cabeza-forma.ts";
import { cabezaFamiliaSegundaCargar, cabezaFamiliaSegundaLista, type PesosFamiliaSegunda } from "./cabeza-familia-segunda.ts";
import { cargarChico, cargarOido4, listoChico, listoOido4 } from "./oidos-limpios.js";

const SEP = "\u0001";

/** Lo que el trabajador hace con un archivo ya leído: matrices a Float64Array, diccionarios grandes a texto y números. */
export const EMPACAR = `(function (raiz) {
  var SEP = "\\u0001", cesion = [];
  function numeros(a) { for (var i = 0; i < a.length; i++) if (typeof a[i] !== "number") return false; return true; }
  function ir(v) {
    if (Array.isArray(v)) {
      if (v.length > 64 && numeros(v)) { var f = Float64Array.from(v); cesion.push(f.buffer); return f; }
      return v.map(ir);
    }
    if (v && typeof v === "object") {
      var llaves = Object.keys(v);
      if (llaves.length > 200) {
        var valores = llaves.map(function (k) { return v[k]; });
        if (numeros(valores) && !llaves.some(function (k) { return k.indexOf(SEP) >= 0 || k === "__proto__"; })) {
          var n = Float64Array.from(valores); cesion.push(n.buffer);
          return { __llaves: llaves.join(SEP), __valores: n };
        }
      }
      var o = {}; for (var i = 0; i < llaves.length; i++) o[llaves[i]] = ir(v[llaves[i]]); return o;
    }
    return v;
  }
  return { pesos: ir(raiz), cesion: cesion };
})`;

const OBRERO = `var empacar = ${EMPACAR};
self.onmessage = function (e) {
  var url = e.data;
  fetch(url).then(function (r) { return r.ok ? r.json() : null; }).then(function (p) {
    if (!p) { self.postMessage({ url: url, pesos: null }); return; }
    var s = empacar(p); p = null;
    self.postMessage({ url: url, pesos: s.pesos }, s.cesion);
  }).catch(function () { self.postMessage({ url: url, pesos: null, fallo: true }); });
};`;

type Diccionario = { __llaves: string; __valores: Float64Array };
const esDiccionario = (v: unknown): v is Diccionario => typeof (v as Diccionario | null)?.__llaves === "string";

/** Cede el hilo hasta que la pantalla descanse (nunca más de medio segundo) y dice hasta cuándo se puede trabajar. */
function respiro(): Promise<number> {
  return new Promise((listo) => {
    if (typeof requestIdleCallback === "function") {
      requestIdleCallback((d) => listo(performance.now() + Math.min(4, Math.max(1, d.timeRemaining()))), { timeout: 500 });
    } else setTimeout(() => listo(performance.now() + 3), 16);
  });
}

/** Lo empacado, de vuelta a la forma que las cabezas leen, en tajadas de pocos milisegundos. */
export async function desempacar(v: unknown, pausa: () => Promise<number> = respiro): Promise<unknown> {
  if (esDiccionario(v)) {
    const { __llaves: texto, __valores: valores } = v;
    const out: Record<string, number> = {};
    let desde = 0;
    let hasta = await pausa();
    for (let i = 0; i < valores.length; i++) {
      const fin = texto.indexOf(SEP, desde);
      out[fin < 0 ? texto.slice(desde) : texto.slice(desde, fin)] = valores[i]!;
      desde = fin + 1;
      if ((i & 127) === 127 && performance.now() >= hasta) hasta = await pausa();
    }
    return out;
  }
  if (Array.isArray(v) || ArrayBuffer.isView(v) || !v || typeof v !== "object") return v;
  const out: Record<string, unknown> = {};
  for (const [k, x] of Object.entries(v)) out[k] = await desempacar(x, pausa);
  return out;
}

const CABEZAS = [
  { carpeta: "cabeza-ciudadano", lista: cabezaCiudadanoLista, cargar: (p: unknown) => cabezaCiudadanoCargar(p as PesosCiudadano) },
  { carpeta: "cabeza-oido", lista: cabezaOidoLista, cargar: (p: unknown) => cabezaOidoCargar(p as PesosOido) },
  { carpeta: "cabeza-forma", lista: cabezaFormaLista, cargar: (p: unknown) => cabezaFormaCargar(p as PesosForma) },
  { carpeta: "cabeza-familia-segunda", lista: cabezaFamiliaSegundaLista, cargar: (p: unknown) => cabezaFamiliaSegundaCargar(p as PesosFamiliaSegunda) },
  { carpeta: "oido-chico-2", lista: listoChico, cargar: cargarChico },
  { carpeta: "oido-4", lista: listoOido4, cargar: cargarOido4 },
];

/** El camino de siempre, para el aparato donde el trabajador no puede nacer. */
const leerAqui = (url: string): Promise<unknown> => fetch(url).then((r) => (r.ok ? r.json() : null));

let obrero: Worker | null = null;
const esperan = new Map<string, { listo: (p: unknown) => void; falla: () => void }>();

function despedir() {
  obrero?.terminate();
  obrero = null;
  const cola = [...esperan.values()];
  esperan.clear();
  for (const x of cola) x.falla();
}

function leerAparte(url: string): Promise<unknown> {
  return new Promise<unknown>((listo, falla) => {
    if (!obrero) {
      const src = URL.createObjectURL(new Blob([OBRERO], { type: "text/javascript" }));
      try { obrero = new Worker(src); } finally { setTimeout(() => URL.revokeObjectURL(src), 10_000); }
      obrero.onerror = despedir;
      obrero.onmessageerror = despedir;
      obrero.onmessage = (e: MessageEvent<{ url: string; pesos: unknown; fallo?: boolean }>) => {
        const x = esperan.get(e.data.url);
        esperan.delete(e.data.url);
        if (e.data.fallo) x?.falla(); else x?.listo(e.data.pesos);
        // Con la última entrega se va, y con él la memoria de la lectura.
        if (!esperan.size) { obrero?.terminate(); obrero = null; }
      };
    }
    esperan.set(url, { listo, falla: () => falla(new Error("sin trabajador")) });
    obrero.postMessage(url);
  }).then((p) => desempacar(p));
}

const pedidas = new Set<string>();

/** Pide las cabezas que falten. Se puede llamar cuantas veces se quiera: cada una viaja una sola vez. */
export function pedirCabezas(): void {
  for (const c of CABEZAS) {
    if (c.lista() || pedidas.has(c.carpeta)) continue;
    pedidas.add(c.carpeta);
    const url = new URL(`./${c.carpeta}/pesos.json`, document.baseURI).href;
    leerAparte(url)
      .catch(() => leerAqui(url))
      .then((p) => { if (p) c.cargar(p); else pedidas.delete(c.carpeta); })
      .catch(() => { pedidas.delete(c.carpeta); /* sin cabeza: todo queda como siempre, y la próxima entrada la vuelve a pedir */ });
  }
}
