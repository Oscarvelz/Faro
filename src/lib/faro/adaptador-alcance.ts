/* EL ADAPTADOR DE LAS PIEZAS DE ALCANCE
 * (Círculo ❄️, asiento 2026-12-20, sobre la base 965):
 * la casa habla con este adaptador, nunca con los
 * internos de las piezas. Las piezas (alcance/,
 * construidas por la mano de alcance y su relevo,
 * verificadas por el Juez ❄️) no se editan: derivadas,
 * comparaciones, horizonte y liquidación leen el libro
 * plano y una pregunta; metas lee el libro plano;
 * calculadora y reparto leen la frase sola.
 *
 * El asiento corre EN SOMBRA a la salida del Asesor:
 * cada pieza lee la pregunta y el libro proyectado, y
 * su veredicto (la forma que reconoció, o su conteo)
 * queda asentado en sombraAlcance contra cada
 * respuesta, sin servir nada: ninguna rama lee ese
 * campo para responder ni se muestra en superficie
 * alguna. La proyección del libro es la del auditor
 * (proyectarLibro), con dos añadidos declarados para
 * metas: la línea de ahorro lleva en meta el nombre de
 * su fondo cuando la nota o el concepto lo nombran, y
 * plazo no se alimenta (la casa no guarda plazo en la
 * línea; las metas sin plazo leen su objetivo y su
 * apartado igual). Las tasas no se alimentan: la pieza
 * que las necesite las nombra como faltante, que es su
 * cerca declarada. */
import { proyectarLibro } from "./adaptador-auditor.ts";
import { responderDerivada } from "./alcance/derivadas/derivadas.ts";
import { responderComparacion } from "./alcance/comparaciones/comparaciones.ts";
import { responderHorizonte } from "./alcance/horizonte/horizonte.ts";
import { responderLiquidacion } from "./alcance/liquidacion/liquidacion.ts";
import { leerMetas } from "./alcance/metas/metas.ts";
import { calcular } from "./alcance/calculadora/calculadora.ts";
import { repartir } from "./alcance/reparto/reparto.ts";

export type SombraAlcance = {
  derivadas: string;
  comparaciones: string;
  horizonte: string;
  liquidacion: string;
  metas: number;
  calculadora: string;
  reparto: string;
};

function tagDe(r: unknown): string {
  const x = r as { forma?: unknown; clase?: unknown } | null;
  if (x && typeof x.forma === "string") return x.forma;
  if (x && typeof x.clase === "string") return x.clase;
  return "sin-forma";
}

export function alcanceSombra(
  state: Parameters<typeof proyectarLibro>[0],
  hoy: string,
  nombreDe: (id: string) => string,
  pregunta: string,
  lang: "es" | "en",
): SombraAlcance {
  const { lineas } = proyectarLibro(state, nombreDe);
  const opciones = { hoy };
  const metasLibro = lineas.map((l) => {
    const x = l as typeof l & { meta?: string };
    if (l.tipo === "ahorro") {
      const nombre = (l.nota ?? "").trim() || (l.cuenta ?? "").trim();
      if (nombre) return { ...x, meta: nombre };
    }
    return x;
  });
  return {
    derivadas: tagDe(responderDerivada(lineas, pregunta, opciones)),
    comparaciones: tagDe(responderComparacion(lineas, pregunta, opciones)),
    horizonte: tagDe(responderHorizonte(lineas, pregunta, opciones)),
    liquidacion: tagDe(responderLiquidacion(lineas, pregunta, opciones)),
    metas: leerMetas(metasLibro).metas.length,
    calculadora: tagDe(calcular(pregunta, lang)),
    reparto: tagDe(repartir(pregunta, lang)),
  };
}
