/* CABEZA FORMA · el enrutador de formas no oídas del traslado.
 * Puerto fiel del anotador medido por el juez (ENTRA: registros
 * 0 y utilidad 92,9% en la mano no vista de su examen): dada una
 * pregunta que ninguna lectura oyó, con su contexto, vota su
 * familia D9 (F1 a F8) o «ninguna», con P ≥ 0,50 y margen
 * ≥ 0,15; F7 solo vota con las marcas del hecho narrado. Su
 * voto etiqueta el marco del turno muerto (formaFamily) para
 * que el re-lector y las lecturas de familia lo lean ahí; la
 * cabeza no sirve cifra alguna. Sus pesos viajan como activo
 * perezoso (public/cabeza-forma/pesos.json), fuera del paquete
 * principal y del precache: sin pesos cargados, no vota. */

export interface PesosForma {
  vec_palabra: { vocab: Record<string, number>; idf: number[] };
  vec_caracter: { vocab: Record<string, number>; idf: number[] };
  clases: string[];
  coef: number[][];
  intercepto: number[];
  umbral: number;
  margen: number;
}

let pesos: PesosForma | null = null;

export function cabezaFormaCargar(p: PesosForma): void {
  pesos = p;
}

export function cabezaFormaLista(): boolean {
  return pesos !== null;
}

const _TOKEN = /[\p{L}\p{N}_]{2,}/gu;

function ngramasPalabra(texto: string): string[] {
  const toks = texto.toLowerCase().match(_TOKEN) ?? [];
  const out = [...toks];
  for (let i = 0; i + 1 < toks.length; i++) out.push(toks[i] + " " + toks[i + 1]);
  return out;
}

function ngramasCaracter(texto: string): string[] {
  const out: string[] = [];
  for (const w0 of (" " + texto.toLowerCase() + " ").split(/\s+/)) {
    if (!w0) continue;
    const w = " " + w0 + " ";
    for (let n = 3; n <= 5; n++) {
      for (let i = 0; i + n <= w.length; i++) out.push(w.slice(i, i + n));
    }
  }
  return out;
}

function vectorizar(texto: string, bloque: { vocab: Record<string, number>; idf: number[] }, esCaracter: boolean): Map<number, number> {
  const cuenta = new Map<number, number>();
  for (const g of esCaracter ? ngramasCaracter(texto) : ngramasPalabra(texto)) {
    const j = bloque.vocab[g];
    if (j !== undefined) cuenta.set(j, (cuenta.get(j) ?? 0) + 1);
  }
  const vec = new Map<number, number>();
  for (const [j, c] of cuenta) vec.set(j, (1.0 + Math.log(c)) * bloque.idf[j]);
  let suma = 0;
  for (const v of vec.values()) suma += v * v;
  const norma = Math.sqrt(suma) || 1.0;
  for (const [j, v] of vec) vec.set(j, v / norma);
  return vec;
}

const _NARRA = /(preste|presto|lent|gaste|gasto|spent|pague|pago|paid|compre|compro|bought|gave|dio|sent|mande|vendio|sold|recibi|received|devolvio|returned)/;
const _NARRA_OBJ = /(\$|\b\d+\b|herman|brother|mama|mom|primo|cousin|hermana|sister|vecin|neighbor|don )/;

function marcasNarrado(ctx: string, q: string): boolean {
  const entero = (ctx + " " + q).toLowerCase();
  return _NARRA.test(entero) && _NARRA_OBJ.test(entero);
}

/** El vector de probabilidades por clase, o null sin pesos. */
export function cabezaFormaProbabilidades(ctx: string, q: string): number[] | null {
  if (!pesos) return null;
  const texto = ((ctx ?? "") + " [SEP] " + (q ?? "")).trim();
  const vw = vectorizar(texto, pesos.vec_palabra, false);
  const vc = vectorizar(texto, pesos.vec_caracter, true);
  const nw = pesos.vec_palabra.idf.length;
  const punt: number[] = [];
  for (let k = 0; k < pesos.clases.length; k++) {
    let s = pesos.intercepto[k];
    const coef = pesos.coef[k];
    for (const [j, v] of vw) s += (coef[j] ?? 0) * v;
    for (const [j, v] of vc) s += (coef[nw + j] ?? 0) * v * 0.7;
    punt.push(s);
  }
  const mx = Math.max(...punt);
  const exps = punt.map((s) => Math.exp(s - mx));
  const tot = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / tot);
}

/** La familia D9 votada (F1..F8), «ninguna», o null si la
 * cabeza se abstiene o los pesos no han cargado. */
export function cabezaFormaVota(ctx: string, q: string): string | null {
  if (!pesos) return null;
  const probs = cabezaFormaProbabilidades(ctx, q);
  if (!probs) return null;
  const orden = probs.map((p, i) => [p, i] as const).sort((a, b) => b[0] - a[0]);
  const f1 = pesos.clases[orden[0][1]];
  if (orden[0][0] < pesos.umbral || orden[0][0] - orden[1][0] < pesos.margen) return null;
  if (f1 === "F7" && !marcasNarrado(ctx, q)) return null;
  return f1;
}
