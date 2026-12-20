import { repartir } from './reparto.ts';

function ver(f: string, idioma: 'es' | 'en', esperado: string) {
  const r: any = repartir(f, idioma);
  const s = JSON.stringify(r);
  console.log((esperado.split('|').every((p) => s.includes(p)) ? 'OK ' : 'XX ') + JSON.stringify(f) + ' → estado=' + r.estado + ' | esperado: ' + esperado);
  if (!esperado.split('|').every((p) => s.includes(p))) console.log('    ', s.slice(0, 340));
}
ver('Si reparto 900 dólares entre Carlos, Luis y yo, ¿cuánto le toca a cada uno?', 'es', '300');
ver('Repartiendo 1.000 dólares entre 3, ¿cuánto toca a cada uno?', 'es', '333.33|0.01');
ver('Repartiendo 500 entre los 4, ¿cuánto toca?', 'es', '125');
ver('Split 500 four ways', 'en', '125');
ver('If I split 900 dollars between Carlos, Luis and me, how much does each get?', 'en', '300');
ver('De los 900, la mitad para Carlos, un tercio para Luis y el resto para mí', 'es', '450|300|150');
ver('Out of 900, half for Carlos, a third for Luis, and the rest for me', 'en', '450|300|150');
ver('De los 900, la mitad para Carlos y dos tercios para Luis', 'es', '150');
ver('De los 900, la mitad para Carlos, la mitad para Luis y el resto para mí', 'es', '450|0');
ver('Repartí lo del sueldo entre mis hijos', 'es', 'base_fuera_de_la_frase');
ver('Reparto 900 dólares entre Carlos', 'es', 'una_sola_parte');
ver('Reparto 900 entre Carlos y Luis y a lo de Carlos le sumo 50', 'es', 'calculadora');
