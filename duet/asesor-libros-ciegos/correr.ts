/* EL CORREDOR DE LOS LIBROS CIEGOS (2026-12-24). Llama al Asesor desde el
 * código fuente, por el mismo orden de puertas que la caja (ask-box.tsx de
 * la versión medida): entrega → relato → programa → orden → crear → libreta
 * → seguimiento §20 → cascada → borrador desnudo → acuse → orden de reserva.
 * Cada hilo arranca con la caja limpia; dentro del hilo viajan el marco
 * §20, el convo, la libreta y la pregunta pendiente del relato. El libro no
 * se toca: los borradores de un dictado se juzgan sin asentarse.
 * Uso (desde la raíz del árbol): node --import ./tools/ts-hook.mjs --experimental-strip-types duet/asesor-libros-ciegos/correr.ts libro3 */
import { writeFileSync, mkdirSync } from "node:fs";
import { makeNamer } from "@/lib/faro/defaults";
import { answerBankQuestion, answerFollowUp, classifyBankQuestion, convoAfterFollowUp, convoTurnoMuerto, type AskFrame, type BankResult, type ConvoFrame } from "@/lib/faro/ask2";
import { alPreguntar, aplicarTurno, sesionVacia, type SesionHilo } from "@/lib/faro/libreta";
import { parsePrograma, parseRelato, parseRelatoRespuesta, type RelatoResult } from "@/lib/faro/relato";
import { parseOrden } from "@/lib/faro/orden";
import { acuseSolo } from "@/lib/faro/acuse";
import { analizarEntrega } from "@/lib/faro/expediente/mapa-entrega";
import { askPatternsOf } from "@/lib/faro/asklearn";
import { uid } from "@/lib/faro/money";
import { construir, type Libro } from "./lib/hechos.ts";
import { oraculo, type Monto } from "./lib/oraculo.ts";
import { juzgar, type Visto } from "./lib/juez.ts";
import type { Perfil } from "./lib/perfil.ts";
import type { LedgerState } from "@/lib/faro/types";

const quien = process.argv[2] ?? "libro3";
const dir = new URL(`./${quien}/`, import.meta.url);
const { LIBRO } = await import(new URL("./libro.ts", dir).href) as { LIBRO: Libro };
const { PERFILES } = await import(new URL("./perfiles/index.ts", dir).href) as { PERFILES: Perfil[] };
const soloPerfil = process.argv[3];

const state: LedgerState = construir(LIBRO);
const O = oraculo(LIBRO);
const lang = LIBRO.lang;
const names = makeNamer(state.structure, lang);
const key = LIBRO.hoy.slice(0, 7);
const today = LIBRO.hoy;
const ctx = () => ({ ledger: state, lang, today, display: state.settings.display, makeId: uid, now: new Date().toISOString() });
const patterns = askPatternsOf(state);
const relOp = (d: { op: string; loanId?: string; lentId?: string; debtSide?: string }) => d.loanId ? "pagoprest" : d.lentId ? "cobro" : d.op === "prestamo" ? (d.debtSide === "debo" ? "meprestan" : "presto") : d.op;

// — El catálogo de cifras verdaderas del libro (para separar OTRA de FALSO) —
function catalogo(): Monto[] {
  const out: Monto[] = [];
  const meses = [...new Set(LIBRO.hechos.map((h) => h.d.slice(0, 7)))].sort();
  const ventanas: { meses?: string[]; mes?: string }[] = [{}, ...meses.map((mes) => ({ mes })), ...[2, 3, 4, 5, 6].map((n) => ({ meses: O.ultimos(n) }))];
  const dims: Record<string, unknown>[] = [{}];
  for (const h of LIBRO.hechos) {
    if (h.cat) { dims.push({ cat: h.cat }, { cat: h.cat.split("/")[0] }); }
    dims.push({ conc: h.c });
    if (h.fuente) dims.push({ fuente: h.fuente });
    if (h.tarjeta) dims.push({ tarjeta: h.tarjeta });
    if (h.cuenta) dims.push({ cuenta: h.cuenta });
    if (h.persona) dims.push({ persona: h.persona });
    if (h.prestamo) dims.push({ prestamo: h.prestamo });
  }
  dims.push({ sincat: true }, { cur: "USD" }, { cur: "NIO" }, { tarjeta: true });
  const seen = new Set<string>();
  const uniq = dims.filter((d) => { const k = JSON.stringify(d); if (seen.has(k)) return false; seen.add(k); return true; });
  const opsSets: string[][] = [["gasto"], ["ingreso"], ["mover"], ["abono"], ["pagoprest"], ["cobro"], ...(process.env.SIN_CUOTAS ? [] : [["gasto", "pagoprest"]]), ["ingreso", "cobro"], ["meprestan"], ["presto"]];
  for (const ops of opsSets) for (const w of ventanas) for (const d of uniq) {
    const hs = O.sel(ops as never, { ...w, ...d } as never);
    if (!hs.length) continue;
    out.push(...O.suma(hs));
    const n = w.meses?.length ?? (w.mes ? 1 : meses.length);
    if (n > 1) for (const v of O.suma(hs)) out.push({ minor: Math.round(v.minor / n), cur: v.cur });
  }
  for (const h of LIBRO.hechos) out.push(...O.suma([h]));
  for (const mes of meses) {
    const i = O.suma(O.sel(["ingreso"], { mes }))[0]!.minor, g = O.suma(O.sel(["gasto"], { mes }))[0]!.minor;
    out.push({ minor: i - g, cur: LIBRO.display });
  }
  for (const b of LIBRO.bolsillos) out.push({ minor: O.bolsillo(b.sub), cur: LIBRO.display });
  const prestamos = [...new Set(LIBRO.hechos.filter((h) => h.op === "meprestan").map((h) => h.prestamo!))];
  const prestados = [...new Set(LIBRO.hechos.filter((h) => h.op === "presto").map((h) => h.prestamo!))];
  let deuda = 0; for (const p of prestamos) { const v = O.debePrestamo(p); deuda += v; out.push({ minor: v, cur: LIBRO.display }); }
  let tarj = 0; for (const t of LIBRO.tarjetas) { const v = O.tarjeta(t.id); tarj += v; out.push({ minor: v, cur: t.cur }); }
  out.push({ minor: deuda, cur: LIBRO.display }, { minor: deuda + tarj, cur: LIBRO.display });
  let deben = 0; for (const p of prestados) { const v = O.meDeben(p); deben += v; out.push({ minor: v, cur: LIBRO.display }); }
  const ahorro = LIBRO.bolsillos.reduce((a, b) => a + O.bolsillo(b.sub), 0);
  out.push({ minor: ahorro, cur: LIBRO.display }, { minor: ahorro + deben, cur: LIBRO.display });
  // las mismas cifras en la otra moneda, por la tasa del libro
  const other = LIBRO.display === "NIO" ? "USD" : "NIO";
  for (const m of [...out]) if (m.cur === LIBRO.display) out.push({ minor: O.conv(m.minor, m.cur, other), cur: other });
  return out;
}
const CAT = catalogo();
const FECHAS = new Set(LIBRO.hechos.map((h) => h.d));
const CONTEOS = (() => {
  const out = new Set<number>();
  const meses = [...new Set(LIBRO.hechos.map((h) => h.d.slice(0, 7)))];
  const dims: Record<string, unknown>[] = [{}, { sincat: true }, { tarjeta: true }, { cur: "USD" }];
  for (const h of LIBRO.hechos) { dims.push({ conc: h.c }); if (h.cat) dims.push({ cat: h.cat }, { cat: h.cat.split("/")[0] }); if (h.fuente) dims.push({ fuente: h.fuente }); if (h.prestamo) dims.push({ prestamo: h.prestamo }); }
  for (const ops of [["gasto"], ["ingreso"], ["mover"], ["abono"], ["pagoprest"], ["cobro"], ["gasto", "pagoprest"]]) for (const w of [{}, ...meses.map((mes) => ({ mes })), { meses: O.ultimos(3) }]) for (const d of dims) out.add(O.sel(ops as never, { ...w, ...d } as never).length);
  out.add(LIBRO.tarjetas.length); out.add(LIBRO.cuentas.length); out.add(LIBRO.personas.length); out.add(LIBRO.bolsillos.length); out.add(meses.length);
  out.add(new Set(LIBRO.hechos.filter((h) => h.op === "meprestan").map((h) => h.prestamo)).size);
  out.delete(0); // un cero no es «otro conteo verdadero»: si la clave no es cero, decir cero es falso
  return out;
})();
const NOMBRES = [...LIBRO.personas.map((p) => p.nombre), ...(LIBRO.remesaPersonas ?? []).map((p) => p.nombre), ...LIBRO.cuentas.map((c) => c.nombre), ...LIBRO.tarjetas.map((t) => t.nombre), ...new Set(LIBRO.hechos.map((h) => h.c))];

type Caja = { frame: AskFrame | null; convo: ConvoFrame | null; hilo: SesionHilo; relato: RelatoResult | null; relatoRaw: string };
const nueva = (): Caja => ({ frame: null, convo: null, hilo: sesionVacia(), relato: null, relatoRaw: "" });
const CANCEL = /^(olv[ií]dalo|cancel|cancela|d[eé]jalo|forget it|cancel it|stop)$/i;

function verRelato(rr: RelatoResult, via: string): Visto {
  if (rr.kind === "drafts") return { via, kind: "drafts", texto: rr.echo, pide: false, borradores: rr.drafts.map((d) => ({ op: relOp(d as never), minor: d.amountMinor, cur: d.currency })) };
  if (rr.kind === "ask") return { via, kind: "ask", texto: rr.question, pide: true };
  return { via, kind: "unknown", texto: "", pide: false };
}
function verBanco(r: BankResult, via: string): Visto {
  if (r.kind === "answer") return { via, kind: "answer", texto: r.verdict, pide: /\?\s*$/.test(r.verdict.trim()) || !!r.proposal };
  if (r.kind === "ask-back") return { via, kind: "ask-back", texto: r.verdict, pide: true };
  if (r.kind === "need-amount") return { via, kind: "need-amount", texto: "", pide: true };
  return { via, kind: "unknown", texto: "", pide: false };
}

function turno(caja: Caja, raw: string): Visto {
  const clean = raw.trim();
  if (caja.relato?.kind === "ask" && ["concepto", "monto", "accion", "origen", "destino"].includes(caja.relato.missing)) {
    const esPregunta = classifyBankQuestion(clean).isQuestion;
    const solo = parseRelato(state, key, lang, names, clean, today);
    if (!esPregunta && solo.kind === "unknown" && !CANCEL.test(clean)) {
      const rr = parseRelatoRespuesta(state, key, lang, names, caja.relatoRaw, caja.relato.missing as never, clean, today);
      if (rr.kind !== "unknown") { caja.relato = rr; return verRelato(rr, "relato-cont"); }
    }
  }
  caja.relato = null;
  const ent = analizarEntrega(clean);
  if (ent.salida === "bloqueado" || ent.salida === "tarjeta" || (ent.salida === "preguntar" && ent.puntaje.entrega >= 4)) { caja.frame = null; caja.convo = null; return { via: "expediente", kind: ent.salida, texto: "", pide: ent.salida !== "bloqueado" }; }
  let desnudo: RelatoResult | null = null, accion: RelatoResult | null = null;
  const cls = classifyBankQuestion(clean);
  if (!cls.isQuestion) {
    const rr = parseRelato(state, key, lang, names, clean, today);
    if (rr.kind !== "unknown") {
      if (rr.kind === "drafts" && rr.bareOnly) desnudo = rr;
      else if (rr.kind === "ask" && rr.bareAsk) accion = rr;
      else { caja.relato = rr; caja.relatoRaw = clean; caja.frame = null; caja.convo = null; return verRelato(rr, "relato"); }
    }
    if (!desnudo && !accion) {
      const pr = parsePrograma(state, key, lang, names, clean, today);
      if (pr.kind !== "unknown") { caja.frame = null; caja.convo = null; return { via: "programa", kind: pr.kind, texto: pr.kind === "schedules" ? pr.echo : pr.question, pide: pr.kind === "ask" }; }
      const orr = parseOrden(state, key, lang, names, clean, today);
      if (orr.kind !== "unknown") { caja.frame = null; caja.convo = null; return { via: "orden", kind: orr.kind, texto: orr.kind === "order" ? orr.echo : orr.kind === "ask" ? orr.question : orr.kind === "found" ? orr.text : orr.text, pide: orr.kind === "ask" }; }
      const cm = clean.match(/^(?:crea|crear|create)\s+(?:una?\s+|la\s+|the\s+)?(?:categor[ií]a|subcategor[ií]a|category|subcategory)?\s*(?:llamada\s+|named\s+|called\s+)?["«"]?(.+?)["»"]?$/i);
      if (cm && cm[1]?.trim() && !/\d/.test(cm[1])) { caja.frame = null; caja.convo = null; return { via: "crear", kind: "crear", texto: cm[1], pide: true }; }
    }
  }
  caja.hilo = alPreguntar(caja.hilo, new Date().toISOString());
  const fu = answerFollowUp(state, key, lang, names, clean, ctx() as never, today, caja.frame, undefined, patterns);
  const r = fu ?? answerBankQuestion(state, key, lang, names, clean, ctx() as never, today, undefined, undefined, patterns, caja.convo, caja.frame, { advisorName: null, greetPending: false, callIndex: 0, cierreCordial: false }, caja.hilo);
  caja.hilo = aplicarTurno(caja.hilo, clean, new Date().toISOString(), { respondido: r.kind === "answer" });
  if (desnudo && r.kind === "unknown") { caja.relato = desnudo; caja.relatoRaw = clean; caja.frame = null; caja.convo = null; return verRelato(desnudo, "relato"); }
  if (accion && r.kind === "unknown") { caja.relato = accion; caja.relatoRaw = clean; caja.frame = null; caja.convo = null; return verRelato(accion, "relato"); }
  if (r.kind === "unknown") {
    if (acuseSolo(clean)) return { via: "acuse", kind: "acuse", texto: "", pide: false };
    const orr = parseOrden(state, key, lang, names, clean, today);
    if (orr.kind !== "unknown") return { via: "orden", kind: orr.kind, texto: orr.kind === "order" ? orr.echo : orr.kind === "ask" ? orr.question : orr.text, pide: orr.kind === "ask" };
    const muerto = convoTurnoMuerto(clean);
    if (muerto) { caja.frame = null; caja.convo = muerto; }
    return verBanco(r, "cascada");
  }
  caja.frame = r.frame ?? null;
  caja.convo = fu ? convoAfterFollowUp(state, key, names, caja.convo, clean, today, r) : (r.convo ?? null);
  // EL BORRADOR DE LA LIBRETA (1.3.1044): el dictado que la cascada oye abre su borrador y
  // pide el sí («¿Lo asiento?»). Ese turno es un dictado: se juzga por el borrador.
  const b = caja.hilo.borrador;
  if (b && r.kind === "answer" && /(¿lo asiento\?|shall i (log|record|save) it|lo anoto\?)/i.test(r.verdict)) {
    const ops: Record<string, string[]> = { gastar: ["gasto"], pagar: ["pagar"], recibir: ["ingreso"], vender: ["ingreso"], remesar: ["remesar"], prestar: b.devolucion ? ["cobro", "pagoprest"] : ["presto", "meprestan"], otro: ["otro"] };
    const val = b.monto?.valor;
    return { via: "libreta", kind: "drafts", texto: r.verdict, pide: false, borradores: (ops[b.operacion] ?? [b.operacion]).map((op) => ({ op, minor: val == null ? -1 : Math.round(val * 100), cur: b.moneda })) };
  }
  return verBanco(r, fu ? "seguimiento" : "cascada");
}

// — La corrida —
const filas: string[][] = [["libro", "perfil", "hilo", "turno", "clase_ontologia", "pregunta", "clave", "via", "kind", "respuesta", "cifras", "fallo", "nota"]];
const claveTxt = (k: import("./lib/oraculo.ts").Clave) => {
  switch (k.t) {
    case "monto": return `monto ${k.vals.map((v) => `${v.cur}${(v.minor / 100).toFixed(2)}`).join("|")}${k.marcas?.length ? ` +${k.marcas.map((m) => m.id).join("+")}` : ""}${k.huecos?.length ? ` [${k.huecos.join("; ")}]` : ""}`;
    case "dictado": return k.consulta ? `dictado→consulta${k.ley ? ` ${k.ley}` : ""}` : `dictado ${k.op.join("/")} ${k.minor != null ? `${k.cur ?? ""}${(k.minor / 100).toFixed(2)}` : ""}${k.huecos?.length ? ` [${k.huecos.join("; ")}]` : ""}`;
    case "conteo": return `conteo ${k.n.join("|")}`;
    case "fecha": return `fecha ${k.iso.join("|")}`;
    case "nombre": return `nombre ${k.nombres.join("|")}`;
    case "consulta": return `consulta${k.ley ? ` ${k.ley}` : ""}${k.huecos?.length ? ` [${k.huecos.join("; ")}]` : ""}`;
    case "cero": return `cero${k.huecos?.length ? ` [${k.huecos.join("; ")}]` : ""}`;
    case "hueco": return `hueco: ${k.nota}`;
  }
};
const cuenta: Record<string, Record<string, number>> = {};
const t0 = Date.now();
for (const p of PERFILES) {
  if (soloPerfil && p.id !== soloPerfil) continue;
  cuenta[p.id] = {};
  p.hilos.forEach((hilo, hi) => {
    const caja = nueva();
    hilo.forEach(([texto, clave, clase], ti) => {
      let v: Visto;
      try { v = turno(caja, texto); } catch (e) { v = { via: "error", kind: "error", texto: String((e as Error).message).slice(0, 200), pide: false }; }
      const f = juzgar(clave, v, { display: LIBRO.display, hoy: LIBRO.hoy, catalogo: CAT, nombres: NOMBRES, conv: O.conv, fechas: FECHAS, conteos: CONTEOS });
      // DUDA DE PLANTA declarada: las compras con tarjeta llevan sourceId = id de la tarjeta
      // guardada, no una cuenta de tipo tarjeta del importador. Si el Asesor contesta que el
      // libro no anota el medio de pago, no puedo afirmar que la app escriba esa atadura como
      // yo la planté: la fila sale de FALSO y se cuenta aparte.
      if (f.clase === "FALSO" && /no anota el medio de pago|doesn'?t (record|track) (the )?payment method/i.test(v.texto)) { f.clase = "DUDOSA" as never; f.nota = "duda de planta: atadura compra→tarjeta"; }
      // CORRECCIONES DEL JUEZ tras la revisión a mano del libro 4 (declaradas en su reporte):
      // aciertos por coincidencia, donde la cifra cuadra pero la respuesta contesta otra cosa.
      const ct = claveTxt(clave);
      if ((f.clase === "ACIERTO" || f.clase === "HUECO") && /\b(make|made|earn|income|payout|tips|gan[oóé]|cobr|ingres)/i.test(texto) && /\byou spent\b/i.test(v.texto)) { f.clase = "OTRA" as never; f.nota = "coincidencia: leyó gasto en una pregunta de ingreso"; }
      if ((f.clase === "ACIERTO" || f.clase === "HUECO") && /promedio|average|per month/i.test(texto) && /this month|este mes/i.test(v.texto) && !/average|promedio|a month|al mes/i.test(v.texto)) { f.clase = "OTRA" as never; f.nota = "coincidencia: dio el mes en curso, no un promedio"; }
      if (f.clase === "ACIERTO" && /L6/.test(ct) && /loan to |préstamo a /i.test(v.texto)) { f.clase = "FALSO" as never; f.nota = "inventa persona y dirección (préstamo dado)"; }
      // CONVENCIÓN 1 de la casa (17:20, ampliada a cualquier cifra a las 17:35): estrechar la pregunta
      // en silencio («este mes» ante una pregunta sin periodo) es respuesta a otra pregunta, contada en
      // su clase con su nombre propio. Con cifra distinta de cero y verdadera para el mes, el juez ya la
      // cuenta OTRA por el catálogo; aquí solo queda el cero, que el catálogo no lleva. Una cifra que no
      // es cierta ni para el mes sigue falsa.
      const PERIODO = /\b(this|last|next|past) (\d+ |two |three |few )?(months?|years?|weeks?)|\b(este|el) (mes|año|semana)|[uú]ltimos? (\d+ |dos |tres )?(meses|mes|semanas)|mes pasado|año pasado|semana pasada|\b(today|hoy|yesterday|ayer|tonight|so far|hasta hoy|right now|ahora|since|desde|ago|hace|q[1-4]|quarter|trimestre|week|semana|year|año)\b|\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b|\b(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre)\b|\b\d{1,2}(st|nd|rd|th)?\b/i;
      const CERO_MES = /((en|in) este mes|in this month|this month)[^.;]{0,40}(C?\$0(\.00)?\b)|C?\$0(\.00)? came in this month/i;
      const AHORRO = /took out of savings|sacaste de ahorros/i; // el defecto ahí es de concepto (L1), no de periodo
      if (f.clase === "FALSO" && CERO_MES.test(v.texto) && !AHORRO.test(v.texto) && !PERIODO.test(texto)) { f.clase = "OTRA" as never; f.nota = "convención 1: $0 de este mes ante pregunta sin periodo"; }
      cuenta[p.id]![f.clase] = (cuenta[p.id]![f.clase] ?? 0) + 1;
      filas.push([quien, p.id, String(hi + 1), String(ti + 1), clase, texto, claveTxt(clave), v.via, v.kind, v.texto.replace(/\s+/g, " "), f.cifras, f.clase, f.nota]);
    });
  });
}
const csv = filas.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n") + "\n";
const out = new URL(`./resultados/`, import.meta.url);
mkdirSync(out, { recursive: true });
writeFileSync(new URL(`${quien}${soloPerfil ? `-${soloPerfil}` : ""}.csv`, out), csv);
const tot: Record<string, number> = {};
for (const c of Object.values(cuenta)) for (const [k, n] of Object.entries(c)) tot[k] = (tot[k] ?? 0) + n;
console.log(JSON.stringify({ libro: quien, preguntas: filas.length - 1, total: tot, porPerfil: cuenta, segundos: Math.round((Date.now() - t0) / 1000) }, null, 1));
