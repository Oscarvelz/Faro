// Forma C3 · dos cuentas: «¿Tengo más en Chase o en Banpro?», «¿Cuál tarjeta debo más, la Visa o la Mastercard?»,
// «Do I have more in Chase or in Banpro?». Los saldos salen de la suma con signo de cada cuenta, como en los módulos
// hermanos; la deuda de una tarjeta, de sus líneas deuda menos abono. La cuenta ausente se declara sin registro y
// compara contra cero; dos ausentes: falta el dato con las dos nombradas.

import {
  type Contexto,
  type LadoFrase,
  type LecturaPeriodo,
  comparar,
  declaracionesComunes,
  declararMoneda,
  declararVentana,
  enVentana,
  falta,
  fmt,
  monedaComun,
  ventanaLibro,
} from './comun.ts';
import { type LineaLeida, SIGNO_EN_CUENTA, cuentasQueCasan, deCuenta, sumarConSigno } from './libro.ts';
import type { Faltante, Lado, Medida, Resultado } from './tipos.ts';

const SIGNO_DEUDA: Readonly<Record<string, 1 | -1>> = { deuda: 1, abono: -1 };

export function cuentas(
  ctx: Contexto,
  lados: readonly [LadoFrase, LadoFrase],
  medida: Medida,
  per: LecturaPeriodo,
  supuesto: Record<string, string | number>,
): Resultado {
  const { t } = ctx;
  const esDeuda = medida === 'deuda_tarjeta';
  supuesto.medida = medida;
  const hastaHoy = ctx.libro.lineas.filter((l) => l.fecha <= ctx.hoy);
  const faltantes: Faltante[] = [];

  const porLado = lados.map((ld, i) => {
    const lado: 'a' | 'b' = i === 0 ? 'a' : 'b';
    const casan = ld.marcas.length ? cuentasQueCasan(hastaHoy, ld.marcas.join(' ')) : [];
    if (casan.length > 1) {
      faltantes.push({
        dato: 'cuenta',
        lado,
        detalle: t(`«${ld.nombre}» casa con varias cuentas: ${casan.join(', ')}.`, `"${ld.nombre}" matches several accounts: ${casan.join(', ')}.`),
      });
      return { cuenta: null as string | null, lineas: [] as LineaLeida[], sinRegistro: false };
    }
    if (casan.length === 0) return { cuenta: null, lineas: [], sinRegistro: true };
    const cuenta = casan[0];
    const lineas = deCuenta(hastaHoy, cuenta);
    if (esDeuda) {
      const otras = lineas.filter((l) => !(l.tipo in SIGNO_DEUDA));
      if (otras.length) {
        const ts = [...new Set(otras.map((l) => l.tipo))].join(', ');
        faltantes.push({
          dato: 'deuda',
          lado,
          detalle: t(
            `La cuenta ${cuenta} trae ${otras.length} línea(s) de tipo ${ts}, y no sé si suben o bajan lo que se debe.`,
            `The account ${cuenta} has ${otras.length} line(s) of type ${ts}, and I don't know whether they raise or lower what is owed.`,
          ),
        });
      }
    } else {
      const sinSigno = lineas.filter((l) => (SIGNO_EN_CUENTA[l.tipo] ?? null) === null);
      if (sinSigno.length) {
        const ts = [...new Set(sinSigno.map((l) => l.tipo))].join(', ');
        faltantes.push({
          dato: 'saldo',
          lado,
          detalle: t(
            `La cuenta ${cuenta} trae ${sinSigno.length} línea(s) de tipo ${ts}, y no sé si suman o restan al saldo.`,
            `The account ${cuenta} has ${sinSigno.length} line(s) of type ${ts}, and I don't know whether they add to or subtract from the balance.`,
          ),
        });
      }
    }
    return { cuenta, lineas, sinRegistro: false };
  });

  if (porLado[0].sinRegistro && porLado[1].sinRegistro) {
    faltantes.push({
      dato: 'registro',
      lado: null,
      detalle: t(
        `Ni «${lados[0].nombre}» ni «${lados[1].nombre}» están en el libro como cuentas.`,
        `Neither "${lados[0].nombre}" nor "${lados[1].nombre}" is in the book as an account.`,
      ),
    });
  }
  if (per.faltante) faltantes.push(per.faltante);
  const v = per.faltante ? null : ventanaLibro(ctx, per, true);
  if (faltantes.length || !v) return falta(ctx, 'cuentas', faltantes, supuesto);

  const { ventana, recortada } = v;
  const enV = porLado.map((p) => enVentana(p.lineas, ventana));
  const todas = [...enV[0], ...enV[1]];
  const m = monedaComun(ctx, todas);
  const signo = (l: LineaLeida): 1 | -1 => (esDeuda ? SIGNO_DEUDA[l.tipo] : SIGNO_EN_CUENTA[l.tipo]) ?? 1;
  const sumas = enV.map((ls) => sumarConSigno(ls, signo, m.moneda, ctx.tasas));
  sumas.forEach((s, i) => {
    if (s.total === null) {
      faltantes.push({
        dato: 'tasa',
        lado: i === 0 ? 'a' : 'b',
        detalle: t(`«${lados[i].nombre}» trae líneas en otra moneda: falta la tasa ${s.sinTasa.join(', ')}.`, `"${lados[i].nombre}" has lines in another currency: missing the ${s.sinTasa.join(', ')} rate.`),
      });
    }
  });
  if (faltantes.length) return falta(ctx, 'cuentas', faltantes, supuesto);

  const ladosR: Lado[] = lados.map((ld, i) => ({
    nombre: ld.nombre,
    marcas: ld.marcas,
    cifra: { monto: sumas[i].total as number, moneda: m.moneda },
    lineas: enV[i].length,
    registro: porLado[i].sinRegistro ? 'sin_registro' : enV[i].length > 0 ? 'libro' : 'cero_en_ventana',
    ...(porLado[i].cuenta ? { cuenta: porLado[i].cuenta as string } : {}),
  }));
  const pasos = ladosR.map((l) =>
    l.registro === 'sin_registro'
      ? t(`${l.nombre}: sin registro en el libro, compara contra ${fmt(l.cifra)}.`, `${l.nombre}: no record in the book, compared against ${fmt(l.cifra)}.`)
      : t(`${l.nombre} (cuenta ${l.cuenta}): ${l.lineas} línea(s) = ${fmt(l.cifra)}.`, `${l.nombre} (account ${l.cuenta}): ${l.lineas} line(s) = ${fmt(l.cifra)}.`),
  );
  const declaraciones = [...declaracionesComunes(ctx), ...declararVentana(ctx, ventana, recortada, ventana.origen === 'frase')];
  declaraciones.push(
    esDeuda
      ? t(
        'Deuda de una cuenta = sus líneas de tipo deuda menos sus líneas de tipo abono, hasta el corte (como la forma 8 de los contrafactuales). Sin intereses: el libro no trae tasas de la deuda.',
        'Debt of an account = its lines of type deuda minus its lines of type abono, up to the cut-off (as in form 8 of the counterfactuals). No interest: the book has no debt rates.',
      )
      : t(
        'Saldo según el libro = suma con signo de las líneas de la cuenta hasta el corte (ingreso, venta, remesa recibida y ahorro suman; gasto, abono y remesa enviada restan; «remesa» sin dirección, deuda y préstamo no tienen signo). El libro no trae saldo de apertura: se supone que cada cuenta empezó en cero.',
        'Balance per the book = signed sum of the account lines up to the cut-off (ingreso, venta, remesa_recibida and ahorro add; gasto, abono and remesa_enviada subtract; undirected remesa, deuda and préstamo have no sign). The book has no opening balance: each account is assumed to start at zero.',
      ),
  );
  declaraciones.push(t(
    'Cada lado casa con la cuenta del libro cuyo nombre lo contiene, sin mayúsculas, sin tildes y sin palabras genéricas («cuenta», «banco», «account», «bank»).',
    'Each side matches the book account whose name contains it, ignoring case, accents and generic words ("cuenta", "banco", "account", "bank").',
  ));
  ladosR.forEach((l) => {
    if (l.registro === 'sin_registro') {
      declaraciones.push(t(`«${l.nombre}» no está en el libro: se declara sin registro y compara contra cero.`, `"${l.nombre}" is not in the book: declared as no record and compared against zero.`));
    } else if (l.registro === 'cero_en_ventana') {
      declaraciones.push(t(`La cuenta ${l.cuenta} no trae líneas hasta el corte: su cifra es cero.`, `The account ${l.cuenta} has no lines up to the cut-off: its figure is zero.`));
    }
    if (esDeuda && l.cifra.monto < 0) {
      declaraciones.push(t(`En ${l.cuenta} los abonos pasan las deudas: la cifra queda negativa, tal cual la da el libro.`, `In ${l.cuenta} the payments exceed the debts: the figure is negative, as the book gives it.`));
    }
  });
  declaraciones.push(...declararMoneda(ctx, m, todas));
  const etiqueta: [string, string] = esDeuda ? ['deuda', 'debt'] : ['saldo', 'balance'];
  return comparar(ctx, 'cuentas', medida, ladosR[0], ladosR[1], ventana, supuesto, pasos, declaraciones, etiqueta);
}
