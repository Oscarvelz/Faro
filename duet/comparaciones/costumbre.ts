// Forma C4 (tajada 2) · un frente contra su costumbre: «¿Gasté más en comida este mes que de costumbre?»,
// «¿Gasté menos en transporte el mes pasado que lo normal?», «Did I spend more on food this month than usual?».
// El lado medido es la cifra del frente en el periodo que nombra la frase. El lado típico es el ritmo del mismo
// frente por la ley de la D1 de las derivadas (copiada en ritmo.ts), con ventana base en los tres meses completos
// anteriores al periodo medido, llevado a la medida del periodo medido. Las dos cifras se declaran siempre.

import {
  type Contexto,
  type LecturaPeriodo,
  armarVentana,
  declaracionesComunes,
  declararMoneda,
  enVentana,
  falta,
  faltaHistorial,
  fmt,
  monedaComun,
} from './comun.ts';
import { finDeMes, inicioDeMes, sumarMeses } from './fechas.ts';
import { casaFrente } from './frentes.ts';
import { redondear, sumar } from './libro.ts';
import { mesesCompletos } from './ritmo.ts';
import { leerClase } from './texto.ts';
import type { Clase, Dinero, Faltante, LadoMedido, LadoTipico, Resultado, ResultadoCostumbre } from './tipos.ts';

const NOMBRE: Readonly<Record<Clase, [string, string]>> = {
  gasto: ['gasto', 'spending'],
  ingreso: ['ingreso', 'income'],
  ahorro: ['ahorro', 'saving'],
};

/** Los tres meses completos anteriores al mes en que empieza el periodo medido. */
export function ventanaBase(desdeMedido: string): { desde: string; hasta: string } {
  const ini = inicioDeMes(desdeMedido);
  return { desde: sumarMeses(ini, -3), hasta: finDeMes(sumarMeses(ini, -1)) };
}

export function costumbre(
  ctx: Contexto,
  per: LecturaPeriodo,
  marcas: readonly string[],
  supuesto: Record<string, string | number>,
): Resultado {
  const { t } = ctx;
  const { clase, porOmision } = leerClase(ctx.n);
  const [es, en] = NOMBRE[clase];
  const frente = marcas.join(' ');
  const que: [string, string] = frente ? [`${es} de «${frente}»`, `${en} on "${frente}"`] : [`todo el ${es}`, `all ${en}`];
  supuesto.clase = clase;
  supuesto.frente = frente;
  const faltantes: Faltante[] = [];

  const delLibro = ctx.libro.lineas.filter((l) => l.fecha <= ctx.hoy && casaFrente(l, clase, marcas));
  if (delLibro.length === 0) {
    faltantes.push({
      dato: clase,
      lado: null,
      detalle: t(`El libro no trae ningún ${que[0].replace(/^todo el /, '')}, en ninguna fecha.`, `The book has no ${que[1].replace(/^all /, '')} on any date.`),
    });
  }
  if (per.faltante) faltantes.push(per.faltante);
  else if (!per.periodo) {
    faltantes.push({
      dato: 'periodo',
      lado: 'a',
      detalle: t('La frase no nombra el periodo que se compara con la costumbre (este mes, el mes pasado, en noviembre…).', "The sentence doesn't name the period to compare with the usual (this month, last month, in November…)."),
    });
  }

  let medidoV: ReturnType<typeof armarVentana> | null = null;
  let baseV: ReturnType<typeof armarVentana> | null = null;
  if (per.periodo && !per.faltante) {
    medidoV = armarVentana(ctx, per.periodo.desde, per.periodo.hasta, 'frase', per.periodo.texto);
    const b = ventanaBase(per.periodo.desde);
    baseV = armarVentana(ctx, b.desde, b.hasta, 'base_costumbre', '');
    supuesto.periodo_medido = `${medidoV.ventana.desde}…${medidoV.ventana.hasta}`;
    supuesto.ventana_base = `${baseV.ventana.desde}…${baseV.ventana.hasta}`;
    const h = faltaHistorial(ctx, baseV.ventana);
    if (h) faltantes.push({ ...h, lado: 'b' });
    else if (enVentana(delLibro, baseV.ventana).length === 0) {
      faltantes.push({
        dato: 'historial',
        lado: 'b',
        detalle: t(
          `El ${que[0].replace(/^todo el /, '')} no trae líneas en la ventana base, del ${baseV.ventana.desde} al ${baseV.ventana.hasta}: no hay costumbre con qué comparar.`,
          `The ${que[1].replace(/^all /, '')} has no lines in the base window, from ${baseV.ventana.desde} to ${baseV.ventana.hasta}: there is no usual to compare with.`,
        ),
      });
    }
  }
  if (faltantes.length || !medidoV || !baseV) return falta(ctx, 'costumbre', faltantes, supuesto);

  const vm = medidoV.ventana;
  const vb = baseV.ventana;
  const lm = enVentana(delLibro, vm);
  const lb = enVentana(delLibro, vb);
  const m = monedaComun(ctx, [...lm, ...lb]);
  const sm = sumar(lm, m.moneda, ctx.tasas);
  const sb = sumar(lb, m.moneda, ctx.tasas);
  if (sm.total === null) {
    faltantes.push({
      dato: 'tasa',
      lado: 'a',
      detalle: t(`El periodo medido trae líneas en otra moneda: falta la tasa ${sm.sinTasa.join(', ')}.`, `The measured period has lines in another currency: missing the ${sm.sinTasa.join(', ')} rate.`),
    });
  }
  if (sb.total === null) {
    faltantes.push({
      dato: 'tasa',
      lado: 'b',
      detalle: t(`La ventana base trae líneas en otra moneda: falta la tasa ${sb.sinTasa.join(', ')}.`, `The base window has lines in another currency: missing the ${sb.sinTasa.join(', ')} rate.`),
    });
  }
  if (faltantes.length || sm.total === null || sb.total === null) return falta(ctx, 'costumbre', faltantes, supuesto);

  // La ley de la D1 (copiada): periodo medido de meses completos → total base ÷ 3 meses × meses medidos;
  // cualquier otro periodo (el mes en curso hasta hoy, una semana, un periodo cortado en hoy) → por días.
  const meses = medidoV.recortada ? null : mesesCompletos(vm.desde, vm.hasta);
  const division: 'meses' | 'dias' = meses !== null ? 'meses' : 'dias';
  const tipicoMonto = redondear(meses !== null ? (sb.total / 3) * meses : (sb.total / vb.dias) * vm.dias);
  const medido: LadoMedido = { cifra: { monto: sm.total, moneda: m.moneda }, ventana: vm, lineas: lm.length, registro: lm.length > 0 ? 'libro' : 'cero_medido' };
  const totalBase: Dinero = { monto: sb.total, moneda: m.moneda };
  const tipico: LadoTipico = {
    cifra: { monto: tipicoMonto, moneda: m.moneda },
    ventana: vb,
    total: totalBase,
    lineas: lb.length,
    division,
    ...(meses !== null ? { meses } : {}),
    diasBase: vb.dias,
    diasMedidos: vm.dias,
  };
  const dif = redondear(Math.abs(medido.cifra.monto - tipico.cifra.monto));
  const mayor: ResultadoCostumbre['mayor'] = dif === 0 ? 'empate' : medido.cifra.monto > tipico.cifra.monto ? 'medido' : 'tipico';
  const respuesta: ResultadoCostumbre['respuesta'] =
    mayor === 'empate' ? 'empate' : (ctx.sentido === 'mas') === (mayor === 'medido') ? 'si' : 'no';
  const diferencia: Dinero = { monto: dif, moneda: m.moneda };

  const cuenta = division === 'meses'
    ? t(`${fmt(totalBase)} ÷ 3 meses${meses !== 1 ? ` × ${meses}` : ''} = ${fmt(tipico.cifra)}`, `${fmt(totalBase)} ÷ 3 months${meses !== 1 ? ` × ${meses}` : ''} = ${fmt(tipico.cifra)}`)
    : t(`${fmt(totalBase)} ÷ ${vb.dias} días × ${vm.dias} días = ${fmt(tipico.cifra)}`, `${fmt(totalBase)} ÷ ${vb.dias} days × ${vm.dias} days = ${fmt(tipico.cifra)}`);
  const pasos = [
    t(`Medido: ${que[0]} del ${vm.desde} al ${vm.hasta} = ${fmt(medido.cifra)} (${lm.length} línea(s)).`, `Measured: ${que[1]} from ${vm.desde} to ${vm.hasta} = ${fmt(medido.cifra)} (${lm.length} line(s)).`),
    t(`Base: ${que[0]} del ${vb.desde} al ${vb.hasta} = ${fmt(totalBase)} (${lb.length} línea(s)).`, `Base: ${que[1]} from ${vb.desde} to ${vb.hasta} = ${fmt(totalBase)} (${lb.length} line(s)).`),
    t(`Típico: ${cuenta}.`, `Usual: ${cuenta}.`),
  ];

  const declaraciones = declaracionesComunes(ctx);
  declaraciones.push(t(
    `Periodo medido, de la frase («${vm.texto}»): del ${vm.desde} al ${vm.hasta} (${vm.dias} días).`,
    `Measured period, from the sentence ("${vm.texto}"): from ${vm.desde} to ${vm.hasta} (${vm.dias} days).`,
  ));
  if (medidoV.recortada) declaraciones.push(t(`El periodo pasa de hoy: se mide hasta hoy (${ctx.hoy}).`, `The period runs past today: it is measured up to today (${ctx.hoy}).`));
  declaraciones.push(t(
    `Ventana base de la costumbre: los tres meses completos anteriores al periodo medido, del ${vb.desde} al ${vb.hasta} (${vb.dias} días).`,
    `Base window for the usual: the three full months before the measured period, from ${vb.desde} to ${vb.hasta} (${vb.dias} days).`,
  ));
  declaraciones.push(division === 'meses'
    ? t(
      `División por meses (ley de la D1 de las derivadas, copiada): el periodo medido es de ${meses} mes(es) completo(s), así que lo típico es el total base ÷ 3 meses${meses !== 1 ? ` × ${meses}` : ''}.`,
      `Division by months (D1 law of the derivatives, copied): the measured period is ${meses} full month(s), so the usual is the base total ÷ 3 months${meses !== 1 ? ` × ${meses}` : ''}.`,
    )
    : t(
      `División por días (ley de la D1 de las derivadas, copiada): el periodo medido no es de meses completos, así que lo típico es el total base ÷ ${vb.dias} días × ${vm.dias} días corridos del periodo medido.`,
      `Division by days (D1 law of the derivatives, copied): the measured period is not whole months, so the usual is the base total ÷ ${vb.dias} days × ${vm.dias} elapsed days of the measured period.`,
    ));
  if (porOmision) declaraciones.push(t('La frase no dice si es gasto, ingreso o ahorro: se compara el gasto (supuesto declarado).', "The sentence doesn't say spending, income or saving: spending is compared (declared assumption)."));
  if (clase === 'ingreso') {
    declaraciones.push(t(
      'Ingreso = líneas de tipo ingreso, venta y remesa recibida, como en la C1 (supuesto declarado, sin ley de la casa para esta forma).',
      'Income = lines of type ingreso, venta and remesa_recibida, as in C1 (declared assumption, no house law for this form).',
    ));
  }
  declaraciones.push(frente
    ? t(`Entran las líneas cuya cuenta/destino o nota contienen ${marcas.map((w) => `«${w}»`).join(' y ')}.`, `Lines whose account/destination or note contain ${marcas.map((w) => `"${w}"`).join(' and ')} are counted.`)
    : t(`La frase no nombra frente: entra todo el ${es}.`, `The sentence names no front: all ${en} is counted.`));
  if (medido.registro === 'cero_medido') {
    declaraciones.push(t(
      'El frente no trae líneas en el periodo medido y la ventana base está cubierta: la cifra medida es cero y se compara (no es una falta).',
      'The front has no lines in the measured period and the base window is covered: the measured figure is zero and is compared (not a gap).',
    ));
  }
  if (respuesta === 'empate') declaraciones.push(t('El empate es una respuesta, no una falta: las dos cifras son iguales a dos decimales.', 'A tie is an answer, not a gap: both figures are equal to two decimals.'));
  declaraciones.push(...declararMoneda(ctx, m, [...lm, ...lb]));
  declaraciones.push(t('Montos a dos decimales; se redondea solo el resultado.', 'Amounts to two decimals; only the result is rounded.'));

  const cabeza = respuesta === 'empate'
    ? t('Empate', 'A tie')
    : respuesta === 'si'
      ? t(`Sí, ${ctx.sentido === 'mas' ? 'más' : 'menos'} que de costumbre`, `Yes, ${ctx.sentido === 'mas' ? 'more' : 'less'} than usual`)
      : t(`No, no fue ${ctx.sentido === 'mas' ? 'más' : 'menos'} que de costumbre`, `No, not ${ctx.sentido === 'mas' ? 'more' : 'less'} than usual`);
  const resumen = t(
    `${cabeza}. ${que[0][0].toUpperCase()}${que[0].slice(1)} del ${vm.desde} al ${vm.hasta}: ${fmt(medido.cifra)}; lo típico para ese periodo: ${fmt(tipico.cifra)} (${cuenta.split(' = ')[0]}, del ${vb.desde} al ${vb.hasta}); diferencia ${fmt(diferencia)}.`,
    `${cabeza}. ${que[1][0].toUpperCase()}${que[1].slice(1)} from ${vm.desde} to ${vm.hasta}: ${fmt(medido.cifra)}; usual for that period: ${fmt(tipico.cifra)} (${cuenta.split(' = ')[0]}, from ${vb.desde} to ${vb.hasta}); difference ${fmt(diferencia)}.`,
  );
  return {
    estado: 'comparado',
    forma: 'costumbre',
    idioma: ctx.idioma,
    clase,
    frente,
    marcas,
    medido,
    tipico,
    sentido: ctx.sentido,
    mayor,
    respuesta,
    diferencia,
    supuesto,
    pasos,
    declaraciones,
    resumen,
  };
}
