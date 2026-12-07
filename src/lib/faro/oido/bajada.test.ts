// Ola 681 — la bajada de la mente por tajadas. El defecto de la casa: cada trozo
// de ~47 MB corría entero por la página y se guardaba con un put atómico; el
// teléfono mataba la página a mitad y el put interrumpido no guardaba nada, así
// que cada intento empezaba de cero y moría en la misma pared (Faro «sacaba» a
// Oscar y pedía la huella al volver). Aquí se mide el mecanismo nuevo con red y
// disco falsos: tajadas con Range, reanudación al byte, refresco del enlace,
// caída al flujo cuando el servidor no honra Range, y error con causa cuando
// una tajada agota sus intentos. Datos sintéticos solamente.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { BajadaError, bajarPorTajadas, type DestinoTajadas, type PedirRango } from "./bajada.ts";

const FUENTE = (() => {
  const b = new Uint8Array(1000);
  for (let i = 0; i < b.length; i++) b[i] = (i * 7 + 3) % 251;
  return b;
})();

function discoFalso(previo?: Uint8Array) {
  let datos = previo ? new Uint8Array(previo) : new Uint8Array(0);
  const destino: DestinoTajadas = {
    size: async () => datos.byteLength,
    truncar: async (n) => { datos = datos.slice(0, n); },
    anexar: async (buf) => { const d = new Uint8Array(datos.byteLength + buf.byteLength); d.set(datos); d.set(buf, datos.byteLength); datos = d; },
  };
  return { destino, leer: () => datos };
}

/** Un servidor que honra Range sobre FUENTE y anota cada pedido. */
function servidorRangos(pedidos: { desde: number; hasta: number }[]) {
  const pedir: PedirRango = async (_url, desde, hasta) => {
    pedidos.push({ desde, hasta });
    return { status: 206, cuerpo: FUENTE.subarray(desde, hasta + 1), rangoInicio: desde };
  };
  return pedir;
}

const sinDormir = async () => {};

describe("bajada por tajadas (ola 681)", () => {
  it("baja el trozo entero en tajadas y el disco queda byte a byte igual", async () => {
    const { destino, leer } = discoFalso();
    const pedidos: { desde: number; hasta: number }[] = [];
    let avance = 0;
    await bajarPorTajadas({
      total: FUENTE.byteLength, destino, urlInicial: "u1",
      refrescarUrl: async () => "u2", pedir: servidorRangos(pedidos),
      alAvanzar: (n) => { avance += n; }, tajada: 300, dormir: sinDormir,
    });
    assert.deepEqual(leer(), FUENTE);
    assert.equal(avance, FUENTE.byteLength);
    assert.deepEqual(pedidos.map((p) => p.desde), [0, 300, 600, 900]);
    assert.equal(pedidos[3].hasta, 999);
  });

  it("reanuda en el byte exacto: lo ya guardado no se vuelve a pedir", async () => {
    const { destino, leer } = discoFalso(FUENTE.subarray(0, 450));
    const pedidos: { desde: number; hasta: number }[] = [];
    let avance = 0;
    await bajarPorTajadas({
      total: FUENTE.byteLength, destino, urlInicial: "u1",
      refrescarUrl: async () => "u2", pedir: servidorRangos(pedidos),
      alAvanzar: (n) => { avance += n; }, tajada: 300, dormir: sinDormir,
    });
    assert.deepEqual(leer(), FUENTE);
    assert.equal(pedidos[0].desde, 450);
    assert.equal(avance, 550);
  });

  it("un archivo guardado más grande que el trozo se rehace desde cero", async () => {
    const grande = new Uint8Array(1200).fill(9);
    const { destino, leer } = discoFalso(grande);
    const pedidos: { desde: number; hasta: number }[] = [];
    await bajarPorTajadas({
      total: FUENTE.byteLength, destino, urlInicial: "u1",
      refrescarUrl: async () => "u2", pedir: servidorRangos(pedidos),
      alAvanzar: () => {}, tajada: 300, dormir: sinDormir,
    });
    assert.deepEqual(leer(), FUENTE);
    assert.equal(pedidos[0].desde, 0);
  });

  it("el enlace caducado (403) se firma de nuevo y la tajada sigue", async () => {
    const { destino, leer } = discoFalso();
    let firmas = 0;
    const pedir: PedirRango = async (url, desde, hasta) => {
      if (url === "u1") return { status: 403 };
      return { status: 206, cuerpo: FUENTE.subarray(desde, hasta + 1), rangoInicio: desde };
    };
    await bajarPorTajadas({
      total: FUENTE.byteLength, destino, urlInicial: "u1",
      refrescarUrl: async () => { firmas++; return "u2"; }, pedir,
      alAvanzar: () => {}, tajada: 300, dormir: sinDormir,
    });
    assert.deepEqual(leer(), FUENTE);
    assert.equal(firmas, 1);
  });

  it("sin Range (200) el cuerpo corre al disco por el flujo y el archivo se rehace", async () => {
    const { destino, leer } = discoFalso(FUENTE.subarray(0, 200));
    const flujo = new ReadableStream<Uint8Array>({
      start(ctl) {
        ctl.enqueue(FUENTE.subarray(0, 400));
        ctl.enqueue(FUENTE.subarray(400));
        ctl.close();
      },
    });
    const pedir: PedirRango = async () => ({ status: 200, cuerpoFlujo: flujo });
    let avance = 0;
    await bajarPorTajadas({
      total: FUENTE.byteLength, destino, urlInicial: "u1",
      refrescarUrl: async () => "u2", pedir,
      alAvanzar: (n) => { avance += n; }, tajada: 300, dormir: sinDormir,
    });
    assert.deepEqual(leer(), FUENTE);
    assert.equal(avance, FUENTE.byteLength);
  });

  it("una tajada que siempre falla agota sus tres intentos y lo bajado queda en el disco", async () => {
    const { destino, leer } = discoFalso();
    let llamadas = 0;
    const pedir: PedirRango = async (_url, desde, hasta) => {
      llamadas++;
      if (desde === 0) return { status: 206, cuerpo: FUENTE.subarray(0, hasta + 1), rangoInicio: 0 };
      return { status: 500 };
    };
    await assert.rejects(
      bajarPorTajadas({
        total: FUENTE.byteLength, destino, urlInicial: "u1",
        refrescarUrl: async () => "u2", pedir,
        alAvanzar: () => {}, tajada: 300, dormir: sinDormir,
      }),
      (e: unknown) => e instanceof BajadaError && e.causa === "servidor",
    );
    assert.equal(llamadas, 1 + 3);
    assert.deepEqual(leer(), FUENTE.subarray(0, 300));
  });
});
