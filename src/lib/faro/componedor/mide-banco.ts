/* ENMIENDA DE CANON (1.3.965, materia de viaje declarada en el
 * acta del asiento): este corredor mide el banco sellado de
 * compuestas, que vive en su carpeta de custodia fuera del
 * árbol de la app; dentro de Canon esa ruta no resuelve y el
 * archivo no corre nunca en la app. El @ts-ignore y el any de
 * abajo solo silencian el tipado de ese corredor, sin tocar
 * su medida. */
// @ts-ignore: el banco sellado vive fuera del árbol de la app
import { BANCO_COMPUESTAS, HOY_DEL_BANCO } from "../verif-compuestas-v1/index.ts";
import { leerComposicion } from "./index.ts";
function norm(lector: string, lectura: any): any {
  if (lectura === null || lectura === undefined) return null;
  if (lector === "cifras") return { valor: lectura.valor };
  if (lector === "rangos") { const c = { ...lectura }; if (c.moneda === undefined) c.moneda = null; return c; }
  return lectura;
}
const eq = (a: any, b: any) => JSON.stringify(a) === JSON.stringify(b);
let pisoOk = 0, brechasOk = 0; const fallos: string[] = [];
for (const f of BANCO_COMPUESTAS) {
  const comp: any = leerComposicion(f.frase, f.idioma as any, { hoy: HOY_DEL_BANCO });
  let esperado: { lector: string; esperado: any }[] | null;
  if (f.segmentos.length > 0) esperado = f.segmentos.map((s: any) => ({ lector: s.lector, esperado: s.esperado }));
  else if (f.entero && f.entero.esperado !== null) esperado = [{ lector: f.entero.lector, esperado: f.entero.esperado }];
  else esperado = null;
  let bien = false;
  if (esperado === null) bien = comp === null;
  else if (comp === null) bien = esperado.length === 0;
  else bien = comp.length === esperado.length && comp.every((s: any, i: number) => s.lector === esperado![i].lector && eq(norm(s.lector, s.lectura), esperado![i].esperado));
  if (bien) { if (f.estado === "cierra-hoy") pisoOk++; else brechasOk++; }
  else fallos.push(`${f.id} [${f.estado}] «${f.frase}»\n  dio: ${JSON.stringify(comp)}\n  justo: ${JSON.stringify(esperado)}`);
}
console.log(`piso (cierra-hoy): ${pisoOk}/39 · brechas cerradas: ${brechasOk}/10`);
for (const x of fallos) console.log("FALLA", x);
