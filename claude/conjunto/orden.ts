/* EL ORDEN PROPUESTO y las piezas, cada una con la función que su LEEME propone servir. ORDEN=a,b,c prueba otro. */
export const PROPUESTO = "factibilidad,faro-mismo,seguro,calendario,estacionalidad,extremos,ranking,frecuencia,simulador,hipotetico,reparto,contrafactual,ahorros,promedio,cargo,veto-remesas,agenda".split(",");
export const ORDEN = process.env.ORDEN === "alreves" ? [...PROPUESTO].reverse() : process.env.ORDEN ? process.env.ORDEN.split(",") : PROPUESTO;
export async function piezas() { const P = new Map<string, any>(); for (const v of PROPUESTO) P.set(v, v === "factibilidad" ? (await import("../fallo-programado/programado.ts")).conPrograma : Object.values((await import(`../${v}/pieza.ts`)).PIEZAS).at(-1)); return P; }
