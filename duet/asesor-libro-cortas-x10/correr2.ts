/* EL CORREDOR (libro ×10, el mismo del libro de preguntas cortas; guarda los borradores enteros) · reproduce el turno de la caja (ask-box.tsx, función ask) para una sesión
 * fresca: sin pin, sin marco, sin conversación, sin nombre del Asesor, modo Completo,
 * todas las funciones encendidas. Las cuatro cabezas se cargan con los pesos publicados
 * en main (dist) y cada llamada queda contada (copia instrumentada de la fuente).
 * La mente ONNX (oído de la caja, 236 MB) NO corre aquí: lo mudo queda mudo. */
import { readFileSync, writeFileSync } from "node:fs";
import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion, answerFollowUp, classifyBankQuestion } from "../src/lib/faro/ask2.ts";
import { alPreguntar, sesionVacia } from "../src/lib/faro/libreta.ts";
import { parsePrograma, parseRelato } from "../src/lib/faro/relato.ts";
import { parseOrden } from "../src/lib/faro/orden.ts";
import { acuseSolo } from "../src/lib/faro/acuse.ts";
import { analizarEntrega } from "../src/lib/faro/expediente/mapa-entrega.ts";
import { cabezaOidoCargar } from "../src/lib/faro/cabeza-oido.ts";
import { cabezaCiudadanoCargar } from "../src/lib/faro/cabeza-ciudadano.ts";
import { cabezaFormaCargar } from "../src/lib/faro/cabeza-forma.ts";
import { cabezaFamiliaSegundaCargar } from "../src/lib/faro/cabeza-familia-segunda.ts";
import { PERFILES, HOY, libroDe } from "./libros2.ts";

const D = process.argv[2] ?? "/home/claude/dist2/";
cabezaOidoCargar(JSON.parse(readFileSync(D + "cabeza-oido/pesos.json", "utf8")));
cabezaCiudadanoCargar(JSON.parse(readFileSync(D + "cabeza-ciudadano/pesos.json", "utf8")));
cabezaFormaCargar(JSON.parse(readFileSync(D + "cabeza-forma/pesos.json", "utf8")));
cabezaFamiliaSegundaCargar(JSON.parse(readFileSync(D + "cabeza-familia-segunda/pesos.json", "utf8")));

const preguntas = JSON.parse(readFileSync(new URL("./turnos.json", import.meta.url), "utf8")) as { id: string; perfil: string; nucleo: string; clave: string; tipo: string; q: string }[];
const KEY = HOY.slice(0, 7);
const out: unknown[] = [];
const G = globalThis as any;
G.__VOTOS ??= {};   // corrección tras el sello (corrida 1 anulada): no reemplazar el objeto que las cabezas ya tomaron al importarse
G.__CONTAR = true;
const porPerfil = new Map(PERFILES.map((p) => [p.id, p]));
for (const pr of preguntas) {
  const st = libroDe(porPerfil.get(pr.perfil)!);   // libro fresco por pregunta
  const names = makeNamer(st.structure, "es");
  const ctx = { ledger: st, lang: "es" as const, today: HOY, display: st.settings.display, makeId: () => "id", now: `${HOY}T18:00:00.000Z` };
  const clean = pr.q.trim();
  const antes = JSON.stringify(G.__VOTOS);
  let via = "cascada", r: any = null, extra: any = null;
  const ent = analizarEntrega(clean);
  if (ent.salida === "bloqueado") via = "exportacion-bloqueada";
  else if (ent.salida === "tarjeta") via = "exportacion-tarjeta";
  else if (ent.salida === "preguntar" && ent.puntaje.entrega >= 4) via = "exportacion-pregunta";
  let relatoDesnudo: any = null, relatoAccion: any = null;
  if (via === "cascada") {
    const cls = classifyBankQuestion(clean);
    if (!cls.isQuestion) {
      const rr: any = parseRelato(st, KEY, "es", names, clean, HOY);
      if (rr.kind !== "unknown") {
        if (rr.kind === "drafts" && rr.bareOnly) relatoDesnudo = rr;
        else if (rr.kind === "ask" && rr.bareAsk) relatoAccion = rr;
        else { via = "relato"; extra = rr; }
      }
      if (via === "cascada") {
        const pg: any = (relatoDesnudo || relatoAccion) ? { kind: "unknown" } : parsePrograma(st, KEY, "es", names, clean, HOY);
        if (pg.kind !== "unknown") { via = "programa"; extra = pg; }
      }
      if (via === "cascada" && !relatoDesnudo && !relatoAccion) {
        const or: any = parseOrden(st, KEY, "es", names, clean, HOY);
        if (or.kind !== "unknown") { via = "orden"; extra = or; }
      }
      if (via === "cascada" && !relatoDesnudo && !relatoAccion && /^(?:crea|crear|create)\s+/i.test(clean)) via = "crear";
    }
  }
  if (via === "cascada") {
    const hilo = alPreguntar(sesionVacia(), ctx.now);
    const fu = answerFollowUp(st, KEY, "es", names, clean, ctx as any, HOY, null, "completo", []);
    r = fu ?? answerBankQuestion(st, KEY, "es", names, clean, ctx as any, HOY, undefined, "completo", [], null, null, { advisorName: null, greetPending: false, callIndex: 0, cierreCordial: false }, hilo);
    if (r.kind === "unknown" && relatoDesnudo) { via = "relato-desnudo"; extra = relatoDesnudo; }
    else if (r.kind === "unknown" && relatoAccion) { via = "relato-accion"; extra = relatoAccion; }
    else if (r.kind === "unknown") {
      const ac = acuseSolo(clean);
      if (ac) via = "acuse";
      else { const or: any = parseOrden(st, KEY, "es", names, clean, HOY); if (or.kind !== "unknown") { via = "orden-reserva"; extra = or; } }
    }
  }
  const despues = JSON.stringify(G.__VOTOS);
  out.push({ ...pr, via, kind: r?.kind ?? null, family: r?.family ?? null, verdict: r?.verdict ?? null,
    pieces: (r?.pieces ?? []).map((x: any) => ({ label: x.label, minor: x.minor, currency: x.currency })), note: r?.note ?? null,
    extra: extra ? { kind: extra.kind, missing: extra.missing ?? null, question: extra.question ?? null, echo: extra.echo ?? null,
      drafts: (extra.drafts ?? []).map((d: any) => ({ op: d.op, minor: d.amountMinor, cur: d.currency, concept: d.concept, date: d.date, from: d.from?.label ?? null, to: d.to?.label ?? null })) } : null,
    cabezasTocadas: antes !== despues });
}
writeFileSync(new URL("./respuestas.json", import.meta.url), JSON.stringify(out, null, 1));
writeFileSync(new URL("./votos.json", import.meta.url), JSON.stringify(G.__VOTOS, null, 1));
console.log("corridas", out.length);
