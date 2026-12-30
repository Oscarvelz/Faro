/* EL ASIENTO DEL PARQUE DE LOS CONSEJOS: la prueba de
 * la casa sobre el libro de prueba. El parque junta
 * los módulos sentados (presupuesto, liquidez con su
 * ventana de fin de mes, auditor) y los lectores de
 * metas y de corte, decide los consejos y les da voz;
 * aquí se fija su cuenta entera sobre el libro de
 * prueba, la proyección cruzada contra el adaptador de
 * presupuesto, la voz de los cinco consejos en su
 * forma exacta y la sombra asentada a la salida de la
 * cascada sin tocar lo servido. */
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { libroPrueba, HOY_PRUEBA, KEY_PRUEBA } from "./libro-prueba.ts";
import { makeNamer } from "./defaults.ts";
import { answerBankQuestion } from "./ask2.ts";
import { consejosSombra } from "./adaptador-consejos.ts";
import { fraseConsejo } from "./consejos-voz/index.ts";
import { presupuestoSombra } from "./adaptador-presupuesto.ts";

describe("consejos-asiento · el parque sobre el libro de prueba", () => {
  test("la cuenta entera: un disparo, el de la categoría pasada, con su voz", () => {
    const state = libroPrueba();
    const names = makeNamer(state.structure, "es");
    const { sombra, resultado } = consejosSombra(state, KEY_PRUEBA, HOY_PRUEBA, "es", (id) => names.cat(id), (id) => names.catalog(id));
    assert.equal(sombra.disparados, 1);
    assert.equal(sombra.categoriaDisparada, 1);
    assert.equal(sombra.saldoNegativo, 0);
    assert.equal(sombra.metaAtrasada, 0);
    assert.equal(sombra.cobroDuplicado, 0);
    assert.equal(sombra.tarjetaCercaDelCorte, 0);
    assert.equal(sombra.faltas, 0);
    /* Las abstenciones declaradas, en su cuenta: este
     * libro no declara metas con plazo ni cortes de
     * tarjeta, y sus líneas no forman cuentas de
     * liquidez nombradas. */
    assert.equal(sombra.metasLeidas, 0);
    assert.equal(sombra.tarjetasLeidas, 0);
    assert.equal(sombra.cuentas, 0);
    const unico = resultado.consejos[0];
    assert.equal(unico.tipo, "categoria_disparada");
    if (unico.tipo === "categoria_disparada") {
      assert.equal(unico.categoria, "Alimentos");
      assert.equal(unico.tope, 500);
      assert.equal(unico.gastado, 542.5);
      assert.equal(unico.exceso, 42.5);
    }
    assert.deepEqual(sombra.voces, ["Alimentos va pasada de su presupuesto: gastaste 542.50 de un tope de 500, 42.50 por encima, el 108.50 por ciento."]);
  });

  test("la proyección cruzada: la vista de la categoría es la salida del módulo sentado", () => {
    const state = libroPrueba();
    const names = makeNamer(state.structure, "es");
    const directo = presupuestoSombra(state, KEY_PRUEBA, (id) => names.cat(id), (id) => names.catalog(id)).resultado;
    const pasada = directo.porCategoria.find((x) => x.estado === "pasado");
    assert.ok(pasada);
    const { resultado } = consejosSombra(state, KEY_PRUEBA, HOY_PRUEBA, "es", (id) => names.cat(id), (id) => names.catalog(id));
    const consejo = resultado.consejos.find((x) => x.tipo === "categoria_disparada");
    assert.ok(consejo && consejo.tipo === "categoria_disparada");
    if (consejo && consejo.tipo === "categoria_disparada" && pasada) {
      assert.equal(consejo.categoria, pasada.categoria);
      assert.equal(consejo.gastado, pasada.gastado);
      assert.equal(consejo.tope, pasada.tope);
    }
  });

  test("la sombra llega a la salida de la cascada y lo servido no cambia", () => {
    const state = libroPrueba();
    const names = makeNamer(state.structure, "es");
    const r = answerBankQuestion(state, KEY_PRUEBA, "es", names, "¿Cuánto gasté este mes?", null as never, HOY_PRUEBA);
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") {
      assert.ok(r.sombraConsejos, "sin sombra de consejos");
      assert.equal(r.sombraConsejos?.disparados, 1);
      assert.match(r.verdict, /gastaste|gasté|fueron/i);
    }
  });

  test("la voz de los cinco consejos es la verificada del parque, en su forma exacta", () => {
    /* La subida (2026-12-21): la voz provisional de
     * este asiento murió; sirve la voz verificada de
     * la casa (consejos-voz/), sin moneda nombrada y con
     * la cifra como la dice la casa. */
    assert.equal(
      fraseConsejo({ tipo: "saldo_negativo", cuenta: "Chase", saldo: 200, comprometido: 260, libre: -60, fechaCruce: "2026-11-20", yaNegativo: false } as never, "es"),
      "En Chase te faltan 60 para fin de mes: tu saldo es 200, los compromisos suman 260 y el cruce es el 20 de noviembre de 2026.",
    );
    assert.equal(
      fraseConsejo({ tipo: "saldo_negativo", cuenta: "Chase", saldo: -25, comprometido: 40, libre: -65, fechaCruce: null, yaNegativo: true } as never, "es"),
      "En Chase tu saldo ya es negativo: está en -25 y te faltan 65 para fin de mes.",
    );
    assert.equal(
      fraseConsejo({ tipo: "meta_atrasada", nombre: "Carro", objetivo: 1000, ahorrado: 300, esperado: 500, atraso: 200, diasRestantes: 40, ritmoDiario: 17.5, vencida: false } as never, "es"),
      "Carro va atrasada: llevas 300 de 1,000 y a su ritmo hoy deberías llevar 500; te faltan 200 y el ritmo que falta es 17.50 por día, con 40 días por delante.",
    );
    assert.equal(
      fraseConsejo({ tipo: "meta_atrasada", nombre: "Carro", objetivo: 1000, ahorrado: 300, esperado: 1000, atraso: 700, diasRestantes: 0, ritmoDiario: null, vencida: true } as never, "en"),
      "Carro has already come due unmet: you have 300 of 1,000 and you are 700 short.",
    );
    assert.equal(
      fraseConsejo({ tipo: "cobro_duplicado", certeza: "hecho", lineas: [3, 7], monto: 45, cuenta: "Chase", fecha: "2026-11-05" } as never, "es"),
      "Hay un cobro duplicado: 45 en Chase el 5 de noviembre de 2026, en las líneas 3 y 7 del libro.",
    );
    assert.equal(
      fraseConsejo({ tipo: "cobro_duplicado", certeza: "sospecha", lineas: [3, 7], monto: 45, cuenta: "Chase", fecha: "2026-11-05" } as never, "es"),
      "Parece un cobro duplicado: 45 en Chase el 5 de noviembre de 2026, en las líneas 3 y 7 del libro.",
    );
    assert.equal(
      fraseConsejo({ tipo: "tarjeta_cerca_del_corte", cuenta: "Visa", saldo: 645, fechaCorte: "2026-12-02", diasParaCorte: 4 } as never, "es"),
      "Visa corta el 2 de diciembre de 2026 (en 4 días) y su saldo es 645.",
    );
  });

  test("la subida sirve: la respuesta trae las frases en su campo cuando el parque dispara", () => {
    const state = libroPrueba();
    const names = makeNamer(state.structure, "es");
    const r = answerBankQuestion(state, KEY_PRUEBA, "es", names, "¿cuánto gasté en alimentos este mes?", null as never, HOY_PRUEBA);
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") {
      /* En este árbol la extensión del universo sirve
       * detrás de los cinco en el mismo campo: la
       * primera frase es la de los cinco y el campo
       * entero se fija en la batería de la extensión.
       * ENMIENDA 1.3.993: el programa sin saldo añade
       * sus 19 frases del censo de diciembre contra el
       * libre negativo de este libro: el campo entero
       * pasa de 8 a 27. */
      assert.equal(r.consejos?.[0], "Alimentos va pasada de su presupuesto: gastaste 542.50 de un tope de 500, 42.50 por encima, el 108.50 por ciento.");
      assert.equal((r.consejos ?? []).length, 27);
    }
  });
});
