/**
 * oido/tokenizer.ts — el tokenizador del oído (XLM-R Unigram, vocabulario
 * podado a 42.243 piezas latinas). Reproduce el tokenizer.json de Python:
 * normaliza (NFKC + espacios), parte por espacios, antepone «▁» a cada
 * palabra y elige la segmentación de mayor puntaje (Viterbi). Puro y sin
 * dependencias: se prueba contra los ids de Python en oido.test.ts.
 */
export type OidoVocab = { pieces: string[]; scores: number[]; unkId: number };

export class OidoTokenizer {
  private map = new Map<string, number>();
  private maxLen = 1;
  private unkScore: number;
  private v: OidoVocab;
  constructor(v: OidoVocab) {
    this.v = v;
    let min = 0;
    v.pieces.forEach((p, i) => {
      if (i < 4) return;
      this.map.set(p, i);
      if (p.length > this.maxLen) this.maxLen = p.length;
      if (v.scores[i] < min) min = v.scores[i];
    });
    this.unkScore = min - 10;
  }
  static normalize(s: string): string {
    return s.normalize("NFKC").replace(/\s+/g, " ").trim();
  }
  private word(w: string, out: number[]) {
    const chars = Array.from(w);
    const n = chars.length;
    const best = new Array<number>(n + 1).fill(-Infinity);
    const from = new Array<number>(n + 1).fill(-1);
    const idAt = new Array<number>(n + 1).fill(-1);
    best[0] = 0;
    for (let i = 0; i < n; i++) {
      if (best[i] === -Infinity) continue;
      let s = "";
      let hit = false;
      for (let j = i; j < Math.min(n, i + this.maxLen); j++) {
        s += chars[j];
        const id = this.map.get(s);
        if (id === undefined) continue;
        if (j === i) hit = true;
        const sc = best[i] + this.v.scores[id];
        if (sc > best[j + 1]) { best[j + 1] = sc; from[j + 1] = i; idAt[j + 1] = id; }
      }
      if (!hit) {
        const sc = best[i] + this.unkScore;
        if (sc > best[i + 1]) { best[i + 1] = sc; from[i + 1] = i; idAt[i + 1] = this.v.unkId; }
      }
    }
    const rev: number[] = [];
    for (let k = n; k > 0; k = from[k]) rev.push(idAt[k]);
    rev.reverse();
    for (const id of rev) {
      if (id === this.v.unkId && out[out.length - 1] === this.v.unkId) continue;
      out.push(id);
    }
  }
  encode(text: string, maxLen = 64): number[] {
    const out: number[] = [0];
    const norm = OidoTokenizer.normalize(text);
    for (const w of norm.split(" ")) if (w) this.word("\u2581" + w, out);
    out.push(2);
    if (out.length > maxLen) { out.length = maxLen - 1; out.push(2); }
    return out;
  }
}
