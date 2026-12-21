/* CAPTURA 984 · «TU DÍA EN BREVE» (pieza de Oscar del 2026-12-21,
 * diseño adjudicado en el brief v2 del widget): el resumen diario
 * del Asesor se compone como función pura del libro, con la regla
 * editorial del brief (vencimientos primero, mañana cerrando
 * contra QUEDA, ayer solo con causa, el colchón solo al moverse),
 * nace a su hora en la primera apertura del día, se congela en su
 * primera presentación y vive en Tus preguntas.
 *
 * La cerca prueba el motor con el libro de prueba de la casa y los
 * pines de las superficies: los ajustes con sus defectos y su
 * puerta de hora, la composición con sus cercas de forma (tres
 * líneas como mucho, cada una con su fecha de hecho y su fuente),
 * y el cableado de la caja, del pliegue de Ajustes y del Manual. */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { libroPrueba, HOY_PRUEBA } from "./libro-prueba.ts";
import { componerResumenDia, horaDeNacimiento, resumenDeFecha, resumenDiaAjustesDe, resumenPrevio, resumenTocaHoy, RESUMEN_DIA_DEFECTO } from "./resumen-dia.ts";
import { isLedgerDeep } from "./defaults.ts";
import type { ResumenDiaGuardado } from "./types.ts";

const fmt = (minor: number) => `$${(minor / 100).toFixed(2)}`;

test("984 · los ajustes: defectos de la pieza y caída con desconfianza", () => {
  const libro = libroPrueba();
  assert.deepEqual(resumenDiaAjustesDe(libro), RESUMEN_DIA_DEFECTO);
  const roto = libroPrueba();
  roto.settings.resumenDia = { on: "sí" as never, hora: "25:99", horaFinde: "07:30", widget: false, ayer: true };
  const leidos = resumenDiaAjustesDe(roto);
  assert.equal(leidos.on, true, "un interruptor dañado cae a su defecto");
  assert.equal(leidos.hora, "08:00", "una hora imposible cae a las 8:00");
  assert.equal(leidos.horaFinde, "07:30", "la hora sana del fin de semana queda");
  assert.equal(leidos.widget, false, "el interruptor sano del widget queda");
  // La puerta del libro acepta la forma nueva y rechaza la rota.
  const conAjustes = libroPrueba();
  conAjustes.settings.resumenDia = { on: true, hora: "07:00", horaFinde: "09:00", widget: true, ayer: false };
  assert.equal(isLedgerDeep(conAjustes), true);
  const conResumen = libroPrueba();
  conResumen.resumenesDia = [{ fecha: HOY_PRUEBA, at: "2026-11-28T13:00:00.000Z", lineas: [{ texto: "Hoy nada vence.", fechaHecho: HOY_PRUEBA, fuente: ["cobros.cuotas"] }] }];
  assert.equal(isLedgerDeep(conResumen), true);
  const resumenRoto = libroPrueba();
  resumenRoto.resumenesDia = [{ fecha: 3 as never, at: "x", lineas: [] }];
  assert.equal(isLedgerDeep(resumenRoto), false, "un resumen sin su forma no pasa la puerta");
});

test("984 · la hora de nacimiento: entre semana y fin de semana, y la puerta de la hora", () => {
  const a = { ...RESUMEN_DIA_DEFECTO, hora: "07:00", horaFinde: "10:00" };
  // 2026-12-21 es lunes; 2026-12-26 es sábado.
  assert.equal(horaDeNacimiento(a, "2026-12-21"), "07:00");
  assert.equal(horaDeNacimiento(a, "2026-12-26"), "10:00");
  const lunes8 = new Date("2026-12-21T08:00:00");
  const lunes759 = new Date("2026-12-21T07:59:00");
  assert.equal(resumenTocaHoy({ ...a, hora: "08:00" }, lunes8), true, "a la hora elegida, nace");
  assert.equal(resumenTocaHoy({ ...a, hora: "08:00" }, lunes759), false, "antes de la hora, no nace");
  assert.equal(resumenTocaHoy({ ...a, on: false, hora: "08:00" }, lunes8), false, "apagado, no nace");
});

test("984 · la composición: tres líneas como mucho, cada una con su fecha y su fuente verdadera", () => {
  const libro = libroPrueba();
  const r = componerResumenDia(libro, { fecha: HOY_PRUEBA, lang: "es", fmt, previo: null });
  assert.ok(r.lineas.length >= 1 && r.lineas.length <= 3, "entre una y tres líneas");
  for (const ln of r.lineas) {
    assert.ok(ln.texto.length > 0, "la línea dice algo");
    assert.match(ln.fechaHecho, /^\d{4}-\d{2}-\d{2}$/, "la línea lleva la fecha de su hecho");
    assert.ok(ln.fuente.length >= 1, "la línea cita su fuente");
  }
  // Sin resumen previo, ninguna línea mide un movimiento: el
  // colchón no se dice sin vara (la cerca de la regla 5).
  assert.ok(!r.lineas.some((ln) => ln.fuente.includes("ahorros.colchon")), "sin previo, el colchón no nace");
  // La frase prohibida del brief no existe en el resumen.
  assert.ok(!r.lineas.some((ln) => /sobre tu ritmo/i.test(ln.texto)), "«sobre tu ritmo» no existe en el resumen");
  // En inglés compone en inglés.
  const rEn = componerResumenDia(libro, { fecha: HOY_PRUEBA, lang: "en", fmt, previo: null });
  assert.ok(rEn.lineas.length >= 1);
});

test("984 · el almacén: el resumen de una fecha y el previo contra el que se mide", () => {
  const libro = libroPrueba();
  const g1: ResumenDiaGuardado = { fecha: "2026-11-27", at: "2026-11-27T13:00:00.000Z", lineas: [], colchonMeses: 2.4 };
  const g2: ResumenDiaGuardado = { fecha: HOY_PRUEBA, at: "2026-11-28T13:00:00.000Z", lineas: [], colchonMeses: 2.6 };
  libro.resumenesDia = [g1, g2];
  assert.equal(resumenDeFecha(libro, HOY_PRUEBA)?.fecha, HOY_PRUEBA);
  assert.equal(resumenDeFecha(libro, "2026-11-26"), null);
  assert.equal(resumenPrevio(libro, HOY_PRUEBA)?.fecha, "2026-11-27");
  assert.equal(resumenPrevio(libro, "2026-11-27"), null);
});

test("984 · los pines de las superficies: la caja, el pliegue y el tema", () => {
  const caja = readFileSync(new URL("../../components/faro/ask-box.tsx", import.meta.url), "utf8");
  assert.match(caja, /data-anchor="resumen-dia"/, "la pieza vive en la caja");
  assert.match(caja, /data-anchor="resumen-dia-open"/, "su icono vive en la cabecera");
  assert.match(caja, /family: "resumen-dia"/, "su entrada del registro lleva su familia");
  assert.match(caja, /resumenTocaHoy\(ajustesDia/, "el nacimiento pasa por su puerta de hora");
  const pantallas = readFileSync(new URL("../../components/faro/screens.tsx", import.meta.url), "utf8");
  assert.match(pantallas, /<Fold id="resumendia"/, "el pliegue de Ajustes existe");
  assert.match(pantallas, /has\("settings\.resumen-dia"\)/, "el pliegue cuelga de su asiento");
  const temas = readFileSync(new URL("../manual/topics.ts", import.meta.url), "utf8");
  assert.match(temas, /id: "dia-en-breve"/, "el tema del Manual existe");
  const modos = readFileSync(new URL("./mode.ts", import.meta.url), "utf8");
  assert.match(modos, /"settings\.resumen-dia": E/, "el asiento es de Esencial, como leer lo nuevo");
});
