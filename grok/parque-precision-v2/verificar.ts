import type {
  Cita,
  ClaseIntegridad,
  ConsejoUniverso,
  EntradaUniverso,
  FiguraServida,
  FilaPrecision,
  SalidaEsperada,
} from './tipos.ts';

/**
 * La verificación del banco, en dos mitades.
 *
 * `recomputar` vuelve a derivar la salida del motor desde la
 * especificación del universo restante, sin leer el esperado
 * de la fila: si el esperado fijado a mano no es el que la
 * especificación manda, la fila cae aquí.
 *
 * `verificarFila` exige además que el universo servido de la
 * fila sea exactamente el de su esperado: cada figura de
 * cada consejo, con su valor y su cita verdadera según la
 * regla de su tipo, ni una más ni una menos.
 */

function redondear2(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

const CLASES_INTEGRIDAD: readonly string[] = [
  'fecha_invalida',
  'fecha_futura',
  'monto_roto',
  'remesa_sin_direccion',
  'cuenta_en_dos_monedas',
  'prestamo_sin_nombre',
];

export function recomputar(entrada: EntradaUniverso): SalidaEsperada {
  const hoy = entrada.hoy;
  const faltas: { dato: 'hallazgo'; indice: number }[] = [];
  const cerca: ConsejoUniverso[] = [];
  const sinPresupuesto: ConsejoUniverso[] = [];
  const vencidos: ConsejoUniverso[] = [];
  const programadas: ConsejoUniverso[] = [];
  const integridad: ConsejoUniverso[] = [];
  const cumplidas: ConsejoUniverso[] = [];
  const aFavor: ConsejoUniverso[] = [];

  for (const cat of entrada.categorias ?? []) {
    if (cat.estado !== 'cerca_del_tope' && cat.estado !== 'en_el_tope') continue;
    cerca.push({
      tipo: 'categoria_cerca_del_tope',
      categoria: cat.categoria,
      tope: redondear2(cat.tope),
      gastado: redondear2(cat.gastado),
      restante: redondear2(cat.tope - cat.gastado),
      porcentaje: cat.porcentaje === null ? null : redondear2(cat.porcentaje),
    });
  }

  for (const sin of entrada.sinPresupuesto ?? []) {
    if (!(sin.gastado > 0)) continue;
    sinPresupuesto.push({ tipo: 'gasto_sin_presupuesto', categoria: sin.categoria, gastado: redondear2(sin.gastado) });
  }

  for (const cuenta of entrada.cuentas ?? []) {
    for (const compromiso of cuenta.compromisos) {
      if (!compromiso.vencido) continue;
      vencidos.push({
        tipo: 'programa_vencido',
        cuenta: cuenta.cuenta,
        fecha: compromiso.fecha,
        monto: redondear2(compromiso.monto),
        linea: compromiso.linea,
      });
    }
  }

  for (const programada of entrada.entradasProgramadas ?? []) {
    if (programada.fecha < hoy) continue;
    programadas.push({
      tipo: 'entrada_programada',
      cuenta: programada.cuenta,
      fecha: programada.fecha,
      monto: redondear2(programada.monto),
    });
  }

  (entrada.hallazgos ?? []).forEach((hallazgo, indice) => {
    if (!CLASES_INTEGRIDAD.includes(hallazgo.clase)) return;
    const primera = hallazgo.lineas.length > 0 ? (entrada.lineas ?? [])[hallazgo.lineas[0]] : undefined;
    if (!primera) {
      faltas.push({ dato: 'hallazgo', indice });
      return;
    }
    integridad.push({
      tipo: 'integridad_del_libro',
      clase: hallazgo.clase as ClaseIntegridad,
      certeza: hallazgo.clase === 'cuenta_en_dos_monedas' ? 'sospecha' : 'hecho',
      lineas: [...hallazgo.lineas],
      ...(typeof primera.monto === 'number' && Number.isFinite(primera.monto)
        ? { monto: redondear2(Math.abs(primera.monto)) }
        : {}),
      ...(typeof primera.cuenta === 'string' && primera.cuenta !== '' ? { cuenta: primera.cuenta } : {}),
      ...(typeof primera.fecha === 'string' && primera.fecha !== '' ? { fecha: primera.fecha } : {}),
    });
  });

  for (const meta of entrada.metas ?? []) {
    const juzgable = typeof meta.objetivo === 'number' && Number.isFinite(meta.objetivo) && meta.objetivo > 0
      && typeof meta.ahorrado === 'number' && Number.isFinite(meta.ahorrado);
    if (!juzgable || meta.ahorrado < meta.objetivo) continue;
    cumplidas.push({
      tipo: 'meta_cumplida',
      nombre: meta.nombre,
      objetivo: redondear2(meta.objetivo),
      ahorrado: redondear2(meta.ahorrado),
    });
  }

  for (const tarjeta of entrada.tarjetas ?? []) {
    if (typeof tarjeta.saldo !== 'number' || !Number.isFinite(tarjeta.saldo)) continue;
    if (!(tarjeta.saldo < 0)) continue;
    aFavor.push({ tipo: 'tarjeta_con_saldo_a_favor', cuenta: tarjeta.cuenta, aFavor: redondear2(-tarjeta.saldo) });
  }

  const porSujeto = (a: ConsejoUniverso, b: ConsejoUniverso, clave: (c: ConsejoUniverso) => string): number => {
    const sujetoA = clave(a);
    const sujetoB = clave(b);
    return sujetoA < sujetoB ? -1 : sujetoA > sujetoB ? 1 : 0;
  };
  cerca.sort((a, b) => porSujeto(a, b, (c) => (c.tipo === 'categoria_cerca_del_tope' ? c.categoria : '')));
  sinPresupuesto.sort((a, b) => porSujeto(a, b, (c) => (c.tipo === 'gasto_sin_presupuesto' ? c.categoria : '')));
  vencidos.sort((a, b) => porSujeto(a, b, (c) => (c.tipo === 'programa_vencido' ? c.cuenta : '')));
  programadas.sort((a, b) => porSujeto(a, b, (c) => (c.tipo === 'entrada_programada' ? c.cuenta : '')));
  integridad.sort((a, b) => porSujeto(a, b, (c) => (c.tipo === 'integridad_del_libro' ? String(c.lineas[0] ?? 0).padStart(8, '0') : '')));
  cumplidas.sort((a, b) => porSujeto(a, b, (c) => (c.tipo === 'meta_cumplida' ? c.nombre : '')));
  aFavor.sort((a, b) => porSujeto(a, b, (c) => (c.tipo === 'tarjeta_con_saldo_a_favor' ? c.cuenta : '')));

  const consejos = [...cerca, ...sinPresupuesto, ...vencidos, ...programadas, ...integridad, ...cumplidas, ...aFavor];
  return {
    consejos,
    faltas,
    conteos: {
      disparados: consejos.length,
      categoriaCercaDelTope: cerca.length,
      gastoSinPresupuesto: sinPresupuesto.length,
      programaVencido: vencidos.length,
      entradaProgramada: programadas.length,
      integridadDelLibro: integridad.length,
      metaCumplida: cumplidas.length,
      tarjetaConSaldoAFavor: aFavor.length,
    },
  };
}

// ——— El universo servido que un esperado manda ———

function citaDeLinea(consejo: number, campo: string, valor: FiguraServida['valor'], primera: { fecha: string; monto: number; cuenta?: string }, indiceLinea: number): FiguraServida {
  const partes = [primera.fecha, primera.cuenta].filter((p) => typeof p === 'string' && p !== '');
  return {
    consejo,
    campo,
    valor,
    cita: { fuente: 'libro', sujeto: `línea ${indiceLinea}`, ...(partes.length > 0 ? { detalle: partes.join(' · ') } : {}) },
  };
}

function figurasDe(indice: number, consejo: ConsejoUniverso): FiguraServida[] {
  const figuras: FiguraServida[] = [];
  const pon = (campo: string, valor: FiguraServida['valor'], cita: Cita): void => {
    figuras.push({ consejo: indice, campo, valor, cita });
  };
  switch (consejo.tipo) {
    case 'categoria_cerca_del_tope': {
      const cita: Cita = { fuente: 'presupuesto', sujeto: consejo.categoria };
      pon('tope', consejo.tope, cita);
      pon('gastado', consejo.gastado, cita);
      pon('restante', consejo.restante, cita);
      pon('porcentaje', consejo.porcentaje, cita);
      break;
    }
    case 'gasto_sin_presupuesto': {
      pon('gastado', consejo.gastado, { fuente: 'presupuesto', sujeto: consejo.categoria, detalle: 'sin tope declarado' });
      break;
    }
    case 'programa_vencido': {
      const cita: Cita = { fuente: 'liquidez', sujeto: consejo.cuenta, detalle: `compromiso ${consejo.fecha} de ${consejo.monto}` };
      pon('fecha', consejo.fecha, cita);
      pon('monto', consejo.monto, cita);
      pon('linea', consejo.linea, cita);
      break;
    }
    case 'entrada_programada': {
      const cita: Cita = { fuente: 'liquidez', sujeto: consejo.cuenta, detalle: `entrada ${consejo.fecha} de ${consejo.monto}` };
      pon('fecha', consejo.fecha, cita);
      pon('monto', consejo.monto, cita);
      break;
    }
    case 'integridad_del_libro': {
      pon('certeza', consejo.certeza, { fuente: 'auditor', sujeto: consejo.clase });
      const primera = { fecha: consejo.fecha ?? '', monto: consejo.monto ?? 0, cuenta: consejo.cuenta };
      if (consejo.monto !== undefined) figuras.push(citaDeLinea(indice, 'monto', consejo.monto, primera, consejo.lineas[0]));
      if (consejo.cuenta !== undefined) figuras.push(citaDeLinea(indice, 'cuenta', consejo.cuenta, primera, consejo.lineas[0]));
      if (consejo.fecha !== undefined) figuras.push(citaDeLinea(indice, 'fecha', consejo.fecha, primera, consejo.lineas[0]));
      break;
    }
    case 'meta_cumplida': {
      const cita: Cita = { fuente: 'metas', sujeto: consejo.nombre };
      pon('objetivo', consejo.objetivo, cita);
      pon('ahorrado', consejo.ahorrado, cita);
      break;
    }
    case 'tarjeta_con_saldo_a_favor': {
      pon('aFavor', consejo.aFavor, { fuente: 'tarjetas', sujeto: consejo.cuenta });
      break;
    }
  }
  return figuras;
}

const claveFigura = (f: FiguraServida): string => `${f.consejo}|${f.campo}`;

const mismaCita = (a: Cita, b: Cita): boolean =>
  a.fuente === b.fuente && a.sujeto === b.sujeto && (a.detalle ?? '') === (b.detalle ?? '');

/** Los problemas de una fila; la lista vacía es la fila íntegra. */
export function verificarFila(fila: FilaPrecision): string[] {
  const problemas: string[] = [];

  const recomputado = recomputar(fila.entrada);
  if (JSON.stringify(recomputado.consejos) !== JSON.stringify(fila.esperado.consejos)) {
    problemas.push('el esperado no es el que la especificación recomputada manda para los consejos');
  }
  if (JSON.stringify(recomputado.faltas) !== JSON.stringify(fila.esperado.faltas)) {
    problemas.push('el esperado no es el que la especificación recomputada manda para las faltas');
  }
  if (JSON.stringify(recomputado.conteos) !== JSON.stringify(fila.esperado.conteos)) {
    problemas.push('el esperado no es el que la especificación recomputada manda para los conteos');
  }

  const mandadas = new Map<string, FiguraServida>();
  fila.esperado.consejos.forEach((consejo, indice) => {
    for (const figura of figurasDe(indice, consejo)) mandadas.set(claveFigura(figura), figura);
  });
  const servidas = new Map<string, FiguraServida>();
  for (const figura of fila.servida) {
    if (servidas.has(claveFigura(figura))) {
      problemas.push(`la figura ${figura.campo} del consejo ${figura.consejo} va servida dos veces`);
    }
    servidas.set(claveFigura(figura), figura);
  }
  for (const [clave, mandada] of mandadas) {
    const servida = servidas.get(clave);
    if (!servida) {
      problemas.push(`falta la figura ${mandada.campo} del consejo ${mandada.consejo} en el universo servido`);
      continue;
    }
    if (servida.valor !== mandada.valor) {
      problemas.push(`la figura ${mandada.campo} del consejo ${mandada.consejo} va servida con otro valor`);
    }
    if (!mismaCita(servida.cita, mandada.cita)) {
      problemas.push(`la figura ${mandada.campo} del consejo ${mandada.consejo} va servida con otra cita`);
    }
  }
  for (const clave of servidas.keys()) {
    if (!mandadas.has(clave)) problemas.push(`el universo servido trae la figura ${clave}, que el esperado no manda`);
  }

  for (const prohibida of fila.prohibidas) {
    if (prohibida.descripcion.trim() === '') problemas.push('una afirmación prohibida va sin descripción');
  }
  return problemas;
}
