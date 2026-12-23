/* EL PARQUE DE LOS CONSEJOS (Círculo ❄️, asiento del
 * Constructor, 2026-12-20): la casa habla con este
 * adaptador, nunca con los internos de las piezas. El
 * parque junta lo que la pieza de los consejos
 * (consejos/, duet/consejos-v1, verificada por el Juez
 * ❄️ con su banco cerrado y su banco adverso) declaró
 * que no era suyo:
 *
 * - Corre la liquidez con la ventana hasta el fin del
 *   mes del día de la pregunta, como la especificación
 *   cerrada manda: el consejo del saldo se llama «antes
 *   de fin de mes» solo con esa ventana, y la pieza lee
 *   la que recibe sin juzgarla.
 * - Proyecta las salidas de los módulos que ya viven
 *   en la app (presupuesto por categoría y liquidez
 *   comprometida, por sus adaptadores de la casa; el
 *   auditor de consistencia, por el suyo) a las vistas
 *   que la pieza consume.
 * - Adapta los nombres entre los lectores y las
 *   vistas: del lector de metas (el de alcance, ya
 *   sentado) `apartado` pasa a `ahorrado`, `inicio` a
 *   `fechaInicio` y `plazo` a `fechaLimite`; del lector
 *   de corte (consejos/corte, sentado con este parque)
 *   `nombre` pasa a `cuenta` y `corte` a `diaCorte`.
 * - Le da a cada consejo la voz del Asesor: la voz
 *   verificada del parque (consejos-voz/, la pieza de
 *   Duet verificada por el Juez ❄️), que dice cada
 *   consejo con sus cifras y ninguna otra, sin nombrar
 *   moneda porque la salida del consejo no la trae.
 * - Desde el 2026-12-21 junta además la meta sin
 *   movimiento: la extensión sellada del lector de
 *   metas (alcance/metas-ultimo-apartado/) corre sobre
 *   las mismas líneas y trae la fecha del último
 *   apartado, y el consejo sellado que la consume
 *   (consejos/metas-movimiento/) dispara con el tramo
 *   de 30 días que su banco midió; sus frases cierran
 *   las voces y su cuenta va en la sombra.
 * - Desde el 2026-12-22 junta además el ritmo de
 *   gasto por categoría: el consejo sellado de Duet
 *   (consejos/ritmo-categoria/) corre sobre la vista
 *   del presupuesto de este mismo adaptador, con el
 *   período del mes en curso y el umbral firmado en
 *   0,10 (la cuenta del Paso 4 del Constructor y la
 *   firma del comandante por delegación de Oscar, el
 *   2026-12-21; el valor es el del banco sellado de
 *   la pieza); sus frases cierran las voces tras las
 *   de la meta sin movimiento y su cuenta va en la
 *   sombra.
 *
 * LAS ABSTENCIONES DECLARADAS DE ESTE ASIENTO:
 * - Las metas: el lector lee declaraciones con plazo
 *   y el libro de la app no guarda plazo en sus líneas
 *   de ahorro (la misma abstención que el adaptador de
 *   alcance declara): la proyección nombra cada fondo
 *   en su línea de ahorro y el lector lee lo que el
 *   libro declara; sin declaración con plazo no hay
 *   meta en la vista y el consejo de la meta no
 *   dispara sobre este libro. El día que la app
 *   guarde el plazo, solo cambia esta proyección.
 * - Las tarjetas: el día de corte no vive en la app
 *   (la tarjeta guarda su día de pago, que no es el
 *   corte, y no se alimenta como si lo fuera, como la
 *   especificación de la pieza declara: «es un dato de
 *   la tarjeta que el parque debe guardar»). La
 *   corriente de movimientos por tarjeta corre por el
 *   lector (compras a crédito y abonos por su cuenta) y
 *   sin declaración de corte ninguna tarjeta entra en
 *   la vista: el consejo de la tarjeta no dispara
 *   sobre este libro hasta que el dato exista.
 *
 * El asiento corrió EN SOMBRA desde su nacimiento
 * (2026-12-20) y SUBE A SERVIR con el voto de
 * preparación del Juez ❄️ (2026-12-21): su cuenta
 * sigue asentada en sombraConsejos contra cada
 * respuesta, y las frases de los consejos que
 * disparan viajan además en el campo consejos de la
 * respuesta, en el idioma del turno, para que la caja
 * las sirva. La subida se midió antes de servir
 * contra el banco de precisión sellado del parque
 * (34 filas, en la custodia del Juez ❄️). */
import type { LedgerState, Line } from "./types.ts";
import { presupuestoSombra } from "./adaptador-presupuesto.ts";
import { liquidezSombra } from "./adaptador-liquidez.ts";
import { auditarSombra, proyectarLibro } from "./adaptador-auditor.ts";
import { onceNamed } from "./live-book.ts";
import { leerMetas } from "./alcance/metas/metas.ts";
import { leerMetasExtendidas } from "./alcance/metas-ultimo-apartado/index.ts";
import { evaluarMetasSinMovimiento, fraseMetaSinMovimiento } from "./consejos/metas-movimiento/index.ts";
import { evaluarRitmoCategoria, fraseSobreRitmo } from "./consejos/ritmo-categoria/index.ts";
import type { CategoriaVista as CategoriaVistaRitmo } from "./consejos/ritmo-categoria/index.ts";
import { leerCorte } from "./corte/index.ts";
import type { Linea as LineaCorte } from "./corte/index.ts";
import { evaluarConsejos } from "./consejos/index.ts";
import type { ResultadoConsejos } from "./consejos/index.ts";
import { fraseConsejo } from "./consejos-voz/index.ts";

export type SombraConsejos = {
  disparados: number;
  saldoNegativo: number;
  categoriaDisparada: number;
  metaAtrasada: number;
  cobroDuplicado: number;
  tarjetaCercaDelCorte: number;
  faltas: number;
  metaSinMovimiento: number;
  ritmoCategoria: number;
  metasLeidas: number;
  tarjetasLeidas: number;
  cuentas: number;
  voces: string[];
};

function finDeMes(hoy: string): string {
  const [y, m] = hoy.split("-").map(Number);
  const d = [31, (y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0)) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function fechaDe(l: Line): string {
  return l.bookedOn && l.bookedOn.startsWith(l.monthKey) ? l.bookedOn.slice(0, 10) : `${l.monthKey}-01`;
}

export function consejosSombra(
  state: LedgerState,
  key: string,
  hoy: string,
  lang: "es" | "en",
  nombreCat: (id: string) => string,
  nombreDe: (id: string) => string,
): { sombra: SombraConsejos; resultado: ResultadoConsejos } {
  return onceNamed(state, `consejosSombra|${key}|${hoy}|${lang}`, [nombreCat, nombreDe], (cat, de) => consejosSombraFresca(state, key, hoy, lang, cat, de));
}

function consejosSombraFresca(
  state: LedgerState,
  key: string,
  hoy: string,
  lang: "es" | "en",
  nombreCat: (id: string) => string,
  nombreDe: (id: string) => string,
): { sombra: SombraConsejos; resultado: ResultadoConsejos } {
  const presupuesto = presupuestoSombra(state, key, nombreCat, nombreDe).resultado;
  const categorias = presupuesto.porCategoria.map((x) => ({
    categoria: x.categoria, tope: x.tope, gastado: x.gastado, porcentaje: x.porcentaje, estado: x.estado,
  }));

  const liquidez = liquidezSombra(state, hoy, nombreDe, finDeMes(hoy)).resultado;
  const cuentas = liquidez.porCuenta.map((x) => ({
    cuenta: x.cuenta,
    saldo: x.saldo,
    comprometido: x.comprometido,
    libre: x.libre,
    compromisos: x.compromisos.map((cm) => ({ fecha: cm.fecha, monto: cm.monto })),
  }));

  const { lineas } = proyectarLibro(state, nombreDe);
  const { hallazgos } = auditarSombra(state, hoy, nombreDe);
  const hallazgosVista = hallazgos.map((h) => ({ clase: h.clase, lineas: h.lineas }));
  const lineasVista = lineas.map((l) => ({ fecha: l.fecha, monto: l.monto, cuenta: l.cuenta }));

  /* Las metas, por el lector ya sentado de alcance,
   * con la proyección declarada de su adaptador: la
   * línea de ahorro nombra su fondo. */
  const metasLibro = lineas.map((l) => {
    const x = l as typeof l & { meta?: string };
    if (l.tipo === "ahorro") {
      const nombre = (l.nota ?? "").trim() || (l.cuenta ?? "").trim();
      if (nombre) return { ...x, meta: nombre };
    }
    return x;
  });
  const metasLeidas = leerMetas(metasLibro as never);
  const metas = metasLeidas.metas.map((m) => ({
    nombre: m.nombre, objetivo: m.objetivo, ahorrado: m.apartado, fechaInicio: m.inicio, fechaLimite: m.plazo,
  }));

  /* Las tarjetas, por el lector de corte sentado con
   * este parque: la corriente de movimientos por su
   * cuenta (la compra a crédito suma, el abono resta);
   * las declaraciones de corte no se alimentan, por la
   * abstención declarada de la cabecera. */
  const corriente: LineaCorte[] = [];
  for (const keyMes of Object.keys(state.months ?? {})) {
    for (const l of state.months[keyMes]?.lines ?? []) {
      if (!l || !l.active) continue;
      if (l.xfer) {
        if (l.cardId) corriente.push({ fecha: fechaDe(l), monto: l.amountMinor / 100, moneda: l.currency, tipo: "abono", cuenta: nombreDe(l.cardId) });
        continue;
      }
      if (l.cardId) corriente.push({ fecha: fechaDe(l), monto: l.amountMinor / 100, moneda: l.currency, tipo: "compra_credito", cuenta: nombreDe(l.cardId) });
    }
  }
  const corteLeido = leerCorte(corriente, { hoy });
  const tarjetas = corteLeido.tarjetas.map((t) => ({ cuenta: t.nombre, diaCorte: t.corte, saldo: t.saldo }));

  const resultado = evaluarConsejos({ hoy, categorias, cuentas, hallazgos: hallazgosVista, lineas: lineasVista, metas, tarjetas });
  const c = resultado.conteos;

  /* LA META SIN MOVIMIENTO (territorio ❄️, asiento
   * del Constructor, 2026-12-21): la extensión del
   * lector de metas (grok/metas-ultimo-apartado,
   * sellada: banco 20 de 20 y cruce idéntico 20 de
   * 20 contra el lector v1.2.1) corre sobre las
   * mismas líneas proyectadas y trae la fecha del
   * último apartado; el consejo de Duet
   * (duet/metas-movimiento, sellado: banco 8 de 8)
   * la consume con el tramo que su banco midió,
   * 30 días, declarado aquí como el valor del
   * asiento. Sus frases viajan tras las del parque
   * en las mismas voces, y su cuenta en la sombra.
   * Las faltas de la extensión son las del lector
   * mismo sobre las mismas líneas (el cruce sellado
   * las da idénticas) y no se cuentan dos veces. */
  const extendidas = leerMetasExtendidas(metasLibro as never);
  const vistasMovimiento = extendidas.metas.map((m) => ({
    nombre: m.nombre, objetivo: m.objetivo, ahorrado: m.apartado,
    fechaInicio: m.inicio, fechaLimite: m.plazo, ultimoApartado: m.ultimoApartado,
  }));
  const sinMovimiento = evaluarMetasSinMovimiento(vistasMovimiento, { hoy, diasTramo: 30 });
  const vocesMovimiento = sinMovimiento.consejos.map((x) => fraseMetaSinMovimiento(x, lang));

  /* EL RITMO DE GASTO POR CATEGORÍA (territorio ❄️,
   * asiento del Constructor, 2026-12-22): el consejo
   * sellado de Duet (duet/ritmo-categoria-v1, banco
   * 9 de 9 y banco de precisión de Grok sellado
   * contra él) corre sobre la vista del presupuesto
   * que este adaptador ya compuso para el parque,
   * con el período del mes en curso (del día 1 al fin
   * de mes de hoy) y el umbral firmado: 0,10, el valor
   * del banco sellado, firmado por el comandante con
   * la cuenta del Paso 4 en la mano, por delegación
   * de Oscar. La categoría pasada calla aquí por la
   * ley de la pieza: es la disparada del parque. Sin
   * umbral válido la pieza no dispara y nombra su
   * falta; el de este asiento es constante y válido. */
  const vistasRitmo: CategoriaVistaRitmo[] = presupuesto.porCategoria.map((x) => ({
    categoria: x.categoria, tope: x.tope, gastado: x.gastado, porcentaje: x.porcentaje,
    estado: x.estado as CategoriaVistaRitmo["estado"],
  }));
  const ritmo = evaluarRitmoCategoria({
    hoy, periodoInicio: `${key}-01`, periodoFin: finDeMes(hoy), umbral: 0.10, categorias: vistasRitmo,
  });
  const vocesRitmo = ritmo.consejos.map((x) => fraseSobreRitmo(x, lang));

  return {
    sombra: {
      disparados: c.disparados,
      saldoNegativo: c.saldoNegativo,
      categoriaDisparada: c.categoriaDisparada,
      metaAtrasada: c.metaAtrasada,
      cobroDuplicado: c.cobroDuplicado,
      tarjetaCercaDelCorte: c.tarjetaCercaDelCorte,
      faltas: resultado.faltas.length,
      metaSinMovimiento: sinMovimiento.conteos.disparados,
      ritmoCategoria: ritmo.conteos.disparados,
      metasLeidas: metas.length,
      tarjetasLeidas: tarjetas.length,
      cuentas: cuentas.length,
      voces: [...resultado.consejos.map((x) => fraseConsejo(x as never, lang)), ...vocesMovimiento, ...vocesRitmo],
    },
    resultado,
  };
}
