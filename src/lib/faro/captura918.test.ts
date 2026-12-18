import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

/* OLA 918 · LA AYUDA ATERRIZA ABRIENDO SU SECCIÓN (orden de Oscar,
 * 2026-12-18, con sus fotos): tocar el ajuste desde la ayuda mandaba a
 * Ajustes, pero si el grupo que contiene el ajuste estaba plegado, el
 * pliegue ni existía en la pantalla y Faro se disculpaba — «Eso no está
 * visible en esta pantalla ahora mismo» — en vez de aterrizar donde
 * decía. El oyente de faro-open de Ajustes abría solo el pliegue, con
 * una lista escrita a mano a la que le faltaban cinco asientos, y nunca
 * abría el grupo. La cura no añade un mecanismo: el salto usa la puerta
 * entera de la casa (goToSetting, la del buscador de ajustes), que abre
 * el grupo, abre el pliegue, cuenta la visita y desliza hasta él. Estas
 * pruebas clavan la forma de la cura; el banco con toques reales prueba
 * el aterrizaje. */

const screens = readFileSync(new URL("../../components/faro/screens.tsx", import.meta.url), "utf8");

test("918 · la lista escrita a mano del oyente viejo ya no existe", () => {
  assert.ok(!screens.includes('"lang", "theme", "modo", "guest", "structure", "rate", "keys", "gestures", "backup", "banks", "account", "widget", "askpresets", "novedades"'), "la lista vieja de pliegues quedó fuera");
});

test("918 · el oyente atiende solo asientos del registro y pasa por la puerta de la casa", () => {
  assert.match(screens, /if \(!\(id in SETTING_NAMES\)\) return;/);
  assert.match(screens, /goSettingRef\.current\(id\);/);
  assert.match(screens, /useEffect\(\(\) => \{ goSettingRef\.current = goToSetting; \}\);/);
});

test("918 · la puerta abre el grupo antes que el pliegue", () => {
  assert.match(screens, /const cluster = SETTING_CLUSTER\[id\];\s*if \(cluster\) writeCluster\(cluster, false\);/);
  assert.match(screens, /setOpenFold\(id\);/);
});

test("918 · el mapa de grupos cubre los cinco asientos que la lista vieja no abría", () => {
  const block = screens.slice(screens.indexOf("const SETTING_CLUSTER"), screens.indexOf("};", screens.indexOf("const SETTING_CLUSTER")));
  for (const id of ["asklearned", "acerca", "presentaciones", "share", "perfil"]) {
    assert.match(block, new RegExp(`${id}:`), `SETTING_CLUSTER nombra ${id}`);
  }
});

test("918 · la misma puerta dentro de la misma ventana se atiende una sola vez", () => {
  assert.match(screens, /lastDoorRef\.current\.id === id && now - lastDoorRef\.current\.at < 2500/);
});
