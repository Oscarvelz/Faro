/* Turno de ask-box.tsx 1.3.1059, líneas 470-950. Etapa A: no corre M1. */
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const SRC = process.env.FARO_SRC ?? "/tmp/faro-1059";
const PESOS = process.env.FARO_PESOS ?? "/tmp/faro-main";
const libroId = process.argv[2] ?? "ENSAYO";
const modo = process.argv[3] ?? "ensayo";
if (modo === "contado" || /^M[1-6]$/.test(libroId)) {
  console.error("etapa A: los libros contados no se corren");
  process.exit(5);
}

const load = (p) => import(pathToFileURL(SRC + p).href);
const { makeNamer, isLedgerDeep } = await load("/src/lib/faro/defaults.ts");
const ask2 = await load("/src/lib/faro/ask2.ts");
const { answerBankQuestion, answerFollowUp, classifyBankQuestion, convoAfterFollowUp, convoTurnoMuerto } = ask2;
const { alPreguntar, sesionVacia, aplicarTurno } = await load("/src/lib/faro/libreta.ts");
const { parsePrograma, parseRelato, parseRelatoRespuesta } = await load("/src/lib/faro/relato.ts");
const ordenMod = await load("/src/lib/faro/orden.ts");
const { parseOrden, parseOrdenRespuesta, esRefinamientoOrden } = ordenMod;
const { crearInicio, crearRespuesta, crearDesdeRelato } = await load("/src/lib/faro/crear.ts");
const { settleRelatoDrafts } = await load("/src/lib/faro/relato-settle.ts");
const { settleProgramaDrafts } = await load("/src/lib/faro/programa-settle.ts");
const { applyOrdenDraft } = await load("/src/lib/faro/orden-settle.ts");
const { applyCrearDraft, locatePendingLine, rawNameFor } = await load("/src/lib/faro/crear-settle.ts");
const { acuseSolo, acuseLine } = await load("/src/lib/faro/acuse.ts");
const { analizarEntrega } = await load("/src/lib/faro/expediente/mapa-entrega.ts");
const { planExpediente, ajustarPlan } = await load("/src/lib/faro/expediente/canon.ts");
const { cleanAdvisorName, renameQuestion, renameAskBack } = await load("/src/lib/faro/advisorname.ts");
const { askPatternsOf, forgetAlias, touchAlias, aliasIn } = await load("/src/lib/faro/asklearn.ts");
const { foldQ } = await load("/src/lib/faro/lexicon.ts");
const { cabezaOidoCargar } = await load("/src/lib/faro/cabeza-oido.ts");
const { cabezaCiudadanoCargar } = await load("/src/lib/faro/cabeza-ciudadano.ts");
const { cabezaFormaCargar } = await load("/src/lib/faro/cabeza-forma.ts");
const { cabezaFamiliaSegundaCargar } = await load("/src/lib/faro/cabeza-familia-segunda.ts");

for (const [n, f] of [["oido", cabezaOidoCargar], ["ciudadano", cabezaCiudadanoCargar], ["forma", cabezaFormaCargar], ["familia-segunda", cabezaFamiliaSegundaCargar]]) {
  f(JSON.parse(readFileSync(`${PESOS}/cabeza-${n}/pesos.json`, "utf8")));
}

const base = new URL("../ensayo/", import.meta.url);
const mundo = JSON.parse(readFileSync(new URL("./mundo.json", base), "utf8"));
const libro0 = JSON.parse(readFileSync(new URL("./libro.json", base), "utf8"));
if (!isLedgerDeep(libro0)) process.exit(4);
const turnos = JSON.parse(readFileSync(new URL("./turnos.json", base), "utf8"));
const HOY = mundo.hoy;
const KEY = HOY.slice(0, 7);
let seq = 0;
const makeId = () => `id-${++seq}`;
let minuto = 0;
const ahora = () => {
  const d = new Date(`${HOY}T12:00:00.000Z`);
  d.setUTCMinutes(d.getUTCMinutes() + minuto);
  return d.toISOString();
};

function lineasDe(st) {
  const m = new Map();
  for (const b of Object.values(st.months || {})) for (const ln of b.lines) m.set(ln.id, ln);
  return m;
}
function diffLibro(a, b) {
  const antes = lineasDe(a), despues = lineasDe(b);
  const cambios = [];
  for (const [id, ln] of despues) {
    if (!antes.has(id)) cambios.push({ tipo: "linea_agregada", id, despues: ln });
    else if (JSON.stringify(antes.get(id)) !== JSON.stringify(ln)) cambios.push({ tipo: "linea_modificada", id, antes: antes.get(id), despues: ln });
  }
  for (const id of antes.keys()) if (!despues.has(id)) cambios.push({ tipo: "linea_quitada", id, antes: antes.get(id) });
  for (const zona of ["cards", "loans", "lent", "accountSnaps", "structure", "settings", "audit"]) {
    if (JSON.stringify(a[zona] ?? null) !== JSON.stringify(b[zona] ?? null)) cambios.push({ tipo: zona, antes: a[zona] ?? null, despues: b[zona] ?? null });
  }
  return { cambios };
}

function filas(extra) {
  const drafts = extra?.drafts ?? (extra?.order ? [extra.order] : []);
  return drafts.map((d) => ({
    monto: d.amountMinor ?? d.toMinor ?? null,
    desde: d.from?.label ?? null,
    hacia: d.to?.label ?? d.cardId ?? null,
    fecha: d.date ?? d.toDate ?? null,
    categoria: d.categoryId ?? null,
    concepto: d.concept ?? null,
  }));
}

function textoVisible(r) {
  if (!r) return "";
  if (typeof r === "string") return r;
  return [r.echo, r.question, r.verdict, r.text].filter(Boolean).join("\n");
}

function turno(st, clean, lang, ses, tocaCrear) {
  const names = makeNamer(st.structure, lang);
  const patterns = askPatternsOf(st);
  const ctx = { ledger: st, lang, today: HOY, display: st.settings.display, makeId, now: ahora() };
  const suelta = /^(olv[ií]dalo|cancel|cancela|d[eé]jalo|forget it|cancel it|stop)$/i.test(clean);
  if (ses.pendingNameAsk) {
    ses.pendingNameAsk = false;
    if (!/[?]/.test(clean) && clean.split(/\s+/).length <= 3) {
      const cand = cleanAdvisorName(clean);
      if (cand) return { via: "nombre", texto: renameQuestion(lang, cand) };
      ses.pendingNameAsk = true;
      return { via: "nombre", texto: renameAskBack(lang) };
    }
  }
  if (ses.expediente) {
    const ajustado = ajustarPlan(ses.expediente, clean, HOY);
    if (ajustado) { ses.expediente = ajustado; return { via: "expediente", texto: "plan ajustado" }; }
    ses.expediente = null;
  }

  if (ses.crear?.propuesta) {
    if (suelta) { ses.crear = null; return { via: "crear-olvido", texto: "Dejado así: no creo nada." }; }
    const step = crearRespuesta(st, lang, names, ses.crear.propuesta, clean);
    if (step.kind === "usar" && ses.crear.pending) {
      const pd = ses.crear.pending;
      const catId = step.categoryId || "";
      if (ses.relato?.kind === "drafts" && ses.relato.drafts.includes(pd)) {
        ses.relato = { ...ses.relato, drafts: ses.relato.drafts.map((d) => (d === pd ? { ...d, categoryId: catId, subId: step.subId } : d)) };
      } else {
        ses.libroPendiente = locatePendingLine(st, pd, catId, step.subId);
      }
    }
    ses.crear = { step, propuesta: step.kind === "pregunta" ? step.propuesta : null, pending: ses.crear.pending };
    return { via: "crear-respuesta", texto: textoVisible(step), extra: step };
  }
  if (ses.relato?.kind === "ask" && ["concepto", "monto", "accion", "origen", "destino"].includes(ses.relato.missing)) {
    const solo = parseRelato(st, KEY, lang, names, clean, HOY);
    if (!classifyBankQuestion(clean).isQuestion && solo.kind === "unknown" && !suelta) {
      const rr = parseRelatoRespuesta(st, KEY, lang, names, ses.relatoRaw, ses.relato.missing, clean, HOY);
      if (rr.kind !== "unknown") { ses.relato = rr; return { via: "relato-respuesta", texto: textoVisible(rr), extra: rr, filas: filas(rr) }; }
    }
  }
  if (ses.programa?.kind === "ask") {
    const solo = parsePrograma(st, KEY, lang, names, clean, HOY);
    if (!classifyBankQuestion(clean).isQuestion && (solo.kind === "unknown" || solo.kind === "ask") && !suelta) {
      const pr2 = parsePrograma(st, KEY, lang, names, `${ses.programaRaw} ${clean}`, HOY);
      if (pr2.kind !== "unknown") { ses.programa = pr2; ses.programaRaw = `${ses.programaRaw} ${clean}`; return { via: "programa-respuesta", texto: textoVisible(pr2), extra: pr2, filas: filas(pr2) }; }
    }
  }
  if (ses.orden && (ses.orden.kind === "ask" || (ses.orden.kind === "order" && esRefinamientoOrden(clean)))) {
    const solo = parseOrden(st, KEY, lang, names, clean, HOY);
    if (!classifyBankQuestion(clean).isQuestion && solo.kind === "unknown" && !suelta) {
      const or2 = parseOrdenRespuesta(st, KEY, lang, names, ses.ordenRaw, clean, HOY);
      if (or2.kind !== "unknown" && (or2.kind !== "ask" || (ses.orden.kind === "ask" && or2.missing !== ses.orden.missing))) {
        if (or2.kind === "ask") ses.ordenRaw = `${ses.ordenRaw} ${clean}`;
        ses.orden = or2;
        return { via: "orden-respuesta", texto: textoVisible(or2), extra: or2, filas: filas(or2) };
      }
    }
  }
  ses.relato = ses.programa = ses.orden = null;
  if (!ses.crear?.propuesta) ses.crear = null;

  const ent = analizarEntrega(clean);
  if (ent.salida === "bloqueado" || ent.salida === "tarjeta" || (ent.salida === "preguntar" && ent.puntaje?.entrega >= 4)) {
    ses.frame = null; ses.convo = null;
    const plan = ent.salida === "tarjeta" ? planExpediente(ent, HOY) : null;
    const visto = plan?.ok ? `plan ${plan.plan.scope} ${plan.plan.key}` : (plan ? `falta ${plan.falta}` : ent.salida);
    return { via: "exportacion", texto: visto, extra: plan ?? ent };
  }

  let relatoDesnudo = null, relatoAccion = null;
  if (!classifyBankQuestion(clean).isQuestion) {
    const rr = parseRelato(st, KEY, lang, names, clean, HOY);
    if (rr.kind !== "unknown") {
      if (rr.kind === "drafts" && rr.bareOnly) relatoDesnudo = rr;
      else if (rr.kind === "ask" && rr.bareAsk) relatoAccion = rr;
      else {
        ses.relato = rr; ses.relatoRaw = clean; ses.frame = null; ses.convo = null;
        const oferta = ofertaCrear(st, lang, names, ses, rr);
        if (tocaCrear && oferta) ses.crear = oferta;
        return { via: "relato", texto: textoVisible(rr), extra: rr, filas: filas(rr), oferta: oferta ? textoVisible(oferta.step) : null };
      }
    }
    const pr = (relatoDesnudo || relatoAccion) ? { kind: "unknown" } : parsePrograma(st, KEY, lang, names, clean, HOY);
    if (pr.kind !== "unknown") { ses.programa = pr; ses.programaRaw = clean; ses.frame = null; ses.convo = null; return { via: "programa", texto: textoVisible(pr), extra: pr, filas: filas(pr) }; }
    if (!relatoDesnudo && !relatoAccion) {
      const orr = parseOrden(st, KEY, lang, names, clean, HOY);
      if (orr.kind !== "unknown") { ses.orden = orr; ses.ordenRaw = clean; ses.frame = null; ses.convo = null; return { via: "orden", texto: textoVisible(orr), extra: orr, filas: filas(orr) }; }
      const cm = clean.match(/^(?:crea|crear|create)\s+(?:una?\s+|la\s+|the\s+)?(?:categor[ií]a|subcategor[ií]a|category|subcategory)?\s*(?:llamada\s+|named\s+|called\s+)?["«"]?(.+?)["»"]?$/i);
      const nombre = cm?.[1]?.trim() ?? "";
      if (cm && nombre && !/\d/.test(nombre)) {
        const step = crearInicio(st, lang, names, nombre);
        ses.crear = { step, propuesta: step.kind === "pregunta" ? step.propuesta : null, pending: null };
        ses.frame = null; ses.convo = null;
        return { via: "crear", texto: textoVisible(step), extra: step };
      }
    }
  }

  ses.hilo = alPreguntar(ses.hilo, ahora());
  const fu = answerFollowUp(st, KEY, lang, names, clean, ctx, HOY, ses.frame, "completo", patterns);
  let r = fu ?? answerBankQuestion(st, KEY, lang, names, clean, ctx, HOY, undefined, "completo", patterns, ses.convo, ses.frame, { advisorName: null, greetPending: false, callIndex: 0, cierreCordial: false }, ses.hilo);
  ses.hilo = aplicarTurno(ses.hilo, clean, ahora(), { respondido: r.kind === "answer" });
  if (relatoDesnudo && r.kind === "unknown") { ses.relato = relatoDesnudo; ses.relatoRaw = clean; ses.frame = null; ses.convo = null; return { via: "relato-desnudo", texto: textoVisible(relatoDesnudo), extra: relatoDesnudo, filas: filas(relatoDesnudo) }; }
  if (relatoAccion && r.kind === "unknown") { ses.relato = relatoAccion; ses.relatoRaw = clean; ses.frame = null; ses.convo = null; return { via: "relato-accion", texto: textoVisible(relatoAccion), extra: relatoAccion, filas: filas(relatoAccion) }; }
  if (r.kind === "unknown") {
    const ac = acuseSolo(clean);
    if (ac) return { via: "acuse", texto: acuseLine(ac, lang, 0) || "(acuse sin línea)", kind: "unknown", oidoGrande: false };
    const orr = parseOrden(st, KEY, lang, names, clean, HOY);
    if (orr.kind !== "unknown") { ses.orden = orr; ses.ordenRaw = clean; return { via: "orden-reserva", texto: textoVisible(orr), extra: orr, filas: filas(orr) }; }
  }
  if (r.kind === "unknown") {
    const muerto = convoTurnoMuerto(clean);
    if (muerto) { ses.frame = null; ses.convo = muerto; }
  }
  if (r.kind === "answer") {
    ses.frame = r.frame ?? null;
    ses.convo = fu ? convoAfterFollowUp(st, KEY, names, ses.convo, clean, HOY, r) : (r.convo ?? null);
    if (r.forgetWord) {
      const live = askPatternsOf(st);
      const next = forgetAlias(live, r.forgetWord);
      if (next.length !== live.length) ses.libroPendiente = { ...st, askPatterns: next };
    } else {
      const hit = aliasIn(patterns, foldQ(clean));
      if (hit) ses.libroPendiente = { ...st, askPatterns: touchAlias(askPatternsOf(st), hit.word) };
    }
  }
  return {
    via: fu ? "seguimiento" : "cascada",
    kind: r.kind,
    texto: r.verdict ?? "",
    pieces: r.pieces ?? [],
    oidoGrande: r.kind === "unknown" && !acuseSolo(clean),
  };
}

function ofertaCrear(st, lang, names, ses, rr) {
  if (rr.kind !== "drafts" || ses.crear) return null;
  const cand = rr.drafts.find((d) => !d.duplicate && !d.categoryId && d.op !== "mover" && d.op !== "abono" && d.op !== "prestamo" && !d.lentId && !d.loanId);
  if (!cand) return null;
  const step = crearDesdeRelato(st, lang, names, cand, rawNameFor(ses.relatoRaw, cand.concept) ?? undefined);
  if (!step) return null;
  return { step, propuesta: step.kind === "pregunta" ? step.propuesta : null, pending: cand };
}

function confirmar(st, ses, lang) {
  const names = makeNamer(st.structure, lang);
  if (ses.relato?.kind === "drafts") { const next = settleRelatoDrafts(st, ses.relato.drafts, lang); ses.relato = null; return next; }
  if (ses.programa?.kind === "schedules") { const next = settleProgramaDrafts(st, ses.programa.drafts); ses.programa = null; return next; }
  if (ses.orden?.kind === "order") { const next = applyOrdenDraft(st, ses.orden.order); ses.orden = null; return next; }
  if (ses.crear?.step?.kind === "draft") {
    const draft = ses.crear.step.draft;
    const pending = ses.crear.pending;
    const fixed = `c-${makeId()}`;
    const out = applyCrearDraft(st, names, draft, pending, fixed);
    if (pending && ses.relato?.kind === "drafts" && out.categoryId) {
      ses.relato = { ...ses.relato, drafts: ses.relato.drafts.map((d) => (d === pending ? { ...d, categoryId: out.categoryId, subId: out.subId } : d)) };
    }
    ses.crear = null;
    return out.state;
  }
  return st;
}

const out = [];
let st = JSON.parse(JSON.stringify(libro0));
let ses = fresco();
let hiloActual = null;
function fresco() {
  return { frame: null, convo: null, hilo: sesionVacia(), relato: null, programa: null, orden: null, crear: null, relatoRaw: "", programaRaw: "", ordenRaw: "", libroPendiente: null };
}
for (const t of turnos) {
  minuto += 1;
  const abre = t.hilo ?? t.id;
  if (abre !== hiloActual) { st = JSON.parse(JSON.stringify(libro0)); ses = fresco(); hiloActual = abre; }
  const antes = JSON.parse(JSON.stringify(st));
  const lang = t.idioma === "en" ? "en" : "es";
  const r = turno(st, t.texto.trim(), lang, ses, !!t.tocaCrear);
  if (ses.libroPendiente) { st = ses.libroPendiente; ses.libroPendiente = null; }
  if (t.confirmar) st = confirmar(st, ses, lang);
  out.push({ id: t.id, texto: t.texto, via: r.via, kind: r.kind ?? null, visible: r.texto, eco: r.extra?.echo ?? null, pregunta: r.extra?.question ?? null, filas: r.filas ?? [], oferta: r.oferta ?? null, oidoGrande: !!r.oidoGrande, diff: diffLibro(antes, st) });
}
writeFileSync(new URL("./respuestas.json", base), JSON.stringify(out, null, 1));
console.log("ensayo", out.length);
