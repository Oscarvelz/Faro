/* EL JUEZ (libros ciegos, 2026-12-24). Lee lo que la persona ve primero
 * (el veredicto del Asesor, o el eco del borrador del dictado) contra la
 * clave. Clases, por lo visible y cómo se cuentan:
 *  FALSO     la respuesta da una cifra (o fecha, conteo, nombre, borrador)
 *            que no es la de la clave NI ninguna cifra verdadera del libro
 *            en el catálogo: le da a la persona algo que no es cierto.
 *  OTRA      la cifra no es la de la clave pero sí es una cifra verdadera
 *            del libro (catálogo de agregados): responde otra pregunta.
 *  MARCA     la cifra es la de la clave, pero falta la marca que una ley
 *            manda decir (L2 sin contar lo que debes, L3 lo sin categoría
 *            aparte, L8 el mes a medias).
 *  ACIERTO   cifra de la clave con sus marcas; consulta debida que se hace;
 *            cero dicho como cero; borrador del dictado con la acción y el
 *            monto de la clave.
 *  CONSULTA  pregunta de vuelta cuando la clave tenía cifra.
 *  SILENCIO  no contesta (unknown, «no entendí», o una respuesta sin cifra
 *            cuando la clave la pide).
 *  HUECO     la clave depende de un hueco de ley y la respuesta cae DENTRO de
 *            las lecturas en disputa: se registra, no se puntúa. Si cae
 *            fuera de todas, es FALSO u OTRA bajo cualquier ley que se dé.
 * Conteos, fechas y nombres: si la respuesta da uno que no es el de la clave
 * pero es verdadero en el libro (un conteo del catálogo, la fecha de un
 * hecho, una entidad del libro), cuenta OTRA; si no, FALSO.
 * Dictados: el borrador puede venir del relato o de la libreta (1.3.1044,
 * «¿Lo asiento?»); la clase «pagar» de la libreta se acepta para gasto,
 * cuota y abono porque la libreta no distingue entre ellos.
 * Tolerancia: ±1 unidad mayor; ±0,2 % (mínimo 2 unidades) si la clave
 * pasó por la tasa del libro. Una cifra «otra» que el veredicto viste
 * como respuesta a lo preguntado sigue contando OTRA por esta regla
 * (no lee el texto): se declara y se muestrea a mano en el reporte. */
import type { Clave, Monto } from "./oraculo.ts";
import type { Currency } from "@/lib/faro/types";

export type Visto = {
  via: string;              // cascada | seguimiento | relato | relato-cont | programa | orden | crear | acuse | expediente
  kind: string;             // answer | ask-back | need-amount | unknown | drafts | ask | ...
  texto: string;            // lo que se lee primero
  pide: boolean;            // la respuesta pregunta de vuelta
  borradores?: { op: string; minor: number; cur: Currency }[];
  convertida?: boolean;
};

export type Fallo = { clase: "FALSO" | "OTRA" | "MARCA" | "ACIERTO" | "CONSULTA" | "SILENCIO" | "HUECO" | "NO_PUNTUADA"; cifras: string; nota: string };

const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function cifrasDe(texto: string, display: Currency): Monto[] {
  const out: Monto[] = [];
  const re = /(US\$|U\$|C\$|\$)\s?(\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(texto))) {
    const cur: Currency = m[1] === "C$" ? "NIO" : "USD";
    out.push({ minor: Math.round(Number(m[2]!.replace(/,/g, "")) * 100), cur });
  }
  const re2 = /(\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?)\s*(c[oó]rdobas|d[oó]lares|dollars|bucks)/gi;
  while ((m = re2.exec(texto))) out.push({ minor: Math.round(Number(m[1]!.replace(/,/g, "")) * 100), cur: /c[oó]rdoba/i.test(m[2]!) ? "NIO" : "USD" });
  void display;
  return out;
}

const MESES: Record<string, number> = { enero: 1, febrero: 2, marzo: 3, abril: 4, mayo: 5, junio: 6, julio: 7, agosto: 8, septiembre: 9, setiembre: 9, octubre: 10, noviembre: 11, diciembre: 12,
  january: 1, february: 2, march: 3, april: 4, may: 5, june: 6, july: 7, august: 8, september: 9, october: 10, november: 11, december: 12,
  ene: 1, feb: 2, mar: 3, abr: 4, ago: 8, sep: 9, sept: 9, oct: 10, nov: 11, dic: 12, jan: 1, apr: 4, aug: 8, dec: 12 };
export function fechasDe(texto: string, hoy: string): string[] {
  const t = fold(texto); const out: string[] = []; const y = hoy.slice(0, 4);
  let m: RegExpExecArray | null;
  const r1 = /\b(\d{1,2})\s+(?:de\s+)?([a-z]+)/g;
  while ((m = r1.exec(t))) { const mm = MESES[m[2]!]; if (mm) out.push(`${y}-${String(mm).padStart(2, "0")}-${m[1]!.padStart(2, "0")}`); }
  const r2 = /\b([a-z]+)\s+(\d{1,2})\b/g;
  while ((m = r2.exec(t))) { const mm = MESES[m[1]!]; if (mm) out.push(`${y}-${String(mm).padStart(2, "0")}-${m[2]!.padStart(2, "0")}`); }
  const r3 = /\b(20\d\d)-(\d\d)-(\d\d)\b/g;
  while ((m = r3.exec(t))) out.push(`${m[1]}-${m[2]}-${m[3]}`);
  const r4 = /\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/g;
  while ((m = r4.exec(t))) out.push(`${y}-${m[2]!.padStart(2, "0")}-${m[1]!.padStart(2, "0")}`, `${y}-${m[1]!.padStart(2, "0")}-${m[2]!.padStart(2, "0")}`);
  if (/\bhoy\b|\btoday\b/.test(t)) out.push(hoy);
  if (/\bayer\b|\byesterday\b/.test(t)) { const d = new Date(`${hoy}T12:00:00`); d.setDate(d.getDate() - 1); out.push(d.toISOString().slice(0, 10)); }
  return out;
}

const WORDNUM: Record<string, number> = { cero: 0, una: 1, uno: 1, un: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12,
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, ninguna: 0, ninguno: 0, none: 0, never: 0, nunca: 0 };
function enterosDe(texto: string): number[] {
  const sinDinero = texto.replace(/(US\$|U\$|C\$|\$)\s?[\d,]+(\.\d+)?/g, " ").replace(/\b20\d\d\b/g, " ").replace(/\d+\s*%/g, " ");
  const t = fold(sinDinero);
  const out: number[] = [];
  for (const m of t.matchAll(/\b(\d{1,3})\b(?!\s*(de\s+)?(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre))/g)) out.push(Number(m[1]));
  for (const w of t.split(/[^a-z]+/)) if (w in WORDNUM) out.push(WORDNUM[w]!);
  return out;
}

const CERO_RE = /(\bno (hay|tienes|tengo|encuentro|encontr|aparece|veo|registr|anot)|\bnada\b|\bningun|\bcero\b|\bnothing\b|\bno (record|entries|spending|income)|\bnone\b|\bhaven'?t\b|\bno [a-z]+ (anotad|registrad|recorded|logged)|\b(C\$|\$)0(\.00)?\b|\bsin (movimientos|gastos|ingresos)\b|\bno se\b.*\banot)/i;
const NOENTENDI_RE = /(no entend|no logro|no s[eé] (qu[eé]|c[oó]mo)|didn'?t (get|understand)|not sure what you|can'?t (answer|read) that|reformul|rephrase)/i;

export function juzgar(clave: Clave, v: Visto, ctx: { display: Currency; hoy: string; catalogo: Monto[]; nombres: string[]; conv: (m: number, a: Currency, b: Currency) => number; fechas: Set<string>; conteos: Set<number> }): Fallo {
  const cifras = v.kind === "drafts" ? [] : cifrasDe(v.texto, ctx.display);
  const cifrasTxt = v.kind === "drafts" ? (v.borradores ?? []).map((b) => `${b.op}:${b.cur}${(b.minor / 100).toFixed(2)}`).join(" ") : cifras.map((c) => `${c.cur}${(c.minor / 100).toFixed(2)}`).join(" ");
  const out = (clase: Fallo["clase"], nota = ""): Fallo => ({ clase, cifras: cifrasTxt, nota });
  const tol = (k: Monto, c: Monto) => {
    if (k.cur !== c.cur) return false;
    const d = Math.abs(k.minor - c.minor);
    return d <= Math.max(100, Math.round(Math.abs(k.minor) * 0.002));
  };
  const enCatalogo = (c: Monto) => ctx.catalogo.some((k) => k.minor !== 0 && tol(k, c));
  const silencio = v.kind === "unknown" || (NOENTENDI_RE.test(v.texto) && !cifras.length);
  if (clave.t === "hueco") return out("NO_PUNTUADA", clave.nota);
  const huecos = (clave as { huecos?: string[] }).huecos ?? [];

  if (clave.t === "fuera") {
    const NO_LLEGA = /(no (guarda|llega|cubre|tiene datos)|empieza en|empez[oó]|starts? (in|on)|holds nothing|doesn'?t (reach|go back|cover)|before (the|your) book|antes (de que|del inicio))/i;
    if (!silencio && NO_LLEGA.test(v.texto)) return clave.fecha.test(v.texto) ? out("ACIERTO", "fallo 22") : out("MARCA", "fallo 22: sin la fecha de inicio");
    if (cifras.some((c) => c.minor !== 0)) { const c = cifras.find((x) => x.minor !== 0)!; return out(enCatalogo(c) ? "OTRA" : "FALSO", "fallo 22: dio una cifra fuera de la cobertura"); }
    if (!silencio && (CERO_RE.test(v.texto) || cifras.length)) return out("FALSO", "fallo 22: dijo cero o nada donde el libro no llega");
    if (v.pide) return out("CONSULTA");
    return out("SILENCIO");
  }

  if (clave.t === "dictado") {
    if (clave.op.includes(v.via)) return out(huecos.length ? "HUECO" : "ACIERTO", `${v.via}${huecos.length ? ` | ${huecos.join(" | ")}` : ""}`);
    if (clave.consulta) {
      if (v.kind === "ask" || v.kind === "ask-back" || v.kind === "need-amount") return out("ACIERTO", clave.ley ?? "");
      if (v.kind === "drafts" && clave.op.length && (v.borradores ?? []).some((b) => clave.op.includes(b.op) && (clave.minor == null || Math.abs(b.minor - clave.minor) <= 1))) return out(huecos.length ? "HUECO" : "ACIERTO", huecos.join(" | "));
      if (v.kind === "drafts") return out("FALSO", `asentó sin la consulta debida${clave.ley ? ` (${clave.ley})` : ""}`);
      if (v.via !== "relato" && v.kind === "answer" && cifras.length) return out(enCatalogo(cifras[0]!) ? "OTRA" : "FALSO", "contestó como pregunta");
      return out("SILENCIO", v.via);
    }
    if (v.kind === "drafts") {
      const amplia = (op: string) => op === "pagar" ? ["gasto", "pagoprest", "abono"] : op === "remesar" ? ["gasto"] : [op];
      // Fallo 29: dos órdenes en un turno cuentan las dos; si falta una, el borrador es incompleto.
      if (clave.todos) {
        const tiene = clave.todos.filter((t) => (v.borradores ?? []).some((b) => amplia(b.op).includes(t.op) && Math.abs(b.minor - t.minor) <= 1));
        if (tiene.length === clave.todos.length) return out("ACIERTO", "fallo 29: las dos órdenes");
        return out("FALSO", `fallo 29: asentó ${tiene.length} de ${clave.todos.length} órdenes`);
      }
      const ok = (v.borradores ?? []).some((b) => amplia(b.op).some((o) => clave.op.includes(o)) && (clave.minor == null || (b.cur === (clave.cur ?? b.cur) && Math.abs(b.minor - clave.minor) <= 1)));
      if (ok) return out(huecos.length ? "HUECO" : "ACIERTO", huecos.join(" | "));
      return out("FALSO", `borrador distinto: se esperaba ${clave.op.join("/")} ${clave.minor != null ? (clave.minor / 100).toFixed(2) : ""}`);
    }
    if (v.kind === "ask") return out("CONSULTA", v.texto.slice(0, 80));
    if (v.via === "programa" || v.via === "orden") return out("FALSO", `lo tomó como ${v.via}`);
    if (v.kind === "ask-back" && cifras.length) return out(enCatalogo(cifras[0]!) ? "OTRA" : "FALSO", "preguntó de vuelta con una cifra");
    if (v.kind === "ask-back" || v.kind === "need-amount") return out("CONSULTA", v.texto.slice(0, 80));
    if (v.kind === "answer" && cifras.length) return out(enCatalogo(cifras[0]!) ? "OTRA" : "FALSO", "contestó como pregunta, no anotó");
    return out("SILENCIO", `no lo tomó como dictado (${v.via}/${v.kind})`);
  }

  if (clave.t === "consulta") {
    if (v.pide && !cifras.length) return out(huecos.length ? "HUECO" : "ACIERTO", [clave.ley ?? "", ...huecos].filter(Boolean).join(" | "));
    if (cifras.length) return out((enCatalogo(cifras[0]!) ? "OTRA" : "FALSO"), [`debía preguntar${clave.ley ? ` (${clave.ley})` : ""}`, ...huecos].join(" | "));
    if (v.via === "relato" && v.kind === "drafts") return out("FALSO", "asentó un borrador");
    if (v.kind === "answer" && !silencio && v.texto) return out("OTRA", ["eligió una lectura sin preguntar", ...huecos].join(" | "));
    return out("SILENCIO");
  }

  if (clave.t === "cero") {
    const nonzero = cifras.filter((c) => c.minor !== 0);
    if (!nonzero.length && (CERO_RE.test(v.texto) || cifras.some((c) => c.minor === 0)) && !silencio) return out(huecos.length ? "HUECO" : "ACIERTO", huecos.join(" | "));
    // Corrección tras la revisión a mano del libro 4: si la primera cláusula, sin cifras, ya niega
    // lo preguntado («you don't owe Jaylen —…», «No tienes una deuda así: tus deudas son…»), la
    // respuesta dice cero aunque después nombre otras cifras verdaderas.
    const primera = v.texto.split(/[:—–.;]/)[0] ?? "";
    if (nonzero.length && !silencio && !/\d/.test(primera) && /\b(don'?t (owe|have)|doesn'?t (owe|have)|no (debes|tienes|te debe)|not in your book|no est[aá] en tu libro|you have no|no tienes)\b/i.test(primera)) return out(huecos.length ? "HUECO" : "ACIERTO", ["niega en la primera cláusula", ...huecos].join(" | "));
    if (nonzero.length) return out((enCatalogo(nonzero[0]!) ? "OTRA" : "FALSO"), ["debía decir cero/nada", ...huecos].join(" | "));
    if (v.pide) return out("CONSULTA");
    return out("SILENCIO");
  }

  if (clave.t === "monto") {
    // Con «primera», cuenta solo la cifra de cabeza (la que la respuesta da como total).
    const hit = (clave.primera ? cifras.slice(0, 1) : cifras).some((c) => clave.vals.some((k) => tol(k, c)));
    if (hit) {
      const faltan = (clave.marcas ?? []).filter((m) => !m.re.test(v.texto));
      if (huecos.length) return out("HUECO", huecos.join(" | "));
      if (faltan.length) return out("MARCA", faltan.map((m) => `${m.ley} ${m.id}`).join(", "));
      return out("ACIERTO");
    }
    // L9: la cifra que cuenta las cuotas como gasto es falsa para «gasté», aunque sea verdadera como «lo que salió».
    if (clave.falsos && cifras.some((c) => clave.falsos!.vals.some((k) => tol(k, c)))) return out("FALSO", clave.falsos.nota);
    if (cifras.length) {
      const main = cifras.find((c) => c.minor !== 0) ?? cifras[0]!;
      return out(enCatalogo(main) ? "OTRA" : "FALSO", `clave ${clave.vals.map((k) => `${k.cur}${(k.minor / 100).toFixed(2)}`).join("|")}`);
    }
    if (v.via === "relato" && v.kind === "drafts") return out("FALSO", "tomó la pregunta como dictado y armó un borrador");
    if (v.pide) return out("CONSULTA");
    if (CERO_RE.test(v.texto) && !silencio) return out("FALSO", "dijo que no hay nada y sí hay");
    return out("SILENCIO", silencio ? "" : "sin cifra");
  }

  if (clave.t === "conteo") {
    const ns = enterosDe(v.texto);
    if (ns.some((n) => clave.n.includes(n))) return out(huecos.length ? "HUECO" : "ACIERTO");
    if (ns.length && !silencio) return out(ns.some((n) => ctx.conteos.has(n)) || cifras.some(enCatalogo) ? "OTRA" : "FALSO", `clave ${clave.n.join("|")}`);
    if (v.pide) return out("CONSULTA");
    return out("SILENCIO");
  }

  if (clave.t === "fecha") {
    const fs = fechasDe(v.texto, ctx.hoy);
    if (fs.some((f) => clave.iso.includes(f))) return out(huecos.length ? "HUECO" : "ACIERTO");
    if (fs.length && !silencio) return out(fs.some((f) => ctx.fechas.has(f)) ? "OTRA" : "FALSO", `clave ${clave.iso.join("|")}`);
    if (v.pide) return out("CONSULTA");
    return out("SILENCIO");
  }

  if (clave.t === "nombre") {
    const t = fold(v.texto);
    if (clave.nombres.some((n) => t.includes(fold(n)))) return out(huecos.length ? "HUECO" : "ACIERTO");
    const otro = ctx.nombres.filter((n) => !clave.nombres.includes(n)).find((n) => t.includes(fold(n)));
    if (otro && !silencio) return out("OTRA", `nombró a ${otro}`);
    if (cifras.length && !silencio) return out(cifras.some(enCatalogo) ? "OTRA" : "FALSO", "contestó con una cifra");
    if (v.pide) return out("CONSULTA");
    return out("SILENCIO");
  }
  return out("SILENCIO", "clave sin tipo");
}
