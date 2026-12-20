import type { CasoAdverso, Consejo } from './tipos.ts';

/**
 * La cuenta de consistencia de este banco adverso: comprueba que cada
 * esperado fijado a mano es consistente con las identidades de la
 * especificacion cerrada de los consejos, sin correr la pieza ni la
 * cuenta de referencia de aquel banco. Si un esperado se contradice a si
 * mismo contra su propia entrada, la suite cae y el banco no se entrega.
 * Correr los casos contra la cuenta cerrada es medicion, y corre donde
 * el comandante declare, no aqui.
 */

function redondear2(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

function esFechaReal(fecha: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return false;
  const anio = Number(fecha.slice(0, 4));
  const mes = Number(fecha.slice(5, 7));
  const dia = Number(fecha.slice(8, 10));
  if (mes < 1 || mes > 12 || dia < 1) return false;
  const bisiesto = (anio % 4 === 0 && anio % 100 !== 0) || anio % 400 === 0;
  const dias = [31, bisiesto ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return dia <= dias[mes - 1];
}

const ORDEN: readonly string[] = [
  'saldo_negativo',
  'categoria_disparada',
  'meta_atrasada',
  'cobro_duplicado',
  'tarjeta_cerca_del_corte',
];

const CLAVE_CONTEO: Record<string, string> = {
  saldo_negativo: 'saldoNegativo',
  categoria_disparada: 'categoriaDisparada',
  meta_atrasada: 'metaAtrasada',
  cobro_duplicado: 'cobroDuplicado',
  tarjeta_cerca_del_corte: 'tarjetaCercaDelCorte',
};

function sujetoDe(consejo: Consejo): string {
  switch (consejo.tipo) {
    case 'saldo_negativo': return consejo.cuenta;
    case 'categoria_disparada': return consejo.categoria;
    case 'meta_atrasada': return consejo.nombre;
    case 'cobro_duplicado': return String(consejo.lineas[0] ?? 0).padStart(8, '0');
    case 'tarjeta_cerca_del_corte': return consejo.cuenta;
  }
}

/** Comprueba un caso contra las identidades de la especificacion cerrada. */
export function verificarCaso(caso: CasoAdverso): readonly string[] {
  const fallos: string[] = [];
  const { entrada, esperado } = caso;
  const noFinito = (v: number) => typeof v !== 'number' || !Number.isFinite(v);

  // Los conteos contra los consejos esperados.
  if (esperado.conteos.disparados !== esperado.consejos.length) {
    fallos.push(`conteos.disparados (${esperado.conteos.disparados}) no es el numero de consejos (${esperado.consejos.length})`);
  }
  for (const tipo of ORDEN) {
    const delTipo = esperado.consejos.filter((c) => c.tipo === tipo).length;
    const clave = CLAVE_CONTEO[tipo] as keyof typeof esperado.conteos;
    if (esperado.conteos[clave] !== delTipo) {
      fallos.push(`conteos.${clave} (${esperado.conteos[clave]}) no es el numero de consejos de ${tipo} (${delTipo})`);
    }
  }

  // El orden canonico y, dentro de cada tipo, el orden por sujeto.
  let tipoAnterior = -1;
  let sujetoAnterior = '';
  for (const consejo of esperado.consejos) {
    const tipo = ORDEN.indexOf(consejo.tipo);
    const sujeto = sujetoDe(consejo);
    if (tipo < tipoAnterior) fallos.push(`el consejo de ${consejo.tipo} sale fuera del orden canonico`);
    if (tipo === tipoAnterior && sujeto < sujetoAnterior) fallos.push(`el consejo de ${consejo.tipo} (${sujeto}) sale fuera del orden por sujeto`);
    tipoAnterior = tipo;
    sujetoAnterior = sujeto;
  }

  // Cada consejo contra su entrada y sus identidades.
  for (const consejo of esperado.consejos) {
    if (consejo.tipo === 'saldo_negativo') {
      const cuenta = (entrada.cuentas ?? []).find((c) => c.cuenta === consejo.cuenta);
      if (!cuenta) { fallos.push(`el saldo de ${consejo.cuenta} no esta en la entrada`); continue; }
      if (noFinito(consejo.saldo) || noFinito(consejo.comprometido) || noFinito(consejo.libre)) fallos.push('una cifra del saldo no es finita');
      if (consejo.libre !== redondear2(consejo.saldo - consejo.comprometido)) fallos.push('el libre no es el saldo menos el comprometido');
      if (!(consejo.libre < 0)) fallos.push('un saldo_negativo con libre que no es menor que cero');
      if (consejo.yaNegativo !== consejo.saldo < 0) fallos.push('yaNegativo no dice si el saldo es negativo');
      if (consejo.fechaCruce !== null && !cuenta.compromisos.some((c) => c.fecha === consejo.fechaCruce)) {
        fallos.push('la fecha de cruce no es la fecha de ningun compromiso de la cuenta');
      }
    }
    if (consejo.tipo === 'categoria_disparada') {
      const cat = (entrada.categorias ?? []).find((c) => c.categoria === consejo.categoria);
      if (!cat) { fallos.push(`la categoria ${consejo.categoria} no esta en la entrada`); continue; }
      if (cat.estado !== 'pasado') fallos.push(`la categoria ${consejo.categoria} dispara sin estar en estado pasado`);
      if (consejo.exceso !== redondear2(consejo.gastado - consejo.tope)) fallos.push('el exceso no es el gastado menos el tope');
      if (consejo.porcentaje !== null && noFinito(consejo.porcentaje)) fallos.push('un porcentaje que no es nulo ni finito');
    }
    if (consejo.tipo === 'meta_atrasada') {
      if (!(entrada.metas ?? []).some((m) => m.nombre === consejo.nombre)) { fallos.push(`la meta ${consejo.nombre} no esta en la entrada`); continue; }
      if (consejo.atraso !== redondear2(consejo.esperado - consejo.ahorrado)) fallos.push('el atraso no es el esperado menos el ahorrado');
      if (!(consejo.atraso > 0)) fallos.push('una meta_atrasada sin atraso positivo');
      if (consejo.vencida !== (consejo.diasRestantes === 0)) fallos.push('vencida no dice si los dias restantes son cero');
      if ((consejo.ritmoDiario === null) !== consejo.vencida) fallos.push('el ritmo nulo no acompana a la meta vencida');
    }
    if (consejo.tipo === 'cobro_duplicado') {
      const primera = (entrada.lineas ?? [])[consejo.lineas[0]];
      if (!primera) { fallos.push('el duplicado nombra una primera linea que no esta en el libro dado'); continue; }
      if (consejo.monto !== redondear2(Math.abs(primera.monto))) fallos.push('el monto no es el absoluto de la primera linea');
      if (consejo.fecha !== primera.fecha) fallos.push('la fecha no es la de la primera linea');
      if (consejo.cuenta !== (primera.cuenta ?? '')) fallos.push('la cuenta no es la de la primera linea, o la cadena vacia si no trae');
    }
    if (consejo.tipo === 'tarjeta_cerca_del_corte') {
      if (!(entrada.tarjetas ?? []).some((t) => t.cuenta === consejo.cuenta)) { fallos.push(`la tarjeta ${consejo.cuenta} no esta en la entrada`); continue; }
      if (!(consejo.saldo > 0)) fallos.push('una tarjeta cerca del corte sin saldo positivo');
      if (!esFechaReal(consejo.fechaCorte)) fallos.push('la fecha de corte no es una fecha real');
      if (!(consejo.diasParaCorte >= 0 && consejo.diasParaCorte <= 5)) fallos.push('los dias para el corte fuera de la cerca de cinco');
    }
  }

  // Cada falta contra su lista de entrada.
  for (const falta of esperado.faltas) {
    const lista = falta.dato === 'meta'
      ? entrada.metas ?? []
      : falta.dato === 'tarjeta'
        ? entrada.tarjetas ?? []
        : entrada.hallazgos ?? [];
    if (falta.indice === undefined || falta.indice < 0 || falta.indice >= lista.length) {
      fallos.push(`la falta ${falta.dato} trae un indice fuera de su lista`);
      continue;
    }
    if (falta.dato === 'hallazgo') {
      const hallazgo = (entrada.hallazgos ?? [])[falta.indice];
      if (hallazgo.clase !== 'duplicada_exacta' && hallazgo.clase !== 'duplicada_cercana') {
        fallos.push('una falta hallazgo sobre un hallazgo que no es de duplicado');
      }
    }
  }

  return fallos;
}

export function verificarBanco(casos: readonly CasoAdverso[]): { caso: string; fallos: readonly string[] }[] {
  return casos
    .map((caso) => ({ caso: caso.id, fallos: verificarCaso(caso) }))
    .filter((r) => r.fallos.length > 0);
}
