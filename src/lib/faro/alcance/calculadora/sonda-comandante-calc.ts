import { calcular } from './calculadora.ts';

function ver(f: string, idioma: 'es' | 'en', esperado: string) {
  const r: any = calcular(f, idioma);
  const s = JSON.stringify(r);
  console.log((esperado.split('|').every((p) => s.includes(p)) ? 'OK ' : 'XX ') + JSON.stringify(f) + ' → estado=' + r.estado + ' | esperado: ' + esperado);
  if (!esperado.split('|').every((p) => s.includes(p))) console.log('    ', s.slice(0, 320));
}
ver('¿Cuánto es el 15 por ciento de 2.300?', 'es', '345');
ver('What is 20 percent of 450?', 'en', '90');
ver('la mitad de 450', 'es', '225');
ver('un tercio de 900', 'es', '300');
ver('tres cuartos de 800', 'es', '600');
ver('two thirds of 900', 'en', '600');
ver('half of 450', 'en', '225');
ver('2300 entre 4', 'es', '575');
ver('15 por 3', 'es', '45');
ver('120 más 35', 'es', '155');
ver('500 menos 125', 'es', '375');
ver('15 times 3', 'en', '45');
ver('100 entre 3', 'es', '33.33');
ver('500 entre 0', 'es', 'divisor');
ver('el 15 por ciento de 2.300 más 50', 'es', 'cadena');
ver('¿cuánto es el 15 por ciento de mis ingresos?', 'es', 'derivadas');
ver('el quince por ciento de dos mil trescientos', 'es', '345');
ver('fifteen percent of two thousand three hundred', 'en', '345');
ver('¿cuánto gasté en comida?', 'es', 'no_reconocida');
