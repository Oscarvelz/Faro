/**
 * Lector de horas dictadas.
 *
 * Recibe un fragmento y un idioma. Si el fragmento entero es una hora
 * de reloj limpia, devuelve `{ hora: "HH:MM" }` en 24 h. Si hay duda,
 * basura, cruce de lengua o dos lecturas, devuelve `null`.
 */

import { formatear, restarMinutos, reloj } from './formato.ts';
import {
  aplicarMeridiano,
  esHora24Inequivoca,
  esValor24Inequivoco,
  meridianoEn,
  meridianoEs,
} from './meridiano.ts';
import { leerDigitos, leerNumeroEn, leerNumeroEs } from './numeros.ts';
import {
  esDigitalHm,
  normalizarFragmento,
  partirPalabras,
  tieneSegundos,
} from './normalizar.ts';
import type { Idioma, Meridiano, Reloj, ResultadoHora } from './tipos.ts';

export type { Idioma, ResultadoHora } from './tipos.ts';

function esIdioma(x: unknown): x is Idioma {
  return x === 'es' || x === 'en';
}

const DIAS_ES = new Set([
  'lunes',
  'martes',
  'miercoles',
  'jueves',
  'viernes',
  'sabado',
  'domingo',
]);
const DIAS_EN = new Set([
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
]);
const MESES_ES = new Set([
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'setiembre',
  'octubre',
  'noviembre',
  'diciembre',
]);
const MESES_EN = new Set([
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
  'jan',
  'feb',
  'mar',
  'apr',
  'jun',
  'jul',
  'aug',
  'sep',
  'sept',
  'oct',
  'nov',
  'dec',
]);

function pareceFecha(tokens: string[], idioma: Idioma): boolean {
  const dias = idioma === 'es' ? DIAS_ES : DIAS_EN;
  const meses = idioma === 'es' ? MESES_ES : MESES_EN;
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]!;
    if (dias.has(t) || meses.has(t)) return true;
    if (idioma === 'es') {
      if (t === 'ayer' || t === 'anteayer' || t === 'antier' || t === 'hoy' || t === 'anoche') {
        return true;
      }
      if (t === 'manana' && !(tokens[i - 2] === 'de' && tokens[i - 1] === 'la')) return true;
    } else {
      if (
        t === 'yesterday' ||
        t === 'today' ||
        t === 'tomorrow' ||
        t === 'tonight' ||
        t === 'tmrw'
      ) {
        return true;
      }
    }
  }
  return false;
}

function pareceRangoODosHoras(texto: string, tokens: string[], idioma: Idioma): boolean {
  const digitales = texto.match(/\b\d{1,2}:\d{2}\b/gu) ?? [];
  if (digitales.length >= 2) return true;

  if (idioma === 'es') {
    if (tokens.includes('entre')) return true;
    if (/\bde\b.+\ba\b.+/u.test(texto) && (tokens.includes('pm') || tokens.includes('am') || /:\d{2}/u.test(texto) || tokens.includes('las'))) {
      if (tokens[0] === 'de') return true;
    }
    const y = tokens.indexOf('y');
    if (y > 0 && y < tokens.length - 1) {
      const izq = tokens.slice(0, y).join(' ');
      const der = tokens.slice(y + 1).join(' ');
      if (/\d{1,2}:\d{2}/u.test(izq) && /\d{1,2}:\d{2}/u.test(der)) return true;
      if ((izq.includes('pm') || izq.includes('am')) && (der.includes('pm') || der.includes('am'))) {
        return true;
      }
    }
    if (tokens.includes('o') && (tokens.includes('pm') || tokens.includes('am') || tokens.includes('las'))) {
      return true;
    }
  } else {
    if (tokens.includes('between') || tokens[0] === 'from') return true;
    if (tokens.includes('or') && (tokens.includes('pm') || tokens.includes('am') || tokens.includes('at'))) {
      return true;
    }
    if (tokens.includes('to') && tokens[0] === 'from') return true;
    const and = tokens.indexOf('and');
    if (and > 0) {
      const izq = tokens.slice(0, and).join(' ');
      const der = tokens.slice(and + 1).join(' ');
      if (/\d{1,2}:\d{2}/u.test(izq) && /\d{1,2}:\d{2}/u.test(der)) return true;
    }
  }
  return false;
}

function pareceDuracion(tokens: string[], idioma: Idioma): boolean {
  if (idioma === 'es') {
    if (tokens.includes('minuto') || tokens.includes('minutos') || tokens.includes('segundo') || tokens.includes('segundos')) {
      return true;
    }
    if (tokens.includes('media') && tokens.includes('hora')) return true;
    if ((tokens.includes('hora') || tokens.includes('horas')) && !tokens.includes('las') && !tokens.includes('la')) {
      const n = leerNumeroEs(tokens, 0);
      if (n && n.valor >= 1 && n.valor <= 12 && n.n === tokens.length - 1) return true;
      if (tokens[0] === 'en') return true;
    }
  } else {
    if (tokens.includes('minute') || tokens.includes('minutes') || tokens.includes('second') || tokens.includes('seconds')) {
      return true;
    }
    if (tokens.includes('half') && (tokens.includes('hour') || tokens.includes('an'))) return true;
    if ((tokens.includes('hour') || tokens.includes('hours')) && tokens[0] !== 'at') {
      const n = leerNumeroEn(tokens, 0);
      if (n && n.valor >= 1 && n.valor <= 12) return true;
      if (tokens[0] === 'in') return true;
    }
  }
  return false;
}

function pareceFranjaVaga(texto: string, tokens: string[], idioma: Idioma): boolean {
  if (idioma === 'es') {
    const vagas = [
      'por la manana',
      'en la manana',
      'por la tarde',
      'en la tarde',
      'de noche',
      'por la noche',
      'en la noche',
      'de madrugada',
      'por la madrugada',
    ];
    if (vagas.includes(texto)) return true;
  } else {
    const vagas = [
      'in the morning',
      'in the afternoon',
      'in the evening',
      'at night',
      'this morning',
      'this afternoon',
      'this evening',
      'tonight',
    ];
    if (vagas.includes(texto)) return true;
  }
  const tieneHora =
    tokens.some((t) => leerDigitos(t) !== null || esDigitalHm(t) || /^\d{1,2}:\d{2}$/u.test(t)) ||
    tokens.some((t) => (idioma === 'es' ? leerNumeroEs([t], 0) : leerNumeroEn([t], 0)) !== null);
  if (!tieneHora) {
    if (idioma === 'es') {
      if (tokens.includes('manana') || tokens.includes('tarde') || tokens.includes('noche') || tokens.includes('madrugada') || tokens.includes('mediodia')) {
        if (texto !== 'mediodia' && texto !== 'el mediodia' && texto !== 'al mediodia' && texto !== 'medianoche' && texto !== 'la medianoche' && texto !== 'a medianoche') {
          return tokens.length <= 4;
        }
      }
    }
  }
  return false;
}

/** Digital `HH:MM` inequívoco de 24 h, neutro de idioma. */
function leerDigitalNeutro(texto: string): Reloj | null {
  if (!/^\d{2}:\d{2}$/u.test(texto)) return null;
  const hh = texto.slice(0, 2);
  const mm = texto.slice(3, 5);
  if (!esHora24Inequivoca(hh)) return null;
  const minutos = Number(mm);
  if (minutos > 59) return null;
  return reloj(Number(hh), minutos);
}

function leerDigitalAmbiguoOInvalido(texto: string): 'ambiguo' | 'invalido' | null {
  const m = /^(\d{1,2}):(\d{2})$/u.exec(texto);
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h > 23 || min > 59) return 'invalido';
  if (m[1]!.length === 1) return 'ambiguo';
  if (h >= 10 && h <= 12) return 'ambiguo';
  return null;
}

type Cursor = { tokens: string[]; i: number };

function fin(c: Cursor): boolean {
  return c.i >= c.tokens.length;
}

function ver(c: Cursor): string | undefined {
  return c.tokens[c.i];
}

function comer(c: Cursor, palabra: string): boolean {
  if (ver(c) === palabra) {
    c.i += 1;
    return true;
  }
  return false;
}

function leerHoraTokenEs(c: Cursor): number | null {
  const t = ver(c);
  if (t === undefined) return null;
  if (esDigitalHm(t) || /^\d{1,2}:\d{2}$/u.test(t)) return null;
  const dig = leerDigitos(t);
  if (dig !== null) {
    c.i += 1;
    return dig;
  }
  const n = leerNumeroEs(c.tokens, c.i);
  if (!n || n.n !== 1) return null;
  c.i += n.n;
  return n.valor;
}

function leerHoraTokenEn(c: Cursor): number | null {
  const t = ver(c);
  if (t === undefined) return null;
  if (/^\d{1,2}:\d{2}$/u.test(t)) return null;
  const dig = leerDigitos(t);
  if (dig !== null) {
    c.i += 1;
    return dig;
  }
  const n = leerNumeroEn(c.tokens, c.i);
  if (!n) return null;
  if (n.n > 1 && n.valor > 23) return null;
  c.i += n.n;
  return n.valor;
}

function leerMinutosEs(c: Cursor): number | null {
  const n = leerNumeroEs(c.tokens, c.i);
  if (!n || n.valor < 0 || n.valor > 59) return null;
  c.i += n.n;
  return n.valor;
}

function leerDigitalEnToken(token: string): Reloj | null {
  const m = /^(\d{1,2}):(\d{2})$/u.exec(token);
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h > 23 || min > 59) return null;
  return { horas: h, minutos: min };
}

function cerrar(
  horaHablada: number,
  minutos: number,
  mer: Meridiano | null,
): Reloj | null {
  if (minutos < 0 || minutos > 59) return null;
  if (horaHablada < 0 || horaHablada > 23) return null;

  if (mer === null) {
    if (horaHablada >= 1 && horaHablada <= 12) return null;
    if (!esValor24Inequivoco(horaHablada) && horaHablada !== 0) return null;
    return reloj(horaHablada, minutos);
  }

  if (horaHablada >= 0 && horaHablada <= 12) {
    const h = aplicarMeridiano(horaHablada === 0 ? 0 : horaHablada, mer);
    if (h === null) return null;
    if (horaHablada === 0) return null;
    return reloj(h, minutos);
  }

  return null;
}

function resolverEs(tokens: string[]): Reloj | null {
  const c: Cursor = { tokens, i: 0 };

  if (tokens.length === 1 && tokens[0] === 'medianoche') return reloj(0, 0);
  if (tokens.length === 1 && tokens[0] === 'mediodia') return reloj(12, 0);
  if (tokens.length === 2 && tokens[0] === 'a' && tokens[1] === 'medianoche') return reloj(0, 0);
  if (tokens.length === 2 && tokens[0] === 'la' && tokens[1] === 'medianoche') return reloj(0, 0);
  if (tokens.length === 2 && tokens[0] === 'al' && tokens[1] === 'mediodia') return reloj(12, 0);
  if (tokens.length === 2 && tokens[0] === 'el' && tokens[1] === 'mediodia') return reloj(12, 0);

  comer(c, 'a');

  // cuarto / M para las H
  {
    const marca = c.i;
    let resta: number | null = null;
    if (comer(c, 'un')) {
      if (comer(c, 'cuarto')) resta = 15;
      else c.i = marca;
    }
    if (resta === null && comer(c, 'cuarto')) resta = 15;
    if (resta === null) {
      const n = leerNumeroEs(c.tokens, c.i);
      if (n && n.valor >= 1 && n.valor <= 29) {
        const despues = c.tokens[c.i + n.n];
        if (despues === 'para') {
          resta = n.valor;
          c.i += n.n;
        }
      }
    }
    if (resta !== null && comer(c, 'para')) {
      comer(c, 'las') || comer(c, 'la');
      const hTok = ver(c);
      let horaHablada: number | null = null;
      let minutosBase = 0;
      if (hTok && /^\d{1,2}:\d{2}$/u.test(hTok)) {
        const d = leerDigitalEnToken(hTok);
        if (!d) return null;
        horaHablada = d.horas;
        minutosBase = d.minutos;
        c.i += 1;
      } else {
        const h = leerHoraTokenEs(c);
        if (h === null) return null;
        horaHablada = h;
      }
      let mer: Meridiano | null = null;
      const m = meridianoEs(c.tokens, c.i);
      if (m) {
        mer = m.mer;
        c.i += m.n;
      }
      if (!fin(c) || horaHablada === null) return null;
      const base = cerrar(horaHablada, minutosBase, mer);
      if (!base) return null;
      return restarMinutos(base, resta);
    }
    c.i = marca;
  }

  const teniaLas = comer(c, 'las') || comer(c, 'la');

  // digital HH:MM con prefijo
  const tok0 = ver(c);
  if (tok0 && /^\d{1,2}:\d{2}$/u.test(tok0)) {
    const d = leerDigitalEnToken(tok0);
    if (!d) return null;
    c.i += 1;
    let mer: Meridiano | null = null;
    const m = meridianoEs(c.tokens, c.i);
    if (m) {
      mer = m.mer;
      c.i += m.n;
    }
    comer(c, 'horas');
    if (!fin(c)) return null;
    if (mer) {
      if (d.minutos > 59) return null;
      return cerrar(d.horas, d.minutos, mer);
    }
    if (tok0.length === 5 && esHora24Inequivoca(tok0.slice(0, 2))) {
      return reloj(d.horas, d.minutos);
    }
    if (teniaLas && esValor24Inequivoco(d.horas) && tok0.includes(':')) {
      if (/^\d{2}:\d{2}$/u.test(tok0) && esHora24Inequivoca(tok0.slice(0, 2))) {
        return reloj(d.horas, d.minutos);
      }
    }
    return null;
  }

  const horaHablada = leerHoraTokenEs(c);
  if (horaHablada === null) return null;

  let minutos = 0;
  let resta: number | null = null;
  let enPunto = false;
  let tuvoMinutos = false;

  if (comer(c, 'y')) {
    if (comer(c, 'media')) {
      minutos = 30;
      tuvoMinutos = true;
    } else if (comer(c, 'cuarto')) {
      minutos = 15;
      tuvoMinutos = true;
    } else {
      const min = leerMinutosEs(c);
      if (min === null) return null;
      minutos = min;
      tuvoMinutos = true;
    }
  } else if (comer(c, 'con')) {
    const min = leerMinutosEs(c);
    if (min === null) return null;
    minutos = min;
    tuvoMinutos = true;
  } else if (comer(c, 'menos')) {
    if (comer(c, 'cuarto')) resta = 15;
    else {
      const min = leerMinutosEs(c);
      if (min === null || min < 1 || min > 29) return null;
      resta = min;
    }
    tuvoMinutos = true;
  } else {
    // yuxtaposición 24 h: quince treinta / cero treinta
    const maybeMin = leerNumeroEs(c.tokens, c.i);
    if (
      maybeMin &&
      esValor24Inequivoco(horaHablada) &&
      maybeMin.valor >= 0 &&
      maybeMin.valor <= 59 &&
      c.tokens[c.i] !== 'horas' &&
      c.tokens[c.i] !== 'en' &&
      c.tokens[c.i] !== 'de' &&
      c.tokens[c.i] !== 'del' &&
      c.tokens[c.i] !== 'menos' &&
      c.tokens[c.i] !== 'y'
    ) {
      minutos = maybeMin.valor;
      c.i += maybeMin.n;
      tuvoMinutos = true;
    }
  }

  if (comer(c, 'en')) {
    if (!comer(c, 'punto')) return null;
    enPunto = true;
  }

  let mer: Meridiano | null = null;
  const m = meridianoEs(c.tokens, c.i);
  if (m) {
    mer = m.mer;
    c.i += m.n;
  }

  const teniaHoras = comer(c, 'horas') || comer(c, 'hora');
  if (!fin(c)) return null;

  if (horaHablada > 23) return null;

  const marcador =
    teniaLas ||
    teniaHoras ||
    mer !== null ||
    tuvoMinutos ||
    enPunto ||
    c.tokens[0] === 'a';

  if (!marcador) return null;

  if (resta !== null) {
    const base = cerrar(horaHablada, 0, mer);
    if (!base) return null;
    return restarMinutos(base, resta);
  }

  if (mer === null && horaHablada >= 1 && horaHablada <= 12) return null;

  if (mer === null && !teniaLas && !teniaHoras && !tuvoMinutos && c.tokens[0] !== 'a') {
    return null;
  }

  return cerrar(horaHablada, minutos, mer);
}

function resolverEn(tokens: string[]): Reloj | null {
  const c: Cursor = { tokens, i: 0 };

  if (tokens.length === 1 && tokens[0] === 'noon') return reloj(12, 0);
  if (tokens.length === 1 && tokens[0] === 'midnight') return reloj(0, 0);
  if (tokens.length === 2 && tokens[0] === 'at' && tokens[1] === 'noon') return reloj(12, 0);
  if (tokens.length === 2 && tokens[0] === 'at' && tokens[1] === 'midnight') return reloj(0, 0);
  if (tokens.length === 2 && tokens[0] === 'twelve' && tokens[1] === 'noon') return reloj(12, 0);
  if (tokens.length === 2 && tokens[0] === 'twelve' && tokens[1] === 'midnight') return reloj(0, 0);
  if (tokens.length === 2 && tokens[0] === '12' && tokens[1] === 'noon') return reloj(12, 0);
  if (tokens.length === 2 && tokens[0] === '12' && tokens[1] === 'midnight') return reloj(0, 0);

  const teniaAt = comer(c, 'at');

  // half / quarter / M past|after|to
  {
    const marca = c.i;
    let cantidad: number | null = null;
    let hacia: 'past' | 'to' | null = null;
    if (comer(c, 'half')) {
      if (comer(c, 'past')) {
        cantidad = 30;
        hacia = 'past';
      } else c.i = marca;
    }
    if (cantidad === null) {
      const art = c.i;
      comer(c, 'a');
      if (comer(c, 'quarter')) {
        if (comer(c, 'past') || comer(c, 'after')) {
          cantidad = 15;
          hacia = 'past';
        } else if (comer(c, 'to') || comer(c, 'of')) {
          cantidad = 15;
          hacia = 'to';
        } else c.i = art;
      } else c.i = art;
    }
    if (cantidad === null) {
      const n = leerNumeroEn(c.tokens, c.i);
      if (n && n.valor >= 1 && n.valor <= 29) {
        const despues = c.tokens[c.i + n.n];
        if (despues === 'past' || despues === 'after') {
          cantidad = n.valor;
          hacia = 'past';
          c.i += n.n + 1;
        } else if (despues === 'to') {
          cantidad = n.valor;
          hacia = 'to';
          c.i += n.n + 1;
        }
      }
    }
    if (cantidad !== null && hacia !== null) {
      let horaHablada: number | null = null;
      let minutosBase = 0;
      const hTok = ver(c);
      if (hTok && /^\d{1,2}:\d{2}$/u.test(hTok)) return null;
      if (hTok === 'noon' || hTok === 'midnight') {
        horaHablada = 12;
        c.i += 1;
        const merNom: Meridiano = hTok === 'noon' ? 'noon' : 'midnight';
        if (!fin(c)) return null;
        const base = cerrar(12, 0, merNom);
        if (!base) return null;
        return hacia === 'to' ? restarMinutos(base, cantidad) : reloj(base.horas, cantidad);
      }
      const h = leerHoraTokenEn(c);
      if (h === null) return null;
      horaHablada = h;
      let mer: Meridiano | null = null;
      const m = meridianoEn(c.tokens, c.i);
      if (m) {
        mer = m.mer;
        c.i += m.n;
      }
      if (!fin(c)) return null;
      const base = cerrar(horaHablada, minutosBase, mer);
      if (!base) return null;
      if (hacia === 'to') return restarMinutos(base, cantidad);
      return reloj(base.horas, cantidad);
    }
    c.i = marca;
  }

  const tok0 = ver(c);
  if (tok0 && /^\d{1,2}:\d{2}$/u.test(tok0)) {
    const d = leerDigitalEnToken(tok0);
    if (!d) return null;
    c.i += 1;
    let mer: Meridiano | null = null;
    const m = meridianoEn(c.tokens, c.i);
    if (m) {
      mer = m.mer;
      c.i += m.n;
    }
    comer(c, 'hours');
    if (!fin(c)) return null;
    if (mer) return cerrar(d.horas, d.minutos, mer);
    if (/^\d{2}:\d{2}$/u.test(tok0) && esHora24Inequivoca(tok0.slice(0, 2))) {
      return reloj(d.horas, d.minutos);
    }
    return null;
  }

  // fifteen hundred / fifteen hundred hours
  {
    const marca = c.i;
    const h = leerHoraTokenEn(c);
    if (h !== null && comer(c, 'hundred')) {
      comer(c, 'hours') || comer(c, 'hour');
      if (!fin(c)) return null;
      if (!esValor24Inequivoco(h) && h !== 0) return null;
      return reloj(h, 0);
    }
    c.i = marca;
  }

  const horaHablada = leerHoraTokenEn(c);
  if (horaHablada === null) return null;

  let minutos = 0;
  let tuvoMinutos = false;
  let oclock = false;

  if (comer(c, 'oclock')) {
    oclock = true;
  } else {
    const maybeMin = leerNumeroEn(c.tokens, c.i);
    if (
      maybeMin &&
      maybeMin.valor >= 0 &&
      maybeMin.valor <= 59 &&
      c.tokens[c.i] !== 'am' &&
      c.tokens[c.i] !== 'pm' &&
      c.tokens[c.i] !== 'hours' &&
      c.tokens[c.i] !== 'hour' &&
      c.tokens[c.i] !== 'hundred' &&
      c.tokens[c.i] !== 'in' &&
      c.tokens[c.i] !== 'at' &&
      c.tokens[c.i] !== 'oclock' &&
      c.tokens[c.i] !== 'noon' &&
      c.tokens[c.i] !== 'midnight'
    ) {
      minutos = maybeMin.valor;
      c.i += maybeMin.n;
      tuvoMinutos = true;
      comer(c, 'oclock');
    }
  }

  let mer: Meridiano | null = null;
  const m = meridianoEn(c.tokens, c.i);
  if (m) {
    mer = m.mer;
    c.i += m.n;
  }

  const teniaHours = comer(c, 'hours') || comer(c, 'hour');
  if (!fin(c)) return null;

  if (horaHablada > 23) return null;

  const marcador = teniaAt || teniaHours || mer !== null || tuvoMinutos || oclock;
  if (!marcador) return null;

  if (mer === null && horaHablada >= 1 && horaHablada <= 12) return null;

  if (oclock && mer === null && !esValor24Inequivoco(horaHablada)) return null;

  if (mer === null && !teniaAt && !teniaHours && !tuvoMinutos && !oclock) return null;

  return cerrar(horaHablada, minutos, mer);
}

function aResultado(r: Reloj | null): ResultadoHora | null {
  if (!r) return null;
  return formatear(r);
}

/**
 * Lee un fragmento entero como una sola hora de reloj.
 * Devuelve `{ hora }` en `HH:MM` o `null`.
 */
export function leerHora(fragmento: string, idioma: Idioma): ResultadoHora | null {
  if (typeof fragmento !== 'string' || !esIdioma(idioma)) return null;
  const texto = normalizarFragmento(fragmento);
  if (texto.length === 0) return null;
  if (tieneSegundos(texto)) return null;

  const digital = leerDigitalNeutro(texto);
  if (digital) return formatear(digital);

  const digitalEstado = leerDigitalAmbiguoOInvalido(texto);
  if (digitalEstado) return null;

  const tokens = partirPalabras(texto);
  if (tokens.length === 0) return null;

  if (pareceFecha(tokens, idioma)) return null;
  if (pareceRangoODosHoras(texto, tokens, idioma)) return null;
  if (pareceDuracion(tokens, idioma)) return null;
  if (pareceFranjaVaga(texto, tokens, idioma)) return null;

  const leido = idioma === 'es' ? resolverEs(tokens) : resolverEn(tokens);
  return aResultado(leido);
}
