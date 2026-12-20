import { leerCifra } from "./index.ts";
const v = (t: string, l: string) => { const r: any = leerCifra(t, l as any); return r === null ? null : r.valor; };
const casos: [string, string, any][] = [
  // la composición fallada
  ["2.400,50","es",2400.5], ["1.200,50","es",1200.5], ["1.200.000,50","es",1200000.5], ["2.400,5","es",2400.5],
  ["1.200,500","es",null], ["12,34.56","es",null], ["1.200,50","en",null],
  // la tabla final entera, sin regresión
  ["11.700","es",11700], ["2.400","es",2400], ["1.200.000","es",1200000],
  ["142.35","es",142.35], ["3.5","es",3.5], ["142,35","es",142.35], ["3,5","es",3.5],
  ["3.1416","es",null], ["1.2000","es",null],
  ["2,400 dólares","es",2400], ["1,250 dólares","es",1250], ["1,250.50","es",1250.5], ["1,234","es",1234],
  ["1.000","en",1], ["1,000","en",1000], ["1.5","en",1.5],
];
let ok = 0;
for (const [t, l, esp] of casos) { const r = v(t, l); if (r === esp) ok++; else console.log("DIFIERE", `«${t}» (${l}) ->`, r, "· esperaba", esp); }
console.log(`sondas del juez: ${ok}/${casos.length}`);
