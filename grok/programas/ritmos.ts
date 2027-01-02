/**
 * Marcas de ritmo y anclas de día (mes o semana).
 * Un hallazgo consume un tramo contiguo. Día fuera de 1..31 o intervalo < 1
 * se marca inválido para que el llamador devuelva `null`.
 */

import { consumirNumero } from './numeros.ts';
import type { AnclaPrograma, DiaSemana, Idioma, RitmoPrograma } from './tipos.ts';

export type HallazgoRitmo = {
  desde: number;
  hasta: number;
  ritmo: RitmoPrograma;
  ancla: AnclaPrograma | null;
};

export type BusquedaRitmo =
  | { ok: true; hallazgo: HallazgoRitmo | null }
  | { ok: false };

const DIA_ES: Record<string, DiaSemana> = {
  lunes: 'lunes', martes: 'martes', miercoles: 'miercoles', jueves: 'jueves',
  viernes: 'viernes', sabado: 'sabado', domingo: 'domingo',
};

const DIA_EN: Record<string, DiaSemana> = {
  monday: 'lunes', mondays: 'lunes',
  tuesday: 'martes', tuesdays: 'martes',
  wednesday: 'miercoles', wednesdays: 'miercoles',
  thursday: 'jueves', thursdays: 'jueves',
  friday: 'viernes', fridays: 'viernes',
  saturday: 'sabado', saturdays: 'sabado',
  sunday: 'domingo', sundays: 'domingo',
};

const ORDINAL_EN = new Set(['st', 'nd', 'rd', 'th']);

function tok(tokens: string[], i: number): string | undefined {
  return tokens[i];
}

function enteroEn(tokens: string[], i: number, idioma: Idioma): { valor: number; n: number } | null {
  const num = consumirNumero(tokens, i, idioma);
  if (num === null) return null;
  if (num.valor.scale !== 0) return null;
  if (num.valor.scaled < 1n || num.valor.scaled > 10000n) return null;
  return { valor: Number(num.valor.scaled), n: num.n };
}

function enteroCrudo(tokens: string[], i: number, idioma: Idioma): { valor: number; n: number } | null {
  const num = consumirNumero(tokens, i, idioma);
  if (num === null) return null;
  if (num.valor.scale !== 0) return null;
  if (num.valor.scaled < 0n || num.valor.scaled > 10000n) return null;
  return { valor: Number(num.valor.scaled), n: num.n };
}

function diaMesEn(tokens: string[], i: number, idioma: Idioma): { dia: number; n: number } | null {
  const n = enteroEn(tokens, i, idioma);
  if (n === null) return null;
  let extra = 0;
  if (idioma === 'en' && ORDINAL_EN.has(tok(tokens, i + n.n) ?? '')) extra = 1;
  if (n.valor < 1 || n.valor > 31) return null;
  return { dia: n.valor, n: n.n + extra };
}

function diaMensualInvalidoEs(tokens: string[], i: number): boolean {
  const crudo = enteroCrudo(tokens, i, 'es');
  if (crudo === null) return false;
  if (crudo.valor >= 1 && crudo.valor <= 31) return false;
  return tok(tokens, i + crudo.n) === 'de' && tok(tokens, i + crudo.n + 1) === 'cada';
}

function diaMensualInvalidoEn(tokens: string[], i: number): boolean {
  const crudo = enteroCrudo(tokens, i, 'en');
  if (crudo === null) return false;
  let n = crudo.n;
  if (ORDINAL_EN.has(tok(tokens, i + n) ?? '')) n += 1;
  if (crudo.valor >= 1 && crudo.valor <= 31) return false;
  return tok(tokens, i + n) === 'of';
}

function diaSemanaDe(token: string | undefined, idioma: Idioma): DiaSemana | null {
  if (token === undefined) return null;
  if (idioma === 'es') return DIA_ES[token] ?? null;
  return DIA_EN[token] ?? null;
}

function hallazgo(
  desde: number,
  hasta: number,
  ritmo: RitmoPrograma,
  ancla: AnclaPrograma | null,
): HallazgoRitmo {
  return { desde, hasta, ritmo, ancla };
}

function mensualDia(desde: number, hasta: number, dia: number): HallazgoRitmo {
  return hallazgo(desde, hasta, { unidad: 'mes', cada: 1 }, { tipo: 'dia_mes', dia });
}

function semanalDia(desde: number, hasta: number, cada: number, dia: DiaSemana): HallazgoRitmo {
  return hallazgo(desde, hasta, { unidad: 'semana', cada }, { tipo: 'dia_semana', dia });
}

/** Intenta leer un ritmo que empieza en `i`. `null` = no hay marca aquí. */
export function ritmoEn(tokens: string[], i: number, idioma: Idioma): HallazgoRitmo | 'malo' | null {
  return idioma === 'es' ? ritmoEs(tokens, i) : ritmoEnIdioma(tokens, i);
}

function ritmoEs(tokens: string[], i: number): HallazgoRitmo | 'malo' | null {
  const t = tok(tokens, i);
  if (t === undefined) return null;

  // el [día] N de cada mes / los días N de cada mes
  if (t === 'el' || t === 'los') {
    let j = i + 1;
    if (t === 'los' && tok(tokens, j) === 'dias') j += 1;
    else if (t === 'el' && tok(tokens, j) === 'dia') j += 1;
    else if (t === 'los') return null;
    const d = diaMesEn(tokens, j, 'es');
    if (d !== null && tok(tokens, j + d.n) === 'de' && tok(tokens, j + d.n + 1) === 'cada' && tok(tokens, j + d.n + 2) === 'mes') {
      return mensualDia(i, j + d.n + 3, d.dia);
    }
    if (d === null && diaMensualInvalidoEs(tokens, j)) return 'malo';
  }

  if (t === 'cada') {
    const dSem = diaSemanaDe(tok(tokens, i + 1), 'es');
    if (dSem !== null) return semanalDia(i, i + 2, 1, dSem);

    const n = enteroEn(tokens, i + 1, 'es');
    if (n !== null) {
      const unidad = tok(tokens, i + 1 + n.n);
      const d2 = diaSemanaDe(unidad, 'es');
      if (d2 !== null) return semanalDia(i, i + 2 + n.n, n.valor, d2);
      if (unidad === 'dia' || unidad === 'dias') {
        return hallazgo(i, i + 2 + n.n, { unidad: 'dia', cada: n.valor }, null);
      }
      if (unidad === 'semana' || unidad === 'semanas') {
        return hallazgo(i, i + 2 + n.n, { unidad: 'semana', cada: n.valor }, null);
      }
      if (unidad === 'mes' || unidad === 'meses') {
        return hallazgo(i, i + 2 + n.n, { unidad: 'mes', cada: n.valor }, null);
      }
      if (unidad === 'ano' || unidad === 'anos') {
        return hallazgo(i, i + 2 + n.n, { unidad: 'anio', cada: n.valor }, null);
      }
    }

    if (tok(tokens, i + 1) === 'dia') return hallazgo(i, i + 2, { unidad: 'dia', cada: 1 }, null);
    if (tok(tokens, i + 1) === 'semana') return hallazgo(i, i + 2, { unidad: 'semana', cada: 1 }, null);
    if (tok(tokens, i + 1) === 'mes') {
      if (tok(tokens, i - 1) === 'de') return null;
      // cada mes el N
      if (tok(tokens, i + 2) === 'el') {
        let j = i + 3;
        if (tok(tokens, j) === 'dia') j += 1;
        const d = diaMesEn(tokens, j, 'es');
        if (d !== null) return mensualDia(i, j + d.n, d.dia);
      }
      return hallazgo(i, i + 2, { unidad: 'mes', cada: 1 }, null);
    }
    if (tok(tokens, i + 1) === 'ano') return hallazgo(i, i + 2, { unidad: 'anio', cada: 1 }, null);
  }

  if (t === 'todos' && tok(tokens, i + 1) === 'los') {
    if (tok(tokens, i + 2) === 'dias') return hallazgo(i, i + 3, { unidad: 'dia', cada: 1 }, null);
    const dSem = diaSemanaDe(tok(tokens, i + 2), 'es');
    if (dSem !== null) return semanalDia(i, i + 3, 1, dSem);
    if (tok(tokens, i + 2) === 'meses') {
      if (tok(tokens, i + 3) === 'el') {
        let j = i + 4;
        if (tok(tokens, j) === 'dia') j += 1;
        const d = diaMesEn(tokens, j, 'es');
        if (d !== null) return mensualDia(i, j + d.n, d.dia);
      }
      return hallazgo(i, i + 3, { unidad: 'mes', cada: 1 }, null);
    }
    if (tok(tokens, i + 2) === 'anos') return hallazgo(i, i + 3, { unidad: 'anio', cada: 1 }, null);
  }

  if (t === 'todas' && tok(tokens, i + 1) === 'las' && tok(tokens, i + 2) === 'semanas') {
    return hallazgo(i, i + 3, { unidad: 'semana', cada: 1 }, null);
  }

  if (t === 'al' && tok(tokens, i + 1) === 'mes') {
    return hallazgo(i, i + 2, { unidad: 'mes', cada: 1 }, null);
  }

  if (t === 'diario' || t === 'diariamente') return hallazgo(i, i + 1, { unidad: 'dia', cada: 1 }, null);
  if (t === 'semanal' || t === 'semanalmente') return hallazgo(i, i + 1, { unidad: 'semana', cada: 1 }, null);
  if (t === 'quincenal' || t === 'quincenalmente') return hallazgo(i, i + 1, { unidad: 'dia', cada: 15 }, null);
  if (t === 'mensual' || t === 'mensualmente') return hallazgo(i, i + 1, { unidad: 'mes', cada: 1 }, null);
  if (t === 'bimestral') return hallazgo(i, i + 1, { unidad: 'mes', cada: 2 }, null);
  if (t === 'trimestral') return hallazgo(i, i + 1, { unidad: 'mes', cada: 3 }, null);
  if (t === 'semestral') return hallazgo(i, i + 1, { unidad: 'mes', cada: 6 }, null);
  if (t === 'anual' || t === 'anualmente') return hallazgo(i, i + 1, { unidad: 'anio', cada: 1 }, null);

  return null;
}

function ritmoEnIdioma(tokens: string[], i: number): HallazgoRitmo | 'malo' | null {
  const t = tok(tokens, i);
  if (t === undefined) return null;

  // [on] the Nth of every/each month
  let j = i;
  if (t === 'on') j += 1;
  if (tok(tokens, j) === 'the') {
    const d = diaMesEn(tokens, j + 1, 'en');
    if (d !== null && tok(tokens, j + 1 + d.n) === 'of'
      && (tok(tokens, j + 2 + d.n) === 'every' || tok(tokens, j + 2 + d.n) === 'each')
      && tok(tokens, j + 3 + d.n) === 'month') {
      return mensualDia(i, j + 4 + d.n, d.dia);
    }
    if (d === null && diaMensualInvalidoEn(tokens, j + 1)) return 'malo';
  }

  if (t === 'every' || t === 'each') {
    const dSem = diaSemanaDe(tok(tokens, i + 1), 'en');
    if (dSem !== null) return semanalDia(i, i + 2, 1, dSem);

    const n = enteroEn(tokens, i + 1, 'en');
    if (n !== null) {
      const unidad = tok(tokens, i + 1 + n.n);
      const d2 = diaSemanaDe(unidad, 'en');
      if (d2 !== null) return semanalDia(i, i + 2 + n.n, n.valor, d2);
      if (unidad === 'day' || unidad === 'days') {
        return hallazgo(i, i + 2 + n.n, { unidad: 'dia', cada: n.valor }, null);
      }
      if (unidad === 'week' || unidad === 'weeks') {
        return hallazgo(i, i + 2 + n.n, { unidad: 'semana', cada: n.valor }, null);
      }
      if (unidad === 'month' || unidad === 'months') {
        return hallazgo(i, i + 2 + n.n, { unidad: 'mes', cada: n.valor }, null);
      }
      if (unidad === 'year' || unidad === 'years') {
        return hallazgo(i, i + 2 + n.n, { unidad: 'anio', cada: n.valor }, null);
      }
    }

    if (tok(tokens, i + 1) === 'day') return hallazgo(i, i + 2, { unidad: 'dia', cada: 1 }, null);
    if (tok(tokens, i + 1) === 'week') return hallazgo(i, i + 2, { unidad: 'semana', cada: 1 }, null);
    if (tok(tokens, i + 1) === 'month') {
      if (tok(tokens, i - 1) === 'of') return null;
      // every month on the Nth
      if (tok(tokens, i + 2) === 'on' && tok(tokens, i + 3) === 'the') {
        const d = diaMesEn(tokens, i + 4, 'en');
        if (d !== null) return mensualDia(i, i + 4 + d.n, d.dia);
      }
      return hallazgo(i, i + 2, { unidad: 'mes', cada: 1 }, null);
    }
    if (tok(tokens, i + 1) === 'year') return hallazgo(i, i + 2, { unidad: 'anio', cada: 1 }, null);
  }

  if (t === 'per' && tok(tokens, i + 1) === 'month') {
    return hallazgo(i, i + 2, { unidad: 'mes', cada: 1 }, null);
  }
  if (t === 'a' && tok(tokens, i + 1) === 'month') {
    return hallazgo(i, i + 2, { unidad: 'mes', cada: 1 }, null);
  }

  if (t === 'daily') return hallazgo(i, i + 1, { unidad: 'dia', cada: 1 }, null);
  if (t === 'weekly') return hallazgo(i, i + 1, { unidad: 'semana', cada: 1 }, null);
  if (t === 'biweekly') return hallazgo(i, i + 1, { unidad: 'semana', cada: 2 }, null);
  if (t === 'monthly') return hallazgo(i, i + 1, { unidad: 'mes', cada: 1 }, null);
  if (t === 'quarterly') return hallazgo(i, i + 1, { unidad: 'mes', cada: 3 }, null);
  if (t === 'yearly' || t === 'annually') return hallazgo(i, i + 1, { unidad: 'anio', cada: 1 }, null);

  return null;
}

function contiene(largo: HallazgoRitmo, corto: HallazgoRitmo): boolean {
  return largo.desde <= corto.desde && largo.hasta >= corto.hasta
    && (largo.hasta - largo.desde) > (corto.hasta - corto.desde);
}

/**
 * Busca un único ritmo en la frase.
 * Cero marcas → hallazgo `null` (el llamador cercará).
 * Marca inválida, dos ritmos o dos días en conflicto → `ok: false`.
 */
export function buscarRitmo(tokens: string[], idioma: Idioma): BusquedaRitmo {
  const hallados: HallazgoRitmo[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const h = ritmoEn(tokens, i, idioma);
    if (h === 'malo') return { ok: false };
    if (h !== null) hallados.push(h);
  }

  const filtrados = hallados.filter((h) => !hallados.some((otro) => contiene(otro, h)));
  if (filtrados.length === 0) return { ok: true, hallazgo: null };
  if (filtrados.length > 1) return { ok: false };
  const unico = filtrados[0]!;
  if (unico.ritmo.cada < 1) return { ok: false };
  return { ok: true, hallazgo: unico };
}

export function esDiaSemana(token: string, idioma: Idioma): boolean {
  return diaSemanaDe(token, idioma) !== null;
}

export function marcasRitmoAjenas(idioma: Idioma): readonly string[] {
  if (idioma === 'es') {
    return [
      'every', 'each', 'daily', 'weekly', 'biweekly', 'monthly', 'quarterly',
      'yearly', 'annually', 'monday', 'friday',
    ];
  }
  return [
    'cada', 'diario', 'diariamente', 'semanal', 'semanalmente', 'quincenal',
    'quincenalmente', 'mensual', 'mensualmente', 'bimestral', 'trimestral',
    'semestral', 'anual', 'anualmente', 'lunes', 'viernes',
  ];
}
