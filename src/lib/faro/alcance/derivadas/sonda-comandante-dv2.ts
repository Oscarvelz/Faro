import { responderDerivada } from './derivadas.ts';
import { LIBRO_P, LIBRO_P_NIO } from './libro-proyeccion.ts';

const hoy = '2026-12-19';
function ver(nota: string, r: any, esperado: string) {
  const s = JSON.stringify(r);
  console.log((esperado.split('|').every((p) => s.includes(p)) ? 'OK ' : 'XX ') + nota + ' → estado=' + r.estado + ' forma=' + (r.forma ?? '') + ' | esperado: ' + esperado);
  if (r.estado !== 'calculado') console.log('    ', s.slice(0, 300));
}
// D4
ver('D4 comida un año', responderDerivada(LIBRO_P, 'A este ritmo, ¿cuánto gastaré en comida en un año?', { hoy }), 'proyeccion|1200');
ver('D4 EN food a year', responderDerivada(LIBRO_P, 'At this rate, how much will I spend on food in a year?', { hoy }), 'proyeccion|1200');
ver('D4 transporte al mes', responderDerivada(LIBRO_P, 'Si sigo así, ¿cuánto gasto en transporte al mes?', { hoy }), 'proyeccion|60');
ver('D4 café hasta marzo', responderDerivada(LIBRO_P, 'A este ritmo, ¿cuánto gastaré en café hasta marzo?', { hoy }), 'proyeccion|134.51');
ver('D4 sushi', responderDerivada(LIBRO_P, 'A este ritmo, ¿cuánto gastaré en sushi en un año?', { hoy }), 'gasto');
ver('D4 sin horizonte claro', responderDerivada(LIBRO_P, 'A este ritmo, ¿cuánto gastaré en comida en las vacaciones?', { hoy }), 'horizonte');
ver('D4 NIO sin tasa', responderDerivada(LIBRO_P_NIO, 'A este ritmo, ¿cuánto gastaré en café en un año?', { hoy }), 'tasa');
// D5
ver('D5 mil para marzo', responderDerivada(LIBRO_P, '¿Llego a mil dólares ahorrados para marzo?', { hoy }), 'meta|636.26|363.74');
ver('D5 600 para marzo llega', responderDerivada(LIBRO_P, '¿Llego a 600 dólares ahorrados para marzo?', { hoy }), 'meta|36.26');
ver('D5 fecha pasada', responderDerivada(LIBRO_P, '¿Llego a mil dólares ahorrados para marzo de 2026?', { hoy }), 'fecha');
ver('D5 sin fecha', responderDerivada(LIBRO_P, '¿Llego a mil dólares ahorrados?', { hoy }), 'fecha');
// Frontera contrafactuales
ver('Frontera supuesto', responderDerivada(LIBRO_P, 'Si hubiera gastado menos en comida, ¿cuánto gastaría en un año?', { hoy }), 'contrafactual');
