// Forma 6 · El cese: «si dejo de gastar en X». La tasa sale solo de las líneas de gasto
// asentadas de X en una ventana declarada (los tres meses completos antes del mes de hoy),
// y la proyección es tasa × periodo: sin intereses, sin inflación, sin supuestos de precio.

import { type Contexto, declaracionesComunes, falta, fmt, monedaMayoritaria } from './comun.ts';
import { diferenciaDias, finDeMes, inicioDeMes, sumarMeses } from './fechas.ts';
import { CESE_EN, CESE_ES, clausula, contienePalabra, leerHorizonte, normalizar, terminos } from './frase.ts';
import { enRango, redondear, sumar } from './libro.ts';
import type { Dinero, Forma, Real, Resultado } from './tipos.ts';

/** Tras «dejo de»: verbos de gasto. Otro verbo («dejo de trabajar», «de ir») no es cese de gasto. */
const VERBO_ES = /^(gastar|pagar|comprar|pedir|gastarme|pagarle)\b/;
/** Tras «stop»: verbos de gasto; tras «quit / give up / cut out» puede venir la cosa sola. */
const VERBO_EN = /^(spending|paying|buying|ordering|getting|purchasing)\b/;
const SIN_VERBO_EN = /\b(quit|quitted|gave up|give up|cut out|cut back on)$/;

export function cese(ctx: Contexto): Resultado {
  const { t } = ctx;
  const forma: Forma = 'cese';
  const es = CESE_ES.test(ctx.n);
  const marca = es ? CESE_ES : CESE_EN;
  const cl = clausula(ctx.n, marca);
  const texto = cl?.texto ?? '';
  const m = marca.exec(ctx.n);
  const verbo = (es ? VERBO_ES : VERBO_EN).exec(texto);
  const sinVerboValido = !es && m !== null && SIN_VERBO_EN.test(m[0]);
  if (!verbo && !sinVerboValido) {
    return {
      estado: 'forma_no_reconocida',
      idioma: ctx.idioma,
      motivo: t(
        'Cese que no es de un gasto («dejar de gastar en / pagar / comprar…»): fuera de la forma 6.',
        'A cessation that is not of spending ("stop spending on / paying / buying…"): outside form 6.',
      ),
    };
  }
  const resto = verbo ? texto.slice(verbo[0].length) : texto;
  const horizonteEnClausula = leerHorizonte(resto, ctx.hoy);
  const marcas = terminos(resto, horizonteEnClausula ? [horizonteEnClausula.texto] : [], null);
  const supuesto: Record<string, string | number> = {};
  if (marcas.length) supuesto.marcas = marcas.join(' ');

  // Ventana declarada: los tres meses completos antes del mes de hoy.
  const desde = inicioDeMes(sumarMeses(inicioDeMes(ctx.hoy), -3));
  const hasta = finDeMes(sumarMeses(inicioDeMes(ctx.hoy), -1));
  supuesto.ventana = `${desde}…${hasta}`;
  const horizonte = leerHorizonte(ctx.n, ctx.hoy);

  const faltantes = [];
  const casaMarcas = (l: { cuenta: string; nota: string }) => marcas.every((w) => contienePalabra(normalizar(`${l.cuenta} ${l.nota}`), w));
  if (marcas.length === 0) {
    faltantes.push({ dato: 'gasto' as const, detalle: t('La frase no dice en qué se dejaría de gastar.', "The sentence doesn't say what spending would stop.") });
  } else if (!ctx.libro.lineas.some((l) => l.tipo === 'gasto' && l.fecha <= ctx.hoy && casaMarcas(l))) {
    // Arreglo pedido por la casa (19 dic): sin ninguna línea en todo el libro, el gasto que
    // falta se nombra primero, antes que el periodo y el historial.
    faltantes.push({
      dato: 'gasto' as const,
      detalle: t(
        `El libro no trae ningún gasto de «${marcas.join(' ')}», en ninguna fecha.`,
        `The book has no spending on "${marcas.join(' ')}" on any date.`,
      ),
    });
  }
  if (!horizonte) {
    faltantes.push({ dato: 'periodo' as const, detalle: t('La frase no dice en cuánto tiempo (en tres meses, a fin de año…).', "The sentence doesn't say over what time (in three months, by year end…).") });
  }
  const primera = ctx.libro.lineas.reduce<string | null>((a, l) => (a === null || l.fecha < a ? l.fecha : a), null);
  if (primera === null || primera > desde) {
    faltantes.push({
      dato: 'historial' as const,
      detalle: t(
        `La ventana de tres meses completos va del ${desde} al ${hasta}, y el libro ${primera ? `empieza el ${primera}` : 'está vacío'}: no la cubre entera.`,
        `The three-full-month window runs from ${desde} to ${hasta}, and the book ${primera ? `starts on ${primera}` : 'is empty'}: it doesn't cover it fully.`,
      ),
    });
  }
  if (faltantes.length || !horizonte) return falta(ctx, forma, faltantes, supuesto);

  const lineas = ctx.libro.lineas.filter(
    (l) => l.tipo === 'gasto' && enRango(l, desde, hasta) && casaMarcas(l),
  );
  if (lineas.length === 0) {
    return falta(ctx, forma, [{
      dato: 'gasto',
      detalle: t(
        `El libro no trae gasto de «${marcas.join(' ')}» del ${desde} al ${hasta}.`,
        `The book has no spending on "${marcas.join(' ')}" from ${desde} to ${hasta}.`,
      ),
    }], supuesto);
  }
  const moneda = monedaMayoritaria(lineas);
  const suma = sumar(lineas, moneda, ctx.tasas);
  if (suma.total === null) {
    return falta(ctx, forma, [{
      dato: 'tasa',
      detalle: t(
        `El gasto de «${marcas.join(' ')}» viene en varias monedas; para sumarlo en ${moneda} falta la tasa ${suma.sinTasa.join(', ')}.`,
        `Spending on "${marcas.join(' ')}" comes in several currencies; to add it up in ${moneda} the rate ${suma.sinTasa.join(', ')} is missing.`,
      ),
    }], supuesto);
  }
  const total = suma.total;
  const diasVentana = diferenciaDias(desde, hasta) + 1;
  const porMes = total / 3;
  const porDia = total / diasVentana;
  const proyeccion = horizonte.tipo === 'meses' ? porMes * horizonte.n : porDia * horizonte.n;
  const hip: Dinero = { monto: redondear(proyeccion), moneda };
  supuesto.total_ventana = total;
  supuesto.moneda = moneda;
  supuesto.por_mes = redondear(porMes);
  if (horizonte.tipo === 'dias') supuesto.por_dia = redondear(porDia);
  supuesto.horizonte = horizonte.tipo === 'meses' ? `${horizonte.n} mes(es)` : `${horizonte.n} día(s)`;

  const real: Real = {
    disponible: true,
    cifra: { monto: total, moneda },
    mide: t(`gasto de «${marcas.join(' ')}» registrado del ${desde} al ${hasta} (la base de la tasa)`, `spending on "${marcas.join(' ')}" recorded from ${desde} to ${hasta} (the rate's base)`),
    lineas: lineas.length,
  };
  const declaraciones = declaracionesComunes(ctx);
  declaraciones.push(
    t(
      `Ventana: los tres meses completos antes del mes de hoy (${desde} al ${hasta}, ${diasVentana} días).`,
      `Window: the three full months before the current month (${desde} to ${hasta}, ${diasVentana} days).`,
    ),
  );
  declaraciones.push(
    t(
      `La tasa sale solo de líneas de tipo gasto cuya cuenta/destino o nota contiene ${marcas.map((w) => `«${w}»`).join(' y ')}.`,
      `The rate comes only from lines of type gasto whose account/destination or note contains ${marcas.map((w) => `"${w}"`).join(' and ')}.`,
    ),
  );
  declaraciones.push(t('Proyección = tasa × periodo. Sin intereses, sin inflación, sin cambios de precio.', 'Projection = rate × period. No interest, no inflation, no price changes.'));
  if (horizonte.tipo === 'dias' && horizonte.hasta) {
    declaraciones.push(
      t(
        `«${horizonte.texto}» cuenta los ${horizonte.n} días de mañana al ${horizonte.hasta}, con la tasa diaria de la ventana.`,
        `"${horizonte.texto}" counts the ${horizonte.n} days from tomorrow to ${horizonte.hasta}, at the window's daily rate.`,
      ),
    );
  } else if (horizonte.tipo === 'dias') {
    declaraciones.push(t(`Semanas y días se proyectan con la tasa diaria de la ventana.`, `Weeks and days are projected at the window's daily rate.`));
  }
  if (/\b(tendria|tuviera|would i have|would have)\b/.test(ctx.n) && !/\b(ahorraria|ahorrado|save|saved)\b/.test(ctx.n)) {
    declaraciones.push(
      t('«Tendrías» se lee como lo que dejarías de gastar; no es el saldo de ninguna cuenta.', '"Would have" is read as the spending you would stop; it is not any account balance.'),
    );
  }

  const pasos = [
    t(`Gasto de «${marcas.join(' ')}» del ${desde} al ${hasta}: ${fmt(real.cifra!)} (${real.lineas} línea(s))`, `Spending on "${marcas.join(' ')}" from ${desde} to ${hasta}: ${fmt(real.cifra!)} (${real.lineas} line(s))`),
    horizonte.tipo === 'meses'
      ? t(`${fmt(real.cifra!)} ÷ 3 meses = ${fmt({ monto: redondear(porMes), moneda })} por mes; × ${horizonte.n} = ${fmt(hip)}`, `${fmt(real.cifra!)} ÷ 3 months = ${fmt({ monto: redondear(porMes), moneda })} per month; × ${horizonte.n} = ${fmt(hip)}`)
      : t(`${fmt(real.cifra!)} ÷ ${diasVentana} días × ${horizonte.n} días = ${fmt(hip)}`, `${fmt(real.cifra!)} ÷ ${diasVentana} days × ${horizonte.n} days = ${fmt(hip)}`),
  ];
  const resumen = t(
    `Dejarías de gastar unos ${fmt(hip)} (${horizonte.texto}), al ritmo de ${fmt({ monto: redondear(porMes), moneda })} por mes que muestra el libro del ${desde} al ${hasta}.`,
    `You would stop spending about ${fmt(hip)} (${horizonte.texto}), at the ${fmt({ monto: redondear(porMes), moneda })} per month the book shows from ${desde} to ${hasta}.`,
  );
  return { estado: 'calculado', forma, idioma: ctx.idioma, hipotetica: hip, real, supuesto, pasos, declaraciones, resumen };
}
