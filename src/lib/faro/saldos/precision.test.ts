import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { leerSaldos } from "./index.ts";
import { BANCO_SALDOS } from "./precision/index.ts";

/* EL CRUCE DEL BANCO DE PRECISIÓN CONTRA EL LECTOR SENTADO
 * (Paso 3, corte SALDOS, 2026-12-22): la misma medida que el
 * juez ❄️ corrió en su custodia sobre el lector sellado —
 * cada fila del banco de Grok se corre por el lector de la
 * casa y su salida entera se compara con la esperada, sin el
 * texto de las faltas; y cada figura servida se coteja contra
 * el campo que nombra, con su cita. El banco vive byte a byte
 * en ./precision/ y no se edita. */
const norm = (r: unknown) => JSON.parse(JSON.stringify(r, (k, v) => (k === "detalle" ? undefined : v)));
const eq = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

describe("saldos · el banco de precisión contra el lector", () => {
  test("las 19 filas salen exactas del lector", () => {
    assert.equal(BANCO_SALDOS.length, 19);
    for (const f of BANCO_SALDOS) {
      const r = leerSaldos(f.entrada.libro, { hoy: f.entrada.hoy });
      assert.ok(eq(norm(r), norm(f.esperado)), `la fila ${f.id} difiere de su esperado`);
    }
  });
  test("las 76 figuras servidas son el campo que nombran, con su cita", () => {
    let total = 0;
    for (const f of BANCO_SALDOS) {
      for (const fig of f.servida ?? []) {
        total++;
        const s = (f.esperado.saldos ?? [])[fig.posicion] as unknown as Record<string, unknown> | undefined;
        const campo = fig.campo === "diferencia" ? "diferenciaEnLectura" : fig.campo;
        assert.ok(s && JSON.stringify(s[campo]) === JSON.stringify(fig.valor), `figura desviada en ${f.id}`);
        assert.ok(fig.cita && fig.cita.sujeto && fig.cita.detalle, `figura sin cita en ${f.id}`);
      }
    }
    assert.equal(total, 76);
  });
});
