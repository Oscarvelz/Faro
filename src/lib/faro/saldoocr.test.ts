/* EL BANCO DEL LECTOR DEL SALDO EN FOTO (Paso 3, segundo corte,
 * 2026-12-22): textos OCR inventados de pantallas de banco y de
 * estados de cuenta, en los dos idiomas. La ley del lector: solo
 * el monto rotulado como saldo entra; el de apertura, el mínimo
 * y el promedio no son el saldo; sin rótulo no hay lectura. */
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { parseSaldoShot } from "./saldoocr.ts";

describe("saldoocr · el saldo rotulado", () => {
  test("la pantalla del banco en español: saldo disponible en córdobas, con su pista", () => {
    const r = parseSaldoShot("Banco Nacional\nCuenta de ahorros\nSaldo disponible\nC$ 12,450.00\nActualizado hoy");
    assert.ok(r);
    assert.equal(r.balanceMinor, 1245000);
    assert.equal(r.currency, "NIO");
    assert.equal(r.pista, "Banco Nacional");
  });
  test("la pantalla en inglés: available balance con el monto en la misma línea", () => {
    const r = parseSaldoShot("Chase\nTotal Checking\nAvailable balance $2,314.09\nPresent balance $2,400.00");
    assert.ok(r);
    assert.equal(r.balanceMinor, 231409);
    assert.equal(r.currency, "USD");
  });
  test("el estado de cuenta: el saldo actual manda y el anterior no entra", () => {
    const r = parseSaldoShot("Estado de cuenta\nSaldo anterior: $650.00\nSaldo actual: $700.00\nFecha de corte: 15/11/2026");
    assert.ok(r);
    assert.equal(r.balanceMinor, 70000);
    assert.equal(r.fecha, "2026-11-15");
  });
  test("el saldo mínimo no es el saldo: el disponible manda", () => {
    const r = parseSaldoShot("Saldo mínimo requerido $25.00\nSaldo disponible $410.75");
    assert.ok(r);
    assert.equal(r.balanceMinor, 41075);
  });
  test("el rótulo en una línea y el monto en la siguiente", () => {
    const r = parseSaldoShot("Mi cuenta\nSaldo\n$1,020.50");
    assert.ok(r);
    assert.equal(r.balanceMinor, 102050);
  });
  test("los últimos dígitos viajan como pista", () => {
    const r = parseSaldoShot("Cuenta ****4821\nSaldo $96.10");
    assert.ok(r);
    assert.equal(r.balanceMinor, 9610);
    assert.equal(r.ultimos, "4821");
  });
});

describe("saldoocr · sin rótulo no hay lectura", () => {
  test("una foto de movimientos sin saldo rotulado no da lectura", () => {
    assert.equal(parseSaldoShot("Compra en tienda $45.20\nDepósito $300.00\nTotal $345.20"), null);
  });
  test("un monto grande sin rótulo no se toma", () => {
    assert.equal(parseSaldoShot("Resumen del mes\n1,234.56\nGracias por su visita"), null);
  });
  test("solo el saldo de apertura no da lectura", () => {
    assert.equal(parseSaldoShot("Saldo anterior: $650.00\nSin movimientos"), null);
  });
  test("el texto vacío no da lectura", () => {
    assert.equal(parseSaldoShot(""), null);
  });
});
