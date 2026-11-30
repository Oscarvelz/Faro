import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { emptyVisits, parseVisits, recordVisit, settingDoorTarget, SETTING_FREQUENT_MIN } from "./setting-visits.ts";

/* 1.3.534 · EL AJUSTE A LA MANO (pedido de Oscar): la puerta de la fila
 * de la ficha Plegar nace con una sugerencia, vive del último ajuste
 * mientras aprende y nombra el frecuente solo cuando el patrón manda:
 * cinco aperturas o más y más que ningún otro. En empate, el último. */

const ALL = new Set(["lang", "theme", "presentaciones", "novedades", "structure"]);

test("puerta · sin historial: la sugerencia de arranque, y el lugar nace ocupado", () => {
  assert.deepEqual(settingDoorTarget(emptyVisits(), ALL), { kind: "start", id: "presentaciones" });
});

test("puerta · con visitas bajo el umbral: manda el último ajuste abierto", () => {
  let v = emptyVisits();
  v = recordVisit(v, "theme");
  v = recordVisit(v, "lang");
  assert.deepEqual(settingDoorTarget(v, ALL), { kind: "last", id: "lang" });
  assert.equal(v.counts.theme, 1);
  assert.equal(v.counts.lang, 1);
});

test("puerta · el frecuente nace en el umbral exacto y manda sobre el último", () => {
  let v = emptyVisits();
  for (let i = 0; i < SETTING_FREQUENT_MIN - 1; i++) v = recordVisit(v, "theme");
  v = recordVisit(v, "lang");
  assert.deepEqual(settingDoorTarget(v, ALL), { kind: "last", id: "lang" }, "con cuatro no basta");
  v = recordVisit(v, "theme");
  assert.deepEqual(settingDoorTarget(v, ALL), { kind: "frequent", id: "theme" }, "con cinco y mandando, es el frecuente");
});

test("puerta · en empate arriba manda el último, no un frecuente fingido", () => {
  let v = emptyVisits();
  for (let i = 0; i < SETTING_FREQUENT_MIN; i++) { v = recordVisit(v, "theme"); v = recordVisit(v, "lang"); }
  assert.deepEqual(settingDoorTarget(v, ALL), { kind: "last", id: "lang" });
});

test("puerta · un pliegue que la vista no trae nunca se promete", () => {
  let v = emptyVisits();
  for (let i = 0; i < SETTING_FREQUENT_MIN + 2; i++) v = recordVisit(v, "novedades");
  const sinNovedades = new Set(["lang", "theme", "presentaciones", "structure"]);
  assert.deepEqual(settingDoorTarget(v, sinNovedades), { kind: "start", id: "presentaciones" });
});

test("puerta · el conteo sobrevive el viaje a texto y vuelve entero", () => {
  let v = emptyVisits();
  v = recordVisit(v, "theme");
  v = recordVisit(v, "theme");
  const back = parseVisits(JSON.stringify(v));
  assert.deepEqual(back, v);
  assert.deepEqual(parseVisits("no es json"), emptyVisits());
  assert.deepEqual(parseVisits(null), emptyVisits());
  assert.deepEqual(parseVisits('{"counts":{"theme":"x","lang":2},"last":7}'), { counts: { lang: 2 }, last: null });
});

test("puerta · la fila la ofrece junto a la ficha y cada apertura cuenta", () => {
  const screens = readFileSync(new URL("../../components/faro/screens.tsx", import.meta.url), "utf8");
  assert.match(screens, /data-anchor="setting-door"/, "la puerta vive en la fila de la ficha");
  assert.match(screens, /recordSettingVisit\(id\)/, "abrir un pliegue cuenta la visita");
  const pres = readFileSync(new URL("../../components/faro/presentacion.tsx", import.meta.url), "utf8");
  assert.match(pres, /faro:open-presentaciones/, "la puerta puede abrir Presentaciones, que vive en su tarjeta");
});
