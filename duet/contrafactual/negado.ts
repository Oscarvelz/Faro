// Forma 5 · El hecho que no ocurrió: el supuesto niega un hecho que el libro sí trae,
// y la respuesta devuelve ese hecho a la cifra. El hecho se busca por sus marcas
// (monto, persona, cosa, cuenta, periodo); si casa con ninguna línea o con más de una,
// el resultado lo nombra. Nunca elige en silencio.

import {
  type Contexto,
  declaracionSaldo,
  declaracionesComunes,
  avisar,
  conMonedaPorOmision,
  falta,
  fmt,
  saldoCuenta,
  resolverCuenta,
} from './comun.ts';
import {
  NEGATIVA_EN,
  NEGATIVA_ES,
  RE_PERIODO_NO_RESUELTO,
  leerMesComoNombre,
  RE_VERBO_AHORRO,
  RE_VERBO_GASTO,
  clausula,
  contienePalabra,
  leerMontos,
  leerNombreCuenta,
  leerPeriodo,
  normalizar,
  terminos,
} from './frase.ts';
import { type LineaLeida, enRango, esDeCuenta, redondear, sumar } from './libro.ts';
import type { Dinero, Faltante, Forma, Real, Resultado } from './tipos.ts';
import { categoriaNegada } from './categoria.ts';

/** Sustantivos que nombran el tipo remesa; no son marcas del hecho. */
const PALABRAS_REMESA = ['remesa', 'remesas', 'envio', 'envios', 'giro', 'giros', 'remittance', 'remittances', 'transfer', 'transfers'];

interface Verbo {
  readonly re: RegExp;
  /** Tipos de línea que puede ser el hecho. */
  readonly tipos: readonly string[];
  readonly nombre: string;
}

/** El verbo dice qué tipo de línea buscar; todos son salidas de dinero. */
const VERBOS: readonly Verbo[] = [
  { re: /\b(prestad[oa]|prestar|prestarle|lent|loaned|lend)\b/, tipos: ['prestamo'], nombre: 'prestar' },
  { re: /\b(comprad[oa]|comprar|bought|purchased|buy)\b/, tipos: ['gasto'], nombre: 'comprar' },
  { re: /\b(gastad[oa]|gastar|spent|spend)\b/, tipos: ['gasto'], nombre: 'gastar' },
  { re: /\b(pagad[oa]|pagar|paid|pay)\b/, tipos: ['gasto', 'abono'], nombre: 'pagar' },
  { re: /\b(abonad[oa]|abonar)\b/, tipos: ['abono'], nombre: 'abonar' },
  { re: /\b(enviad[oa]|mandad[oa]|enviar|mandar|sent|send|wired)\b/, tipos: ['remesa_enviada', 'remesa'], nombre: 'enviar' },
];

function describir(l: LineaLeida): string {
  return `${l.fecha} · ${fmt({ monto: l.monto, moneda: l.moneda })} · ${l.tipo}${l.cuenta ? ' · ' + l.cuenta : ''}${l.nota ? ' · ' + l.nota : ''}`;
}

export function hechoNegado(ctx: Contexto): Resultado {
  const { t } = ctx;
  const forma: Forma = 'hecho_negado';
  const marca = NEGATIVA_ES.test(ctx.n) ? NEGATIVA_ES : NEGATIVA_EN;
  const cl = clausula(ctx.n, marca);
  const texto = cl?.texto ?? '';
  const resto = cl?.resto ?? ctx.n;
  const verbo = VERBOS.find((v) => v.re.test(texto));
  if (!verbo) {
    return {
      estado: 'forma_no_reconocida',
      idioma: ctx.idioma,
      motivo: t(
        'Contrafactual negativo sin un movimiento que se pueda buscar en el libro (prestar, comprar, gastar, pagar, abonar, enviar).',
        'Negative counterfactual without a movement that can be looked up in the book (lend, buy, spend, pay, send).',
      ),
    };
  }

  const supuesto: Record<string, string | number> = { verbo: verbo.nombre };
  const montoFrase = leerMontos(texto).find((m) => !m.porHora);
  const monto = montoFrase ? conMonedaPorOmision(ctx, montoFrase) : undefined;
  // Regla estricta de la remesa (toque de la v3): el mes pegado al nombre del hecho se
  // busca en la nota, nunca en la fecha; se quita de la frase antes de leer el periodo.
  const mesNombre = leerMesComoNombre(texto, ctx.hoy);
  const textoBusqueda = mesNombre ? texto.replace(mesNombre.texto, ' ') : texto;
  const per = leerPeriodo(textoBusqueda, ctx.hoy);
  // El nombre de cuenta de la pregunta no es marca del hecho.
  const nombreCuentaPregunta = leerNombreCuenta(resto);
  const quitar = [per.rango?.texto ?? '', per.textoHastaHoy, per.vezPasada ? 'la vez pasada' : ''];
  // El sustantivo del tipo («remesa», «remittance») ya lo dice el verbo: no es marca.
  const palabrasDelTipo = verbo.tipos.some((x) => x.startsWith('remesa')) ? PALABRAS_REMESA : [];
  const marcas = terminos(textoBusqueda, quitar, verbo.re).filter((w) => !palabrasDelTipo.includes(w));
  if (monto) {
    supuesto.monto = monto.monto;
    if (monto.moneda) supuesto.moneda = monto.moneda;
  }
  if (marcas.length) supuesto.marcas = marcas.join(' ');
  if (per.rango) supuesto.periodo_del_hecho = `${per.rango.desde}…${per.rango.hasta}`;
  if (mesNombre) supuesto.mes_como_nombre = mesNombre.nombres[0];

  // Frontera con la forma 7 (tajada 3): sin monto, con verbo de gasto y un periodo en la
  // frase (fijado o no), manda la forma 7. Con monto, o sin periodo, sigue la forma 5.
  const noResuelto = per.rango ? null : (RE_PERIODO_NO_RESUELTO.exec(textoBusqueda)?.[0] ?? null);
  if (!monto && !mesNombre && verbo.tipos.includes('gasto') && (per.rango || noResuelto)) {
    return categoriaNegada(ctx, { texto: textoBusqueda, resto, verbo: verbo.re, rango: per.rango, noResuelto });
  }

  if (!monto && marcas.length === 0 && !mesNombre) {
    return falta(ctx, forma, [{ dato: 'hecho', detalle: t('La frase no da marcas para hallar el movimiento (monto, persona, cosa).', "The sentence gives no marks to find the movement (amount, person, item).") }], supuesto);
  }

  // Todo menos el mes como nombre: tipo, fecha hasta hoy, periodo, monto y marcas.
  const casaSinMes = (l: LineaLeida): boolean => {
    if (!verbo.tipos.includes(l.tipo) || l.fecha > ctx.hoy) return false;
    if (per.rango && !enRango(l, per.rango.desde, per.rango.hasta)) return false;
    if (monto) {
      if (Math.abs(l.monto - monto.monto) >= 0.005) return false;
      if (monto.moneda !== null && monto.moneda !== l.moneda) return false;
    }
    const texto = normalizar(`${l.cuenta} ${l.nota}`);
    return marcas.every((m) => contienePalabra(texto, m));
  };
  const nombraElMes = (l: LineaLeida): boolean => {
    if (!mesNombre) return true;
    const nota = normalizar(l.nota);
    return mesNombre.nombres.some((m) => new RegExp(`\\b${m}\\b`).test(nota));
  };
  const candidatas = ctx.libro.lineas.filter((l) => casaSinMes(l) && nombraElMes(l));

  // Sin nota que nombre el mes: falta el hecho, con las dos lecturas. Nunca se pasa a la fecha.
  if (mesNombre && candidatas.length === 0) {
    const mm = String(mesNombre.mes).padStart(2, '0');
    const porFecha = ctx.libro.lineas.filter((l) => casaSinMes(l) && l.fecha.startsWith(`${mesNombre.anio}-${mm}`));
    const cual = { en_curso: t(' (el mes en curso)', ' (the current month)'), pasado: t(' (el mes pasado)', ' (last month)'), '': '' }[mesNombre.relativo];
    const lecturaFecha =
      porFecha.length === 1
        ? t(`por la fecha, sería la línea ${describir(porFecha[0])}`, `by date, it would be the line ${describir(porFecha[0])}`)
        : porFecha.length === 0
          ? t('por la fecha, tampoco hay ninguna línea de ese mes que case', 'by date, no line from that month matches either')
          : t(`por la fecha, casan ${porFecha.length} líneas de ese mes`, `by date, ${porFecha.length} lines from that month match`);
    return falta(ctx, forma, [{
      dato: 'hecho',
      detalle: t(
        `Dos lecturas de «${mesNombre.texto}»: como nombre, ninguna nota dice «${mesNombre.nombres[0]}»${cual}; ${lecturaFecha}. No elijo por la fecha: ¿cuál es?`,
        `Two readings of "${mesNombre.texto}": as a name, no note says "${mesNombre.nombres[1]}"${cual}; ${lecturaFecha}. I don't pick by date: which one is it?`,
      ),
    }], supuesto);
  }

  const descripcionMarcas = [
    monto ? fmt({ monto: monto.monto, moneda: monto.moneda ?? '' }).trim() : '',
    ...marcas.map((m) => `«${m}»`),
    mesNombre ? `«${mesNombre.nombres[0]}» en la nota` : '',
    per.rango ? per.rango.texto : '',
  ]
    .filter(Boolean)
    .join(', ');
  if (candidatas.length === 0) {
    return falta(ctx, forma, [{
      dato: 'hecho',
      detalle: t(
        `Ninguna línea de tipo ${verbo.tipos.join(' o ')} casa con: ${descripcionMarcas}.`,
        `No line of type ${verbo.tipos.join(' or ')} matches: ${descripcionMarcas}.`,
      ),
    }], supuesto);
  }
  // Fallo de la casa (19 dic): sin monto, si las marcas nombran una clase de líneas de gasto
  // (más de una), manda la forma 7 y su dato faltante es el periodo. Con exactamente una
  // línea, la forma 5 la niega como antes.
  if (!monto && verbo.tipos.includes('gasto') && candidatas.length > 1) {
    return categoriaNegada(ctx, { texto, resto, verbo: verbo.re, rango: null, noResuelto: null, clase: candidatas.length });
  }
  if (candidatas.length > 1) {
    const lista = candidatas.slice(0, 5).map(describir).join('; ');
    const mas = candidatas.length > 5 ? t(` y ${candidatas.length - 5} más`, ` and ${candidatas.length - 5} more`) : '';
    return falta(ctx, forma, [{
      dato: 'hecho',
      detalle: t(
        `Las marcas (${descripcionMarcas}) casan con ${candidatas.length} líneas: ${lista}${mas}. ¿Cuál?`,
        `The marks (${descripcionMarcas}) match ${candidatas.length} lines: ${lista}${mas}. Which one?`,
      ),
    }], supuesto);
  }

  const hecho = candidatas[0];
  supuesto.hecho_fecha = hecho.fecha;
  supuesto.hecho_monto = hecho.monto;
  supuesto.hecho_moneda = hecho.moneda;
  supuesto.hecho_tipo = hecho.tipo;
  if (hecho.cuenta) supuesto.hecho_cuenta = hecho.cuenta;
  const devuelto: Dinero = { monto: hecho.monto, moneda: hecho.moneda };
  const declaraciones = declaracionesComunes(ctx);
  declaraciones.push(
    t(
      `El hecho negado es la única línea que casa: ${describir(hecho)}. Las marcas se buscan en la cuenta/destino y en la nota de la línea.`,
      `The negated fact is the only matching line: ${describir(hecho)}. Marks are looked up in the line's account/destination and note.`,
    ),
  );
  declaraciones.push(t('Sin intereses ni efectos en cadena: solo se devuelve el monto del hecho.', 'No interest or knock-on effects: only the amount of the fact is returned.'));

  // ¿Dónde se mide? Cuenta nombrada, ahorro o gasto; si la frase calla, el punto de medida de la casa.
  const objetivoFrase: 'ahorro' | 'gasto' | null = RE_VERBO_AHORRO.test(resto) ? 'ahorro' : RE_VERBO_GASTO.test(resto) ? 'gasto' : null;
  const pm = ctx.contexto?.puntoDeMedida;
  if (nombreCuentaPregunta !== null || (!objetivoFrase && pm && 'cuenta' in pm)) {
    const faltantes: Faltante[] = [];
    const rc = resolverCuenta(ctx, resto, supuesto);
    if ('faltante' in rc) return falta(ctx, forma, [rc.faltante], supuesto);
    const cuenta = rc.cuenta;
    supuesto.cuenta = cuenta;
    if (!esDeCuenta(hecho, cuenta)) {
      faltantes.push({
        dato: 'cuenta',
        detalle: t(
          `El hecho (${describir(hecho)}) está asentado en «${hecho.cuenta || '—'}», no en ${cuenta}; el libro no dice si salió de ${cuenta}.`,
          `The fact (${describir(hecho)}) is recorded under "${hecho.cuenta || '—'}", not ${cuenta}; the book doesn't say whether it left ${cuenta}.`,
        ),
      });
      return falta(ctx, forma, faltantes, supuesto);
    }
    const s = saldoCuenta(ctx, cuenta, { linea: hecho, signo: -1 });
    if ('faltante' in s) return falta(ctx, forma, [s.faltante], supuesto);
    const real: Real = {
      disponible: true,
      cifra: { monto: s.saldo, moneda: s.moneda },
      mide: t(`saldo de ${cuenta} según el libro hasta ${ctx.hoy}`, `balance of ${cuenta} per the book up to ${ctx.hoy}`),
      lineas: s.lineas.length,
    };
    const hip: Dinero = { monto: redondear(s.saldo + hecho.monto), moneda: s.moneda };
    declaraciones.push(declaracionSaldo(ctx));
    declaraciones.push(
      t(
        `La línea negada cuenta como salida de ${cuenta} porque la frase dice «${verbo.nombre}».`,
        `The negated line counts as money leaving ${cuenta} because the sentence says "${verbo.nombre}".`,
      ),
    );
    return {
      estado: 'calculado',
      forma,
      idioma: ctx.idioma,
      hipotetica: hip,
      real,
      diferencia: devuelto,
      supuesto,
      pasos: [
        t(`Saldo de ${cuenta} en el libro: ${fmt(real.cifra!)} (${real.lineas} línea(s))`, `Balance of ${cuenta} in the book: ${fmt(real.cifra!)} (${real.lineas} line(s))`),
        `${fmt(real.cifra!)} + ${fmt(devuelto)} = ${fmt(hip)}`,
      ],
      declaraciones,
      resumen: t(
        `Sin ese movimiento tendrías ${fmt(hip)} en ${cuenta}; según el libro hoy hay ${fmt(real.cifra!)}.`,
        `Without that movement you would have ${fmt(hip)} in ${cuenta}; per the book there is ${fmt(real.cifra!)} today.`,
      ),
    };
  }

  let objetivo = objetivoFrase;
  if (!objetivo && pm && 'medida' in pm) {
    objetivo = pm.medida;
    avisar(ctx, t(
      `La frase no dice dónde medirlo; se usó el punto de medida que dio la casa: lo ${pm.medida === 'ahorro' ? 'ahorrado' : 'gastado'}.`,
      `The sentence doesn't say where to measure it; the measuring point given by the house was used: ${pm.medida === 'ahorro' ? 'savings' : 'spending'}.`,
    ));
  }
  if (!objetivo) {
    return falta(ctx, forma, [{
      dato: 'cuenta',
      detalle: t(
        'La frase no dice dónde medirlo: en qué cuenta, o si es lo ahorrado o lo gastado.',
        "The sentence doesn't say where to measure it: which account, or whether it's savings or spending.",
      ),
    }], supuesto);
  }
  supuesto.objetivo = objetivo;
  const desde = hecho.fecha;
  const lineas = ctx.libro.lineas.filter((l) => l.tipo === objetivo && enRango(l, desde, ctx.hoy));
  const suma = sumar(lineas, hecho.moneda, ctx.tasas);
  if (suma.total === null) {
    return falta(ctx, forma, [{
      dato: 'tasa',
      detalle: t(
        `El hecho viene en ${hecho.moneda} y el libro trae ${objetivo} en otra moneda: falta la tasa ${suma.sinTasa.join(', ')}.`,
        `The fact is in ${hecho.moneda} and the book has ${objetivo} in another currency: missing rate ${suma.sinTasa.join(', ')}.`,
      ),
    }], supuesto);
  }
  const real: Real = {
    disponible: true,
    cifra: { monto: suma.total, moneda: hecho.moneda },
    mide:
      objetivo === 'ahorro'
        ? t(`ahorro registrado en el libro del ${desde} al ${ctx.hoy}`, `savings recorded in the book from ${desde} to ${ctx.hoy}`)
        : t(`gasto registrado en el libro del ${desde} al ${ctx.hoy}`, `spending recorded in the book from ${desde} to ${ctx.hoy}`),
    lineas: suma.lineas,
  };
  const quitaDelGasto = objetivo === 'gasto' && hecho.tipo === 'gasto';
  const hip: Dinero = {
    monto: redondear(objetivo === 'ahorro' ? suma.total + hecho.monto : suma.total - (quitaDelGasto ? hecho.monto : 0)),
    moneda: hecho.moneda,
  };
  declaraciones.push(
    t(`La cifra real cubre desde la fecha del hecho (${desde}) hasta hoy (${ctx.hoy}).`, `The real figure covers from the date of the fact (${desde}) to today (${ctx.hoy}).`),
  );
  if (objetivo === 'ahorro') {
    declaraciones.push(
      t(
        'Se supone que el dinero de ese movimiento habría quedado ahorrado; la frase no dice que se habría usado en otra cosa.',
        'The money of that movement is assumed to have been saved; the sentence does not say it would have gone elsewhere.',
      ),
    );
  } else if (!quitaDelGasto) {
    declaraciones.push(t(`El hecho es de tipo ${hecho.tipo}, no gasto: el gasto hipotético queda igual al real.`, `The fact is of type ${hecho.tipo}, not gasto: hypothetical spending equals real spending.`));
  }
  const diferencia: Dinero = { monto: redondear(hip.monto - suma.total), moneda: hecho.moneda };
  return {
    estado: 'calculado',
    forma,
    idioma: ctx.idioma,
    hipotetica: hip,
    real,
    diferencia,
    periodo: { desde, hasta: ctx.hoy, origen: 'frase', texto: '' },
    supuesto,
    pasos: [
      t(`${objetivo === 'ahorro' ? 'Ahorro' : 'Gasto'} real en el libro: ${fmt(real.cifra!)} (${real.lineas} línea(s))`, `Real ${objetivo === 'ahorro' ? 'savings' : 'spending'} in the book: ${fmt(real.cifra!)} (${real.lineas} line(s))`),
      objetivo === 'ahorro'
        ? `${fmt(real.cifra!)} + ${fmt(devuelto)} = ${fmt(hip)}`
        : `${fmt(real.cifra!)} − ${fmt({ monto: quitaDelGasto ? hecho.monto : 0, moneda: hecho.moneda })} = ${fmt(hip)}`,
    ],
    declaraciones,
    resumen:
      objetivo === 'ahorro'
        ? t(`Sin ese movimiento habrías ahorrado ${fmt(hip)}; en el libro aparecen ${fmt(real.cifra!)} ahorrados desde ${desde}.`, `Without that movement you would have saved ${fmt(hip)}; the book shows ${fmt(real.cifra!)} saved since ${desde}.`)
        : t(`Sin ese movimiento habrías gastado ${fmt(hip)}; en el libro aparecen ${fmt(real.cifra!)} gastados desde ${desde}.`, `Without that movement you would have spent ${fmt(hip)}; the book shows ${fmt(real.cifra!)} spent since ${desde}.`),
  };
}
