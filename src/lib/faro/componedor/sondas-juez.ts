import { leerComposicion } from "./index.ts";
const H = { hoy: "2026-12-19" };
const casos: [string, string, any][] = [
  ["gasté 200 en gasolina, ¿cuánto llevo?","es",[{lector:"cifras",valor:200}]],
  ["la gasolina está cara","es",null],
  ["pan y vino para la cena","es",null],
  ["pagué 300 de luz y 45 de agua","es",[{lector:"cifras",valor:300},{lector:"cifras",valor:45}]],
  ["i paid 80 for the phone and 25 for lunch","en",[{lector:"cifras",valor:80},{lector:"cifras",valor:25}]],
  ["de martes a jueves","es",[{lector:"fechas",desde:"2026-12-15",hasta:"2026-12-17"}]],
  ["entre 500 y 700 córdobas","es",[{lector:"rangos",desde:500,hasta:700}]],
  ["quiero la mitad de eso","es",null],
];
for (const [f, l, esp] of casos) {
  const r: any = leerComposicion(f, l as any, H);
  const resumen = r === null ? null : r.map((s: any) => ({ lector: s.lector, ...(s.lectura && typeof s.lectura === "object" ? s.lectura : { lectura: s.lectura }) }));
  console.log(`«${f}» ->`, JSON.stringify(resumen), esp === null ? "(esperaba null)" : "");
}
