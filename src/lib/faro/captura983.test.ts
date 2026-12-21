/* CAPTURA 983 · LOS PUNTEADOS QUE VIAJAN (pieza de Oscar del
 * 2026-12-21, relayada por Inspiration): los nombres citados en la
 * procedencia («De dónde sale esta cifra») llevan el punteado de la
 * casa y viajan a la puerta de su función, por la misma resolución
 * que las acciones de la respuesta (topicForAction en la caja).
 * La cerca de la pieza: el nombre sin puerta única NO lleva
 * punteado y queda en texto plano — un enlace que no viaja es
 * promesa falsa (regla 6 de la ley de envoltorio).
 *
 * Esta cerca prueba las dos mitades con los módulos reales:
 * (1) la resolución de puertas sobre el mapa entero — las fuentes
 * que la casa cita de verdad resuelven su puerta, y el conjunto
 * sin puerta existe y es el que la fila pinta en plano;
 * (2) los pines de fuente de la caja: la fila resuelve por
 * topicForAction, la rama con puerta pinta .term-link y navega
 * por goTopic con la ruta del tema, y la rama sin puerta pinta
 * el nombre en un span desnudo. */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FARO_FUNCTION_MAP, FUNCTION_TOPIC } from "./askmap.ts";
import { MANUAL_TOPICS, findTopic } from "../manual/topics.ts";

/** La misma resolución que la caja aplica en topicForAction. */
function puertaDe(id: string) {
  const tid = FUNCTION_TOPIC[id];
  const byMap = tid ? findTopic(tid) : null;
  if (byMap?.go) return byMap;
  return MANUAL_TOPICS.find((t) => t.go && (t.keys ?? []).includes(id)) ?? null;
}

test("983 · las fuentes que la casa cita resuelven su puerta, y el conjunto sin puerta existe", () => {
  // Las fuentes que las olas de la cita exacta asentaron como las
  // citadas de verdad (971/976/978): cada una tiene puerta única.
  for (const id of ["ahorros.stock", "cobros.debo", "cobros.mideben", "cobros.tarjetas", "libros.lineas", "historial.stream", "presupuestos.cierres", "presupuestos.cuenta"]) {
    assert.ok(puertaDe(id), `${id} debería resolver su puerta`);
  }
  // Toda entrada de FUNCTION_TOPIC resuelve a un tema con ruta
  // (la ley de captura355, aquí sobre la resolución de la fila).
  for (const [id, tid] of Object.entries(FUNCTION_TOPIC)) {
    const t = findTopic(tid);
    assert.ok(t?.go, `${id} → ${tid} debería tener ruta`);
  }
  // El mapa entero, contado: hay funciones con puerta y funciones
  // sin ella; las segundas son las que la fila pinta en plano.
  let conPuerta = 0;
  let sinPuerta = 0;
  for (const f of FARO_FUNCTION_MAP) {
    if (puertaDe(f.id)) conPuerta++;
    else sinPuerta++;
  }
  assert.ok(conPuerta > 0, "el mapa debería tener funciones con puerta");
  assert.ok(sinPuerta > 0, "el mapa debería tener funciones sin puerta: la rama plana es real");
});

test("983 · la fila de procedencia: punteado solo con puerta, y el viaje es el de las acciones", () => {
  const caja = readFileSync(new URL("../../components/faro/ask-box.tsx", import.meta.url), "utf8");
  // La fila resuelve la puerta de cada fuente por la misma función
  // que las acciones de la respuesta.
  assert.match(caja, /topic: topicForAction\(fn\.id\)/);
  // La rama con puerta viste la forma de la casa y su toque
  // entrega el tema a la puerta de la fila.
  assert.match(caja, /className="term-link" data-anchor="ask-source-door" onClick=\{\(\) => onDoor\(topic\)\}/);
  // La rama sin puerta pinta el nombre en un span desnudo, sin la
  // clase del punteado: nada en la fila finge un viaje que no hay.
  const filas = caja.slice(caja.indexOf("function SourceRows"));
  assert.match(filas, /: \(\s*<span>\{name\}<\/span>\s*\)/);
  // El sitio de la llamada ata la puerta de la fila a la misma vía
  // que las acciones de la respuesta: goTopic con el tema y su
  // ruta, desde «preguntar-asesor».
  assert.match(caja, /onDoor=\{\(topic\) => goTopic\(topic\.id, topic\.go!, "preguntar-asesor"\)\}/);
});
