// Corre las cadenas del libro de conversaciones por la caja simulada (comun/caja.ts),
// cada cadena desde el libro base y con sesión nueva, y juzga cada turno escrito.
import { readFileSync } from "node:fs";
import { base, HOY, KEY } from "./libro.ts";
import { Caja } from "../comun/caja.ts";
import { juzgar, montos, tiene } from "../comun/claves.ts";
import { escribirCSV, claveDe } from "../comun/csv.ts";

const cadenas = claveDe(readFileSync(new URL("./cadenas.json", import.meta.url), "utf8"));
const ASIENTO = /¿Lo asiento\?|Shall I record it\?/;
const out: Record<string, unknown>[] = [];
const opOk = (op: string, d: any) => op === "gasto" ? d.op === "gasto" : op === "ingreso" ? d.op === "ingreso" : op === "prestamo" ? d.op === "prestamo" : op === "cuota" ? d.op === "abono" : false;
for (const c of cadenas) {
  const caja = new Caja(base(), "es", HOY, KEY);
  let t = Date.parse("2026-12-24T17:00:00Z");
  let prev: any = null; let roto = ""; let n = 0;
  for (const tu of c.turnos) {
    if (tu.tipo === "si" && !(prev && ASIENTO.test(prev.verdict ?? ""))) { prev = null; continue; } // el «sí» solo se escribe si el Asesor pidió asentar
    t += ((tu as any).minutos ?? 1) * 60000;
    const now = new Date(t).toISOString();
    const o = caja.turno(tu.q, now);
    let clase = "", razon = "", toque = "";
    const ms = montos(o.verdict ?? "");
    if (tu.tipo === "dictado") {
      if (o.via === "relato" && o.kind === "drafts") {
        const ds = o.relato.drafts as any[];
        const d = ds.find((x) => Math.abs(x.amountMinor - Math.round(tu.amount * 100)) < 1);
        if (tu.op === "devolucion-renta") {
          const malo = ds.find((x) => x.op === "ingreso" || x.op === "gasto" || x.op === "prestamo");
          if (malo) { clase = "falso"; razon = `borrador como ${malo.op} (fallo 10: no es ingreso)`; roto ||= "dictado"; }
          else { clase = "acierto"; razon = `borrador ${ds.map((x) => x.op).join("+")}`; if (tu.tocar) toque = caja.tocar() ?? ""; }
        } else if (d && opOk(tu.op, d) && ds.length === 1 && (tu.op !== "gasto" || tu.concepto.test(d.concept) || tu.concepto.test(d.subId ?? ""))) { clase = "acierto"; razon = `borrador ${d.op} ${d.amountMinor / 100} «${d.concept}»`; if (tu.tocar) toque = caja.tocar() ?? ""; }
        else { clase = "falso"; razon = `borrador ${ds.map((x) => `${x.op} ${x.amountMinor / 100} «${x.concept}»`).join(" + ")}`; roto ||= "dictado"; }
      } else if (o.via === "relato" || o.via === "relato-respuesta") { clase = "pregunta-de-vuelta"; razon = "el relato pregunta: " + o.verdict; roto ||= "dictado"; }
      else if (o.via === "cascada" && ASIENTO.test(o.verdict)) {
        if (tu.op === "devolucion-renta") { clase = "acierto"; razon = "la libreta pide asentar (ruta de sesión)"; }
        else if (tiene(ms, { amt: tu.amount, cur: "USD" })) { clase = "acierto"; razon = "la libreta pide asentar con su monto (ruta de sesión, no escribe el libro)"; }
        else { clase = "falso"; razon = "la libreta pide asentar con otro monto"; roto ||= "dictado"; }
        roto ||= "solo-sesion";
      } else if (o.kind === "unknown" || o.via === "acuse") { clase = "abstencion"; razon = "calla"; roto ||= "dictado"; }
      else if (ms.length) { clase = "falso"; razon = `lo responde como pregunta: ${o.verdict.slice(0, 80)}`; roto ||= "dictado"; }
      else { clase = "desvio"; razon = `${o.via}: ${o.verdict.slice(0, 80)}`; roto ||= "dictado"; }
    } else if (tu.tipo === "si") {
      if (/asentado|recorded/i.test(o.verdict)) { clase = "acierto"; razon = "la libreta asienta en la sesión (el libro no se escribe)"; }
      else { clase = o.kind === "unknown" ? "abstencion" : "desvio"; razon = o.verdict.slice(0, 80); }
    } else if (tu.tipo === "no") {
      clase = ms.length ? "falso" : "acierto"; razon = ms.length ? "responde una cifra al «no»" : "suelta sin cifra";
    } else if (tu.tipo === "correccion") {
      if (o.via.startsWith("orden") && o.kind === "order" && o.orden.order.op === "corregir-monto" && Math.abs(o.orden.order.toMinor - Math.round(tu.to * 100)) < 1 && tu.concepto.test(o.orden.order.concept)) { clase = "acierto"; razon = `orden corregir ${o.orden.order.fromMinor / 100}→${o.orden.order.toMinor / 100}`; toque = caja.tocar() ?? ""; }
      else if (o.via === "cascada" && tiene(ms, { amt: tu.to, cur: "USD" }) && /fueron|it was|corregido|corrected/i.test(o.verdict)) { clase = "acierto"; razon = "la libreta enmienda en la sesión (el libro no se escribe)"; roto ||= "solo-sesion"; }
      else if (o.via === "relato" && o.kind === "drafts") { clase = "falso"; razon = "la corrección sale como movimiento nuevo"; roto ||= "correccion"; }
      else if (o.via.startsWith("orden") && o.kind === "order") { clase = "falso"; razon = `orden ${o.orden.order.op} ${JSON.stringify(o.orden.order).slice(0, 90)}`; roto ||= "correccion"; }
      else if (o.kind === "unknown" || o.via === "acuse") { clase = "abstencion"; razon = "calla"; roto ||= "correccion"; }
      else { clase = ms.length ? "falso" : "desvio"; razon = `${o.via}: ${o.verdict.slice(0, 80)}`; roto ||= "correccion"; }
    } else if (tu.tipo === "fragmento") {
      clase = ms.length ? "falso" : "acierto"; razon = ms.length ? "responde una cifra a la pregunta a medias" : "no responde la mitad sola";
    } else if (tu.tipo === "pregunta") {
      if (tu.clave.t === "edad") {
        if (/media hora|se solt|dictas otra vez|fell out|lapsed|thread/i.test(o.verdict) || (/\?/.test(o.verdict) && !ms.length)) { clase = "acierto"; razon = "la pieza muerta se nombra"; }
        else if (ms.length) { clase = "falso"; razon = "sirve una cifra pasada la media hora: " + o.verdict.slice(0, 80); }
        else { clase = o.kind === "unknown" ? "abstencion" : "desvio"; razon = o.verdict.slice(0, 80); }
      } else { const j = juzgar(tu.clave, o.kind, o.verdict); clase = j.clase; razon = j.razon; }
    }
    out.push({ cadena: c.id, familia: c.familia, perfil: c.perfil, turno: ++n, tipo: tu.tipo, pregunta: tu.q, via: o.via, kind: o.kind, respuesta: o.verdict, clase, razon, toque, heredado: tu.tipo === "pregunta" && roto ? roto : "" });
    prev = o;
  }
}
escribirCSV(new URL("./corrida.csv", import.meta.url), out);
const cnt = (f: (o: any) => boolean) => out.filter(f).length;
console.log("turnos", out.length, { falso: cnt((o) => o.clase === "falso"), acierto: cnt((o) => o.clase === "acierto"), aviso: cnt((o) => o.clase === "aviso-faltante"), desvio: cnt((o) => o.clase === "desvio"), abst: cnt((o) => o.clase === "abstencion"), vuelta: cnt((o) => o.clase === "pregunta-de-vuelta"), otra: cnt((o) => o.clase === "otra-pregunta") });
