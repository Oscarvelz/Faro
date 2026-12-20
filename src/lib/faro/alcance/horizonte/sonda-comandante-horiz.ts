import { responderHorizonte } from './horizonte.ts';
import { LIBRO } from './libro-prueba.ts';

function ver(f: string, idioma: 'es' | 'en', esperado: string) {
  /* ENMIENDA DE CANON (1.3.967): el molde `as any` solo
   * silencia el tipado de esta sonda (la pieza no declara
   * `idioma` en sus opciones); el valor en tiempo de
   * corrida es el mismo que la pieza midió en su silla. */
  const r: any = responderHorizonte(LIBRO, f, { idioma, hoy: '2026-12-19' } as any);
  const s = JSON.stringify(r);
  console.log((esperado.split('|').every((p) => s.includes(p)) ? 'OK ' : 'XX ') + JSON.stringify(f) + ' → estado=' + r.estado + ' | esperado: ' + esperado);
  if (!esperado.split('|').every((p) => s.includes(p))) console.log('    ', s.slice(0, 340));
}
ver('¿Cuándo se me acaba el dinero de la Chase?', 'es', '1450|48|2027-02-05');
ver('How long will the money in my Banpro account last?', 'en', '10350|51|2027-02-08');
ver('¿Cuándo se me acaba lo del BDF?', 'es', '540|270|2027-09-15');
ver('¿Cuándo se me acaba lo de Ahorro BAC?', 'es', 'no_se_acaba');
ver('¿Cuándo se me acaba lo de la Mini?', 'es', '0|2026-12-19');
ver('¿Cuándo se me acaba lo de la Tienda?', 'es', 'signo');
ver('¿Hasta cuándo me alcanza el sueldo?', 'es', 'cuenta');
ver('¿Cuándo se me acaba lo de la Visa?', 'es', 'tarjeta');
ver('¿Cuánto tendré en la Chase en marzo?', 'es', 'no_reconocida');
