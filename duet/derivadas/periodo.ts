// Los periodos que nombra la frase, todos, con su posición; la ventana por omisión;
// los periodos que no se pueden fijar. Los patrones de cada periodo copian los de
// duet/contrafactual/frase.ts (leerRango, rama duet/contrafactual-v3, 821ed9b), con tres
// cambios declarados en el LEEME: se leen todos y no solo el primero; un mes nombrado se
// acepta también tras «que», «than», «y», «and», «vs»; «a fin de mes» no entra (es futuro).

import { finDeMes, inicioDeMes, lunesDe, sumarDias, sumarMeses } from './fechas.ts';

export interface PeriodoLeido {
  readonly desde: string;
  readonly hasta: string;
  /** El trozo de la frase, normalizado. */
  readonly texto: string;
  readonly inicio: number;
}

const MESES: Readonly<Record<string, number>> = {
  enero: 1, febrero: 2, marzo: 3, abril: 4, mayo: 5, junio: 6, julio: 7, agosto: 8,
  septiembre: 9, setiembre: 9, octubre: 10, noviembre: 11, diciembre: 12,
  january: 1, february: 2, march: 3, april: 4, may: 5, june: 6, july: 7, august: 8,
  september: 9, october: 10, november: 11, december: 12,
};
const MESES_RE = Object.keys(MESES).join('|');

const PALABRAS_NUMERO: Readonly<Record<string, number>> = {
  un: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12,
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
};
const N_RE = `\\d{1,2}|${Object.keys(PALABRAS_NUMERO).join('|')}`;
const cantidad = (s: string): number => (s in PALABRAS_NUMERO ? PALABRAS_NUMERO[s] : Number(s));

type Armador = (m: RegExpExecArray, hoy: string) => { desde: string; hasta: string };

const PATRONES: ReadonlyArray<[RegExp, Armador]> = [
  [/\b((el )?mes pasado|(el )?ultimo mes|last month|the previous month)\b/g, (_m, hoy) => {
    const ini = inicioDeMes(sumarMeses(inicioDeMes(hoy), -1));
    return { desde: ini, hasta: finDeMes(ini) };
  }],
  [/\b((en )?lo que va del mes|(en )?este mes|so far this month|this month)\b/g, (_m, hoy) => ({ desde: inicioDeMes(hoy), hasta: hoy })],
  [/\b((la )?semana pasada|(la )?ultima semana|last week|the previous week)\b/g, (_m, hoy) => {
    const lunes = sumarDias(lunesDe(hoy), -7);
    return { desde: lunes, hasta: sumarDias(lunes, 6) };
  }],
  [/\b((en )?esta semana|this week)\b/g, (_m, hoy) => ({ desde: lunesDe(hoy), hasta: hoy })],
  [/\b((el )?ano pasado|last year|the previous year)\b/g, (_m, hoy) => {
    const a = Number(hoy.slice(0, 4)) - 1;
    return { desde: `${a}-01-01`, hasta: `${a}-12-31` };
  }],
  [/\b((en )?lo que va del ano|(en )?este ano|so far this year|this year)\b/g, (_m, hoy) => ({ desde: `${hoy.slice(0, 4)}-01-01`, hasta: hoy })],
  [new RegExp(`\\b(?:(?:los|en los) )?ultimos (${N_RE}) meses\\b|\\b(?:the |in the )?(?:last|past) (${N_RE}) months\\b`, 'g'), (m, hoy) => {
    const k = cantidad(m[1] ?? m[2]);
    return { desde: sumarDias(sumarMeses(hoy, -k), 1), hasta: hoy };
  }],
  [new RegExp(`\\b(?:(?:las|en las) )?ultimas (${N_RE}) semanas\\b|\\b(?:the |in the )?(?:last|past) (${N_RE}) weeks\\b`, 'g'), (m, hoy) => {
    const k = cantidad(m[1] ?? m[2]);
    return { desde: sumarDias(hoy, -7 * k + 1), hasta: hoy };
  }],
  // Un mes nombrado: el más reciente que ya empezó, o el del año dado (como la tajada 3 de los contrafactuales).
  [new RegExp(`\\b(?:en|in|durante|during|que|than|y|and|vs|versus) (?:el mes de |the month of )?(${MESES_RE})(?:(?: de| del|,)? (\\d{4}))?\\b`, 'g'), (m, hoy) => {
    const mes = MESES[m[1]];
    const anioHoy = Number(hoy.slice(0, 4));
    const mesHoy = Number(hoy.slice(5, 7));
    const anio = m[2] ? Number(m[2]) : mes <= mesHoy ? anioHoy : anioHoy - 1;
    const ini = `${anio}-${String(mes).padStart(2, '0')}-01`;
    return { desde: ini, hasta: finDeMes(ini) };
  }],
];

/** Todos los periodos de la frase, por orden de aparición, sin solapes (gana el que empieza antes; a igual inicio, el más largo). */
export function leerPeriodos(n: string, hoy: string): PeriodoLeido[] {
  const todos: PeriodoLeido[] = [];
  for (const [re, armar] of PATRONES) {
    re.lastIndex = 0;
    for (let m = re.exec(n); m; m = re.exec(n)) {
      todos.push({ ...armar(m, hoy), texto: m[0], inicio: m.index });
    }
  }
  todos.sort((a, b) => a.inicio - b.inicio || b.texto.length - a.texto.length);
  const out: PeriodoLeido[] = [];
  let fin = -1;
  for (const p of todos) {
    if (p.inicio < fin) continue;
    out.push(p);
    fin = p.inicio + p.texto.length;
  }
  return out;
}

/** Un periodo que la frase nombra pero que no se puede fijar en fechas («en las vacaciones», «over the holidays»). (Copia.) */
export const RE_PERIODO_NO_RESUELTO =
  /\b(?:en|durante|para|in|during|over|for) (?:las |la |el |los |mis |mi |the |my )?(vacaciones|navidad|navidades|semana santa|verano|invierno|primavera|otono|temporada|fiestas|quincena|cumpleanos|holidays|holiday|vacation|christmas|summer|winter|spring|fall|autumn|season|break|birthday)\b/;

/** Un periodo elíptico que no se resuelve solo: «el pasado», «el anterior», «the previous one», «the last one». */
export const RE_PERIODO_ELIPTICO =
  /\b(el pasado|la pasada|el anterior|la anterior|lo pasado|the previous one|the last one|the prior one|the one before)\b/;

/** La ventana declarada por omisión: los tres meses completos antes del mes de hoy (como la forma 6 de los contrafactuales). */
export function ventanaTresMeses(hoy: string): { desde: string; hasta: string } {
  return {
    desde: inicioDeMes(sumarMeses(inicioDeMes(hoy), -3)),
    hasta: finDeMes(sumarMeses(inicioDeMes(hoy), -1)),
  };
}
