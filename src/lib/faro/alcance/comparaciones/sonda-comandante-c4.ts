import { responderComparacion } from './comparaciones.ts';
import { LIBRO as LIBRO_PRUEBA } from './libro-prueba.ts';
import { LIBRO_C4 } from './libro-prueba-c4.ts';

function ver(f: string, idioma: 'es' | 'en', esperado: string, libro: any = LIBRO_PRUEBA) {
  /* ENMIENDA DE CANON (1.3.967): el molde `as any` solo
   * silencia el tipado de esta sonda (la pieza no declara
   * `idioma` en sus opciones); el valor en tiempo de
   * corrida es el mismo que la pieza midió en su silla. */
  const r: any = responderComparacion(libro, f, { idioma, hoy: '2026-12-19' } as any);
  const s = JSON.stringify(r);
  console.log((esperado.split('|').every((p) => s.includes(p)) ? 'OK ' : 'XX ') + JSON.stringify(f) + ' → estado=' + r.estado + ' | esperado: ' + esperado);
  if (!esperado.split('|').every((p) => s.includes(p))) console.log('    ', s.slice(0, 340));
}
ver('¿Gasté más en comida este mes que de costumbre?', 'es', '90|62.64|27.36');
ver('¿Gasté menos en transporte el mes pasado que lo normal?', 'es', '60|53.33');
ver('Did I spend more on food this month than usual?', 'en', '90|62.64');
ver('Was my spending on gas lower than usual last month?', 'en', '80|20');
ver('¿Gasté más en comida en noviembre que de costumbre?', 'es', '80|73.33');
ver('¿Gasté más en cine este mes que de costumbre?', 'es', '0|20.88');
ver('¿Gasté menos en luz el mes pasado que de costumbre?', 'es', 'empate|40', LIBRO_C4);
ver('¿Gasté más en sushi este mes que de costumbre?', 'es', 'historial');
ver('¿Gasté más en comida en noviembre o en octubre?', 'es', 'derivadas');
ver('¿Gasté más en comida este mes?', 'es', 'no_reconocida');
