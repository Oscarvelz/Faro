/* CONTEO: cada orden del libro ×10, turno 1 por la ruta de la caja; si cae en la confirmación de la libreta, ¿había borrador desnudo o pregunta desnuda guardados? Y turno 2 = «sí». */
import { readFileSync, writeFileSync } from "node:fs";
import { makeNamer } from "../../src/lib/faro/defaults.ts";
import { answerBankQuestion, answerFollowUp, classifyBankQuestion } from "../../src/lib/faro/ask2.ts";
import { alPreguntar, aplicarTurno, sesionVacia } from "../../src/lib/faro/libreta.ts";
import { parsePrograma, parseRelato } from "../../src/lib/faro/relato.ts";
import { parseOrden } from "../../src/lib/faro/orden.ts";
import { settleRelatoDrafts } from "../../src/lib/faro/relato-settle.ts";
import { confirmacionCedeATarjeta } from "../../src/lib/faro/si-escrito.ts";
import { analizarEntrega } from "../../src/lib/faro/expediente/mapa-entrega.ts";
import { cabezaOidoCargar } from "../../src/lib/faro/cabeza-oido.ts";
import { cabezaCiudadanoCargar } from "../../src/lib/faro/cabeza-ciudadano.ts";
import { cabezaFormaCargar } from "../../src/lib/faro/cabeza-forma.ts";
import { cabezaFamiliaSegundaCargar } from "../../src/lib/faro/cabeza-familia-segunda.ts";
import { PERFILES, HOY, libroDe } from "./libros2.ts";
const D = process.argv[2];
cabezaOidoCargar(JSON.parse(readFileSync(D + "cabeza-oido/pesos.json", "utf8")));
cabezaCiudadanoCargar(JSON.parse(readFileSync(D + "cabeza-ciudadano/pesos.json", "utf8")));
cabezaFormaCargar(JSON.parse(readFileSync(D + "cabeza-forma/pesos.json", "utf8")));
cabezaFamiliaSegundaCargar(JSON.parse(readFileSync(D + "cabeza-familia-segunda/pesos.json", "utf8")));
const KEY = HOY.slice(0, 7);
const T = (JSON.parse(readFileSync(new URL("./turnos.json", import.meta.url), "utf8")) as any[]).filter((x) => x.tipo === "orden");
const filas = (st: any) => Object.values(st.months ?? {}).reduce((n: number, m: any) => n + (m.lines?.length ?? 0), 0);
const c: Record<string, number> = {}; const add = (k: string) => (c[k] = (c[k] ?? 0) + 1);
const out: any[] = [];
for (const pr of T) {
  const st: any = libroDe(PERFILES.find((p) => p.id === pr.perfil)!); const names = makeNamer(st.structure, "es");
  const now = `${HOY}T18:00:00.000Z`, ctx: any = { ledger: st, lang: "es", today: HOY, display: st.settings.display, makeId: () => "id", now };
  const clean = pr.q.trim(); const ent = analizarEntrega(clean);
  if (ent.salida === "bloqueado" || ent.salida === "tarjeta" || (ent.salida === "preguntar" && ent.puntaje.entrega >= 4)) { add("exportacion"); continue; }
  let rd: any = null, ra: any = null, via = "";
  if (!classifyBankQuestion(clean).isQuestion) {
    const rr: any = parseRelato(st, KEY, "es", names, clean, HOY);
    if (rr.kind !== "unknown") { if (rr.kind === "drafts" && rr.bareOnly) rd = rr; else if (rr.kind === "ask" && rr.bareAsk) ra = rr; else via = "tarjeta:" + rr.kind; }
    if (!via && !rd && !ra) { if (parsePrograma(st, KEY, "es", names, clean, HOY).kind !== "unknown") via = "programa"; else if (parseOrden(st, KEY, "es", names, clean, HOY).kind !== "unknown") via = "orden"; }
  }
  if (via) { add(via); continue; }
  let hilo = alPreguntar(sesionVacia(), now);
  const fu = answerFollowUp(st, KEY, "es", names, clean, ctx, HOY, null, "completo", []);
  const r: any = fu ?? answerBankQuestion(st, KEY, "es", names, clean, ctx, HOY, undefined, "completo", [], null, null, { advisorName: null, greetPending: false, callIndex: 0, cierreCordial: false }, hilo);
  hilo = aplicarTurno(hilo, clean, now, { respondido: r.kind === "answer" });
  const conf = r.kind === "answer" && /¿Lo asiento\?$|Shall I record it\?$/.test(r.verdict ?? "") && hilo.esperaConfirmacion;
  if (!conf) { add(r.kind === "unknown" && rd ? "tarjeta-desnuda" : r.kind === "unknown" && ra ? "pregunta-desnuda" : "cascada-otra"); continue; }
  if (rd) { add("cura:cede-a-tarjeta:" + confirmacionCedeATarjeta(r, hilo, true, "es")); const f0 = filas(st); const s2 = settleRelatoDrafts(st, rd.drafts, "es"); add("cura:filas+" + (filas(s2) - f0)); add("cura:moneda-del-libro:" + rd.drafts.every((d: any) => d.currency === st.settings.display)); }
  const now2 = `${HOY}T18:01:00.000Z`; hilo = alPreguntar(hilo, now2);
  const r2: any = answerBankQuestion(st, KEY, "es", names, "sí", { ...ctx, now: now2 }, HOY, undefined, "completo", [], null, null, { advisorName: null, greetPending: false, callIndex: 0, cierreCordial: false }, hilo);
  const asentadoFalso = /asentado|recorded/.test(r2.verdict ?? "");
  const nio = st.settings.display === "NIO";
  const k = "libreta:" + (rd ? "con-borrador" : ra ? "con-pregunta" : "sin-nada"); add(k);
  if (asentadoFalso) add("si-dice-asentado");
  if (nio && /(^|[^C])\$\d/.test(r.verdict)) add("eco-$-en-libro-cordobas");
  if (rd && rd.drafts.some((d: any) => d.currency !== st.settings.display)) add("borrador-moneda-distinta-al-libro");
  out.push({ id: pr.id, q: clean, libro: st.settings.display, eco: r.verdict, si: r2.verdict, guardado: rd ? "borrador" : ra ? "pregunta" : "nada", borradores: rd ? rd.drafts.map((d: any) => ({ concepto: d.concept, monto: d.amountMinor / 100, moneda: d.currency, sub: d.subId, op: d.op })) : null });
}
console.log(JSON.stringify(c, null, 1));
writeFileSync(process.argv[3], JSON.stringify(out, null, 1));
