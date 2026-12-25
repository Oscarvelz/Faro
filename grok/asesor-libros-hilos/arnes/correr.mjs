/* Reproduce el turno de ask-box.tsx (1.3.1059) con estado entre turnos.
 * Cada hilo y cada orden arranca de una copia fresca del libro.
 * Confirmar es un toque: llama la misma costura que la caja.
 * La etapa A solo corre el ensayo. El libro contado no se corre aquí. */
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const SRC = process.env.FARO_SRC ?? "/tmp/faro-1059";
const PESOS = process.env.FARO_PESOS ?? "/tmp/faro-main";
const libroId = process.argv[2];
const modo = process.argv[3] ?? "ensayo";
if (!libroId) {
  console.error("uso: node correr.mjs M1|ENSAYO [ensayo|contado]");
  process.exit(2);
}
if (modo === "contado") {
  console.error("etapa A: el libro contado no se corre");
  process.exit(5);
}

const { makeNamer, isLedgerDeep } = await import(pathToFileURL(SRC + "/src/lib/faro/defaults.ts").href);
const { answerBankQuestion, answerFollowUp, classifyBankQuestion } = await import(pathToFileURL(SRC + "/src/lib/faro/ask2.ts").href);
const { alPreguntar, sesionVacia, aplicarTurno } = await import(pathToFileURL(SRC + "/src/lib/faro/libreta.ts").href);
const { parsePrograma, parseRelato, parseRelatoRespuesta } = await import(pathToFileURL(SRC + "/src/lib/faro/relato.ts").href);
const { parseOrden, parseOrdenRespuesta, esRefinamientoOrden } = await import(pathToFileURL(SRC + "/src/lib/faro/orden.ts").href);
const { crearInicio, crearRespuesta } = await import(pathToFileURL(SRC + "/src/lib/faro/crear.ts").href);
const { settleRelatoDrafts } = await import(pathToFileURL(SRC + "/src/lib/faro/relato-settle.ts").href);
const { settleProgramaDrafts } = await import(pathToFileURL(SRC + "/src/lib/faro/programa-settle.ts").href);
const { applyOrdenDraft } = await import(pathToFileURL(SRC + "/src/lib/faro/orden-settle.ts").href);
const { applyCrearDraft } = await import(pathToFileURL(SRC + "/src/lib/faro/crear-settle.ts").href);
const { acuseSolo } = await import(pathToFileURL(SRC + "/src/lib/faro/acuse.ts").href);
const { analizarEntrega } = await import(pathToFileURL(SRC + "/src/lib/faro/expediente/mapa-entrega.ts").href);
const { cabezaOidoCargar } = await import(pathToFileURL(SRC + "/src/lib/faro/cabeza-oido.ts").href);
const { cabezaCiudadanoCargar } = await import(pathToFileURL(SRC + "/src/lib/faro/cabeza-ciudadano.ts").href);
const { cabezaFormaCargar } = await import(pathToFileURL(SRC + "/src/lib/faro/cabeza-forma.ts").href);
const { cabezaFamiliaSegundaCargar } = await import(pathToFileURL(SRC + "/src/lib/faro/cabeza-familia-segunda.ts").href);

cabezaOidoCargar(JSON.parse(readFileSync(PESOS + "/cabeza-oido/pesos.json", "utf8")));
cabezaCiudadanoCargar(JSON.parse(readFileSync(PESOS + "/cabeza-ciudadano/pesos.json", "utf8")));
cabezaFormaCargar(JSON.parse(readFileSync(PESOS + "/cabeza-forma/pesos.json", "utf8")));
cabezaFamiliaSegundaCargar(JSON.parse(readFileSync(PESOS + "/cabeza-familia-segunda/pesos.json", "utf8")));

const base = libroId === "ENSAYO" ? new URL("../ensayo/", import.meta.url) : new URL(`../libros/${libroId}/`, import.meta.url);
const mundo = JSON.parse(readFileSync(new URL("./mundo.json", base), "utf8"));
const libro0 = JSON.parse(readFileSync(new URL("./libro.json", base), "utf8"));
if (!isLedgerDeep(libro0)) {
  console.error("el libro no carga");
  process.exit(4);
}
const turnos = JSON.parse(readFileSync(new URL("./turnos.json", base), "utf8"));
const HOY = mundo.hoy;
const KEY = HOY.slice(0, 7);

function diffLibro(antes, despues) {
  const ids = (st) => {
    const m = new Map();
    for (const b of Object.values(st.months)) for (const ln of b.lines) m.set(ln.id, ln);
    return m;
  };
  const a = ids(antes), d = ids(despues);
  const nuevas = [...d.keys()].filter((id) => !a.has(id)).map((id) => d.get(id));
  const borradas = [...a.keys()].filter((id) => !d.has(id));
  const cambiadas = [...d.keys()].filter((id) => a.has(id) && JSON.stringify(a.get(id)) !== JSON.stringify(d.get(id)));
  return { nuevas, borradas, cambiadas, saldosAntes: antes.accountSnaps, saldosDespues: despues.accountSnaps };
}

function turno(st, clean, lang, ses) {
  const names = makeNamer(st.structure, lang);
  const ctx = { ledger: st, lang, today: HOY, display: st.settings.display, makeId: () => "id-" + Math.random().toString(16).slice(2), now: `${HOY}T18:00:00.000Z` };
  if (ses.crear?.propuesta) {
    if (/^(olv[ií]dalo|cancel|cancela|d[eé]jalo|forget it|cancel it|stop)$/i.test(clean)) {
      ses.crear = null;
      return { via: "crear-olvido", texto: "Dejado así: no creo nada." };
    }
    const step = crearRespuesta(st, lang, names, ses.crear.propuesta, clean);
    ses.crear = { step, propuesta: step.kind === "pregunta" ? step.propuesta : null, pending: ses.crear.pending };
    return { via: "crear-respuesta", extra: step, texto: step.question || step.echo || "" };
  }
  if (ses.relato?.kind === "ask" && ["concepto", "monto", "accion", "origen", "destino"].includes(ses.relato.missing)) {
    const esPregunta = classifyBankQuestion(clean).isQuestion;
    const solo = parseRelato(st, KEY, lang, names, clean, HOY);
    if (!esPregunta && solo.kind === "unknown" && !/^(olv[ií]dalo|cancel|cancela|d[eé]jalo|forget it|cancel it|stop)$/i.test(clean)) {
      const rr = parseRelatoRespuesta(st, KEY, lang, names, ses.relatoRaw, ses.relato.missing, clean, HOY);
      if (rr.kind !== "unknown") {
        ses.relato = rr;
        return { via: "relato-respuesta", extra: rr, texto: rr.echo || rr.question || "" };
      }
    }
  }
  if (ses.programa?.kind === "ask") {
    const esPregunta = classifyBankQuestion(clean).isQuestion;
    const solo = parsePrograma(st, KEY, lang, names, clean, HOY);
    if (!esPregunta && (solo.kind === "unknown" || solo.kind === "ask") && !/^(olv[ií]dalo|cancel|cancela|d[eé]jalo|forget it|cancel it|stop)$/i.test(clean)) {
      const pr2 = parsePrograma(st, KEY, lang, names, `${ses.programaRaw} ${clean}`, HOY);
      if (pr2.kind !== "unknown") {
        ses.programa = pr2;
        ses.programaRaw = `${ses.programaRaw} ${clean}`;
        return { via: "programa-respuesta", extra: pr2, texto: pr2.echo || pr2.question || "" };
      }
    }
  }
  if (ses.orden && (ses.orden.kind === "ask" || (ses.orden.kind === "order" && esRefinamientoOrden(clean)))) {
    const esPregunta = classifyBankQuestion(clean).isQuestion;
    const solo = parseOrden(st, KEY, lang, names, clean, HOY);
    if (!esPregunta && solo.kind === "unknown" && !/^(olv[ií]dalo|cancel|cancela|d[eé]jalo|forget it|cancel it|stop)$/i.test(clean)) {
      const or2 = parseOrdenRespuesta(st, KEY, lang, names, ses.ordenRaw, clean, HOY);
      if (or2.kind !== "unknown" && (or2.kind !== "ask" || (ses.orden.kind === "ask" && or2.missing !== ses.orden.missing))) {
        if (or2.kind === "ask") ses.ordenRaw = `${ses.ordenRaw} ${clean}`;
        ses.orden = or2;
        return { via: "orden-respuesta", extra: or2, texto: or2.echo || or2.question || or2.text || "" };
      }
    }
  }
  ses.relato = null; ses.programa = null; ses.orden = null;
  if (!ses.crear?.propuesta) ses.crear = null;

  const ent = analizarEntrega(clean);
  if (ent.salida === "bloqueado") return { via: "exportacion-bloqueada", texto: "Entendido: no exporto nada." };
  if (ent.salida === "tarjeta") return { via: "exportacion-tarjeta", extra: ent, texto: "" };
  if (ent.salida === "preguntar" && ent.puntaje?.entrega >= 4) return { via: "exportacion-pregunta", texto: "" };

  let relatoDesnudo = null, relatoAccion = null;
  const cls = classifyBankQuestion(clean);
  if (!cls.isQuestion) {
    const rr = parseRelato(st, KEY, lang, names, clean, HOY);
    if (rr.kind !== "unknown") {
      if (rr.kind === "drafts" && rr.bareOnly) relatoDesnudo = rr;
      else if (rr.kind === "ask" && rr.bareAsk) relatoAccion = rr;
      else { ses.relato = rr; ses.relatoRaw = clean; return { via: "relato", extra: rr, texto: rr.echo || rr.question || "" }; }
    }
    const pr = (relatoDesnudo || relatoAccion) ? { kind: "unknown" } : parsePrograma(st, KEY, lang, names, clean, HOY);
    if (pr.kind !== "unknown") { ses.programa = pr; ses.programaRaw = clean; return { via: "programa", extra: pr, texto: pr.echo || pr.question || "" }; }
    if (!relatoDesnudo && !relatoAccion) {
      const orr = parseOrden(st, KEY, lang, names, clean, HOY);
      if (orr.kind !== "unknown") { ses.orden = orr; ses.ordenRaw = clean; return { via: "orden", extra: orr, texto: orr.echo || orr.question || orr.text || "" }; }
    }
    if (!relatoDesnudo && !relatoAccion) {
      const cm = clean.match(/^(?:crea|crear|create)\s+(?:una?\s+|la\s+|the\s+)?(?:categor[ií]a|subcategor[ií]a|category|subcategory)?\s*(?:llamada\s+|named\s+|called\s+)?["«"]?(.+?)["»"]?$/i);
      const nombre = cm?.[1]?.trim() ?? "";
      if (cm && nombre && !/\d/.test(nombre)) {
        const step = crearInicio(st, lang, names, nombre);
        ses.crear = { step, propuesta: step.kind === "pregunta" ? step.propuesta : null, pending: null };
        return { via: "crear", extra: step, texto: step.question || step.echo || "" };
      }
    }
  }
  ses.hilo = alPreguntar(ses.hilo, ctx.now);
  const fu = answerFollowUp(st, KEY, lang, names, clean, ctx, HOY, ses.frame, "completo", []);
  let r = fu ?? answerBankQuestion(st, KEY, lang, names, clean, ctx, HOY, undefined, "completo", [], ses.convo, ses.frame, { advisorName: null, greetPending: false, callIndex: 0, cierreCordial: false }, ses.hilo);
  ses.hilo = aplicarTurno(ses.hilo, clean, ctx.now, { respondido: r.kind === "answer" });
  if (relatoDesnudo && r.kind === "unknown") { ses.relato = relatoDesnudo; ses.relatoRaw = clean; return { via: "relato-desnudo", extra: relatoDesnudo, texto: relatoDesnudo.echo || "" }; }
  if (relatoAccion && r.kind === "unknown") { ses.relato = relatoAccion; ses.relatoRaw = clean; return { via: "relato-accion", extra: relatoAccion, texto: relatoAccion.question || "" }; }
  if (r.kind === "unknown") {
    const ac = acuseSolo(clean);
    if (ac) return { via: "acuse", texto: "" };
    const orr = parseOrden(st, KEY, lang, names, clean, HOY);
    if (orr.kind !== "unknown") { ses.orden = orr; ses.ordenRaw = clean; return { via: "orden-reserva", extra: orr, texto: orr.echo || orr.question || orr.text || "" }; }
  }
  if (r.kind === "answer") ses.frame = r.frame ?? null;
  return { via: fu ? "seguimiento" : "cascada", kind: r.kind, family: r.family ?? null, texto: r.verdict ?? "", pieces: r.pieces ?? [], crudo: r };
}

function confirmar(st, ses, lang) {
  const names = makeNamer(st.structure, lang);
  if (ses.relato?.kind === "drafts") return settleRelatoDrafts(st, ses.relato.drafts, lang);
  if (ses.programa?.kind === "drafts") return settleProgramaDrafts(st, ses.programa.drafts);
  if (ses.orden?.kind === "order") return applyOrdenDraft(st, ses.orden.order);
  if (ses.crear?.step?.kind === "borrador" || ses.crear?.step?.draft) {
    const draft = ses.crear.step.draft ?? ses.crear.step;
    return applyCrearDraft(st, names, draft, ses.crear.pending, "crear-1").state;
  }
  return st;
}

const out = [];
let st = JSON.parse(JSON.stringify(libro0));
let ses = { frame: null, convo: null, hilo: sesionVacia(), relato: null, programa: null, orden: null, crear: null, relatoRaw: "", programaRaw: "", ordenRaw: "" };
let hiloActual = null;
for (const t of turnos) {
  const abre = t.hilo ?? t.id;
  if (abre !== hiloActual) {
    st = JSON.parse(JSON.stringify(libro0));
    ses = { frame: null, convo: null, hilo: sesionVacia(), relato: null, programa: null, orden: null, crear: null, relatoRaw: "", programaRaw: "", ordenRaw: "" };
    hiloActual = abre;
  }
  const antes = JSON.parse(JSON.stringify(st));
  const lang = t.idioma === "en" ? "en" : "es";
  const r = turno(st, t.texto.trim(), lang, ses);
  let despues = st;
  let confirmado = false;
  if (t.confirmar) {
    despues = confirmar(st, ses, lang);
    confirmado = despues !== st;
    st = despues;
  }
  // «sí» escrito: se registra aparte, sin tratarlo como toque
  out.push({
    id: t.id, texto: t.texto, via: r.via, respuesta: r.texto, borrador: r.extra ?? null,
    confirmado, libro: diffLibro(antes, st),
  });
}
writeFileSync(new URL("./respuestas.json", base), JSON.stringify(out, null, 1));
console.log("ensayo", out.length, libroId);
