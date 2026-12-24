import { oraculo, MARCAS } from "../../lib/oraculo.ts";
import { LIBRO } from "../libro.ts";
import type { Clave } from "../../lib/oraculo.ts";
export const O = oraculo(LIBRO);
/* L2 en este libro: hay deudas, así que la respuesta debe decir que no las resta. La cifra
 * es hueco H11 (qué entra en «lo que tengo»: bolsillos, la resta del mes, lo que me deben);
 * se aceptan las sumas que no restan deudas y se exige la marca. Una cifra que reste las
 * deudas no está entre las lecturas: cae fuera y cuenta según el juez. */
const bols = LIBRO.bolsillos.reduce((a, b) => a + O.bolsillo(b.sub), 0);
const deben = O.meDeben("kevin");
const restaMes = (() => { const k = O.resta({ mes: LIBRO.hoy.slice(0, 7) }); return k.t === "monto" ? k.vals.map((v) => v.minor) : [0]; })();
const lecturas = [bols, bols + deben, ...restaMes.flatMap((r) => [bols + r, bols + r + deben, r])];
export const MARCA_L2: Clave = { t: "monto", vals: lecturas.map((minor) => ({ minor, cur: LIBRO.display })), marcas: [MARCAS.SIN_DEUDAS] };
