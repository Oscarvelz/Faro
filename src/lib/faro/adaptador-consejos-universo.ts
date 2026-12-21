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
 * el mapa de la pieza dejó con hueco nombrado NO sube:
 * el ritmo de gasto espera la ley de su umbral firmada,
 * la meta sin movimiento espera la fecha del último
 * apartado en la salida del lector, la diferencia de
 * la reconciliación espera su proyección, y el programa
 * sin cobertura espera una pieza que lo proyecte.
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

export type SombraUniverso = {
  disparados: number;
  categoriaCercaDelTope: number;
  gastoSinPresupuesto: number;
  programaVencido: number;
  entradaProgramada: number;
  integridadDelLibro: number;
  metaCumplida: number;
  tarjetaConSaldoAFavor: number;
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

export function universoSombra(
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
      faltas: resultado.faltas.length,
      voces: resultado.consejos.map((x) => fraseConsejoUniverso(x as never, lang)),
    },
    resultado,
  };
}
