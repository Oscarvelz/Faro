// LA CAJA SIMULADA: el orden de turno de ask() en src/components/faro/ask-box.tsx
// (1.3.1044), reproducido como función pura para medir cadenas de turnos.
// Fuera de este arnés quedan: el diálogo de crear, el nombre del Asesor, el expediente
// de exportar, los atajos, el oído y las cabezas. Ver LEEME del libro de conversaciones.
import { answerBankQuestion, answerFollowUp, classifyBankQuestion, convoAfterFollowUp, convoTurnoMuerto, type AskFrame, type ConvoFrame } from "../../../src/lib/faro/ask2.ts";
import { alPreguntar, aplicarTurno, sesionVacia, type SesionHilo } from "../../../src/lib/faro/libreta.ts";
import { parsePrograma, parseRelato, parseRelatoRespuesta } from "../../../src/lib/faro/relato.ts";
import { esRefinamientoOrden, parseOrden, parseOrdenRespuesta } from "../../../src/lib/faro/orden.ts";
import { applyOrdenDraft } from "../../../src/lib/faro/orden-settle.ts";
import { settleProgramaDrafts } from "../../../src/lib/faro/programa-settle.ts";
import { settleRelatoDrafts } from "../../../src/lib/faro/relato-settle.ts";
import { acuseLine, acuseSolo } from "../../../src/lib/faro/acuse.ts";
import { makeNamer } from "../../../src/lib/faro/defaults.ts";
import type { LedgerState, Lang } from "../../../src/lib/faro/types.ts";

const CANCEL = /^(olv[ií]dalo|cancel|cancela|d[eé]jalo|forget it|cancel it|stop)$/i;
export type Salida = { via: "relato" | "relato-respuesta" | "programa" | "orden" | "orden-respuesta" | "cascada" | "seguimiento" | "acuse" | "nada"; kind: string; verdict: string; relato?: any; orden?: any; programa?: any };

export class Caja {
  ledger: LedgerState; lang: Lang; today: string; key: string;
  hilo: SesionHilo = sesionVacia(); convo: ConvoFrame | null = null; frame: AskFrame | null = null;
  relato: any = null; relatoRaw = ""; programa: any = null; programaRaw = ""; orden: any = null; ordenRaw = "";
  constructor(ledger: LedgerState, lang: Lang, today: string, key: string) { this.ledger = ledger; this.lang = lang; this.today = today; this.key = key; }
  private names() { return makeNamer(this.ledger.structure, this.lang); }
  private ctx(now: string) { return { ledger: this.ledger, lang: this.lang, today: this.today, display: this.ledger.settings.display ?? "USD", makeId: () => "q" + Math.random().toString(36).slice(2, 8), now } as any; }
  /** El toque de la persona sobre la tarjeta viva (asentar el relato, confirmar la orden o el programa). */
  tocar(): string | null {
    if (this.relato?.kind === "drafts") { this.ledger = settleRelatoDrafts(this.ledger, this.relato.drafts, this.lang); this.relato = null; return "relato"; }
    if (this.orden?.kind === "order") { this.ledger = applyOrdenDraft(this.ledger, this.orden.order); this.orden = null; return "orden"; }
    if (this.programa?.kind === "schedules") { this.ledger = settleProgramaDrafts(this.ledger, this.programa.drafts); this.programa = null; return "programa"; }
    return null;
  }
  turno(q: string, now: string): Salida {
    const clean = q.trim(); const L = this.ledger, lang = this.lang, key = this.key, today = this.today, names = this.names();
    if (this.relato?.kind === "ask" && ["concepto", "monto", "accion", "origen", "destino"].includes(this.relato.missing)) {
      const esPregunta = classifyBankQuestion(clean).isQuestion;
      const solo = parseRelato(L, key, lang, names, clean, today);
      if (!esPregunta && solo.kind === "unknown" && !CANCEL.test(clean)) {
        const rr: any = parseRelatoRespuesta(L, key, lang, names, this.relatoRaw, this.relato.missing, clean, today);
        if (rr.kind !== "unknown") { this.relato = rr; return { via: "relato-respuesta", kind: rr.kind, verdict: rr.kind === "ask" ? rr.question : rr.echo ?? "", relato: rr }; }
      }
    }
    if (this.programa?.kind === "ask") {
      const esPregunta = classifyBankQuestion(clean).isQuestion;
      const solo: any = parsePrograma(L, key, lang, names, clean, today);
      if (!esPregunta && (solo.kind === "unknown" || solo.kind === "ask") && !CANCEL.test(clean)) {
        const pr2: any = parsePrograma(L, key, lang, names, `${this.programaRaw} ${clean}`, today);
        if (pr2.kind !== "unknown") { this.programa = pr2; this.programaRaw = `${this.programaRaw} ${clean}`; return { via: "programa", kind: pr2.kind, verdict: pr2.question ?? pr2.echo ?? "", programa: pr2 }; }
      }
    }
    if (this.orden?.kind === "ask" || (this.orden?.kind === "order" && esRefinamientoOrden(clean))) {
      const esPregunta = classifyBankQuestion(clean).isQuestion;
      const solo = parseOrden(L, key, lang, names, clean, today);
      if (!esPregunta && solo.kind === "unknown" && !CANCEL.test(clean)) {
        const or2: any = parseOrdenRespuesta(L, key, lang, names, this.ordenRaw, clean, today);
        if (or2.kind !== "unknown" && (or2.kind !== "ask" || (this.orden.kind === "ask" && or2.missing !== this.orden.missing))) {
          if (or2.kind === "ask") this.ordenRaw = `${this.ordenRaw} ${clean}`;
          this.orden = or2; return { via: "orden-respuesta", kind: or2.kind, verdict: or2.echo ?? or2.question ?? or2.text ?? "", orden: or2 };
        }
      }
    }
    this.relato = null; this.programa = null; this.orden = null;
    let relatoDesnudo: any = null, relatoAccion: any = null;
    const cls = classifyBankQuestion(clean);
    if (!cls.isQuestion) {
      const rr: any = parseRelato(L, key, lang, names, clean, today);
      if (rr.kind !== "unknown") {
        if (rr.kind === "drafts" && rr.bareOnly) relatoDesnudo = rr;
        else if (rr.kind === "ask" && rr.bareAsk) relatoAccion = rr;
        else { this.relato = rr; this.relatoRaw = clean; this.frame = null; this.convo = null; return { via: "relato", kind: rr.kind, verdict: rr.kind === "ask" ? rr.question : rr.echo ?? "", relato: rr }; }
      }
      if (!relatoDesnudo && !relatoAccion) {
        const pr: any = parsePrograma(L, key, lang, names, clean, today);
        if (pr.kind !== "unknown") { this.programa = pr; this.programaRaw = clean; this.frame = null; this.convo = null; return { via: "programa", kind: pr.kind, verdict: pr.question ?? pr.echo ?? "", programa: pr }; }
      }
      if (!relatoDesnudo && !relatoAccion) {
        const orr: any = parseOrden(L, key, lang, names, clean, today);
        if (orr.kind !== "unknown") { this.orden = orr; this.ordenRaw = clean; this.frame = null; this.convo = null; return { via: "orden", kind: orr.kind, verdict: orr.echo ?? orr.question ?? orr.text ?? "", orden: orr }; }
      }
    }
    this.hilo = alPreguntar(this.hilo, now);
    const fu: any = answerFollowUp(L, key, lang, names, clean, this.ctx(now), today, this.frame, "completo", []);
    const r: any = fu ?? answerBankQuestion(L, key, lang, names, clean, this.ctx(now), today, undefined, "completo", [], this.convo, this.frame, { greetPending: false, callIndex: 0 } as any, this.hilo);
    this.hilo = aplicarTurno(this.hilo, clean, now, { respondido: r.kind === "answer" });
    if (relatoDesnudo && r.kind === "unknown") { this.relato = relatoDesnudo; this.relatoRaw = clean; this.frame = null; this.convo = null; return { via: "relato", kind: "drafts", verdict: relatoDesnudo.echo ?? "", relato: relatoDesnudo }; }
    if (relatoAccion && r.kind === "unknown") { this.relato = relatoAccion; this.relatoRaw = clean; this.frame = null; this.convo = null; return { via: "relato", kind: "ask", verdict: relatoAccion.question ?? "", relato: relatoAccion }; }
    if (r.kind === "unknown") {
      const ac = acuseSolo(clean);
      if (ac) return { via: "acuse", kind: "acuse", verdict: acuseLine(ac, lang, 0) ?? "" };
      const orr: any = parseOrden(L, key, lang, names, clean, today);
      if (orr.kind !== "unknown") { this.orden = orr; this.ordenRaw = clean; return { via: "orden", kind: orr.kind, verdict: orr.echo ?? orr.question ?? orr.text ?? "", orden: orr }; }
      const muerto = convoTurnoMuerto(clean);
      if (muerto) { this.frame = null; this.convo = muerto; }
      return { via: "nada", kind: "unknown", verdict: "" };
    }
    if (r.kind === "answer") { this.frame = r.frame ?? null; this.convo = fu ? convoAfterFollowUp(L, key, names, this.convo, clean, today, r) : r.convo ?? null; }
    let verdict = r.verdict ?? "";
    if (r.kind === "ask-back") verdict += " [opciones: " + (r.options ?? []).map((o: any) => o.label ?? o.id).join(" | ") + "]";
    return { via: fu ? "seguimiento" : "cascada", kind: r.kind, verdict };
  }
}
