// El arte como letrero (1.3.216): Oscar pidió que las cuatro ilustraciones
// — el faro del Asesor, la ruta del mar nocturno, el frasco y el semáforo
// de deuda — se reemitan como letreros Cyberpunk (planos, de imprenta), y
// decidió una sola cosa sobre el estudio: las bandas son LADRILLO #B44A40
// en AMBOS faros; el #FF003C queda reservado a la lámpara en corto.
// (2026-12-20, palabra de Oscar: el haz del estado corto nace rojo —
// el #FF003C gana una cuarta casa, el haz en corto, y solo esa.) La ola
// es solo pintura CSS bajo la cerca del tema; esta suite fija los valores
// aprobados y, con la misma fuerza, lo que la ola no tocó (la pintura base
// de los demás temas, Tron nombrado, y los hexes-dato del semáforo).
import assert from "node:assert/strict";
import fs from "node:fs";
import { describe, it } from "node:test";

const cyber = fs.readFileSync(new URL("../../components/faro/cyberpunk.css", import.meta.url), "utf8");
const styles = fs.readFileSync(new URL("../../styles.css", import.meta.url), "utf8");
const study2 = fs.readFileSync(new URL("../../components/faro/study2.css", import.meta.url), "utf8");
const advisor2 = fs.readFileSync(new URL("../../components/faro/advisor2.css", import.meta.url), "utf8");
const tron = fs.readFileSync(new URL("../../components/faro/tron.css", import.meta.url), "utf8");

const sectionStart = cyber.lastIndexOf("/*", cyber.indexOf("1.3.216:"));
const section = cyber.slice(sectionStart); // la sección cierra la hoja (tras el bloque Stillness, como la cerca de la 1.3.214 exige)

describe("arte 216: la cerca", () => {
  it("toda regla de la sección vive bajo la cerca cyberpunk", () => {
    // 1.3.218 (declarado): las líneas contenedoras de arroba (@media,
    // @keyframes) no son reglas de tema — son los marcos donde viven
    // las reglas cercadas; se eximen del filtro, y cada regla dentro
    // de ellas sigue debiendo llevar la cerca.
    const selectors = section.split("\n").filter((l) => l.trimEnd().endsWith("{") && !l.trim().startsWith("/*") && !l.trim().startsWith("*") && !l.trim().startsWith("@"));
    assert.ok(selectors.length >= 20, "la sección tiene menos reglas de las esperadas");
    for (const s of selectors) assert.ok(s.includes('[data-theme="cyberpunk"]'), `regla fuera de la cerca: ${s.trim()}`);
  });

  it("el rojo del tema aparece solo donde Oscar lo reservó (lámpara en corto, cifra en corto, punto en corto, haz en corto)", () => {
    const paint = section.replace(/\/\*[\s\S]*?\*\//g, "");
    assert.equal(paint.split("#ff003c").length - 1, 4, "el #ff003c escapó de sus cuatro casas de corto");
    assert.ok(!paint.includes("#FF003C"), "el rojo no debe aparecer en otra capitalización");
  });
});

describe("arte 216: el faro (MonthTower)", () => {
  it("la pared imprime en dos tonos planos sobre las paradas del propio gradiente", () => {
    assert.ok(section.includes('linearGradient:nth-of-type(1) stop:nth-child(1) { stop-color: #ede7d6; }'));
    assert.ok(section.includes('linearGradient:nth-of-type(1) stop:nth-child(3) { stop-color: #c9c0a8; }'));
  });

  it("las bandas y el techo son ladrillo #B44A40, y el remate también", () => {
    assert.ok(section.includes('linearGradient:nth-of-type(2) stop { stop-color: #b44a40; }'));
    assert.ok(section.includes('circle[fill="#c9584d"] { fill: #b44a40; }'));
  });

  it("el haz es una cuña plana amarilla con la opacidad atada al dato (--glow × 0.5), sin mezcla; la regla en pie es solo pintura", () => {
    // Pin volteado por la 1.3.218 (declarado): la 216 exigía aquí
    // «animation: none»; la corrección de Oscar devuelve el barrido,
    // asignado en el bloque 1b bajo la ley de Hark — la regla en pie
    // del haz ya no declara animación alguna, ni para darla ni para
    // quitarla, y conserva la mezcla normal de la 216.
    assert.ok(section.includes("opacity: calc(var(--glow) * .5);"));
    assert.ok(section.includes(".a2-beam path { fill: #fcee0a; }"));
    const beam = section.slice(section.indexOf(".a2-beam {"), section.indexOf("}", section.indexOf(".a2-beam {")));
    assert.ok(!beam.includes("animation") && beam.includes("mix-blend-mode: normal"), "la regla en pie del haz debe ser solo pintura, sin mezcla");
  });

  it("la lámpara es un disco plano amarillo; en corto, el disco rojo reservado", () => {
    // Pin volteado por la 1.3.218 (declarado): fuera el
    // «animation: none» — el destello vuelve en el bloque 1b,
    // cercado a la torre sana; el disco y su radio no se mueven.
    assert.ok(section.includes(".a2-lamp { fill: #fcee0a; filter: none; r: 7px; }"));
    assert.ok(section.includes(".a2-tower.is-short .a2-lamp { fill: #ff003c; }"));
    assert.ok(section.includes(".a2-halo { display: none; }"));
  });

  it("la micro-letra del plato es «FARO · MES EN CURSO» en mono", () => {
    assert.ok(section.includes('content: "FARO · MES EN CURSO";'));
  });
});

describe("arte 216: la ruta del mar (CushionCard)", () => {
  it("el mar son tres bandas cálidas planas — cero azul", () => {
    assert.ok(section.includes('.s2-voyage svg rect[fill="#0c1520"] { fill: #0b0a08; }'));
    assert.ok(section.includes('.s2-voyage svg rect[fill="url(#s2-sea)"] { fill: #2d261d; }'));
    assert.ok(section.includes(".s2-wave { fill: #211b14; opacity: 1; animation: none; }"));
    assert.ok(section.includes(".s2-wave.b { fill: #15120f; opacity: 1; }"));
  });

  it("el haz es la banda plana única aceptada (.35) sobre el ápice corregido", () => {
    assert.ok(section.includes(".s2-beamcone { fill: #fcee0a; opacity: .35; animation: none; }"));
  });

  it("el cian vive en una sola familia: la ruta no navegada y las marcas no alcanzadas", () => {
    assert.ok(section.includes(".s2-route { stroke: var(--cp-data); opacity: .8; }"));
    assert.ok(section.includes(".s2-tick circle { fill: #15120f; stroke: var(--cp-data); stroke-width: 1.2; }"));
    assert.ok(section.includes(".s2-tick.is-on circle { fill: #fcee0a; stroke: none; }"));
    assert.ok(section.includes(".s2-route-on { stroke: #fcee0a; stroke-width: 2.2; }"));
  });

  it("el faro miniatura viste ladrillo, por la palabra de Oscar (no el rojo del previo)", () => {
    assert.ok(section.includes('.s2-house path[fill="#c45c4a"] { fill: #b44a40; }'));
    assert.ok(section.includes('.s2-house path[fill="#e9e2d0"] { fill: #f2eee3; }'));
  });

  it("la leyenda del plato es «RUTA · COLCHÓN» y al llegar la lámpara queda encendida y quieta", () => {
    assert.ok(section.includes('content: "RUTA · COLCHÓN";'));
    assert.ok(section.includes(".s2-lamp { fill: #fcee0a; animation: none; }"));
    assert.ok(section.includes("drop-shadow(0 0 5px rgb(252 238 10 / .85))"));
    assert.ok(section.includes('.s2-boat path[fill="#d7b48a"] { fill: #d9a441; }'));
  });
});

describe("arte 216: el frasco", () => {
  it("el relleno es una banda plana verde con la cima escalonada; la ola animada se retira", () => {
    assert.ok(section.includes("background: #00e67a;"));
    assert.ok(section.includes("clip-path: polygon(0 min(5px, 45%), 34% min(5px, 45%), 34% min(2px, 20%), 67% min(2px, 20%), 67% 0, 100% 0, 100% 100%, 0 100%);"));
    assert.ok(section.includes(".s2-jar-water svg { display: none; }"));
  });

  it("la cifra vive sobre su placa de color fondo, nunca sobre el relleno", () => {
    const span = section.slice(section.indexOf(".s2-jar-glass span {"), section.indexOf("}", section.indexOf(".s2-jar-glass span {")));
    assert.ok(span.includes("background: #0b0a08; border: 1px solid #3a332a;"), "la placa de la cifra cambió");
    assert.ok(span.includes("text-shadow: none"), "la cifra conserva sombra de legibilidad");
  });

  it("la tapa es ocre plana chaflanada y el sello «MES · META» va al pie", () => {
    assert.ok(section.includes("background-color: #d9a441; border-radius: 0;"));
    assert.ok(section.includes('content: "MES · META";'));
    assert.ok(section.includes("border-radius: 0 0 6px 6px;"));
  });
});

describe("arte 216: el semáforo de deuda", () => {
  const traffic = section.slice(section.indexOf("— 4 · THE TRAFFIC LIGHT"));

  it("la carcasa es un plinto plano elevado con chaflanes y su anillo de pelo", () => {
    assert.ok(traffic.includes("background: #201b16; border-radius: 0;"));
    assert.ok(traffic.includes("box-shadow: inset 0 0 0 1px #57503f;"));
  });

  it("las lámparas encendidas guardan sus hexes-dato con el halo racionado a 6px al 65%", () => {
    assert.ok(traffic.includes(".signal-light.bad.is-on { background: #e15b52; box-shadow: 0 0 6px rgb(225 91 82 / .65); }"));
    assert.ok(traffic.includes(".signal-light.warn.is-on { background: #e2b04a; box-shadow: 0 0 6px rgb(226 176 74 / .65); }"));
    assert.ok(traffic.includes(".signal-light.good.is-on { background: #2f9a62; box-shadow: 0 0 6px rgb(47 154 98 / .65); }"));
  });

  it("la apagada es un zócalo oscuro con anillo; la viva no mostrada lleva el anillo de tinta", () => {
    assert.ok(traffic.includes(".signal-light { background: #0b0a08; box-shadow: inset 0 0 0 1.5px #57503f; }"));
    assert.ok(traffic.includes("0 0 0 2px #201b16, 0 0 0 4px #f2eee3"));
  });

  it("ningún amarillo señal toca esta tarjeta; la placa dice «SEMÁFORO · DEUDA»", () => {
    assert.ok(!traffic.includes("#fcee0a"), "el amarillo señal apareció en la tarjeta del semáforo");
    assert.ok(traffic.includes('content: "SEMÁFORO · DEUDA";'));
  });
});

describe("arte 216: lo que no se tocó", () => {
  it("la pintura base de los motivos sobrevive intacta para los demás temas", () => {
    assert.ok(advisor2.includes(".a2-lamp { filter: drop-shadow(0 0 7px #fff1c4);"), "la lámpara base cambió");
    // RE-FIJADO 1.3.936 (declarado): el paquete de ligereza de Inspiration
    // (decisión delegada de Oscar, 2026-12-19, en vivo desde la 1.3.934)
    // aquietó la escena de Estudio: la pintura base de la lámpara y del
    // mar sobrevive (mismos rellenos), su movimiento no; el pin guarda
    // ahora el estado quieto asentado.
    assert.ok(study2.includes(".s2-lamp { fill: #ffd98a; animation: none; }"), "la lámpara miniatura base cambió");
    assert.ok(study2.includes(".s2-wave { fill: #1d3a4f; opacity: .55; animation: none; }"), "el mar base cambió");
  });

  it("el repintado propio de Tron sobre esta misma torre queda intacto", () => {
    assert.ok(tron.includes('[data-theme="tron"] .a2-tower-art defs linearGradient:nth-of-type(1) stop:nth-child(1) { stop-color: #0a161b; }'), "la pared de Tron cambió");
  });

  it("los hexes-dato del semáforo en la hoja base no se movieron", () => {
    assert.ok(styles.includes(".signal-light.bad.is-on { background: #e15b52; box-shadow: 0 0 12px rgb(225 91 82 / 70%)"), "el rojo base del semáforo cambió");
    assert.ok(styles.includes(".signal-light.warn.is-on { background: #e2b04a; box-shadow: 0 0 12px rgb(226 176 74 / 70%)"), "el ámbar base del semáforo cambió");
    assert.ok(styles.includes(".signal-light.good.is-on { background: #2f9a62; box-shadow: 0 0 12px rgb(47 154 98 / 70%)"), "el verde base del semáforo cambió");
  });
});

describe("arte 218, revertido en la 931, devuelto el 2026-12-21 y detenido otra vez por Oscar el 2026-12-22: la luz quieta", () => {
  // RE-FIJADO 1.3.931: la 218 había devuelto el movimiento a la luz por
  // corrección de Oscar aprendida de Hark (el barrido cp-a2-turn, el
  // destello de la lámpara y el pulso del halo, con su ley de pausa).
  // El 2026-12-18 Oscar retiró la ceremonia entera por rendimiento —
  // la página del Asesor se sentía pesada al subir y bajar rápido,
  // incluso en un teléfono de gama alta — en el paquete de forma de
  // Inspiration que aprobó («Pásalas a Canon», 22:09 EST); su razón
  // quedó escrita en el propio advisor2.css. Esta cerca fijó la ley
  // nueva: la luz quieta, tal como se dibuja. Si la ceremonia vuelve
  // algún día, vuelve por palabra de Oscar y esta cerca se re-fija
  // otra vez, no en silencio.
  // RE-FIJADO OTRA VEZ (Oscar, 2026-12-21): «que vuelva el movimiento
  // del faro en el asesor con su luz» — la ceremonia de la BASE
  // (giro a2-turn, destello a2-lampflash, pulso a2-flash, 9s) vuelve
  // tal como vivía antes del retiro; la quietud se la queda el piso
  // de Tron. El barrido cp-a2-turn de la 218 NO vuelve: sigue muerto.
  // RE-FIJADO LA TERCERA VEZ (Oscar, 2026-12-22): «make the faro
  // light stop» — la luz se detiene otra vez, sobre su propia orden
  // de devolverla del día anterior. La ceremonia sale entera: sin
  // asignaciones y sin sus tres @keyframes, como en la 931.
  it("el barrido cp no existe en ninguna hoja, y la ceremonia de la base tampoco", () => {
    for (const css of [section, advisor2]) {
      assert.ok(!css.includes("@keyframes cp-a2-turn"), "el barrido volvió");
      assert.ok(!css.includes("animation: cp-a2-turn"), "el barrido volvió a asignarse");
    }
    assert.ok(!advisor2.includes("animation: a2-lampflash"), "el destello volvió a asignarse");
    assert.ok(!advisor2.includes("@keyframes a2-lampflash"), "los keyframes del destello volvieron");
    assert.ok(!advisor2.includes("@keyframes a2-turn"), "los keyframes del giro volvieron");
    assert.ok(!advisor2.includes("@keyframes a2-flash"), "los keyframes del pulso volvieron");
  });

  it("el haz, la lámpara y el halo de la base se dibujan quietos, tal como se pintan", () => {
    const beam = advisor2.slice(advisor2.indexOf(".a2-beam {"), advisor2.indexOf("}", advisor2.indexOf(".a2-beam {")));
    const lamp = advisor2.slice(advisor2.indexOf(".a2-lamp {"), advisor2.indexOf("}", advisor2.indexOf(".a2-lamp {")));
    const halo = advisor2.slice(advisor2.indexOf(".a2-halo {"), advisor2.indexOf("}", advisor2.indexOf(".a2-halo {")));
    assert.ok(!beam.includes("animation:"), "el haz se mueve");
    assert.ok(!lamp.includes("animation:"), "la lámpara se mueve");
    assert.ok(!halo.includes("animation:"), "el halo se mueve");
    assert.ok(advisor2.includes("make the faro light"), "la razón de Oscar salió de la hoja");
  });

  it("el halo sigue ido (es pintura de la 216, no movimiento) y el haz de la ruta nunca se movió", () => {
    assert.ok(section.includes(".a2-halo { display: none; }"), "el halo volvió");
    assert.ok(section.includes(".s2-beamcone { fill: #fcee0a; opacity: .35; animation: none; }"), "la cuña de la ruta se movió");
  });
});
