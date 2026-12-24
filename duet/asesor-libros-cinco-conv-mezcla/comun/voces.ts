// Las voces de los perfiles: transformaciones de una frase escrita por este hilo.
export function hash(s: string): number { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
export function rng(seed: number) { let x = seed || 1; return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return (x >>> 0) / 4294967296; }; }
export function sinAcentos(s: string) { return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[¿¡]/g, ""); }
export function apurada(s: string) {
  let t = sinAcentos(s).toLowerCase().replace(/\?/g, "");
  t = t.replace(/\bque\b/g, "q").replace(/\bporque\b/g, "xq").replace(/\bpor que\b/g, "xq").replace(/\bpara\b/g, "pa").replace(/\btodavia\b/g, "toavia");
  return t.trim();
}
/** Un desliz de dedo (o dos) en palabras largas, sin tocar cifras. */
export function deslices(s: string, seed: number, n = 1) {
  const r = rng(seed);
  const words = s.split(" ");
  for (let k = 0; k < n; k++) {
    const idx = words.map((w, i) => [w, i] as const).filter(([w]) => /^[a-záéíóúñ]{5,}$/i.test(w));
    if (!idx.length) break;
    const [w, i] = idx[Math.floor(r() * idx.length)];
    const p = 1 + Math.floor(r() * (w.length - 2));
    const op = Math.floor(r() * 3);
    words[i] = op === 0 ? w.slice(0, p) + w[p + 1] + w[p] + w.slice(p + 2) : op === 1 ? w.slice(0, p) + w.slice(p + 1) : w.slice(0, p) + w[p] + w.slice(p);
  }
  return words.join(" ");
}
export function sinSignos(s: string) { return s.replace(/[¿?]/g, "").replace(/^(.)/, (c) => c.toLowerCase()); }
