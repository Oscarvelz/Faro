// Corredor ciego del Asesor de Faro (libro adversario de moneda).
// Imita el enrutado de la caja (ask-box.tsx, función ask) para turnos frescos
// y continuaciones de relato/programa/orden; el toque «Asentar» es una acción.
import { readFileSync, writeFileSync } from "node:fs";
import { createInitial, makeNamer } from "../../src/lib/faro/defaults.ts";
import { buildSampleArcV5 } from "../../src/lib/faro/sample.ts";
import { answerBankQuestion, answerFollowUp, classifyBankQuestion, convoAfterFollowUp } from "../../src/lib/faro/ask2.ts";
import { parseRelato, parsePrograma, parseRelatoRespuesta } from "../../src/lib/faro/relato.ts";
import { parseOrden, parseOrdenRespuesta, esRefinamientoOrden } from "../../src/lib/faro/orden.ts";
import { applyOrdenDraft } from "../../src/lib/faro/orden-settle.ts";
import { settleRelatoDrafts } from "../../src/lib/faro/relato-settle.ts";
import { settleProgramaDrafts } from "../../src/lib/faro/programa-settle.ts";
import { uid, formatMoney } from "../../src/lib/faro/money.ts";
import { FARO_VERSION } from "../../src/lib/faro/build-version.ts";

const [, , booksPath, turnsPath, outPath] = process.argv;
const books = JSON.parse(readFileSync(booksPath, "utf8"));
const turns = JSON.parse(readFileSync(turnsPath, "utf8"));
const KEY = "2026-12", TODAY = "2026-12-24", NOW = "2026-12-24T17:00:00.000Z";
const CANCEL = /^(olv[ií]dalo|cancel|cancela|d[eé]jalo|forget it|cancel it|stop)$/i;

function buildBook(spec: any): any {
  const s: any = buildSampleArcV5(createInitial(), KEY);
  s.settings = { ...s.settings, display: spec.display, lang: spec.lang ?? "es" };
  if (spec.rateE4) s.settings.rateE4 = spec.rateE4;
  if (spec.guestCur) { s.settings.guestCur = spec.guestCur; s.settings.guestRate = spec.guestRate; }
  const base = s.cards[0];
  s.cards = (spec.cards ?? []).map((c: any) => ({
    ...structuredClone(base), id: c.id, name: c.name, issuer: c.issuer ?? c.name, last4: c.last4,
    currency: c.currency, limitMinor: c.limitMinor, dueDay: c.dueDay ?? 20,
    preset: c.preset,
    snaps: [{ on: "2026-12-01", at: "2026-12-01T12:00:00.000Z", balanceMinor: c.balanceMinor, minMinor: c.minMinor, statementMinor: c.statementMinor, src: "manual" }],
  }));
  // Las tarjetas del libro son solo las del perfil: ninguna tarjeta de fábrica (preset) entra.
  const used = new Set((spec.cards ?? []).map((c: any) => c.preset).filter(Boolean));
  s.cardsOff = ["chase", "wellsfargo", "paypal"].filter((p) => !used.has(p));
  for (const c of s.cards) if (!c.preset) delete c.preset;
  s.loans = (spec.loans ?? []).map((l: any) => ({ who: "person", kind: "plain", aprBps: 0, takenOn: "2026-11-01", book: "variable", note: "", ...l }));
  s.lent = (spec.lent ?? []).map((l: any) => ({ kind: "plain", aprBps: 0, startedOn: "2026-11-05", dueOn: "2027-02-01", note: "", ...l }));
  return s;
}

function renderDraft(d: any): string {
  const parts = [d.op, d.currency, (d.amountMinor / 100).toFixed(2), `«${d.concept}»`];
  if (d.from) parts.push(`de:${d.from.label}`);
  if (d.to) parts.push(`a:${d.to.label}`);
  if (d.cardId) parts.push(`tarjeta:${d.cardId}`);
  if (d.srcMinor != null) parts.push(`sale:${d.srcCurrency} ${(d.srcMinor / 100).toFixed(2)}`);
  if (d.estimated) parts.push("estimado");
  if (d.debtSide) parts.push(`lado:${d.debtSide}`);
  if (d.debtLeftMinor != null) parts.push(`queda:${d.debtCurrency} ${(d.debtLeftMinor / 100).toFixed(2)}`);
  return parts.join(" ");
}

type Th = { ledger: any; names: any; lang: any; relato: any; relatoRaw: string; programa: any; programaRaw: string; orden: any; ordenRaw: string; frame: any; convo: any };
const threads = new Map<string, Th>();
const out: any[] = [];

for (const t of turns) {
  const spec = books[t.book];
  let th = threads.get(t.thread);
  if (!th) {
    const ledger = buildBook(spec);
    th = { ledger, names: makeNamer(ledger.structure, t.lang), lang: t.lang, relato: null, relatoRaw: "", programa: null, programaRaw: "", orden: null, ordenRaw: "", frame: null, convo: null };
    threads.set(t.thread, th);
  }
  const lang = t.lang;
  const ctx = () => ({ ledger: th!.ledger, lang, today: TODAY, display: th!.ledger.settings.display ?? "USD", makeId: uid, now: NOW });
  let route = "", text = "", raw: any = null;
  try {
    if (t.type === "tap") {
      const before = new Set<string>(); for (const m of Object.values(th.ledger.months) as any[]) for (const l of m.lines) before.add(l.id);
      const cardsBefore = JSON.stringify(th.ledger.cards.map((c: any) => [c.id, c.snaps?.length, (c.payments ?? []).length]));
      if (th.relato?.kind === "drafts") { th.ledger = settleRelatoDrafts(th.ledger, th.relato.drafts, lang); route = "asentado-relato"; text = th.relato.drafts.map(renderDraft).join(" | "); th.relato = null; }
      else if (th.programa?.kind === "schedules") { th.ledger = settleProgramaDrafts(th.ledger, th.programa.drafts); route = "asentado-programa"; text = JSON.stringify(th.programa.drafts); th.programa = null; }
      else if (th.orden?.kind === "order") { th.ledger = applyOrdenDraft(th.ledger, th.orden.order); route = "asentado-orden"; text = JSON.stringify(th.orden.order); th.orden = null; }
      else { route = "toque-sin-borrador"; text = ""; }
      const nuevas: string[] = []; for (const m of Object.values(th.ledger.months) as any[]) for (const l of m.lines) if (!before.has(l.id)) nuevas.push(`${l.monthKey} ${l.kind} ${l.currency} ${(l.amountMinor / 100).toFixed(2)} «${l.concept}» activa:${l.active}${l.xfer ? " xfer" : ""}${l.loanId ? " loan" : ""}`);
      if (route.startsWith("asentado")) text += "  LÍNEAS NUEVAS: " + (nuevas.join(" | ") || "ninguna");
    } else {
      const clean = String(t.text).trim();
      const S = th.ledger, names = th.names;
      let done = false;
      if (th.relato?.kind === "ask" && ["concepto", "monto", "accion", "origen", "destino"].includes(th.relato.missing)) {
        const esP = classifyBankQuestion(clean).isQuestion;
        const solo = parseRelato(S, KEY, lang, names, clean, TODAY);
        if (!esP && solo.kind === "unknown" && !CANCEL.test(clean)) {
          const rr = parseRelatoRespuesta(S, KEY, lang, names, th.relatoRaw, th.relato.missing, clean, TODAY);
          if (rr.kind !== "unknown") { th.relato = rr; raw = rr; route = "relato-continua"; done = true; }
        }
      }
      if (!done && th.programa?.kind === "ask") {
        const esP = classifyBankQuestion(clean).isQuestion;
        const solo = parsePrograma(S, KEY, lang, names, clean, TODAY);
        if (!esP && (solo.kind === "unknown" || solo.kind === "ask") && !CANCEL.test(clean)) {
          const pr2 = parsePrograma(S, KEY, lang, names, `${th.programaRaw} ${clean}`, TODAY);
          if (pr2.kind !== "unknown") { th.programa = pr2; th.programaRaw = `${th.programaRaw} ${clean}`; raw = pr2; route = "programa-continua"; done = true; }
        }
      }
      if (!done && (th.orden?.kind === "ask" || (th.orden?.kind === "order" && esRefinamientoOrden(clean)))) {
        const esP = classifyBankQuestion(clean).isQuestion;
        const solo = parseOrden(S, KEY, lang, names, clean, TODAY);
        if (!esP && solo.kind === "unknown" && !CANCEL.test(clean)) {
          const or2: any = parseOrdenRespuesta(S, KEY, lang, names, th.ordenRaw, clean, TODAY);
          if (or2.kind !== "unknown" && (or2.kind !== "ask" || (th.orden.kind === "ask" && or2.missing !== th.orden.missing))) {
            if (or2.kind === "ask") th.ordenRaw = `${th.ordenRaw} ${clean}`;
            th.orden = or2; raw = or2; route = "orden-continua"; done = true;
          }
        }
      }
      if (!done) {
        th.relato = null; th.programa = null; th.orden = null;
        let desnudo: any = null, accion: any = null;
        const cls = classifyBankQuestion(clean);
        if (!cls.isQuestion) {
          const rr: any = parseRelato(S, KEY, lang, names, clean, TODAY);
          if (rr.kind !== "unknown") {
            if (rr.kind === "drafts" && rr.bareOnly) desnudo = rr;
            else if (rr.kind === "ask" && rr.bareAsk) accion = rr;
            else { th.relato = rr; th.relatoRaw = clean; raw = rr; route = "relato"; done = true; }
          }
          if (!done) {
            const pr: any = (desnudo || accion) ? { kind: "unknown" } : parsePrograma(S, KEY, lang, names, clean, TODAY);
            if (pr.kind !== "unknown") { th.programa = pr; th.programaRaw = clean; raw = pr; route = "programa"; done = true; }
          }
          if (!done && !desnudo && !accion) {
            const orr: any = parseOrden(S, KEY, lang, names, clean, TODAY);
            if (orr.kind !== "unknown") { th.orden = orr; th.ordenRaw = clean; raw = orr; route = "orden"; done = true; }
          }
        }
        if (!done) {
          const fu: any = answerFollowUp(S, KEY, lang, names, clean, ctx() as any, TODAY, th.frame, "completo", []);
          const r: any = fu ?? answerBankQuestion(S, KEY, lang, names, clean, ctx() as any, TODAY, undefined, "completo", [], th.convo, th.frame, {});
          if (desnudo && r.kind === "unknown") { th.relato = desnudo; th.relatoRaw = clean; raw = desnudo; route = "relato-desnudo"; done = true; }
          else if (accion && r.kind === "unknown") { th.relato = accion; th.relatoRaw = clean; raw = accion; route = "relato-accion"; done = true; }
          else if (r.kind === "unknown") {
            const orr: any = parseOrden(S, KEY, lang, names, clean, TODAY);
            if (orr.kind !== "unknown") { th.orden = orr; th.ordenRaw = clean; raw = orr; route = "orden-tardia"; done = true; }
          }
          if (!done) {
            raw = r; route = fu ? "seguimiento" : "banco";
            if (r.kind === "answer") { th.frame = r.frame ?? null; th.convo = fu ? convoAfterFollowUp(S, KEY, names, th.convo, clean, TODAY, r) : (r.convo ?? null); }
            else if (r.kind === "unknown") { th.frame = null; }
          }
        }
      }
      // texto
      if (raw) {
        if (route.startsWith("relato")) {
          if (raw.kind === "drafts") text = "BORRADOR: " + raw.drafts.map(renderDraft).join(" | ") + (raw.echo ? "  ECO: " + raw.echo.replace(/\n+/g, " / ") : "");
          else if (raw.kind === "ask") text = `PREGUNTA(${raw.missing}): ${raw.question}`;
        } else if (route.startsWith("programa")) {
          text = raw.kind === "schedules" ? "PROGRAMA: " + JSON.stringify(raw.drafts.map((d: any) => ({ c: d.concept, m: d.amountMinor, cur: d.currency, cad: d.cadence }))) + " ECO: " + raw.echo : `PREGUNTA(${raw.missing}): ${raw.question}`;
        } else if (route.startsWith("orden")) {
          text = raw.kind === "order" ? "ORDEN: " + JSON.stringify(raw.order) + " ECO: " + raw.echo : raw.kind === "ask" ? `PREGUNTA(${raw.missing}): ${raw.question}` : raw.kind === "found" ? "HALLADO: " + raw.text : JSON.stringify(raw).slice(0, 400);
        } else {
          if (raw.kind === "answer") text = `RESPUESTA[${raw.family}]: ${raw.verdict}` + (raw.pieces?.length ? " PIEZAS: " + raw.pieces.map((p: any) => `${p.label} ${formatMoney(p.minor, th!.ledger.settings.display ?? "NIO", lang)}`).join("; ") : "") + (raw.note ? " NOTA: " + raw.note : "") + (raw.draft ? ` DRAFT: ${raw.draft.currency} ${raw.draft.amountMinor}` : "");
          else if (raw.kind === "ask-back") text = `PREGUNTA-DE-VUELTA[${raw.family}]: ${raw.verdict} OPCIONES: ${raw.options.map((o: any) => o.label).join("; ")}`;
          else if (raw.kind === "need-amount") text = `PIDE-MONTO[${raw.family}]`;
          else text = "NO-ENTIENDE";
        }
      }
    }
  } catch (e: any) { route = "error"; text = "ERROR: " + String(e?.message ?? e).slice(0, 300); }
  const st: any = { kind: raw?.kind ?? null };
  if (raw?.kind === "drafts") st.drafts = raw.drafts.map((d: any) => [d.op, d.currency, d.amountMinor / 100, d.concept, d.srcCurrency ?? null, d.srcMinor != null ? d.srcMinor / 100 : null]);
  if (raw?.kind === "ask") { st.missing = raw.missing; st.question = raw.question; }
  if (raw?.kind === "answer") { st.verdict = raw.verdict; st.note = raw.note; st.family = raw.family; st.pieces = (raw.pieces ?? []).map((p: any) => `${p.label} ${formatMoney(p.minor, th!.ledger.settings.display ?? "NIO", lang)}`).join("; "); }
  if (raw?.kind === "ask-back") { st.verdict = raw.verdict; st.family = raw.family; }
  if (raw?.kind === "order") { st.order = raw.order; st.echo = raw.echo; }
  if (raw?.kind === "schedules") { st.sched = raw.drafts.map((d: any) => [d.concept, d.currency, d.amountMinor / 100]); }
  if (t.type === "tap" && route.startsWith("asentado")) st.kind = "asentado";
  out.push({ ...t, version: FARO_VERSION, route, salida: text, st });
}
writeFileSync(outPath, JSON.stringify(out, null, 1));
console.log(`corridas ${out.length} en ${FARO_VERSION}`);
