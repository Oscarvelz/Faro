import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { acuseSolo, sinMuletillas } from "./acuse";
describe("acuse sin acción", () => {
  it("atrapa los acuses solos", () => {
    for (const t of ["ok", "Okis", "Dale!", "gracias", "Muchas gracias 🙏", "Bueno", "good", "Awesome!", "ok gracias", "dale, gracias"]) assert.notEqual(acuseSolo(t), null);
    assert.equal(acuseSolo("ok gracias"), "gracias");
    assert.equal(acuseSolo("Chale"), "frustracion");
    assert.equal(acuseSolo("me lleva"), "frustracion");
    assert.equal(acuseSolo("ok"), "ok");
  });
  it("no toca preguntas", () => {
    for (const t of ["¿voy bien?", "Voy bien?", "bien o mal este mes", "ok cuánto gasté", "gracias, ¿y en comida?", "dale 500 a mamá", "¿es bueno ahorrar 20%?", "listo el pago de la renta?"]) assert.equal(acuseSolo(t), null);
  });
  it("recorta el borde", () => {
    assert.equal(sinMuletillas("Ok, ¿cuánto gasté en comida este mes?"), "¿cuánto gasté en comida este mes?");
    assert.equal(sinMuletillas("Dale. Y en gasolina cuánto llevo"), "Y en gasolina cuánto llevo");
    assert.equal(sinMuletillas("cuánto debo en la Chase? gracias"), "cuánto debo en la Chase?");
    assert.equal(sinMuletillas("cuánto debo, ok"), "cuánto debo");
    assert.equal(sinMuletillas("¿es bueno ahorrar el 20%?"), "¿es bueno ahorrar el 20%?");
    assert.equal(sinMuletillas("bien o mal este mes"), "bien o mal este mes");
  });
});
