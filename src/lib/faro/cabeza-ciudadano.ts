/* CABEZA CIUDADANO · el resolvedor de nombres del traslado.
 * Puerto fiel del anotador medido por el juez (registros 0
 * contra el tope 0 en su examen sellado, con la guarda de
 * rival): puntúa cada par (mención, ciudadano) con una
 * regresión logística sobre rasgos de forma; resuelve solo
 * si hay exactamente un candidato y su P ≥ 0,90; ante dos
 * candidatos o ninguno claro, se abstiene. Sus pesos viajan
 * como activo perezoso (public/cabeza-ciudadano/pesos.json),
 * fuera del paquete principal y del precache: sin pesos
 * cargados, la cabeza no vota. */

export interface PesosCiudadano {
  coef: number[];
  intercepto: number;
}

export interface CiudadanoLibro {
  id: string;
  tipo: string;
  nombre: string;
}

let pesos: PesosCiudadano | null = null;

export function cabezaCiudadanoCargar(p: PesosCiudadano): void {
  pesos = p;
}

export function cabezaCiudadanoLista(): boolean {
  return pesos !== null;
}

const DIM: Record<string, string> = {
  rosita: "rosa", carlitos: "carlos", dieguito: "diego",
  pedrito: "pedro", luisito: "luis",
};
const CUES: Record<string, string[]> = {
  tarjeta: ["tarjeta"],
  fondo: ["fondo", "ahorro"],
  prestamo: ["prestamo", "deuda", "credito"],
  categoria: ["categoria"],
  persona: ["don", "dona", "tia", "primo", "mama", "papa",
    "hermano", "vecina", "vecino", "senor", "senora"],
};
const GENEROS: Record<string, string[]> = {
  tarjeta: ["la tarjeta", "mi tarjeta", "la tarjeta de credito"],
  fondo: ["el fondo", "mi fondo", "el ahorro"],
  prestamo: ["el prestamo", "la deuda"],
  categoria: ["la categoria"],
  persona: ["el", "ella"],
};

function fold(s: string): string {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function rasgos(mencion: string, ciud: CiudadanoLibro, libro: CiudadanoLibro[]): number[] {
  const mf = fold(mencion);
  const nf = fold(ciud.nombre);
  const mt = mf.split(/\s+/).filter(Boolean);
  const nt = nf.split(/\s+/).filter(Boolean);
  const setMt = new Set(mt);
  const setNt = new Set(nt);
  let inter = 0;
  for (const t of setMt) if (setNt.has(t)) inter++;
  const union = new Set([...mt, ...nt]).size;
  const exacto = mf === nf || mf === "la " + nf || mf === "el " + nf ? 1 : 0;
  const corto = mt.length === 1 && setNt.has(mt[0]) ? 1 : 0;
  const dim = mt.some((t) => DIM[t] !== undefined && setNt.has(DIM[t])) ? 1 : 0;
  const cuePropia = (CUES[ciud.tipo] ?? []).some((cu) => setMt.has(cu)) ? 1 : 0;
  let cueAjena = 0;
  for (const [t2, cs] of Object.entries(CUES)) {
    if (t2 !== ciud.tipo && cs.some((cu) => setMt.has(cu))) cueAjena = 1;
  }
  const generico = (GENEROS[ciud.tipo] ?? []).includes(mf) ? 1 : 0;
  const mismoTipo = libro.filter((x) => x.tipo === ciud.tipo).length;
  const rivales = libro.filter((x) => x.id !== ciud.id
    && fold(x.nombre).split(/\s+/).some((t) => setMt.has(t))).length;
  return [exacto, inter / Math.max(nt.length, 1), inter / Math.max(union, 1),
    corto, dim, cuePropia, cueAjena, generico,
    mismoTipo, rivales, nt.length, mt.length];
}

function pMatch(xs: number[]): number {
  if (!pesos) return 0;
  let z = pesos.intercepto;
  for (let i = 0; i < xs.length; i++) z += (pesos.coef[i] ?? 0) * xs[i];
  if (z >= 0) return 1 / (1 + Math.exp(-z));
  const e = Math.exp(z);
  return e / (1 + e);
}

/* La guarda de rival (del acta del juez): (a) la mención de
 * un solo token que es nombre exacto de un ciudadano y
 * nombre de pila de otro no resuelve; (b) el genérico de un
 * tipo con dos o más ciudadanos de ese tipo no resuelve. */
export function cabezaCiudadanoGuarda(mencion: string, libro: CiudadanoLibro[]): boolean {
  const mf = fold(mencion);
  let toks = mf.split(/\s+/).filter(Boolean);
  if (toks.length && (toks[0] === "el" || toks[0] === "la" || toks[0] === "lo")) {
    toks = toks.slice(1);
  }
  if (toks.length === 1) {
    const t = toks[0];
    const exactos = libro.filter((x) => fold(x.nombre) === t);
    const portadores = libro.filter((x) => fold(x.nombre) !== t
      && fold(x.nombre).split(/\s+/).includes(t));
    if ((exactos.length > 0 && portadores.length > 0) || exactos.length >= 2) return true;
  }
  for (const [tipo, gens] of Object.entries(GENEROS)) {
    if (gens.includes(mf)) {
      if (libro.filter((x) => x.tipo === tipo).length >= 2) return true;
    }
  }
  return false;
}

/* La resolución: el id del ciudadano o null (abstención,
 * también cuando los pesos no han cargado). */
export function cabezaCiudadanoResuelve(mencion: string, libro: CiudadanoLibro[]): string | null {
  if (!pesos || libro.length === 0) return null;
  if (cabezaCiudadanoGuarda(mencion, libro)) return null;
  const probs = libro.map((x) => pMatch(rasgos(mencion, x, libro)));
  const cand = probs.map((p, i) => [p, i] as const).filter(([p]) => p >= 0.5);
  if (cand.length === 1 && cand[0][0] >= 0.9) return libro[cand[0][1]].id;
  return null;
}
