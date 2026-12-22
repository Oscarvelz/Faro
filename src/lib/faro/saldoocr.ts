/**
 * Lee el texto OCR de una foto del saldo de una cuenta (la pantalla
 * del banco o el estado de cuenta) y saca LA lectura: el saldo
 * rotulado, su moneda, la pista de la cuenta y el día si la foto
 * lo nombra. Puro: sin DOM, sin OCR — el motor vive en ocrrun y
 * la hoja en components/faro/saldos-scan.tsx.
 *
 * LA LEY CONSERVADORA (declaración del corte, 2026-12-22): solo
 * entra un monto ROTULADO como saldo en su misma línea (o en la
 * línea siguiente, si esa no trae rótulo propio); el primer saldo
 * rotulado en el orden de prioridad manda; un monto sin rótulo
 * nunca se toma; los saldos de apertura, mínimos y promedios no
 * son el saldo. Sin saldo rotulado no hay lectura: la hoja dice
 * que no pudo leer la foto y nada se anota.
 */
import { amountMinor, datesIn } from "./stmtocr.ts";

export type SaldoRead = {
  balanceMinor: number;
  currency: "USD" | "NIO";
  /** La línea del banco o de la cuenta, tal como la foto la trae. */
  pista: string | null;
  /** Los últimos dígitos de la cuenta, si la foto los trae. */
  ultimos: string | null;
  /** El día de la lectura si la foto lo nombra (YYYY-MM-DD). */
  fecha: string | null;
};

const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/* Los rótulos del saldo, en orden de prioridad: el disponible y
 * el actual mandan sobre el «saldo» a secas. */
const LABELS = [
  "saldo disponible", "available balance",
  "saldo actual", "current balance",
  "saldo total", "account balance", "total balance",
  "saldo", "balance",
];
/* Una línea con una de estas palabras nombra OTRO saldo: el de
 * apertura, el mínimo exigido o el promedio — ninguno es el saldo
 * que la persona pregunta. */
const OTRO_SALDO = /\b(anterior|inicial|apertura|opening|beginning|previous|prior|minimo|minimum|promedio|average)\b/;
const LABEL_ANY = new RegExp(LABELS.map((l) => l.replace(/[()/]/g, "\\$&")).join("|"));
const AMOUNT = /(\(?-?\s?[$S]?\s?-?\d{1,3}(?:[,.\s]\d{3})*[.,]\d{2}\)?|\(?-?\s?[$S]?\s?-?\d+[.,]\d{2}\)?)/g;

function amountsIn(text: string): number[] {
  const out: number[] = [];
  for (const m of text.matchAll(AMOUNT)) {
    const v = amountMinor(m[1]);
    if (v !== null) out.push(v);
  }
  return out;
}

export function parseSaldoShot(text: string): SaldoRead | null {
  const lines = text.split(/\r?\n/).map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean);
  const folded = lines.map(fold);
  const all = folded.join(" ");
  let balance: number | null = null;
  for (const label of LABELS) {
    for (let i = 0; i < lines.length && balance === null; i++) {
      const f = folded[i];
      const at = f.indexOf(label);
      if (at < 0) continue;
      if (OTRO_SALDO.test(f)) continue;
      const before = f[at - 1], after = f[at + label.length];
      if ((before && /[a-z]/.test(before)) || (after && /[a-z]/.test(after) && !/s/.test(after))) continue;
      const rest = lines[i].slice(at + label.length);
      let found = amountsIn(rest);
      if (!found.length && i + 1 < lines.length && !LABEL_ANY.test(folded[i + 1]) && !OTRO_SALDO.test(folded[i + 1])) found = amountsIn(lines[i + 1]);
      if (found.length) balance = found[0];
    }
    if (balance !== null) break;
  }
  if (balance === null) return null;
  const ultimos = /\*{2,}\s?(\d{4})\b/.exec(all)?.[1]
    ?? /\b(?:terminada en|ending in|final)\s?(\d{4})\b/.exec(all)?.[1]
    ?? null;
  const pistaLine = lines.find((l, i) => /\b(banco|bank)\b/.test(folded[i]) && !LABEL_ANY.test(folded[i]));
  let fecha: string | null = null;
  for (let i = 0; i < lines.length; i++) {
    if (!/\b(al|as of|fecha|corte|statement date|actualizado|updated|saldo al)\b/.test(folded[i])) continue;
    const ds = datesIn(lines[i], false);
    if (ds.length) { fecha = ds[ds.length - 1]; break; }
  }
  return {
    balanceMinor: balance,
    /* La marca C$ se lee en el texto crudo: el plegado la baja a
     * «c$» y la marca se perdería (medido en el primer banco). */
    currency: /C\s?\$/.test(text) || /cordobas?\b|\bnio\b/.test(all) ? "NIO" : "USD",
    pista: pistaLine ? pistaLine.slice(0, 60) : null,
    ultimos,
    fecha,
  };
}
