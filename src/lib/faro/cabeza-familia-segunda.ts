/* CABEZA FAMILIA · LA SEGUNDA OPINIÓN del traslado.
 * Puerto fiel del anotador medido (anotador-familia-segunda.py;
 * la unidad reducida de 10.744.440 bytes, sha256 8229641b…):
 * TF-IDF de palabra (1,2) sublineal + regresión logística
 * sobre «contexto [SEP] pregunta», las 17 familias de la
 * taxonomía de la casa. Nació como segunda opinión por el
 * techo fresco (desacuerdo genuino 14,4%, sobre la línea
 * del 5% firmada por Oscar) y su medida fina contra la
 * cascada viva la alzó por unanimidad (juez: corrige 14,
 * rompe 0, neto +14). Entra EN SOMBRA: vota a la salida de
 * la cascada y su voto queda asentado contra la respuesta
 * (BankResult.sombraFamilia), sin servir nada; su forma de
 * hablar se decide sobre la cuenta de esta sombra en suelo
 * vivo. Sus pesos viajan como activo perezoso
 * (public/cabeza-familia-segunda/pesos.json), fuera del
 * paquete principal y del precache: sin pesos cargados, no
 * vota y nada cambia. */

export interface PesosFamiliaSegunda {
  clases: string[];
  palabra: { vocabulario: Record<string, number>; idf: number[] };
  coeficientes: number[][];
  interceptos: number[];
}

let pesos: PesosFamiliaSegunda | null = null;

export function cabezaFamiliaSegundaCargar(p: PesosFamiliaSegunda): void {
  pesos = p;
}

export function cabezaFamiliaSegundaLista(): boolean {
  return pesos !== null;
}

const _TOKEN = /[\p{L}\p{N}_]{2,}/gu;

function ngramasPalabra(texto: string): string[] {
  const toks = texto.toLowerCase().match(_TOKEN) ?? [];
  const out = [...toks];
  for (let i = 0; i + 1 < toks.length; i++) out.push(toks[i] + " " + toks[i + 1]);
  return out;
}

/** El vector de probabilidades por clase, o null sin pesos. */
export function cabezaFamiliaSegundaProbabilidades(ctx: string, q: string): number[] | null {
  if (!pesos) return null;
  const texto = ((ctx ?? "") + " [SEP] " + (q ?? "")).trim();
  const vocab = pesos.palabra.vocabulario;
  const cuenta = new Map<number, number>();
  for (const g of ngramasPalabra(texto)) {
    const j = vocab[g];
    if (j !== undefined) cuenta.set(j, (cuenta.get(j) ?? 0) + 1);
  }
  const vec = new Map<number, number>();
  for (const [j, c] of cuenta) vec.set(j, (1.0 + Math.log(c)) * pesos.palabra.idf[j]);
  let suma = 0;
  for (const v of vec.values()) suma += v * v;
  const norma = Math.sqrt(suma) || 1.0;
  const punt: number[] = [];
  for (let k = 0; k < pesos.clases.length; k++) {
    let s = pesos.interceptos[k];
    const coef = pesos.coeficientes[k];
    for (const [j, v] of vec) s += (coef[j] ?? 0) * (v / norma);
    punt.push(s);
  }
  const mx = Math.max(...punt);
  const exps = punt.map((s) => Math.exp(s - mx));
  const tot = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / tot);
}

/** El voto de la segunda opinión: la familia con su
 * probabilidad, o null sin pesos cargados. La sombra no se
 * abstiene: el voto entero queda asentado y la cuenta de
 * la sombra decide después qué peso tiene cada tramo. */
export function cabezaFamiliaSegundaVota(ctx: string, q: string): { familia: string; p: number } | null {
  if (!pesos) return null;
  const probs = cabezaFamiliaSegundaProbabilidades(ctx, q);
  if (!probs) return null;
  let bi = 0;
  for (let i = 1; i < probs.length; i++) if (probs[i] > probs[bi]) bi = i;
  return { familia: pesos.clases[bi], p: probs[bi] };
}
