// El corredor: reproduce el camino de ask() de la caja (src/components/faro/ask-box.tsx, 1.3.1045)
// sin pantalla. Caja negra: solo llama a las entradas públicas del motor.
import { answerBankQuestion, answerFollowUp, classifyBankQuestion, convoAfterFollowUp, convoTurnoMuerto } from "@/lib/faro/ask2.ts";
import { alPreguntar, aplicarTurno, sesionVacia } from "@/lib/faro/libreta.ts";
import { parsePrograma, parseRelato, parseRelatoRespuesta } from "@/lib/faro/relato.ts";
import { parseOrden, parseOrdenRespuesta } from "@/lib/faro/orden.ts";
import { crearInicio } from "@/lib/faro/crear.ts";
import { acuseLine, acuseSolo } from "@/lib/faro/acuse.ts";
import { askPatternsOf } from "@/lib/faro/asklearn.ts";
import { makeNamer } from "@/lib/faro/defaults.ts";
import { settleRelatoDrafts } from "@/lib/faro/relato-settle.ts";
import { cabezaOidoCargar } from "@/lib/faro/cabeza-oido.ts";
import { cabezaFormaCargar } from "@/lib/faro/cabeza-forma.ts";
import { cabezaFamiliaSegundaCargar } from "@/lib/faro/cabeza-familia-segunda.ts";
import { cabezaCiudadanoCargar } from "@/lib/faro/cabeza-ciudadano.ts";
import { readFileSync } from "node:fs";

export function instalarCabezas() {
  const raiz = process.env.FARO_RAIZ ?? new URL("../../../", import.meta.url).pathname;
  const p = (c: string) => JSON.parse(readFileSync(`${raiz.replace(/\/?$/, "/")}public/${c}/pesos.json`, "utf8"));
  cabezaOidoCargar(p("cabeza-oido"));
  cabezaFormaCargar(p("cabeza-forma"));
  cabezaFamiliaSegundaCargar(p("cabeza-familia-segunda"));
  cabezaCiudadanoCargar(p("cabeza-ciudadano"));
}

const CANCEL = /^(olv[ií]dalo|cancel|cancela|d[eé]jalo|forget it|cancel it|stop)$/i;

export type Salida = { via: string; texto: string; drafts?: any[]; kind?: string; family?: string };

export class Caja {
  frame: any = null; convo: any = null; hilo: any = sesionVacia();
  relato: any = null; relatoRaw = ""; programa: any = null; programaRaw = ""; orden: any = null; ordenRaw = "";
  reloj: number;
  ledger: any; lang: "es" | "en"; today: string;
  constructor(ledger: any, lang: "es" | "en", today: string, inicioIso: string) { this.ledger = ledger; this.lang = lang; this.today = today; this.reloj = Date.parse(inicioIso); }
  get key() { return this.today.slice(0, 7); }
  nuevaSesion() { this.reloj += 3 * 3600_000; this.frame = null; this.convo = null; this.relato = null; this.programa = null; this.orden = null; }
  /** El toque «Asentarlo» sobre un relato presentado. */
  asentar(): boolean {
    if (this.relato?.kind !== "drafts") return false;
    this.ledger = settleRelatoDrafts(this.ledger, this.relato.drafts, this.lang);
    this.relato = null; return true;
  }
  turno(q: string): Salida {
    this.reloj += 60_000;
    const now = new Date(this.reloj).toISOString();
    const clean = q.trim(); const L = this.ledger; const lang = this.lang; const key = this.key; const today = this.today;
    const names = makeNamer(L.structure, lang);
    const ctx = { ledger: L, lang, today, display: L.settings.display, makeId: () => "q" + Math.random().toString(36).slice(2, 8), now } as any;
    const rel = (rr: any, raw: string): Salida => { this.relato = rr; this.relatoRaw = raw; this.frame = null; this.convo = null; return { via: "relato", kind: rr.kind, texto: rr.kind === "drafts" ? rr.echo : rr.question, drafts: rr.kind === "drafts" ? rr.drafts : undefined }; };
    // continuaciones
    if (this.relato?.kind === "ask" && ["concepto", "monto", "accion", "origen", "destino"].includes(this.relato.missing)) {
      const esP = classifyBankQuestion(clean).isQuestion; const solo = parseRelato(L, key, lang, names, clean, today);
      if (!esP && solo.kind === "unknown" && !CANCEL.test(clean)) {
        const rr = parseRelatoRespuesta(L, key, lang, names, this.relatoRaw, this.relato.missing, clean, today);
        if (rr.kind !== "unknown") { this.relato = rr; return { via: "relato-respuesta", kind: rr.kind, texto: rr.kind === "drafts" ? rr.echo : (rr as any).question, drafts: rr.kind === "drafts" ? rr.drafts : undefined }; }
      }
    }
    if (this.programa?.kind === "ask") {
      const esP = classifyBankQuestion(clean).isQuestion; const solo = parsePrograma(L, key, lang, names, clean, today);
      if (!esP && (solo.kind === "unknown" || solo.kind === "ask") && !CANCEL.test(clean)) {
        const pr2 = parsePrograma(L, key, lang, names, `${this.programaRaw} ${clean}`, today);
        if (pr2.kind !== "unknown") { this.programa = pr2; this.programaRaw += " " + clean; return { via: "programa-respuesta", kind: pr2.kind, texto: pr2.kind === "schedules" ? pr2.echo : (pr2 as any).question, drafts: (pr2 as any).drafts }; }
      }
    }
    if (this.orden?.kind === "ask") {
      const esP = classifyBankQuestion(clean).isQuestion; const solo = parseOrden(L, key, lang, names, clean, today);
      if (!esP && solo.kind === "unknown" && !CANCEL.test(clean)) {
        const or2 = parseOrdenRespuesta(L, key, lang, names, this.ordenRaw, clean, today);
        if (or2.kind !== "unknown" && (or2.kind !== "ask" || or2.missing !== this.orden.missing)) {
          if (or2.kind === "ask") this.ordenRaw += " " + clean;
          this.orden = or2; return { via: "orden-respuesta", kind: or2.kind, texto: ordenTexto(or2) };
        }
      }
    }
    this.relato = null; this.programa = null; this.orden = null;
    let relDesnudo: any = null, relAccion: any = null;
    const cls = classifyBankQuestion(clean);
    if (!cls.isQuestion) {
      const rr = parseRelato(L, key, lang, names, clean, today);
      if (rr.kind !== "unknown") {
        if (rr.kind === "drafts" && rr.bareOnly) relDesnudo = rr;
        else if (rr.kind === "ask" && rr.bareAsk) relAccion = rr;
        else return rel(rr, clean);
      }
      const pr = (relDesnudo || relAccion) ? { kind: "unknown" } as any : parsePrograma(L, key, lang, names, clean, today);
      if (pr.kind !== "unknown") { this.programa = pr; this.programaRaw = clean; this.frame = null; this.convo = null; return { via: "programa", kind: pr.kind, texto: pr.kind === "schedules" ? pr.echo : pr.question, drafts: pr.drafts }; }
      if (!relDesnudo && !relAccion) {
        const orr = parseOrden(L, key, lang, names, clean, today);
        if (orr.kind !== "unknown") { this.orden = orr; this.ordenRaw = clean; this.frame = null; this.convo = null; return { via: "orden", kind: orr.kind, texto: ordenTexto(orr) }; }
        const cm = clean.match(/^(?:crea|crear|create)\s+(?:una?\s+|la\s+|the\s+)?(?:categor[ií]a|subcategor[ií]a|category|subcategory)?\s*(?:llamada\s+|named\s+|called\s+)?["«"]?(.+?)["»"]?$/i);
        const nombre = cm?.[1]?.trim() ?? "";
        if (cm && nombre && !/\d/.test(nombre)) { const st: any = crearInicio(L, lang, names, nombre); this.frame = null; this.convo = null; return { via: "crear", kind: st.kind, texto: st.question ?? st.text ?? JSON.stringify(st).slice(0, 300) }; }
      }
    }
    const patterns = askPatternsOf(L);
    this.hilo = alPreguntar(this.hilo, now);
    const fu = answerFollowUp(L, key, lang, names, clean, ctx, today, this.frame, "completo", patterns);
    const r: any = fu ?? answerBankQuestion(L, key, lang, names, clean, ctx, today, undefined, "completo", patterns, this.convo, this.frame, { greetPending: false, callIndex: 0, cierreCordial: false } as any, this.hilo);
    this.hilo = aplicarTurno(this.hilo, clean, now, { respondido: r.kind === "answer" });
    if (relDesnudo && r.kind === "unknown") return rel(relDesnudo, clean);
    if (relAccion && r.kind === "unknown") return rel(relAccion, clean);
    if (r.kind === "unknown") {
      const ac = acuseSolo(clean);
      if (ac) return { via: "acuse", kind: "acuse", texto: acuseLine(ac, lang, 0) ?? "" };
      const orr = parseOrden(L, key, lang, names, clean, today);
      if (orr.kind !== "unknown") { this.orden = orr; this.ordenRaw = clean; return { via: "orden-reserva", kind: orr.kind, texto: ordenTexto(orr) }; }
      const muerto = convoTurnoMuerto(clean);
      if (muerto) { this.frame = null; this.convo = muerto; }
      return { via: fu ? "seguimiento" : "cascada", kind: "unknown", texto: "" };
    }
    if (r.kind === "answer") {
      this.frame = r.frame ?? null;
      this.convo = fu ? convoAfterFollowUp(L, key, names, this.convo, clean, today, r) : (r.convo ?? null);
    }
    let texto = r.verdict ?? "";
    if (r.kind === "ask-back") texto = r.verdict + " [opciones: " + (r.options ?? []).map((o: any) => o.label).join(" | ") + "]";
    if (r.kind === "need-amount") texto = "[need-amount]";
    if (r.note) texto += " ‖ " + r.note;
    return { via: fu ? "seguimiento" : "cascada", kind: r.kind, family: r.family, texto };
  }
}
function ordenTexto(o: any): string {
  if (o.kind === "order") return o.echo; if (o.kind === "found") return o.text; if (o.kind === "ask") return o.question; if (o.kind === "note") return o.text; return "";
}
