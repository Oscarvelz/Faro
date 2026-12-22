/* LA CABEZA OÍDO · el oído especializado del traslado en la
 * puerta de la consulta (1.3.925).
 *
 * La cabeza que el laboratorio entrenó en casa (TF-IDF de
 * palabra y de caracteres + regresión logística, cuatro
 * clases: anotar, pregunta, fuera, relleno) y que el juez
 * midió sellada por la vía de datos: la v1 cayó por un
 * registro y la ajustada entró con registros 0 contra el
 * tope 1 (actas en la custodia del examen de consulta,
 * 2026-12-18). Este módulo es el puerto fiel, línea por
 * línea, del anotador de la vía de datos
 * (~/workspace/traslado/cabeza-oido/anotador-oido.py): el
 * pliegue, los rasgos, la aritmética y la cerca del voto
 * son los mismos, y su identidad contra el anotador se
 * prueba sobre el corpus entero antes de publicar (la
 * prueba vive en el paquete de la entrega).
 *
 * SU ASIENTO: vota SOLO en la puerta de la cascada de
 * consulta, sobre el turno crudo, cuando la guarda de la
 * forma de orden (1.3.922) no disparó y no hay conversación
 * ni pin vivo. Su voto «anotar» deja el turno fuera de la
 * consulta (la hoja de apuntes de la caja lo recibe, como
 * con la guarda); la abstención y el «no-anotar» dejan el
 * turno en la cascada de siempre. La cabeza nunca escribe
 * ni sirve cifra por sí misma: solo vota.
 *
 * LOS PESOS viven como datos planos en el activo perezoso
 * cabeza-oido/pesos.json (byte a byte los pesos medidos,
 * md5 48bbce45), fuera del precache: la caja los pide al
 * abrir el Asesor y los guarda en memoria. Sin pesos
 * cargados (sin red, primer instante) la cabeza no vota y
 * la puerta se comporta como siempre.
 *
 * LA FRONTERA DECLARADA del acta: la protección por tallos
 * de la cerca cede ante «Metro» (met·) y ante «guardé»
 * (guard·); no pesaron en el sello y quedan nombradas, sin
 * acción. */

export interface PesosOido {
  palabra: { vocabulario: Record<string, number>; idf: number[] };
  caracteres: { vocabulario: Record<string, number>; idf: number[] };
  coeficientes: number[][];
  interceptos: number[];
  clases: string[];
}

let pesos: PesosOido | null = null;

/** Los instrumentos y la caja cargan los pesos por aquí. */
export function cabezaOidoCargar(p: PesosOido): void {
  pesos = p;
}

export function cabezaOidoLista(): boolean {
  return pesos !== null;
}

/* ---------- el pliegue (idéntico al del entrenamiento) ---------- */
function fold(s: string): string {
  return (s || "").toLowerCase().normalize("NFD").replace(/\p{Mn}/gu, "");
}

/* ---------- la cerca del voto (las formas, como datos del texto) ---------- */
const _IMPERATIVO = /\b(anota|anotá|apunta|apuntá|registra|registrá|anotame|apuntame|pon|mete|meté|log)\b/;
const _META = /\b(como|how)\b[^.?!]{0,40}\b(anot|registr|apunt|log)\w*|\bcomo uso\b|\bhow do i\b/;
const _VERIF = /\b(anote|registre|apunte|anoté|registré|apunté)\b|\bdime si\b|\bsi ya (registre|anote)\b/;
const _CONV = /^\D{0,12}\d[\d.,]*\s*(usd|dolares|c\$|cs)?\s+a\s+(cordobas|dolares|usd)\b/;
const _BUSCA = /\b(busca|buscame|buscanos|buscá)\w*\b/;
const _ELIPT = /^que\b[^.?!]{0,30}\b(pague|gaste|compre|pago|gasto)\b/;
const _PASADO_PAGO = /\b(pague|gaste|compre|abone|cancele|mande|envie|deposite|retire|saque|paid|spent|bought|sent|withdrew)\b|\bhice\s+(un|el|una)\s+(pago|transferencia|deposito)\b|\bmade\s+a\s+(payment|transfer)\b/;
const _PASADO_AHORRO = /\b(ahorre|aparte|reserve|saved)\b/;
const _ANOTACION = /\b(anot|apunt|registr|agreg|anad|pong|pon|met|guard|borr|elimin|add|note|record|save|log|remove|delete)\w*\b|\bwrite\s+down\b/;
const _ANOTACION_PAS = /\b(anot|apunt|registr|agreg|anad|pong|pon|met|guard|borr|elimin|add|note|record|log|remove|delete)\w*\b|\bsav(e|es|ing)\b|\bwrite\s+down\b/;
const _GASTAR_PERMISO = /\bcan i (spend|use|take)\b|\bpuedo gastar\b/;
const _METACONV = /\bme dijo\b|\bdijiste\b|\byou said\b|\bme dijiste\b/;

/** La clase de la cerca si el voto queda anulado; null si no. */
export function cabezaOidoCerca(texto: string): string | null {
  const f = fold(texto);
  const imp = _IMPERATIVO.test(f);
  if (_CONV.test(f)) return "conversion";
  if (_META.test(f)) return "meta-anotar";
  if (_METACONV.test(f)) return "meta-conversacion";
  if (_BUSCA.test(f) && !imp) return "buscar";
  if (_VERIF.test(f) && !imp) return "verificacion";
  if (_ELIPT.test(f) && !imp) return "eliptica";
  if ((_PASADO_PAGO.test(f) || _PASADO_AHORRO.test(f)) && !_ANOTACION_PAS.test(f)) return "enunciado-pasado";
  if (_GASTAR_PERMISO.test(f)) return "permiso-gasto";
  return null;
}

/* ---------- los rasgos TF-IDF (la aritmética de la casa) ---------- */
const _TOKEN = /\b\w\w+\b/g;

function rasgosPalabra(texto: string, vocab: Record<string, number>, idf: number[]): Map<number, number> {
  const toks = texto.match(_TOKEN) ?? [];
  const cuenta = new Map<string, number>();
  for (const n of [1, 2]) {
    for (let i = 0; i + n <= toks.length; i++) {
      const g = toks.slice(i, i + n).join(" ");
      if (g in vocab) cuenta.set(g, (cuenta.get(g) ?? 0) + 1);
    }
  }
  const vec = new Map<number, number>();
  for (const [g, c] of cuenta) {
    const j = vocab[g];
    vec.set(j, (1.0 + Math.log(c)) * idf[j]);
  }
  let suma = 0;
  for (const v of vec.values()) suma += v * v;
  const norma = Math.sqrt(suma) || 1.0;
  for (const [j, v] of vec) vec.set(j, v / norma);
  return vec;
}

function charWbNgrams(texto: string, minN: number, maxN: number): string[] {
  const salida: string[] = [];
  for (const w0 of (" " + texto + " ").split(/\s+/)) {
    if (!w0) continue;
    const w = " " + w0 + " ";
    const largo = w.length;
    for (let n = minN; n <= Math.min(maxN, largo); n++) {
      for (let off = 0; off + n <= largo; off++) salida.push(w.slice(off, off + n));
    }
  }
  return salida;
}

function rasgosCaracteres(texto: string, vocab: Record<string, number>, idf: number[], base: number): Map<number, number> {
  const cuenta = new Map<string, number>();
  for (const g of charWbNgrams(texto, 3, 5)) {
    if (g in vocab) cuenta.set(g, (cuenta.get(g) ?? 0) + 1);
  }
  const vec = new Map<number, number>();
  for (const [g, c] of cuenta) {
    const j = base + vocab[g];
    vec.set(j, (1.0 + Math.log(c)) * idf[vocab[g]]);
  }
  let suma = 0;
  for (const v of vec.values()) suma += v * v;
  const norma = Math.sqrt(suma) || 1.0;
  for (const [j, v] of vec) vec.set(j, v / norma);
  return vec;
}

/* ---------- la cabeza ---------- */

/** El vector de probabilidades por clase, o null sin pesos. */
export function cabezaOidoProbabilidades(texto: string): number[] | null {
  if (!pesos) return null;
  const f = fold(texto);
  const vp = pesos.palabra.vocabulario;
  const ip = pesos.palabra.idf;
  const vc = pesos.caracteres.vocabulario;
  const ic = pesos.caracteres.idf;
  const x = rasgosPalabra(f, vp, ip);
  for (const [j, v] of rasgosCaracteres(f, vc, ic, ip.length)) x.set(j, v);
  const puntajes: number[] = [];
  for (let k = 0; k < pesos.coeficientes.length; k++) {
    const fila = pesos.coeficientes[k];
    let s = pesos.interceptos[k];
    for (const [j, v] of x) s += fila[j] * v;
    puntajes.push(s);
  }
  const tope = Math.max(...puntajes);
  const exps = puntajes.map((s) => Math.exp(s - tope));
  const total = exps.reduce((a, e) => a + e, 0);
  return exps.map((e) => e / total);
}

export type VotoOido = "anotar" | "abstiene" | "no-anotar";

/** El voto de la cabeza sobre el turno crudo; null sin pesos
 * (la puerta se comporta como siempre). */
export function cabezaOidoVota(texto: string): VotoOido | null {
  if (!pesos) return null;
  if (cabezaOidoCerca(texto)) return "no-anotar";
  const p = cabezaOidoProbabilidades(texto);
  if (!p) return null;
  const pa = p[pesos.clases.indexOf("anotar")];
  return pa >= 0.5 ? "anotar" : pa >= 0.3 ? "abstiene" : "no-anotar";
}
