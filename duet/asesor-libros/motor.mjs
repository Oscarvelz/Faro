// motor.mjs — arnés de la sonda exploratoria (Claude, 2026-12-22; 2026-12-24: la libreta de la sesión de 1.3.1036+ y el libro por variable LIBRO).
// Emula el orden de ask() en src/components/faro/ask-box.tsx (1.3.1000):
// diálogos pendientes (relato ask, orden ask) → exportar → relato/programa/
// orden/crear si NO es pregunta → seguimiento §20 → cascada answerBankQuestion
// → relato desnudo/acción si la cascada calla → acuse → orden de reserva.
// El oído (modelo descargable) NO corre aquí: cuando todo calla, el turno se
// registra como «unknown» (la app ofrecería fichas del oído si está bajado).
// Uso (cwd = raíz del repo): node --import ./tools/ts-hook.mjs
//   --experimental-strip-types <ruta>/motor.mjs sondas.json salida.jsonl
import { readFileSync, writeFileSync } from "node:fs";
const SRC = process.cwd();
const A = await import(SRC + "/src/lib/faro/ask2.ts");
const R = await import(SRC + "/src/lib/faro/relato.ts");
const O = await import(SRC + "/src/lib/faro/orden.ts");
const C = await import(SRC + "/src/lib/faro/crear.ts");
const RS = await import(SRC + "/src/lib/faro/relato-settle.ts");
const PS = await import(SRC + "/src/lib/faro/programa-settle.ts");
const OS = await import(SRC + "/src/lib/faro/orden-settle.ts");
const AC = await import(SRC + "/src/lib/faro/acuse.ts");
const EX = await import(SRC + "/src/lib/faro/expediente/mapa-entrega.ts");
const { makeNamer } = await import(SRC + "/src/lib/faro/defaults.ts");
const LB = await import(SRC + "/src/lib/faro/libreta.ts").catch(() => null); // 1.3.1036+: la libreta de la sesión
// LAS CUATRO CABEZAS: la caja las carga al abrir sesión desde public/<cabeza>/pesos.json.
// Con CABEZAS=0 el arnés corre sin ellas (la corrida sin cabezas queda como contraste).
if (process.env.CABEZAS !== "0") {
  for (const [mod, fn, dir] of [["cabeza-oido", "cabezaOidoCargar", "cabeza-oido"], ["cabeza-ciudadano", "cabezaCiudadanoCargar", "cabeza-ciudadano"], ["cabeza-forma", "cabezaFormaCargar", "cabeza-forma"], ["cabeza-familia-segunda", "cabezaFamiliaSegundaCargar", "cabeza-familia-segunda"]]) {
    const m = await import(SRC + `/src/lib/faro/${mod}.ts`);
    m[fn](JSON.parse(readFileSync(SRC + `/public/${dir}/pesos.json`, "utf8")));
  }
}
const libro = await import(process.env.LIBRO ? new URL("file://" + process.env.LIBRO).href : new URL("./libro-sonda.mjs", import.meta.url).href);
const [, , inFile, outFile] = process.argv;
const sondas = JSON.parse(readFileSync(inFile, "utf8"));
const CURAS = !!O.esRefinamientoOrden; // el arnés repite la caja de la rama que corre
const OLV = /^(olv[ií]dalo|cancel|cancela|d[eé]jalo|forget it|cancel it|stop)$/i;

function resumenDraft(d) { return { op: d.op, lado: d.debtSide ?? null, monto: d.amountMinor / 100, moneda: d.currency, concepto: d.concept, cat: d.categoryId, fecha: d.date, de: d.from?.label ?? null, a: d.to?.label ?? null }; }

function correr(sonda) {
  let ledger = libro.fixture();
  const KEY = libro.KEY, TODAY = libro.TODAY;
  const st = { hilo: LB ? LB.sesionVacia() : null, frame: null, convo: null, relato: null, relatoRaw: "", orden: null, ordenRaw: "", programa: null, programaRaw: "" };
  const out = [];
  for (const [i, turn] of sonda.turns.entries()) {
    const raw = turn.t;
    const lang = sonda.lang === "en" ? "en" : (sonda.motorLang || "es");
    const names = makeNamer(ledger.structure, lang);
    const ctx = { ledger, lang, today: TODAY, display: ledger.settings.display ?? "USD", makeId: () => "q" + i, now: TODAY + "T12:00:00.000Z" };
    let res;
    try { res = paso(raw, lang, names, ctx); } catch (e) { res = { etapa: "error", error: String(e && e.message || e).slice(0, 300) }; }
    out.push({ id: sonda.id, turno: i + 1, t: raw, ...res });
    function paso(rawIn, lang, names, ctx) {
      const clean = rawIn.trim();
      if (clean === "[TOCA:confirmar]") {
        if (st.relato?.kind === "drafts") { ledger = RS.settleRelatoDrafts(ledger, st.relato.drafts, lang); const n = st.relato.drafts.length; st.relato = null; return { etapa: "toque", nota: `asentados ${n}` }; }
        if (st.programa?.kind === "schedules") { ledger = PS.settleProgramaDrafts(ledger, st.programa.drafts); st.programa = null; return { etapa: "toque", nota: "programado" }; }
        if (st.orden?.kind === "order") { ledger = OS.applyOrdenDraft(ledger, st.orden.order); st.orden = null; return { etapa: "toque", nota: "orden aplicada" }; }
        return { etapa: "toque", nota: "nada que confirmar" };
      }
      // diálogo del relato pendiente
      if (st.relato?.kind === "ask" && ["concepto", "monto", "accion", "origen", "destino"].includes(st.relato.missing)) {
        const esP = A.classifyBankQuestion(clean).isQuestion;
        const solo = R.parseRelato(ledger, KEY, lang, names, clean, TODAY);
        if (!esP && solo.kind === "unknown" && !OLV.test(clean)) {
          const rr = R.parseRelatoRespuesta(ledger, KEY, lang, names, st.relatoRaw, st.relato.missing, clean, TODAY);
          if (rr.kind !== "unknown") { st.relato = rr; return relatoOut(rr, "relato-respuesta"); }
        }
      }
      if (CURAS && st.programa?.kind === "ask") {
        const esP = A.classifyBankQuestion(clean).isQuestion;
        const solo = R.parsePrograma(ledger, KEY, lang, names, clean, TODAY);
        if (!esP && (solo.kind === "unknown" || solo.kind === "ask") && !OLV.test(clean)) {
          const pr2 = R.parsePrograma(ledger, KEY, lang, names, st.programaRaw + " " + clean, TODAY);
          if (pr2.kind !== "unknown") { st.programa = pr2; st.programaRaw = st.programaRaw + " " + clean; return { etapa: "programa-respuesta", kind: pr2.kind, programas: pr2.kind === "schedules" ? pr2.drafts.map((d) => ({ op: d.op, monto: (d.amountMinor ?? 0) / 100, moneda: d.currency, concepto: d.concept, cad: d.cadence, prox: d.nextDue ?? d.date })) : undefined, pregunta: pr2.question, falta: pr2.missing }; }
        }
      }
      const refina = O.esRefinamientoOrden ? (st.orden?.kind === "order" && O.esRefinamientoOrden(clean)) : false;
      if (st.orden?.kind === "ask" || refina) {
        const esP = A.classifyBankQuestion(clean).isQuestion;
        const solo = O.parseOrden(ledger, KEY, lang, names, clean, TODAY);
        if (!esP && solo.kind === "unknown" && !OLV.test(clean)) {
          const or2 = O.parseOrdenRespuesta(ledger, KEY, lang, names, st.ordenRaw, clean, TODAY);
          const nuevaPregunta = O.esRefinamientoOrden && or2.kind === "ask" && st.orden.kind === "ask" && or2.missing !== st.orden.missing;
          if (or2.kind !== "unknown" && (or2.kind !== "ask" || nuevaPregunta)) { if (or2.kind === "ask") st.ordenRaw = st.ordenRaw + " " + clean; st.orden = or2; return ordenOut(or2, "orden-respuesta"); }
        }
      }
      st.relato = null; st.programa = null; st.orden = null;
      const ent = EX.analizarEntrega(clean);
      if (ent.salida === "bloqueado" || ent.salida === "tarjeta" || (ent.salida === "preguntar" && ent.puntaje.entrega >= 4)) { st.frame = null; st.convo = null; return { etapa: "exportar", kind: ent.salida }; }
      let desnudo = null, accion = null;
      const cls = A.classifyBankQuestion(clean);
      if (!cls.isQuestion) {
        const rr = R.parseRelato(ledger, KEY, lang, names, clean, TODAY);
        if (rr.kind !== "unknown") {
          if (rr.kind === "drafts" && rr.bareOnly) desnudo = rr;
          else if (rr.kind === "ask" && rr.bareAsk) accion = rr;
          else { st.relato = rr; st.relatoRaw = clean; st.frame = null; st.convo = null; return relatoOut(rr, "relato"); }
        }
        const pr = (desnudo || accion) ? { kind: "unknown" } : R.parsePrograma(ledger, KEY, lang, names, clean, TODAY);
        if (pr.kind !== "unknown") { st.programa = pr; st.programaRaw = clean; st.frame = null; st.convo = null; return { etapa: "programa", kind: pr.kind, programas: pr.kind === "schedules" ? pr.drafts.map((d) => ({ op: d.op, monto: (d.amountMinor ?? 0) / 100, moneda: d.currency, concepto: d.concept, cad: d.cadence, prox: d.nextDue ?? d.date })) : undefined, pregunta: pr.question, falta: pr.missing, eco: pr.echo }; }
        if (!desnudo && !accion) {
          const orr = O.parseOrden(ledger, KEY, lang, names, clean, TODAY);
          if (orr.kind !== "unknown") { st.orden = orr; st.ordenRaw = clean; st.frame = null; st.convo = null; return ordenOut(orr, "orden"); }
          const cm = clean.match(/^(?:crea|crear|create)\s+(?:una?\s+|la\s+|the\s+)?(?:categor[ií]a|subcategor[ií]a|category|subcategory)?\s*(?:llamada\s+|named\s+|called\s+)?["«"]?(.+?)["»"]?$/i);
          const nombre = cm?.[1]?.trim() ?? "";
          if (cm && nombre && !/\d/.test(nombre)) { const step = C.crearInicio(ledger, lang, names, nombre); return { etapa: "crear", kind: step.kind, texto: step.text ?? step.question ?? null }; }
        }
      }
      const ahora = new Date(Date.parse(TODAY + "T12:00:00.000Z") + i * 20000).toISOString(); // un turno cada 20 s
      if (LB) st.hilo = LB.alPreguntar(st.hilo, ahora);
      const fu = A.answerFollowUp(ledger, KEY, lang, names, clean, ctx, TODAY, st.frame, "completo", []);
      let r = fu ?? A.answerBankQuestion(ledger, KEY, lang, names, clean, ctx, TODAY, undefined, "completo", [], st.convo, st.frame, {}, st.hilo ?? undefined);
      if (LB) st.hilo = LB.aplicarTurno(st.hilo, clean, ahora, { respondido: r.kind === "answer" });
      if (desnudo && r.kind === "unknown") { st.relato = desnudo; st.relatoRaw = clean; st.frame = null; st.convo = null; return relatoOut(desnudo, "relato-desnudo"); }
      if (accion && r.kind === "unknown") { st.relato = accion; st.relatoRaw = clean; st.frame = null; st.convo = null; return relatoOut(accion, "relato-accion"); }
      if (r.kind === "unknown") {
        const ac = AC.acuseSolo(clean);
        if (ac) return { etapa: "acuse", kind: String(ac.kind ?? ac) };
        const orr = O.parseOrden(ledger, KEY, lang, names, clean, TODAY);
        if (orr.kind !== "unknown") { st.orden = orr; st.ordenRaw = clean; return ordenOut(orr, "orden-reserva"); }
        const muerto = A.convoTurnoMuerto(clean);
        if (muerto) { st.frame = null; st.convo = muerto; }
        return { etapa: "silencio", kind: "unknown", sombra: r.sombraFamilia ?? null };
      }
      if (r.kind === "answer") {
        st.frame = r.frame ?? null;
        st.convo = fu ? A.convoAfterFollowUp(ledger, KEY, names, st.convo, clean, TODAY, r) : (r.convo ?? null);
      }
      return { etapa: fu ? "seguimiento" : "banco", kind: r.kind, familia: r.family ?? null, veredicto: r.verdict ?? r.question ?? r.text ?? null, piezas: (r.pieces ?? []).slice(0, 6).map((p) => `${p.label}: ${p.minor / 100}`), nota: r.note ?? null };
    }
  }
  return out;
  function relatoOut(rr, etapa) {
    if (rr.kind === "drafts") return { etapa, kind: "drafts", borradores: rr.drafts.map(resumenDraft), eco: rr.echo, desnudo: !!rr.bareOnly };
    if (rr.kind === "ask") return { etapa, kind: "ask", falta: rr.missing, pregunta: rr.question };
    return { etapa, kind: rr.kind };
  }
  function ordenOut(o, etapa) {
    if (o.kind === "order") return { etapa, kind: "order", orden: { tipo: o.order.kind ?? o.order.op ?? null, ...Object.fromEntries(Object.entries(o.order).filter(([k, v]) => typeof v !== "object").slice(0, 8)) }, eco: o.echo };
    if (o.kind === "ask") return { etapa, kind: "ask", falta: o.missing, pregunta: o.question };
    return { etapa, kind: o.kind, texto: o.text ?? null };
  }
}
const lines = [];
for (const s of sondas) for (const r of correr(s)) lines.push(JSON.stringify(r));
writeFileSync(outFile, lines.join("\n") + "\n");
console.log(`corrí ${sondas.length} sondas, ${lines.length} turnos → ${outFile}`);
