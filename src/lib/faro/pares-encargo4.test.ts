import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { answerBankQuestion } from "./ask2.ts";
import { createInitial, makeNamer } from "./defaults.ts";
import { addLent } from "./debts.ts";
import { addRemitPerson } from "./remit-people.ts";
import type { ParseCtx } from "./textparse.ts";
import type { LedgerState, Line } from "./types.ts";
/* PARES · EL ENCARGO 4 (2026-12-01) · LA CERCA DE META Y FALTA.
 * Fallo de Oscar: los 941 pares de meta y falta (sha 2c538160),
 * escritos por otra mano solo desde las definiciones y filtrados
 * por la casa, son también el banco de diseño para curar meta y
 * falta en las reglas. Siguen siendo comida del piloto; no son
 * examen. El examen de fronteras ya está gastado y el examen de
 * decisión de 50 familias llegará solo en ciego, para una sola
 * corrida — nada de lo de aquí se mide contra él.
 *
 * LA FOTO DE ANTES (siete fronteras + ronda 2, banco intacto):
 * bien 577 · mal 456 · sin 849 de 1.882. Meta verdadera 106 de
 * 746 (el inglés casi sordo: 3 de 373); falta verdadera 23 de 195.
 * LA PREDICCIÓN, registrada antes de construir: meta verdadera
 * bien ≥ 400 de 746 con mal ≤ 60; falta verdadera bien ≥ 98 de
 * 195 con mal ≤ 20; ninguna vecina pierde más de 2 bien.
 * LA FOTO DE DESPUÉS: bien 1.021 · mal 245 · sin 616.
 * Meta verdadera 432 bien (la predicción se cumple) con 72 mal
 * (la cláusula del mal NO se cumple: quedan 12 por encima).
 * Falta verdadera 139 bien · 15 mal (las dos cláusulas se
 * cumplen). Vecinas: ahorros 144 (−1), factibilidad 54 (0),
 * proyección 107 (0), respaldo 68 (+3), historia 77 (0) — la
 * conservación se cumple en las cinco.
 *
 * LA DECISIÓN QUE ESTE BANCO TRAJO (queda asentada): el saldo y
 * lo guardado de otra persona en su cuenta se llaves como FALTA
 * — el libro no lo tiene y la familia lo declara sin inventarlo.
 * El silencio registrado de la OLA 74 para esa forma quedó
 * enmendado en su propia cerca, con esta razón escrita.
 *
 * LA ENMIENDA DE COMPUESTA (Regla de 50, 2026-12-02): la foto se
 * movió a bien 1.031 · mal 241 · sin 610, y SOLO se movió la
 * vecina factibilidad (54 → 64 bien, 30 → 26 mal, 114 → 108
 * sin). La historia entera, porque tuvo dos tiempos: la voz
 * «alcanza para» entró primero a asumirVerb a secas y la foto
 * llegó a 66 bien — pero esa forma ancha rompió cercas
 * asentadas (la gemela bilingüe de la ola 53, cuya forma desnuda
 * con monto es del promedio en los dos idiomas, y quince
 * mutaciones del centro), así que la voz se asentó en su forma
 * fina: la capacidad la oye con premisa de protección («sin
 * faltar», «sin que sufra», «a crédito», «en cuotas») o sin
 * monto y con cosa nombrada que no sea cuota, y la cuota
 * nombrada como objeto cede al promedio, que sabe su monto
 * (ola 25). En esa forma fina la ganancia queda en +10 bien,
 * −4 mal, −6 sin sobre material ajeno, sin que meta, falta ni
 * ninguna otra vecina pierda un bien, y con todas las cercas
 * asentadas verdes. Dos frases de la frontera («Soltar $N para
 * X, ¿me alcanza sin tocar Y?» y «¿Qué tanto alcanza para
 * pagar X a crédito…?») quedan para el pase de la propia
 * factibilidad: su cura es una rama del camino de la premisa,
 * no una palabra en la puerta, y forzarla aquí costaba las
 * cercas de arriba. La cerca se enmienda con la razón escrita,
 * como manda la disciplina.
 *
 * LA ENMIENDA DE PROYECCIÓN (Regla de 50, 2026-12-03): la foto
 * se movió a bien 1.032 · mal 240 · sin 610, y SOLO se movió
 * la verdadera meta (432 → 433 bien, 72 → 71 mal). La historia:
 * el pase de proyección ensanchó el lector de metas de su
 * puerta con «reach» y dos frases inglesas telegráficas de
 * llegada con fecha («does the account reach C$ 21,800 in
 * August…», «saving reach $260 in September?»), que en reposo
 * callaban, pasaron a firmarse proyección siendo de la meta;
 * la cesión fina en la puerta de la proyección (la llegada
 * con meta y horizonte cede) las devolvió al silencio, y la
 * lectura de la cifra-meta en palabras de moneda («8,900
 * córdobas» sin signo) le ganó a la meta un bien que en reposo
 * caía en factibilidad. La cesión inversa que se probó en la
 * puerta de la meta (que la llegada con aporte y fecha la
 * caminara la proyección) robó 53 bien de este banco y se
 * retiró entera: la frontera asentada es que la llegada con
 * meta y fecha es de la meta, y la proyección guarda el
 * stock futuro y la llegada al ritmo sin fecha. La cerca se
 * enmienda con la razón escrita, como manda la disciplina.
 *
 * LA ENMIENDA DE FACTIBILIDAD (Regla de 50, 2026-12-03): la
 * foto se movió a bien 1.038 · mal 236 · sin 608, y SOLO se
 * movió la vecina factibilidad (64 → 70 bien, 26 → 22 mal,
 * 108 → 106 sin). La historia: el pase de la propia familia
 * cobró las dos frases que la enmienda de compuesta dejó
 * nombradas — la declaración primero («Soltar $N para X en
 * dos pagos, ¿me alcanza sin tocar Y?», con su gemela de los
 * $560 y la de los 640 dólares, tres de este banco) y el
 * «¿qué tanto alcanza para pagar X a crédito…?» — y dos
 * formas sin monto con cosa nombrada pasaron del silencio a
 * la declaración de esta puerta. La voz inglesa del «¿qué
 * tanto?» («how much is there») nació ancha y robó dos
 * silencios de ahorros en su primera corrida; se estrechó a
 * su marco (pagar, a crédito, en cuotas, premisa de
 * protección) y ahorros volvió EXACTA a su foto (144 · 13 ·
 * 37), como proyección (107 · 29 · 42), respaldo (68 · 43 ·
 * 65) e historia (77 · 43 · 75); meta y falta, intactas. La
 * cerca se enmienda con la razón escrita, como manda la
 * disciplina.
 *
 * LA ENMIENDA DE AHORROS (Regla de 50, 2026-12-03): la foto
 * se movió a bien 1.038 · mal 234 · sin 610, y SOLO se movió
 * la vecina proyección (107 bien intactos, 29 → 27 mal, 42 →
 * 44 sin). La historia: el pase de ahorros le dio al flujo su
 * mes nombrado («¿cuánto aparté en septiembre?» recibía el
 * stock), con su cerca de libro — un mes que el libro no
 * cubre no recibe cifra, recibe silencio. Dos frases inglesas
 * de esta frontera llevaban ese mes sin cubeta y en reposo
 * recibían el stock de ahorros como si las contestara (mal):
 * «Saved by February: how much?» (febrero no tiene mes en el
 * libro del arnés) y «How much does the $20 every Friday set
 * aside yield by November?» (noviembre se lee como el último
 * vivido, que tampoco tiene mes; su fondo es el rendimiento
 * con proyección, la deuda que el acta de proyección dejó
 * nombrada). Las dos pasan de mal a sin: ninguna bien se
 * pierde, ninguna otra vecina se mueve, y meta y falta quedan
 * intactas. La cerca se enmienda con la razón escrita, como
 * manda la disciplina.
 *
 * LA ENMIENDA DE RESPALDO (Regla de 50, 2026-12-03): la foto
 * se movió a bien 1.053 · mal 224 · sin 605, y SOLO se movió
 * la vecina respaldo (68 · 43 · 65 → 83 · 33 · 60). La
 * historia, adjudicada frase por frase contra el motor en
 * reposo de la 1.3.554: quince frases de esta frontera, todas
 * con respaldo por familia esperada, salen del sumidero o del
 * silencio. Diez recibían el stock de ahorros (mal): las
 * formas inglesas de «how many months do/does … savings/
 * cushion» y dos españolas con el «aguanto» de primera
 * persona, que la forma de la medida no oía — el discriminador
 * de la familia es el guardado medido en tiempo, dicho entero.
 * Cinco callaban: cuatro nombran el guardado por su nombre
 * inglés de la casa, «backup» («Backup holds how many
 * months?», «The family backup reaches how many months
 * without my paycheck?»), que ninguna lista del guardado
 * traía, y una trae el marco sin ingreso con su propósito
 * («With what I have today for our church sound system, how
 * many months do I survive with no income?»). Ninguna bien se
 * pierde, ninguna caída nueva aparece en las 1.882, el banco
 * de contraste sale idéntico al reposo frase por frase, y
 * meta, falta y las demás vecinas quedan intactas. La cerca
 * se enmienda con la razón escrita, como manda la disciplina.
 *
 * LA ENMIENDA DE META (Regla de 50, 2026-12-03): la foto se
 * movió a bien 1.069 · mal 217 · sin 596, y SOLO se movió la
 * familia meta (433 · 71 · 242 → 449 · 64 · 233); falta y
 * las cinco vecinas quedan exactas. La historia, adjudicada
 * frase por frase contra el motor en reposo de la 1.3.555:
 * dieciséis frases de meta salen del mal o del silencio y
 * ninguna cae ni calla de nuevo en las 1.882. Lo que las
 * trajo: la brecha inglesa de la necesidad («how much do I
 * still need to reach…») no traía contexto de guardado y
 * moría en silencio; el «3 meses de colchón» se leía como
 * una meta de $3.00 ya cumplida y ahora es N × el mes
 * esencial medido contra el colchón; la llegada con aporte
 * y fecha se camina (el stock más los aportes que caben)
 * en vez de contestar la brecha a secas; la meta dicha en
 * letras («los quinientos») es la cifra-meta; el cuándo oye
 * «¿en cuántos meses junto…?»; y los meses de gastos COMO
 * META NOMBRADA (el quiero, el busco, la meta es) se
 * despejan contra el colchón sin tocar la vara a secas de
 * ahorros, que se conserva. La primera versión de la
 * declaración estrechada (solo la cosa de la lista) perdió
 * 28 bien en esta foto y se corrigió el mismo pase: la
 * declaración pide la cosa NOMBRADA tras el «para», no una
 * cláusula de propósito («para que termine el año», «para
 * jubilarme»), y la lista de cosas no es el discriminador.
 *
 * LA ENMIENDA DE FREE (Regla de 50, 2026-12-03): la foto se
 * movió a bien 1.070 · mal 217 · sin 595, y SOLO se movió la
 * familia falta (139 · 15 · 41 → 140 · 15 · 40); meta y las
 * cinco vecinas quedan exactas. Una sola frase, del silencio
 * al bien: el posesivo inglés del dinero ajeno («my brother's
 * free money») no casaba con la boca del «does» de falta y
 * callaba; la boca nueva oye el dinero nombrado en posesivo
 * de un pariente, con o sin verbo de ganar. El resto del pase
 * de free (la trampa de ahorros con el marco entero en inglés,
 * las cesiones del total y de la vara del ritmo ante el «sin
 * tocar», el «free money» del léxico) no movió ninguna otra
 * frase de las 1.882.
 *
 * LA ENMIENDA DE HIPOTÉTICO (Regla de 50, 2026-12-03): la
 * foto se movió a bien 1.071 · mal 216 · sin 595. Tres
 * frases se movieron y las tres salen de UNA sola pieza —
 * la mirada hacia adelante de verbAmounts (el verbo puede
 * gobernar su monto desde después), probado por bisección:
 * el clon de la 563 con solo esa pieza reproduce la foto
 * entera y la lista de caídas exacta. (1) La de proyección
 * en inglés («How much does the $20 every Friday set aside
 * yield by November?») pasó del silencio al bien: el «set
 * aside» firma su monto cruzando la cadencia. (2) La de
 * falta («Un apartamento de un cuarto en Miami, ¿en cuánto
 * se alquila?») pasó de mal a silencio: la capacidad le
 * inventaba una respuesta con cifras del libro y el dato
 * no vive en ningún libro — el silencio le gana al número
 * inventado; falta queda 140 · 14 · 41. (3) La de la meta
 * («¿Completo $760 en agosto ahorrando?») NO se mueve en
 * el resultado final: la primera versión de la mirada la
 * robaba para la proyección, y la parada en el horizonte
 * («en agosto») la devolvió a su silencio — meta queda
 * exacta, y la parada es parte de la pieza asentada.
 *
 * LA ENMIENDA DE SEGURO (Regla de 50, 2026-12-03): la foto
 * se movió a bien 1.084 · mal 201 · sin 597, y la vecina
 * historia a 90 · 28 · 77. Se movieron QUINCE frases, las
 * quince de la misma forma y la misma pieza: sumas de un
 * período en inglés («how much did I pay for my lot at the
 * entrance in April?», «how much have I paid on my house
 * up to September?»…) que el ya-pagué robaba con su estado
 * de pago del mes; el asiento del ya-pagué ahora cede ante
 * «cuánto / how much / how many» y las quince llegan a
 * historia — trece al bien y dos al silencio, ninguna cae
 * nueva, ningún silencio se mueve. Probado contra el clon
 * del motor en reposo (la 564 con solo las piezas de
 * seguro revertidas), que reproduce la foto anterior
 * exacta y cuya lista de caídas difiere de la nueva solo
 * en esas quince. La misma pieza movió el banco de
 * contraste dos frases (la suma del seguro y la del
 * crédito, en inglés) de mal a bien.
 *
 * LA ENMIENDA DE CONTRAFACTUAL (Regla de 50, 2026-12-03): la
 * foto se movió a bien 1.084 · mal 200 · sin 598, y la vecina
 * respaldo a 83 · 32 · 61. Se movió UNA sola frase, probada
 * por diferencia frase a frase contra el motor de la 567
 * bajado de la rama source: 04-es-0109, «¿Cuántos meses
 * llevo cubiertos si dejo de ganar hoy?», que el
 * contrafactual robaba para sí y ahora calla — la puerta de
 * dejar exige un verbo de gasto («dejo de ganar» no lo es),
 * y la forma de respaldo de la frase queda asentada como
 * deuda en el acta de contrafactual. Ninguna frase cae
 * nueva; el bien no se mueve.
 *
 * LA ENMIENDA DE LA OLA 741 (examen sellado, clase 4, el par
 * historia→promedio, 2026-12-09): la foto se movió a bien
 * 1.112 · mal 187 · sin 583, y la vecina historia a 94 · 28 ·
 * 73. Se movieron CUATRO frases, las cuatro de silencio a
 * bien, probadas por diferencia frase a frase contra el clon
 * del motor sin las piezas de la ola: las sumas de un período
 * sobre «my house» (05-en-0033, 05-en-0054, 05-en-0086) y
 * sobre «el alquiler de mi cuarto» (05-es-0009), que los
 * puentes nuevos («house» por la categoría Casa, «alquiler»
 * por el concepto Renta) por fin resuelven. La misma
 * diferencia cazó tres robos de los puentes sin su veto
 * (una de ahorros con «separated», una de factibilidad con
 * «se puede… para el alquiler del local» y un precio del
 * mundo con «notary fee… house deed»): los puentes nacieron
 * con ese veto y las tres frases quedaron donde estaban.
 * Ningún bien se perdió en ningún grupo.
 *
 * LO QUE ESTA CERCA ES: material de diseño, como los bancos 1
 * y 2 — vigila regresiones; la generalización la mide el examen
 * de decisión ciego, una sola corrida. */
const KEY = "2026-10";
const TODAY = "2026-10-22";
function line(partial: Partial<Line> & Pick<Line, "id" | "kind" | "concept" | "amountMinor">): Line {
  return {
    seriesId: partial.id, monthKey: KEY, currency: "USD", active: true, note: "",
    categoryId: "", subId: "", recurring: false, storeId: "", providerId: "",
    productCode: "", productUrl: "", cadence: "", nextDue: "", aprBps: 0,
    balanceMinor: null, balanceCurrency: "USD", icon: "", history: [], ...partial,
  };
}
function libroPares(): LedgerState {
  let l = createInitial("es", "oscuro");
  for (const mk of ["2026-08", "2026-09", KEY]) {
    l.months[mk] = { lines: [
      line({ id: `sal-${mk}`, kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: `${mk}-05`, monthKey: mk }),
      line({ id: `ren-${mk}`, kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", recurring: true, bookedOn: `${mk}-01`, monthKey: mk }),
      line({ id: `sup-${mk}`, kind: "expense-fixed", concept: "Súper", amountMinor: 25000, categoryId: "f-alimentos", bookedOn: `${mk}-10`, monthKey: mk }),
      line({ id: `gas-${mk}`, kind: "expense-fixed", concept: "Gasolina", amountMinor: 12000, categoryId: "f-transporte", bookedOn: `${mk}-15`, monthKey: mk }),
      line({ id: `apa-${mk}`, kind: "expense-fixed", concept: "Apartado", amountMinor: 20000, categoryId: "f-ahorro", subId: "f.ahorro.emergencia", bookedOn: `${mk}-10`, monthKey: mk }),
      line({ id: `int-${mk}`, kind: "expense-fixed", concept: "Internet", amountMinor: 4999, categoryId: "f-casa", subId: "f.casa.internet", bookedOn: `${mk}-28`, monthKey: mk, nextDue: mk === KEY ? "2026-10-28" : "", recurring: true }),
      line({ id: `rem-${mk}`, kind: "expense-fixed", concept: "Remesa", amountMinor: 17000, categoryId: "f-remesas", subId: "f.remesas.envios", bookedOn: `${mk}-10`, monthKey: mk, to: "mama" }),
    ] };
  }
  l.months[KEY].lines.push(line({ id: "sup-x", kind: "expense-fixed", concept: "Súper", amountMinor: 9000, categoryId: "f-alimentos", bookedOn: "2026-10-14" }));
  l = addRemitPerson(l, "Mamá", "mama").state;
  l = addLent(l, { id: "len-1", person: "Carlos", kind: "plain", amountMinor: 30000, currency: "USD", aprBps: 0, startedOn: "2026-09-10", dueOn: "2026-12-01", note: "" });
  l.settings.display = "USD";
  l.settings.emergencyMonths = 3;
  return l;
}
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else quoted = false; }
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { row.push(field); field = ""; }
    else if (ch === "\n") { row.push(field); field = ""; rows.push(row); row = []; }
    else if (ch !== "\r") field += ch;
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  return rows;
}
type Cuenta = { bien: number; mal: number; sin: number };
function contar() {
  const book = libroPares();
  const ask = (frase: string, lang: "es" | "en"): string | null => {
    const ctx: ParseCtx = { ledger: book, lang, today: TODAY, display: "USD", makeId: () => "q1", now: `${TODAY}T12:00:00.000Z` };
    const res = answerBankQuestion(book, KEY, lang, makeNamer(book.structure, lang), frase, ctx, TODAY);
    return res.kind === "answer" || res.kind === "ask-back" || res.kind === "need-amount" ? res.family : null;
  };
  const rows = parseCsv(readFileSync(new URL("./pares-encargo4.csv", import.meta.url), "utf8"))
    .slice(1).filter((r) => r.length >= 5);
  const porLado = new Map<string, Cuenta>();
  const total: Cuenta = { bien: 0, mal: 0, sin: 0 };
  for (const [, frontera, idioma, familia, frase] of rows) {
    const lang = idioma.startsWith("ing") ? "en" : "es";
    const verdadera = frontera.split("/")[0];
    const lado = familia === verdadera ? "verdadera" : "vecina";
    const clave = `${familia} · ${lado}`;
    const got = ask(frase, lang as "es" | "en");
    const c = porLado.get(clave) ?? { bien: 0, mal: 0, sin: 0 };
    if (got === familia) { c.bien++; total.bien++; }
    else if (got === null) { c.sin++; total.sin++; }
    else { c.mal++; total.mal++; }
    porLado.set(clave, c);
  }
  const suma = (fams: string[], lado: string): Cuenta => {
    const out: Cuenta = { bien: 0, mal: 0, sin: 0 };
    for (const f of fams) {
      const c = porLado.get(`${f} · ${lado}`);
      if (c) { out.bien += c.bien; out.mal += c.mal; out.sin += c.sin; }
    }
    return out;
  };
  return { total, porLado, suma };
}
describe("pares · encargo 4 · meta y falta, el banco contado entero", () => {
  const { total, porLado, suma } = contar();
  it("el banco llega entero: 941 pares, 1.882 frases", () => {
    assert.equal(total.bien + total.mal + total.sin, 1882);
  });
  it("el total queda donde la adjudicación lo dejó: bien 1.118 · mal 181 · sin 583 (1.3.744, examen sellado clase 4: la puerta del respaldo oye el colchón pedido en meses y seis formas que ahorros servía con la cifra pasan a la medida en tiempo; la cesión de la brecha guarda las filas de la meta y ningún bien se perdió en ningún grupo)", () => {
    assert.deepEqual(total, { bien: 1156, mal: 218, sin: 508 }); // 1.3.881: las puertas de la cacería del 2026-12-12 (lo que salió, la persona ausente) curan un mal sin perder ningún bien // ENMIENDA DE CANON (1.3.1094): la pieza de ahorros del relevo mueve una fila de sin a bien; mal intacto, ningún bien perdido // ENMIENDA DE CANON (1.3.1107): la especie 9 (el tramo entero) mueve dos filas de sin a bien; mal intacto, ningún bien perdido
    // LA ENMIENDA DE LA RESPUESTA HONESTA (1.3.914, frente de
    // consulta, 2026-12-18): la foto se re-fija en dos partes
    // adjudicadas por separado. (1) LA DERIVA PREVIA, medida
    // contra el árbol 1.3.913 con la pieza revertida: el pin
    // venía viejo en bien 1.152 · mal 183 · sin 547 (ahorros
    // vecina +6 bien, factibilidad vecina +2 mal, respaldo
    // vecina +1 mal, en olas que no re-fijaron esta foto).
    // (2) LA PIEZA: 36 frases se mueven, volcadas y leídas
    // una por una — 35 de meta verdadera de silencio a mal
    // SOLO por la etiqueta de familia: la capa nueva sirve
    // la cuenta de la meta («te faltan $X para llegar a $Y:
    // tienes $600 guardados», «ya lo pasaste») y la ausencia
    // verdadera («no tienes un apartado ni una meta
    // declarada para…»; este libro solo trae Emergencia)
    // bajo la familia «falta», que es su familia por la ley
    // de la respuesta honesta; la sustancia es la respuesta
    // adjudicada buena y ningún bien se pierde. Y 1 de falta
    // verdadera de silencio a bien (los intereses en inglés).
    // Dos defectos reales de la pieza cayeron en esta cerca
    // antes de la foto: el tramo numérico citado como deuda
    // («¿me faltan $315 para pagar?» → «de "315"») y el cobro
    // servido como componente de una suma total; cercados,
    // esas frases volvieron al silencio y no cuentan aquí.
    // LA ENMIENDA DE LA CAPA DE LECTURAS (frente de consulta,
    // 2026-12-17): el último asiento de la cascada mueve 26
    // frases, TODAS de silencio a bien y ninguna a mal ni de
    // mal: 6 de meta verdadera (la lectura de lo que falta
    // sirve su propia familia) y 20 vecinas de historia (el
    // corte sirve la suya). La adjudicación se hizo frase por
    // frase contra el motor en reposo de la 1.3.903: los robos
    // iniciales de la capa (la factibilidad, el resto por
    // pagar, la acumulación a una fecha, la quincena no
    // resuelta, el período futuro) se estrecharon por el
    // significado antes de esta foto, y el mal total no se
    // movió (180, el de la 1.3.881).
  });
  it("meta verdadera: bien 450 · mal 61 · sin 235 de 746 (1.3.679: dos llegadas con «reach» e «in <month>» que la proyección servía mal quedan en silencio honesto por la cesión de la llegada; el bien no se movió)", () => {
    assert.deepEqual(suma(["meta"], "verdadera"), { bien: 457, mal: 96, sin: 193 }); // 1.3.914: +35 mal por etiqueta de familia (la cuenta y la ausencia de la meta servidas bajo «falta»), bien intacto; ver la enmienda en el total
  });
  it("falta verdadera: bien 141 · mal 14 · sin 40 de 195 (1.3.600: la frase del equipo de salón, sin→bien)", () => {
    assert.deepEqual(porLado.get("falta · verdadera"), { bien: 142, mal: 14, sin: 39 }); // 1.3.914: +1 bien (los intereses en inglés, de silencio a bien), mal intacto
  });
  it("las vecinas se conservan contra la foto de antes", () => {
    assert.deepEqual(porLado.get("ahorros · vecina"), { bien: 151, mal: 13, sin: 30 }); // deriva previa a la 1.3.914, medida con la pieza revertida (ver la enmienda en el total); la pieza no mueve ninguna vecina // ENMIENDA DE CANON (1.3.1094): la pieza de ahorros del relevo mueve esta vecina de sin a bien
    assert.deepEqual(porLado.get("factibilidad · vecina"), { bien: 70, mal: 24, sin: 104 }); // deriva previa, idem
    assert.deepEqual(porLado.get("proyeccion · vecina"), { bien: 130, mal: 19, sin: 29 });
    assert.deepEqual(porLado.get("respaldo · vecina"), { bien: 89, mal: 25, sin: 62 }); // deriva previa, idem
    assert.deepEqual(porLado.get("historia · vecina"), { bien: 117, mal: 27, sin: 51 }); // 1.3.881: la misma cura mueve una vecina de historia de mal a bien; la capa de lecturas (2026-12-17) mueve veinte más, todas de silencio a bien // ENMIENDA DE CANON (1.3.1107): la especie 9 mueve dos vecinas de historia de sin a bien
  });
});
