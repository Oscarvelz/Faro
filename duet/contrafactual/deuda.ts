// Forma 8 · El abono contrafactual a una deuda: «si hubiera abonado $200 más a la tarjeta
// Visa en noviembre, ¿cuánto debería hoy?». Deuda hipotética = deuda de hoy − abono, con
// piso en cero (si el abono pasa de la deuda, se declara). Sin intereses: el libro no trae tasas.

import { type Contexto, declaracionesComunes, falta, fmt, monedaMayoritaria, primerMonto } from './comun.ts';
import { contienePalabra, leerPeriodo, normalizar, terminos } from './frase.ts';
import { buscarTasa, redondear, sumar } from './libro.ts';
import type { Dinero, Faltante, Forma, Real, Resultado } from './tipos.ts';

/** Verbo de pago en un contrafactual afirmativo. */
export const RE_VERBO_ABONO = /\b(abonad[oa]|pagad[oa]|amortizad[oa]|paid|put|applied)\b/;
/** Palabras de deuda en la frase. */
export const RE_DEUDA = /\b(tarjetas?|deudas?|prestamos?|credito|cards?|debts?|loans?|balance)\b/;
/** La pregunta por lo que se debe. */
export const RE_DEBERIA = /\b(deberia|debiera|deberiamos|quedaria debiendo|estaria debiendo|owe|would i owe|would owe|still owe)\b/;

const GENERICAS = ['tarjeta', 'tarjetas', 'deuda', 'deudas', 'prestamo', 'prestamos', 'credito', 'card', 'cards', 'debt', 'debts', 'loan', 'loans', 'balance', 'credit',
  'mas', 'extra', 'extras', 'adicional', 'adicionales', 'additional', 'more', 'toward', 'towards', 'hacia', 'contra'];

export function esAbonoDeuda(n: string): boolean {
  return RE_VERBO_ABONO.test(n) && (RE_DEUDA.test(n) || RE_DEBERIA.test(n));
}

export function abonoDeuda(ctx: Contexto): Resultado {
  const { t } = ctx;
  const forma: Forma = 'abono_deuda';
  // La cláusula: desde el verbo hasta la coma o la pregunta.
  const v = RE_VERBO_ABONO.exec(ctx.n);
  const inicio = v ? v.index : 0;
  const finPregunta = /\b(cuanto|cuanta|how much|what would)\b/.exec(ctx.n.slice(inicio));
  const coma = ctx.n.indexOf(',', inicio);
  const fines = [ctx.n.length, coma >= 0 ? coma : ctx.n.length, finPregunta ? inicio + finPregunta.index : ctx.n.length];
  const texto = ctx.n.slice(inicio, Math.min(...fines));
  const per = leerPeriodo(texto, ctx.hoy);
  const abono = primerMonto(ctx);
  const marcas = terminos(texto, [per.rango?.texto ?? '', per.textoHastaHoy], RE_VERBO_ABONO).filter((w) => !GENERICAS.includes(w));
  const supuesto: Record<string, string | number> = {};
  if (abono) supuesto.abono = abono.monto;
  if (abono?.moneda) supuesto.moneda_abono = abono.moneda;
  if (marcas.length) supuesto.deuda_en_frase = marcas.join(' ');

  const faltantes: Faltante[] = [];
  if (!abono) faltantes.push({ dato: 'monto', detalle: t('La frase no dice cuánto se habría abonado.', "The sentence doesn't say how much would have been paid.") });
  else if (abono.moneda === null) {
    faltantes.push({ dato: 'moneda', detalle: t(`El monto ${abono.monto} no trae moneda (dólares, córdobas…).`, `The amount ${abono.monto} has no currency (dollars, córdobas…).`) });
  }
  if (marcas.length === 0) {
    faltantes.push({ dato: 'deuda', detalle: t('La frase no dice a qué deuda o tarjeta.', "The sentence doesn't say which debt or card.") });
  }

  // La deuda en el libro: líneas de tipo deuda (suman) y abono (restan) que nombran la deuda.
  const nombra = (l: { cuenta: string; nota: string }) => marcas.every((w) => contienePalabra(normalizar(`${l.cuenta} ${l.nota}`), w));
  const lineas = marcas.length ? ctx.libro.lineas.filter((l) => (l.tipo === 'deuda' || l.tipo === 'abono') && l.fecha <= ctx.hoy && nombra(l)) : [];
  const altas = lineas.filter((l) => l.tipo === 'deuda');
  const cuentasDeuda = [...new Set(altas.map((l) => l.cuenta))];
  let deudaHoy: Dinero | null = null;
  if (marcas.length) {
    const nombre = marcas.map((w) => `«${w}»`).join(' ');
    // Toque de la v3 (19 dic): si ninguna deuda casa con todas las marcas, se mira marca por
    // marca. Dos o más deudas registradas nombradas → ambigüedad; las que no casan con
    // ninguna → «no está en el libro».
    const porMarca = altas.length === 0 && marcas.length > 1
      ? marcas.map((w) => ({
          marca: w,
          cuentas: [...new Set(ctx.libro.lineas.filter((l) => l.tipo === 'deuda' && l.fecha <= ctx.hoy && contienePalabra(normalizar(`${l.cuenta} ${l.nota}`), w)).map((l) => l.cuenta))],
        }))
      : [];
    const registradas = [...new Set(porMarca.flatMap((p) => p.cuentas))];
    const ausentes = porMarca.filter((p) => p.cuentas.length === 0).map((p) => p.marca);
    if (altas.length === 0 && registradas.length >= 2 && ausentes.length === 0) {
      faltantes.push({
        dato: 'deuda',
        detalle: t(
          `La frase nombra dos deudas del libro: ${registradas.join(' y ')}. ¿A cuál iría el abono?`,
          `The sentence names two debts in the book: ${registradas.join(' and ')}. Which one would the payment go to?`,
        ),
      });
    } else if (altas.length === 0 && registradas.length >= 1 && ausentes.length > 0) {
      const nombreAusente = ausentes.map((w) => `«${w}»`).join(' ');
      faltantes.push({
        dato: 'deuda',
        detalle: t(
          `La deuda ${nombreAusente} no está en el libro (ninguna línea de tipo deuda la nombra); la frase nombra también ${registradas.join(', ')}.`,
          `The debt ${nombreAusente} is not in the book (no line of type deuda names it); the sentence also names ${registradas.join(', ')}.`,
        ),
      });
    } else if (altas.length === 0) {
      faltantes.push({ dato: 'deuda', detalle: t(`La deuda ${nombre} no está en el libro (ninguna línea de tipo deuda la nombra).`, `The debt ${nombre} is not in the book (no line of type deuda names it).`) });
    } else if (cuentasDeuda.length > 1) {
      faltantes.push({ dato: 'deuda', detalle: t(`${nombre} nombra varias deudas: ${cuentasDeuda.join(', ')}.`, `${nombre} names several debts: ${cuentasDeuda.join(', ')}.`) });
    } else {
      const cuenta = cuentasDeuda[0];
      supuesto.deuda = cuenta;
      const otras = ctx.libro.lineas.filter((l) => l.cuenta === cuenta && l.tipo !== 'deuda' && l.tipo !== 'abono' && l.fecha <= ctx.hoy);
      if (otras.length) {
        const tipos = [...new Set(otras.map((l) => l.tipo))].join(', ');
        faltantes.push({
          dato: 'deuda',
          detalle: t(
            `La deuda ${cuenta} trae ${otras.length} línea(s) de tipo ${tipos}, y no sé si suben o bajan lo que se debe.`,
            `The debt ${cuenta} has ${otras.length} line(s) of type ${tipos}, and I don't know whether they raise or lower what is owed.`,
          ),
        });
      } else {
        const moneda = monedaMayoritaria(altas);
        const sAltas = sumar(altas, moneda, ctx.tasas);
        const sAbonos = sumar(lineas.filter((l) => l.tipo === 'abono'), moneda, ctx.tasas);
        if (sAltas.total === null || sAbonos.total === null) {
          const pares = [...new Set([...sAltas.sinTasa, ...sAbonos.sinTasa])].join(', ');
          faltantes.push({ dato: 'tasa', detalle: t(`La deuda trae líneas en varias monedas; falta la tasa ${pares}.`, `The debt has lines in several currencies; missing rate ${pares}.`) });
        } else {
          deudaHoy = { monto: redondear(sAltas.total - sAbonos.total), moneda };
          supuesto.moneda_deuda = moneda;
        }
      }
    }
  }

  // El abono en la moneda de la deuda: solo con tasa dada («pesos» incluido, nunca se convierte solo).
  let tasa: number | null = null;
  if (abono?.moneda && deudaHoy) {
    tasa = buscarTasa(ctx.tasas, abono.moneda, deudaHoy.moneda);
    if (tasa === null) {
      faltantes.push({
        dato: 'tasa',
        detalle: t(
          `El abono viene en ${abono.moneda} y la deuda está en ${deudaHoy.moneda}: falta la tasa ${abono.moneda}→${deudaHoy.moneda}.`,
          `The payment is in ${abono.moneda} and the debt is in ${deudaHoy.moneda}: missing the ${abono.moneda}→${deudaHoy.moneda} rate.`,
        ),
      });
    }
  }
  if (faltantes.length || !abono || !abono.moneda || !deudaHoy || tasa === null) return falta(ctx, forma, faltantes, supuesto);

  const abonoConvertido = redondear(abono.monto * tasa);
  const bruto = redondear(deudaHoy.monto - abonoConvertido);
  const hip: Dinero = { monto: Math.max(0, bruto), moneda: deudaHoy.moneda };
  const real: Real = {
    disponible: true,
    cifra: deudaHoy,
    mide: t(`deuda ${supuesto.deuda} según el libro hasta ${ctx.hoy}`, `debt ${supuesto.deuda} per the book up to ${ctx.hoy}`),
    lineas: lineas.length,
  };
  const declaraciones = declaracionesComunes(ctx);
  declaraciones.push(
    t(
      `Deuda según el libro = líneas de tipo deuda menos líneas de tipo abono que nombran ${marcas.map((w) => `«${w}»`).join(' ')} en su cuenta/destino o nota, hasta hoy.`,
      `Debt per the book = lines of type deuda minus lines of type abono that name ${marcas.map((w) => `"${w}"`).join(' ')} in their account/destination or note, up to today.`,
    ),
  );
  declaraciones.push(
    t(
      'Sin intereses: el libro no trae tasas de la deuda, así que el abono hipotético solo resta su monto, sea cual sea su fecha.',
      'No interest: the book has no debt rates, so the hypothetical payment only subtracts its amount, whatever its date.',
    ),
  );
  if (tasa !== 1) {
    declaraciones.push(t(`Tasa usada: 1 ${abono.moneda} = ${tasa} ${deudaHoy.moneda} (dada en la entrada).`, `Rate used: 1 ${abono.moneda} = ${tasa} ${deudaHoy.moneda} (given in the input).`));
  }
  if (bruto < 0) {
    supuesto.sobrante = redondear(-bruto);
    declaraciones.push(
      t(
        `El abono (${fmt({ monto: abonoConvertido, moneda: deudaHoy.moneda })}) pasa la deuda de hoy (${fmt(deudaHoy)}) por ${fmt({ monto: -bruto, moneda: deudaHoy.moneda })}: la deuda queda en cero, no negativa, y el sobrante no se asigna a nada.`,
        `The payment (${fmt({ monto: abonoConvertido, moneda: deudaHoy.moneda })}) exceeds today's debt (${fmt(deudaHoy)}) by ${fmt({ monto: -bruto, moneda: deudaHoy.moneda })}: the debt stays at zero, not negative, and the excess goes nowhere.`,
      ),
    );
  }
  if (deudaHoy.monto <= 0) {
    declaraciones.push(t('Según el libro la deuda ya está en cero o a favor.', 'Per the book the debt is already at zero or in credit.'));
  }
  if (per.rango) supuesto.fecha_abono = `${per.rango.desde}…${per.rango.hasta}`;
  return {
    estado: 'calculado',
    forma,
    idioma: ctx.idioma,
    hipotetica: hip,
    real,
    diferencia: { monto: redondear(hip.monto - deudaHoy.monto), moneda: deudaHoy.moneda },
    supuesto,
    pasos: [
      t(`Deuda ${supuesto.deuda} en el libro: ${fmt(deudaHoy)} (${lineas.length} línea(s))`, `Debt ${supuesto.deuda} in the book: ${fmt(deudaHoy)} (${lineas.length} line(s))`),
      tasa !== 1 ? `${fmt({ monto: abono.monto, moneda: abono.moneda })} × ${tasa} = ${fmt({ monto: abonoConvertido, moneda: deudaHoy.moneda })}` : t(`Abono hipotético: ${fmt({ monto: abonoConvertido, moneda: deudaHoy.moneda })}`, `Hypothetical payment: ${fmt({ monto: abonoConvertido, moneda: deudaHoy.moneda })}`),
      `max(0, ${fmt(deudaHoy)} − ${fmt({ monto: abonoConvertido, moneda: deudaHoy.moneda })}) = ${fmt(hip)}`,
    ],
    declaraciones,
    // Toque de la v3 (19 dic): el resumen declara el sobrante cuando lo hay.
    resumen: bruto < 0
      ? t(
          `Deberías ${fmt(hip)} en ${supuesto.deuda} y sobrarían ${fmt({ monto: -bruto, moneda: deudaHoy.moneda })}; según el libro hoy debes ${fmt(deudaHoy)}.`,
          `You would owe ${fmt(hip)} on ${supuesto.deuda}, with ${fmt({ monto: -bruto, moneda: deudaHoy.moneda })} left over; per the book you owe ${fmt(deudaHoy)} today.`,
        )
      : t(
          `Deberías ${fmt(hip)} en ${supuesto.deuda}; según el libro hoy debes ${fmt(deudaHoy)}.`,
          `You would owe ${fmt(hip)} on ${supuesto.deuda}; per the book you owe ${fmt(deudaHoy)} today.`,
        ),
  };
}
