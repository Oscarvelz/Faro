/* LA EXTENSIÓN DEL UNIVERSO DEL PARQUE (Círculo ❄️,
 * asiento del Constructor, 2026-12-21): la sucesora de
 * los cinco consejos (consejos-universo/, la pieza de
 * Duet sellada por el Juez ❄️ con su banco y su voz),
 * sentada sobre las mismas salidas vivas que el parque
 * ya lee. La casa habla con este adaptador, nunca con
 * los internos de la pieza.
 *
 * - Junta la entrada desde las salidas cerradas, en
 *   las proyecciones que la especificación de la pieza
 *   declara: las categorías y la lista sin presupuesto
 *   del presupuesto; las cuentas de la liquidez con
 *   sus compromisos en su forma entera (con su marca
 *   de vencido y su línea) y sus entradas programadas
 *   juntadas por cuenta; los hallazgos y las líneas
 *   del auditor; las metas y las tarjetas de los
 *   lectores, en las mismas proyecciones del asiento
 *   de los cinco.
 * - Corre la liquidez con la misma ventana del parque
 *   (hasta el fin del mes del día de la pregunta), la
 *   que el asiento de los cinco declaró.
 * - Sirve las frases de la voz sellada de la pieza,
 *   en el idioma del turno, DESPUÉS de las de los
 *   cinco: el orden entre las dos salidas al servirlas
 *   juntas es de este asiento, y queda declarado aquí:
 *   primero los cinco nombrados del parque, después
 *   los siete de la extensión en su orden canónico.
 *
 * LAS ABSTENCIONES HEREDADAS DEL ASIENTO DE LOS CINCO
 * mandan igual aquí, porque las proyecciones son las
 * mismas: sin plazo declarado en el libro no hay metas
 * en la vista (la meta cumplida no dispara sobre este
 * libro hasta que el dato exista) y sin día de corte
 * declarado no hay tarjetas en la vista (el saldo a
 * favor no dispara hasta que el dato exista). Y lo que
 * el mapa de la pieza dejó con hueco nombrado NO sube
 * hasta que su hueco se produce en casa: el ritmo de
 * gasto espera la ley de su umbral firmada. La meta
 * sin movimiento se juntó en el asiento del parque y
 * la diferencia de la reconciliación se junta aquí,
 * con la proyección que el asiento declaró por
 * escrito (ver proyectarReconciliacion en este
 * archivo). El programa sin saldo que lo cubra se
 * junta también aquí desde el asiento de 2026-12-21:
 * el cálculo de proyección construido en casa y
 * certificado por el Corredor (proyeccion-programa/)
 * corre sobre el libro y el consejo sellado
 * (consejos/programa-sin-saldo/) lo consume en la
 * proyección que este asiento declara en
 * proyectarVistaPrograma.
 *
 * La extensión viaja en su propia versión, detrás de
 * la subida de los cinco, medida antes de servir
 * contra el banco de precisión v2 sellado (34 filas,
 * en la custodia del Juez ❄️). */
import type { LedgerState, Line } from "./types.ts";
import { presupuestoSombra } from "./adaptador-presupuesto.ts";
import { liquidezSombra } from "./adaptador-liquidez.ts";
import { auditarSombra, proyectarLibro } from "./adaptador-auditor.ts";
import { leerMetas } from "./alcance/metas/metas.ts";
import { leerCorte } from "./corte/index.ts";
import type { Linea as LineaCorte } from "./corte/index.ts";
import { evaluarUniverso } from "./consejos-universo/index.ts";
import type { ResultadoUniverso } from "./consejos-universo/index.ts";
import { fraseConsejoUniverso } from "./consejos-universo/index.ts";
import { roleOf } from "./engine.ts";
import { onceNamed } from "./live-book.ts";
import { loansOf } from "./loans.ts";
import { lentOf } from "./debts.ts";
import { reconciliar } from "./reconciliacion/reconciliacion.ts";
import type { Linea as LineaReconciliacion, Tasa as TasaReconciliacion } from "./reconciliacion/tipos.ts";
import { evaluarDiferencia, fraseDiferencia } from "./consejos/diferencia-reconciliacion/index.ts";
import type { ReconciliacionVista } from "./consejos/diferencia-reconciliacion/index.ts";
import { proyectarProgramas } from "./proyeccion-programa/index.ts";
import { evaluarProgramasSinSaldo, fraseProgramaSinSaldo } from "./consejos/programa-sin-saldo/index.ts";
import type { VistaProgramaSinSaldo } from "./consejos/programa-sin-saldo/index.ts";

export type SombraUniverso = {
  disparados: number;
  categoriaCercaDelTope: number;
  gastoSinPresupuesto: number;
  programaVencido: number;
  entradaProgramada: number;
  integridadDelLibro: number;
  metaCumplida: number;
  tarjetaConSaldoAFavor: number;
  diferenciaSinExplicar: number;
  programaSinSaldo: number;
  faltas: number;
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

/* LA PROYECCIÓN DE LA RECONCILIACIÓN (la forma que
 * esta silla declaró por escrito el 2026-12-21,
 * FORMA-PROYECCION-RECONCILIACION, leída y asentada
 * por el Juez ❄️ en su registro del territorio):
 * del libro de la app a la vista que el consejo de
 * la diferencia sin explicar consume. El período es
 * el mes en curso (desde el día 1 hasta hoy) y la
 * moneda de reporte es la de exhibición del libro.
 *
 * - Cada línea se proyecta a la Linea del módulo con
 *   su tasa propia cuando la guarda (srcMinor y
 *   srcCurrency: lo que salió de la cuenta en su
 *   moneda), redondeada a seis decimales, la forma
 *   que el módulo acepta.
 * - El traspaso de una sola moneda viaja como un
 *   mover con sus dos puntas; el de moneda cruzada
 *   viaja como dos piernas huérfanas firmadas por su
 *   dirección («salida a», «entrada de»), la lectura
 *   D-2 del módulo, porque la entrada exacta es el
 *   amountMinor guardado y no una conversión
 *   re-redondeada. El traspaso sin las dos puntas
 *   nombradas no se proyecta, la abstención del
 *   auditor.
 * - Las tasas de cierre y de apertura salen de las
 *   tasas propias guardadas en las líneas (la última
 *   hasta la fecha; para la apertura, la última
 *   anterior al período) y, a falta de línea, de la
 *   tasa del libro (rateE4) para el par USD/NIO.
 *   Ninguna tasa se inventa: sin ninguna, la opción
 *   no viaja y la falta del módulo nombra el dato.
 * - A la vista entra solo la posición con efecto no
 *   nulo y distinto de cero, con sus cifras tal como
 *   el módulo las compone; la posición sin efecto
 *   porque le falta su tasa no entra y su falta de
 *   posición viaja en su lugar. Sin bimoneda, la
 *   vista viaja vacía y se lee como ausencia. */
function tasaPropiaDe(l: Line): TasaReconciliacion | null {
  if (!l.srcCurrency || !l.srcMinor || l.srcCurrency === l.currency) return null;
  const tasa = Math.round((l.amountMinor / l.srcMinor) * 1e6) / 1e6;
  if (!(tasa > 0)) return null;
  return { de: l.srcCurrency, a: l.currency, tasa };
}

function proyectarReconciliacion(
  state: LedgerState,
  hoy: string,
  nombreDe: (id: string) => string,
): ReconciliacionVista {
  const reporte = state.settings.display;
  const desde = `${hoy.slice(0, 7)}-01`;
  const hasta = hoy;
  const lineas: LineaReconciliacion[] = [];
  const prestamos = new Map(loansOf(state).map((l) => [l.id, l]));
  const dados = new Map(lentOf(state).map((l) => [l.id, l]));
  const meses = state.months ?? {};
  for (const key of Object.keys(meses)) {
    for (const l of meses[key]?.lines ?? []) {
      if (!l) continue;
      const fecha = fechaDe(l);
      const nota = [l.concept, l.note].filter((s) => s && s.trim()).join(" ");
      const propia = tasaPropiaDe(l);
      const tasas = propia ? [propia] : undefined;
      if (l.xfer) {
        const origen = l.sourceId ? nombreDe(l.sourceId) : "";
        const destino = l.cardId ? nombreDe(l.cardId) : "";
        if (!origen || !destino) continue;
        if (l.srcCurrency && l.srcMinor && l.srcCurrency !== l.currency) {
          lineas.push({ id: l.id, fecha, tipo: "mover", monto: l.srcMinor / 100, moneda: l.srcCurrency, cuenta: origen, nota: `${nota} salida a ${destino}`.trim(), tasas });
          lineas.push({ id: l.id, fecha, tipo: "mover", monto: l.amountMinor / 100, moneda: l.currency, cuenta: destino, nota: `${nota} entrada de ${origen}`.trim(), tasas });
        } else {
          lineas.push({ id: l.id, fecha, tipo: "mover", monto: l.amountMinor / 100, moneda: l.currency, monedaHacia: l.currency, cuenta: origen, hacia: destino, nota, tasas });
        }
        continue;
      }
      if (!l.active) continue;
      if (l.loanId && prestamos.has(l.loanId)) {
        lineas.push({ id: l.id, fecha, tipo: "abono", monto: l.amountMinor / 100, moneda: l.currency, cuenta: prestamos.get(l.loanId)!.lender, nota, tasas });
        continue;
      }
      if (l.lentId && dados.has(l.lentId)) {
        lineas.push({ id: l.id, fecha, tipo: "abono", monto: l.amountMinor / 100, moneda: l.currency, cuenta: dados.get(l.lentId)!.person, nota, tasas });
        continue;
      }
      let tipo = "gasto";
      if (l.kind.startsWith("income")) tipo = "ingreso";
      else if (roleOf(state.structure, l.categoryId) === "savings") tipo = "ahorro";
      lineas.push({ id: l.id, fecha, tipo, monto: l.amountMinor / 100, moneda: l.currency, cuenta: l.sourceId ? nombreDe(l.sourceId) : "", nota, tasas });
    }
  }
  for (const p of prestamos.values()) {
    lineas.push({ fecha: p.takenOn, tipo: "deuda", monto: p.amountMinor / 100, moneda: p.currency, cuenta: p.lender, nota: p.note || "prestamo" });
  }
  for (const d of dados.values()) {
    lineas.push({ fecha: d.startedOn, tipo: "prestamo", monto: d.amountMinor / 100, moneda: d.currency, cuenta: d.person, nota: d.note || "prestamo" });
  }

  const ajenas = new Set<string>();
  for (const l of lineas) if (l.moneda !== reporte) ajenas.add(l.moneda);
  const tasasHasta = (limite: string, anterior: boolean): TasaReconciliacion[] => {
    const out: TasaReconciliacion[] = [];
    for (const m of ajenas) {
      let mejor: { fecha: string; tasa: TasaReconciliacion } | null = null;
      for (const l of lineas) {
        if (anterior ? l.fecha >= limite : l.fecha > limite) continue;
        for (const t of l.tasas ?? []) {
          if ((t.de === m && t.a === reporte) || (t.de === reporte && t.a === m)) {
            if (!mejor || l.fecha >= mejor.fecha) mejor = { fecha: l.fecha, tasa: t };
          }
        }
      }
      if (mejor) out.push(mejor.tasa);
      else if (state.settings.rateE4 > 0 && ((reporte === "USD" && m === "NIO") || (reporte === "NIO" && m === "USD"))) {
        out.push({ de: "USD", a: "NIO", tasa: state.settings.rateE4 / 10000 });
      }
    }
    return out;
  };
  const tasasCierre = tasasHasta(hasta, false);
  const tasasApertura = tasasHasta(desde, true);

  const r = reconciliar(lineas, {
    moneda: reporte, desde, hasta,
    ...(tasasCierre.length ? { tasasCierre } : {}),
    ...(tasasApertura.length ? { tasasApertura } : {}),
  });
  if (!r.bimoneda) return { moneda: reporte, desde, hasta, posiciones: [], faltas: [] };
  const posiciones: ReconciliacionVista["posiciones"][number][] = [];
  for (const c of r.cuentas) {
    for (const p of c.posiciones) {
      if (p.efectoCambiario && p.efectoCambiario.monto !== 0) {
        posiciones.push({
          cuenta: c.cuenta, moneda: p.moneda, efecto: p.efectoCambiario.monto,
          saldoFinal: p.saldoFinal.monto, tasaApertura: p.tasaApertura, tasaCierre: p.tasaCierre,
          completa: p.completa, movimientos: p.movimientos,
        });
      }
    }
  }
  const faltas: ReconciliacionVista["faltas"][number][] = [];
  for (const f of r.faltas) {
    if (f.linea !== null) continue;
    if (f.dato !== "tasa_cierre" && f.dato !== "tasa_apertura") continue;
    const ajena = (f.par ?? "").split("→").find((x) => x && x !== reporte) ?? "";
    faltas.push({ cuenta: f.cuenta, moneda: ajena, dato: f.dato });
  }
  return { moneda: reporte, desde, hasta, posiciones, faltas };
}

export function universoSombra(
  state: LedgerState,
  key: string,
  hoy: string,
  lang: "es" | "en",
  nombreCat: (id: string) => string,
  nombreDe: (id: string) => string,
): { sombra: SombraUniverso; resultado: ResultadoUniverso } {
  return onceNamed(state, `universoSombra|${key}|${hoy}|${lang}`, [nombreCat, nombreDe], (cat, de) => universoSombraFresca(state, key, hoy, lang, cat, de));
}

function universoSombraFresca(
  state: LedgerState,
  key: string,
  hoy: string,
  lang: "es" | "en",
  nombreCat: (id: string) => string,
  nombreDe: (id: string) => string,
): { sombra: SombraUniverso; resultado: ResultadoUniverso } {
  const presupuesto = presupuestoSombra(state, key, nombreCat, nombreDe).resultado;
  const categorias = presupuesto.porCategoria.map((x) => ({
    categoria: x.categoria, tope: x.tope, gastado: x.gastado, porcentaje: x.porcentaje, estado: x.estado,
  }));
  const sinPresupuesto = presupuesto.sinPresupuesto.map((x) => ({ categoria: x.categoria, gastado: x.gastado }));

  const liquidez = liquidezSombra(state, hoy, nombreDe, finDeMes(hoy)).resultado;
  const cuentas = liquidez.porCuenta.map((x) => ({
    cuenta: x.cuenta,
    saldo: x.saldo,
    comprometido: x.comprometido,
    libre: x.libre,
    compromisos: x.compromisos.map((cm) => ({ fecha: cm.fecha, monto: cm.monto, vencido: cm.vencido, linea: cm.linea })),
  }));
  const entradasProgramadas = liquidez.porCuenta.flatMap((x) =>
    x.entradasProgramadas.map((e) => ({ cuenta: x.cuenta, fecha: e.fecha, monto: e.monto })),
  );

  const { lineas } = proyectarLibro(state, nombreDe);
  const { hallazgos } = auditarSombra(state, hoy, nombreDe);
  const hallazgosVista = hallazgos.map((h) => ({ clase: h.clase, lineas: h.lineas }));
  const lineasVista = lineas.map((l) => ({ fecha: l.fecha, monto: l.monto, cuenta: l.cuenta }));

  /* Las metas y las tarjetas, por los mismos lectores
   * y las mismas proyecciones del asiento de los
   * cinco, con sus abstenciones declaras en la
   * cabecera. */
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

  const resultado = evaluarUniverso({
    hoy, categorias, sinPresupuesto, cuentas, entradasProgramadas,
    hallazgos: hallazgosVista, lineas: lineasVista, metas, tarjetas,
  });
  const c = resultado.conteos;

  /* LA DIFERENCIA SIN EXPLICAR DE LA RECONCILIACIÓN
   * (territorio ❄️, asiento del Constructor,
   * 2026-12-21): el módulo de la reconciliación
   * (reconciliacion/, duet/reconciliacion-v2 sellado)
   * corre sobre la proyección que esta silla declaró
   * y el consejo sellado (consejos/diferencia-
   * reconciliacion/, duet/diferencia-reconciliacion-v1)
   * lo consume; sus frases cierran las voces de la
   * extensión y su cuenta va en la sombra. El banco
   * de precisión de Grok contra el consejo quedó
   * sellado en la silla del Juez (18 de 18). */
  const vistaReconciliacion = proyectarReconciliacion(state, hoy, nombreDe);
  const diferencia = evaluarDiferencia(vistaReconciliacion);
  const vocesDiferencia = diferencia.consejos.map((x) => fraseDiferencia(x, lang));

  /* EL PROGRAMA QUE VIENE SIN SALDO QUE LO CUBRA
   * (territorio ❄️, asiento del Constructor,
   * 2026-12-21): el cálculo de proyección certificado
   * (proyeccion-programa/, construido en casa y
   * certificado por el Corredor con su examen entero)
   * corre sobre el libro y el consejo sellado
   * (consejos/programa-sin-saldo/,
   * duet/programa-sin-saldo-v1) lo consume en la
   * proyección de proyectarVistaPrograma; sus frases
   * cierran las voces de la extensión y su cuenta va
   * en la sombra. El banco de precisión de Grok contra
   * el consejo quedó sellado en la silla del Juez ❄️
   * (19 filas, 46 figuras, veredictos 25 de 25). */
  const programa = evaluarProgramasSinSaldo(proyectarVistaPrograma(state, hoy));
  const vocesPrograma = programa.consejos.map((x) => fraseProgramaSinSaldo(x, lang));

  return {
    sombra: {
      disparados: c.disparados,
      categoriaCercaDelTope: c.categoriaCercaDelTope,
      gastoSinPresupuesto: c.gastoSinPresupuesto,
      programaVencido: c.programaVencido,
      entradaProgramada: c.entradaProgramada,
      integridadDelLibro: c.integridadDelLibro,
      metaCumplida: c.metaCumplida,
      tarjetaConSaldoAFavor: c.tarjetaConSaldoAFavor,
      diferenciaSinExplicar: diferencia.conteos.disparados,
      programaSinSaldo: programa.conteos.disparados,
      faltas: resultado.faltas.length,
      voces: [...resultado.consejos.map((x) => fraseConsejoUniverso(x as never, lang)), ...vocesDiferencia, ...vocesPrograma],
    },
    resultado,
  };
}

/* LA PROYECCIÓN DE LA VISTA DEL PROGRAMA (la forma de
 * este asiento): la salida del cálculo certificado se
 * lleva a la vista que el consejo sellado declara, sin
 * tocar una cifra. El libre viaja como monto con su
 * moneda, la de exhibición del libro; cada programa
 * viaja con su nombre, su clase, su monto, su fecha y
 * su veredicto; la falta de tasa viaja con el nombre
 * del programa. Cuando el libre no se compone, ningún
 * programa trae veredicto en el cálculo y la vista lo
 * sostiene como la forma manda: la lista viaja vacía
 * y la falta del libre viaja nombrada — la ausencia se
 * lee como ausencia, nunca como cobertura. */
function proyectarVistaPrograma(state: LedgerState, hoy: string): VistaProgramaSinSaldo {
  const calculo = proyectarProgramas(state, hoy);
  return {
    libre: calculo.libre === null ? null : { monto: calculo.libre, moneda: calculo.moneda },
    programas: calculo.libre === null ? [] : calculo.programas.map((p) => ({
      nombre: p.nombre,
      clase: p.clase,
      monto: p.monto,
      fecha: p.fecha,
      veredicto: p.veredicto ?? "cubierto",
    })),
    faltas: calculo.faltas.map((f) => f.dato === "tasa"
      ? { dato: "tasa" as const, nombre: f.programa ?? "" }
      : { dato: "libre" as const }),
  };
}
