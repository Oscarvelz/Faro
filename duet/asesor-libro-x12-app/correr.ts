/* EL CORREDOR DEL LIBRO ×12 · reproduce ask() de src/components/faro/ask-box.tsx (1.3.1059), sin pantalla.
 * Sesión fresca por turno (sin marco, sin hilo), salvo las cadenas, que comparten su sesión.
 * Modo Completo, todas las funciones encendidas, sin nombre de Asesor ni de persona.
 * Las cuatro cabezas llevan los pesos de public/ (idénticos a los publicados en main).
 * La mente ONNX (236 MB) NO corre: lo mudo queda mudo.
 * Uso: correr.ts <anillo> <parte> <partes> */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { makeNamer } from "@/lib/faro/defaults.ts";
import { answerBankQuestion, answerFollowUp, classifyBankQuestion, convoAfterFollowUp, convoTurnoMuerto } from "@/lib/faro/ask2.ts";
import { alPreguntar, aplicarTurno, sesionVacia } from "@/lib/faro/libreta.ts";
import { parsePrograma, parseRelato, parseRelatoRespuesta } from "@/lib/faro/relato.ts";
import { parseOrden, parseOrdenRespuesta, esRefinamientoOrden } from "@/lib/faro/orden.ts";
import { crearInicio, crearRespuesta } from "@/lib/faro/crear.ts";
import { acuseSolo } from "@/lib/faro/acuse.ts";
import { askPatternsOf } from "@/lib/faro/asklearn.ts";
import { analizarEntrega } from "@/lib/faro/expediente/mapa-entrega.ts";
import { cabezaOidoCargar } from "@/lib/faro/cabeza-oido.ts";
import { cabezaCiudadanoCargar } from "@/lib/faro/cabeza-ciudadano.ts";
import { cabezaFormaCargar } from "@/lib/faro/cabeza-forma.ts";
import { cabezaFamiliaSegundaCargar } from "@/lib/faro/cabeza-familia-segunda.ts";
import { PERFILES, HOY, libroDe } from "./perfiles.ts";

const AQUI = new URL("./", import.meta.url);
const pesos = (c: string) => JSON.parse(readFileSync(new URL(`../../public/${c}/pesos.json`, AQUI), "utf8"));
cabezaOidoCargar(pesos("cabeza-oido"));
cabezaCiudadanoCargar(pesos("cabeza-ciudadano"));
cabezaFormaCargar(pesos("cabeza-forma"));
cabezaFamiliaSegundaCargar(pesos("cabeza-familia-segunda"));

const KEY = HOY.slice(0, 7);
const CANCEL = /^(olv[ií]dalo|cancel|cancela|d[eé]jalo|forget it|cancel it|stop)$/i;
type Sal = { via: string; r?: any; x?: any };

export class Caja {
  frame: any = null; convo: any = null; hilo: any = sesionVacia();
  relato: any = null; relatoRaw = ""; programa: any = null; programaRaw = ""; orden: any = null; ordenRaw = ""; crear: any = null;
  reloj = Date.parse(`${HOY}T18:00:00.000Z`); n = 0;
  L: any; lang: "es" | "en"; names: any;
  constructor(L: any, lang: "es" | "en") { this.L = L; this.lang = lang; this.names = makeNamer(L.structure, lang); }
  turno(q: string): Sal {
    this.reloj += 60_000;
    const now = new Date(this.reloj).toISOString();
    const { L, lang, names } = this; const clean = q.trim();
    const ctx = { ledger: L, lang, today: HOY, display: L.settings.display, makeId: () => "id" + ++this.n, now } as any;
    const corta = () => { this.frame = null; this.convo = null; };
    if (this.crear?.propuesta) {
      if (CANCEL.test(clean)) { this.crear = null; return { via: "crear-soltado" }; }
      const step: any = crearRespuesta(L, lang, names, this.crear.propuesta, clean);
      this.crear = { propuesta: step.kind === "pregunta" ? step.propuesta : null };
      return { via: "crear", x: step };
    }
    if (this.relato?.kind === "ask" && ["concepto", "monto", "accion", "origen", "destino"].includes(this.relato.missing)) {
      const esP = classifyBankQuestion(clean).isQuestion; const solo = parseRelato(L, KEY, lang, names, clean, HOY);
      if (!esP && solo.kind === "unknown" && !CANCEL.test(clean)) {
        const rr: any = parseRelatoRespuesta(L, KEY, lang, names, this.relatoRaw, this.relato.missing, clean, HOY);
        if (rr.kind !== "unknown") { this.relato = rr; return { via: "relato-respuesta", x: rr }; }
      }
    }
    if (this.programa?.kind === "ask") {
      const esP = classifyBankQuestion(clean).isQuestion; const solo = parsePrograma(L, KEY, lang, names, clean, HOY);
      if (!esP && (solo.kind === "unknown" || solo.kind === "ask") && !CANCEL.test(clean)) {
        const p2: any = parsePrograma(L, KEY, lang, names, `${this.programaRaw} ${clean}`, HOY);
        if (p2.kind !== "unknown") { this.programa = p2; this.programaRaw += " " + clean; return { via: "programa-respuesta", x: p2 }; }
      }
    }
    if (this.orden?.kind === "ask" || (this.orden?.kind === "order" && esRefinamientoOrden(clean))) {
      const esP = classifyBankQuestion(clean).isQuestion; const solo = parseOrden(L, KEY, lang, names, clean, HOY);
      if (!esP && solo.kind === "unknown" && !CANCEL.test(clean)) {
        const o2: any = parseOrdenRespuesta(L, KEY, lang, names, this.ordenRaw, clean, HOY);
        if (o2.kind !== "unknown" && (o2.kind !== "ask" || (this.orden.kind === "ask" && o2.missing !== this.orden.missing))) {
          if (o2.kind === "ask") this.ordenRaw += " " + clean;
          this.orden = o2; return { via: "orden-respuesta", x: o2 };
        }
      }
    }
    this.relato = null; this.programa = null; this.orden = null; this.crear = null;
    const ent: any = analizarEntrega(clean);
    if (ent.salida === "bloqueado") { corta(); return { via: "exportacion-bloqueada" }; }
    if (ent.salida === "tarjeta") { corta(); return { via: "exportacion-tarjeta" }; }
    if (ent.salida === "preguntar" && ent.puntaje.entrega >= 4) { corta(); return { via: "exportacion-pregunta" }; }
    let desnudo: any = null, accion: any = null;
    const relata = (rr: any, via: string): Sal => { this.relato = rr; this.relatoRaw = clean; corta(); return { via, x: rr }; };
    if (!classifyBankQuestion(clean).isQuestion) {
      const rr: any = parseRelato(L, KEY, lang, names, clean, HOY);
      if (rr.kind !== "unknown") {
        if (rr.kind === "drafts" && rr.bareOnly) desnudo = rr;
        else if (rr.kind === "ask" && rr.bareAsk) accion = rr;
        else return relata(rr, "relato");
      }
      if (!desnudo && !accion) {
        const pr: any = parsePrograma(L, KEY, lang, names, clean, HOY);
        if (pr.kind !== "unknown") { this.programa = pr; this.programaRaw = clean; corta(); return { via: "programa", x: pr }; }
        const orr: any = parseOrden(L, KEY, lang, names, clean, HOY);
        if (orr.kind !== "unknown") { this.orden = orr; this.ordenRaw = clean; corta(); return { via: "orden", x: orr }; }
        const cm = clean.match(/^(?:crea|crear|create)\s+(?:una?\s+|la\s+|the\s+)?(?:categor[ií]a|subcategor[ií]a|category|subcategory)?\s*(?:llamada\s+|named\s+|called\s+)?["«"]?(.+?)["»"]?$/i);
        const nombre = cm?.[1]?.trim() ?? "";
        if (cm && nombre && !/\d/.test(nombre)) {
          const st: any = crearInicio(L, lang, names, nombre);
          this.crear = { propuesta: st.kind === "pregunta" ? st.propuesta : null }; corta(); return { via: "crear", x: st };
        }
      }
    }
    const patterns = askPatternsOf(L);
    this.hilo = alPreguntar(this.hilo, now);
    const fu: any = answerFollowUp(L, KEY, lang, names, clean, ctx, HOY, this.frame, "completo", patterns);
    const r: any = fu ?? answerBankQuestion(L, KEY, lang, names, clean, ctx, HOY, undefined, "completo", patterns, this.convo, this.frame, { advisorName: null, greetPending: false, callIndex: 0, cierreCordial: false } as any, this.hilo);
    this.hilo = aplicarTurno(this.hilo, clean, now, { respondido: r.kind === "answer" });
    if (r.kind === "unknown") {
      if (desnudo) return relata(desnudo, "relato-desnudo");
      if (accion) return relata(accion, "relato-accion");
      if (acuseSolo(clean)) return { via: "acuse" };
      const orr: any = parseOrden(L, KEY, lang, names, clean, HOY);
      if (orr.kind !== "unknown") { this.orden = orr; this.ordenRaw = clean; return { via: "orden-reserva", x: orr }; }
      const m = convoTurnoMuerto(clean);
      if (m) { this.frame = null; this.convo = m; }
      return { via: fu ? "seguimiento" : "cascada", r };
    }
    if (r.kind === "answer") {
      this.frame = r.frame ?? null;
      this.convo = fu ? convoAfterFollowUp(L, KEY, names, this.convo, clean, HOY, r) : (r.convo ?? null);
    }
    return { via: fu ? "seguimiento" : "cascada", r };
  }
}
const borr = (d: any) => ({ op: d.op, minor: d.amountMinor, cur: d.currency, con: d.concept, cat: d.categoryId || undefined, date: d.date, from: d.from?.label, to: d.to?.label, lado: d.debtSide, lentId: d.lentId, loanId: d.loanId, card: d.cardId });
export function plano(s: Sal) {
  const { r, x } = s;
  return { via: s.via, kind: r?.kind ?? x?.kind ?? null, fam: r?.family, v: r?.verdict ?? undefined, note: r?.note ?? undefined,
    piezas: r?.pieces?.length ? r.pieces.slice(0, 12).map((p: any) => [p.label, p.minor, p.currency]) : undefined,
    opts: r?.options?.map((o: any) => o.label), rdraft: r?.draft ? JSON.parse(JSON.stringify(r.draft)) : undefined,
    acts: r?.actions?.length ? r.actions.map((a: any) => a.kind ?? a.label ?? String(a)) : undefined,
    miss: x?.missing, q2: x?.question ?? x?.text, echo: x?.echo, drafts: x?.drafts?.map(borr) };
}

if (process.argv[2]) {
  const [anillo, parte, partes] = process.argv.slice(2).map(Number);
  const G = globalThis as any; G.__VOTOS = G.__VOTOS ?? {};
  const T = readFileSync(new URL("turnos.jsonl", AQUI), "utf8").trim().split("\n").map((l) => JSON.parse(l)).filter((t) => t.anillo === anillo);
  const out: string[] = []; const t0 = Date.now();
  PERFILES.forEach((p: any, i: number) => {
    if (i % partes !== parte) return;
    const L = libroDe(p); const antes = JSON.stringify(L); const cadenas = new Map<string, Caja>();
    for (const t of T) {
      if (t.perfil !== p.id) continue;
      let c: Caja;
      if (t.cadena) { c = cadenas.get(t.cadena) ?? new Caja(L, p.lang); cadenas.set(t.cadena, c); } else c = new Caja(L, p.lang);
      let s: any;
      try { s = plano(c.turno(t.q)); } catch (e: any) { s = { via: "error", kind: "error", v: String(e?.stack ?? e).slice(0, 300) }; }
      out.push(JSON.stringify({ id: t.id, ...s }));
    }
    if (JSON.stringify(L) !== antes) throw new Error("el libro mutó: " + p.id);
  });
  mkdirSync(new URL("corridas/", AQUI), { recursive: true });
  writeFileSync(new URL(`corridas/a${anillo}-${parte}.jsonl`, AQUI), out.join("\n") + "\n");
  writeFileSync(new URL(`corridas/votos-a${anillo}-${parte}.json`, AQUI), JSON.stringify(G.__VOTOS));
  console.log(`anillo ${anillo} parte ${parte}: ${out.length} turnos, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
