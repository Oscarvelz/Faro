/**
 * 1.3.530 · LA HISTORIA SE PLIEGA (pedido de Oscar con su captura de
 * Carlos): la tarjeta del préstamo (LoanCard, una sola para Me deben y
 * Debo) ya no enseña la cola entera de pagos — plegada, la bandeja
 * enseña solo el último pago con su porcentaje y su fecha; «Ver la
 * historia» despliega lo prestado, cada pago y hoy; el pliegue se
 * recuerda por tarjeta y nace plegado.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const loans = readFileSync(new URL("../../components/faro/loans.tsx", import.meta.url), "utf8");
const debts = readFileSync(new URL("../../components/faro/debts.tsx", import.meta.url), "utf8");
const debtsCss = readFileSync(new URL("../../components/faro/debts.css", import.meta.url), "utf8");

test("la historia nace plegada y se recuerda por tarjeta", () => {
  assert.ok(loans.includes("faro-story-"), "la llave del pliegue vive por id de préstamo");
  assert.ok(loans.includes('localStorage.getItem(storyKey) === "1"'), "solo un «1» guardado la nace abierta: el resto, plegada");
  assert.ok(loans.includes("localStorage.setItem(storyKey, next"), "al tocarla se guarda como quedó");
});

test("plegada enseña el último pago; el botón despliega la cola entera", () => {
  assert.ok(loans.includes('className="loan-story is-folded"'), "la forma plegada es la misma historia, en su resumen");
  assert.ok(loans.includes("lastRow"), "el resumen es la fila del último pago, con su porcentaje y su fecha");
  assert.ok(loans.includes('data-anchor="loan-story-fold"'), "el pliegue tiene su puerta nombrada");
  assert.ok(loans.includes("Ver la historia") && loans.includes("See the story"), "el botón se explica en los dos idiomas");
  assert.ok(loans.includes("Plegar la historia") && loans.includes("Fold the story"), "abierta, el mismo botón la pliega");
});

test("los dos lados pasan su id: Me deben y Debo pliegan igual", () => {
  assert.ok(debts.includes("storyId={row.id}"), "Me deben pasa el id de su préstamo");
  assert.ok(loans.includes("storyId={loan.id}"), "Debo pasa el id del suyo");
  assert.ok(debtsCss.includes(".loan-story-fold"), "la pastilla del pliegue tiene su forma en la hoja de la casa");
});
