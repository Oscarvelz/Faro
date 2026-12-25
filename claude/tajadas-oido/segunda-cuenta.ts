/* SEGUNDA CUENTA · el juez sellado no conoce «Del préstamo de X te quedan C$N por pagar», que sí responde cuánto le debo a X. Aquí se le lee como «Le debes a X»
 * y se vuelve a juzgar todo, a todos los sistemas. El juez sellado no cambia. CORRIDA_IN=corrida/examen.jsonl.gz SALIDA_2=x.jsonl segunda-cuenta.ts */
import { readFileSync, writeFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
const { CORRIDA_IN, SALIDA_2 } = process.env as any; let n = 0;
const t = gunzipSync(readFileSync(CORRIDA_IN)).toString().replace(/Del préstamo de ([^"]{1,40}?) te quedan/g, (_, x) => (n++, `Le debes a ${x}:`)); writeFileSync(SALIDA_2, t); console.log("respuestas releídas", n);
