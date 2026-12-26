/* SONDA del «sí» sobre la fuente 1.3.1083 (bd989b2). Reproduce el turno de la caja (ask-box.tsx, función ask)
 * para dos turnos seguidos con la sesión de la libreta viva entre ellos, como hiloRef en la caja.
 * Libros sintéticos del libro ×10 (P1 córdobas, P2 dólares). Ningún dato real. */
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { makeNamer } from "../../src/lib/faro/defaults.ts";
import { answerBankQuestion, answerFollowUp, classifyBankQuestion } from "../../src/lib/faro/ask2.ts";
import { alPreguntar, aplicarTurno, registrarActoDeTarjeta, sesionVacia, type SesionHilo } from "../../src/lib/faro/libreta.ts";
import { parsePrograma, parseRelato } from "../../src/lib/faro/relato.ts";
import { parseOrden } from "../../src/lib/faro/orden.ts";
import { acuseSolo } from "../../src/lib/faro/acuse.ts";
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
const filas = (st: any) => Object.values(st.months ?? {}).reduce((n: number, m: any) => n + (m.lines?.length ?? 0), 0);
const huella = (st: any) => createHash("sha256").update(JSON.stringify(st)).digest("hex").slice(0, 16);

function turno(st: any, hilo: SesionHilo, clean: string, now: string) {
  const names = makeNamer(st.structure, "es");
  const ctx: any = { ledger: st, lang: "es", today: HOY, display: st.settings.display, makeId: () => "id", now };
  const ent = analizarEntrega(clean);
  if (ent.salida !== "nada" && (ent.salida === "bloqueado" || ent.salida === "tarjeta" || (ent.salida === "preguntar" && ent.puntaje.entrega >= 4))) return { via: "exportacion", hilo };
  let rd: any = null, ra: any = null;
  const cls = classifyBankQuestion(clean);
  if (!cls.isQuestion) {
    const rr: any = parseRelato(st, KEY, "es", names, clean, HOY);
    if (rr.kind !== "unknown") {
      if (rr.kind === "drafts" && rr.bareOnly) rd = rr;
      else if (rr.kind === "ask" && rr.bareAsk) ra = rr;
      else { if (rr.kind === "drafts") hilo = registrarActoDeTarjeta(hilo, clean, now); return { via: "tarjeta-relato:" + rr.kind, hilo, extra: rr.echo ?? rr.question ?? null }; }
    }
    if (!rd && !ra) {
      const pg: any = parsePrograma(st, KEY, "es", names, clean, HOY); if (pg.kind !== "unknown") return { via: "programa", hilo };
      const or: any = parseOrden(st, KEY, "es", names, clean, HOY); if (or.kind !== "unknown") return { via: "orden", hilo };
    }
  }
  hilo = alPreguntar(hilo, now);
  const fu = answerFollowUp(st, KEY, "es", names, clean, ctx, HOY, null, "completo", []);
  const r: any = fu ?? answerBankQuestion(st, KEY, "es", names, clean, ctx, HOY, undefined, "completo", [], null, null, { advisorName: null, greetPending: false, callIndex: 0, cierreCordial: false }, hilo);
  hilo = aplicarTurno(hilo, clean, now, { respondido: r.kind === "answer" });
  if (r.kind === "unknown" && rd) return { via: "tarjeta-desnuda", hilo };
  if (r.kind === "unknown" && ra) return { via: "tarjeta-accion", hilo };
  if (r.kind === "unknown" && acuseSolo(clean)) return { via: "acuse", hilo };
  return { via: "cascada", hilo, kind: r.kind, verdict: r.verdict ?? null, draft: r.draft ?? null, actions: r.actions ?? null, source: r.source ?? null };
}
const casos: [string, string[]][] = [
  ["P2", ["pagué la luz, 650", "sí"]], ["P1", ["pagué la luz, 650", "sí"]],
  ["P2", ["sí"]], ["P1", ["sí"]],
  ["P1", ["pagué la luz, 650", "si"]], ["P1", ["pagué la luz, 650", "dale"]], ["P1", ["pagué la luz, 650", "no"]],
  ["P1", ["envié 1000 de remesa", "sí"]], ["P1", ["le di 500 a mi mamá", "sí"]], ["P2", ["recibí la remesa, $150", "sí"]],
  ["P1", ["gasté 300 en la pulpería", "sí"]], ["P2", ["I paid the electric bill, 65", "yes"]],
];
for (const [pid, turnos] of casos) {
  const p = PERFILES.find((x) => x.id === pid)!; const st: any = libroDe(p);
  const f0 = filas(st), h0 = huella(st);
  let hilo = sesionVacia(); const salida: any[] = [];
  turnos.forEach((t, i) => { const r: any = turno(st, hilo, t, `${HOY}T18:0${i}:00.000Z`); hilo = r.hilo; delete r.hilo; salida.push({ t, ...r }); });
  console.log(JSON.stringify({ perfil: pid, moneda: st.settings.display, filasAntes: f0, filasDespues: filas(st), libroIgual: h0 === huella(st), turnos: salida, borradorFinal: hilo.borrador ? { moneda: hilo.borrador.moneda, monto: hilo.borrador.monto } : null, actosPila: hilo.actos.length, espera: hilo.esperaConfirmacion }));
}
