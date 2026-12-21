import type {
  ClaseIntegridad,
  ConsejoIntegridad,
  ConsejoUniverso,
  EntradaUniverso,
  Falta,
  ResultadoUniverso,
} from './tipos.ts';

/**
 * El universo restante de consejos: la sucesora del parque de los
 * cinco. Consume las salidas de los modulos cerrados en las
 * proyecciones que su especificacion declara y decide los disparos de
 * los siete consejos del mapa construido (MAPA.md): la categoria cerca
 * del tope, el gasto sin presupuesto, el programa vencido, la entrada
 * programada, la integridad del libro en las seis clases que los
 * cinco no usan, la meta cumplida y la tarjeta con saldo a favor.
 *
 * No sustituye a los cinco ni cambia una de sus cercas: lo que es
 * falta de los cinco, aqui calla y lo nombra su pieza. No proyecta, no
 * suma entre familias y no lee el reloj; no muta sus entradas y la
 * misma entrada da la misma salida. Cada consejo trae su voz en
 * voz.ts, bajo las mismas leyes que la voz de los cinco.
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

export function evaluarUniverso(entrada: EntradaUniverso): ResultadoUniverso {
  const hoy = entrada.hoy;
  const faltas: Falta[] = [];
  const porTipo: Record<string, ConsejoUniverso[]> = {
    categoria_cerca_del_tope: [],
    gasto_sin_presupuesto: [],
    programa_vencido: [],
    entrada_programada: [],
    integridad_del_libro: [],
    meta_cumplida: [],
    tarjeta_con_saldo_a_favor: [],
  };

  // 1. Categoria cerca del tope: los estados cerca y en el tope; el pasado es de los cinco.
  for (const cat of entrada.categorias ?? []) {
    if (cat.estado !== 'cerca_del_tope' && cat.estado !== 'en_el_tope') continue;
    porTipo.categoria_cerca_del_tope.push({
      tipo: 'categoria_cerca_del_tope',
      categoria: cat.categoria,
      tope: redondear2(cat.tope),
      gastado: redondear2(cat.gastado),
      restante: redondear2(cat.tope - cat.gastado),
      porcentaje: cat.porcentaje === null ? null : redondear2(cat.porcentaje),
    });
  }

  // 2. Gasto sin presupuesto: la lista que el modulo cerrado reporta aparte.
  for (const sin of entrada.sinPresupuesto ?? []) {
    if (!(sin.gastado > 0)) continue;
    porTipo.gasto_sin_presupuesto.push({
      tipo: 'gasto_sin_presupuesto',
      categoria: sin.categoria,
      gastado: redondear2(sin.gastado),
    });
  }

  // 3. Programa vencido: la marca la pone la liquidez; esta pieza la lee.
  for (const cuenta of entrada.cuentas ?? []) {
    for (const compromiso of cuenta.compromisos) {
      if (!compromiso.vencido) continue;
      porTipo.programa_vencido.push({
        tipo: 'programa_vencido',
        cuenta: cuenta.cuenta,
        fecha: compromiso.fecha,
        monto: redondear2(compromiso.monto),
        linea: compromiso.linea,
      });
    }
  }

  // 4. Entrada programada: la de hoy en adelante; la pasada no se anuncia como futura.
  for (const entradaProgramada of entrada.entradasProgramadas ?? []) {
    if (entradaProgramada.fecha < hoy) continue;
    porTipo.entrada_programada.push({
      tipo: 'entrada_programada',
      cuenta: entradaProgramada.cuenta,
      fecha: entradaProgramada.fecha,
      monto: redondear2(entradaProgramada.monto),
    });
  }

  // 5. Integridad del libro: las seis clases que los cinco no usan, con la certeza del auditor.
  (entrada.hallazgos ?? []).forEach((hallazgo, indice) => {
    if (!CLASES_INTEGRIDAD.includes(hallazgo.clase)) return;
    const primera = hallazgo.lineas.length > 0 ? (entrada.lineas ?? [])[hallazgo.lineas[0]] : undefined;
    if (!primera) {
      faltas.push({
        dato: 'hallazgo',
        indice,
        detalle: `El hallazgo ${indice} (${hallazgo.clase}) nombra lineas que no estan en el libro dado; ese aviso no se dio.`,
      });
      return;
    }
    const consejo: ConsejoIntegridad = {
      tipo: 'integridad_del_libro',
      clase: hallazgo.clase as ClaseIntegridad,
      certeza: hallazgo.clase === 'cuenta_en_dos_monedas' ? 'sospecha' : 'hecho',
      lineas: [...hallazgo.lineas],
      ...(typeof primera.monto === 'number' && Number.isFinite(primera.monto) ? { monto: redondear2(Math.abs(primera.monto)) } : {}),
      ...(typeof primera.cuenta === 'string' && primera.cuenta !== '' ? { cuenta: primera.cuenta } : {}),
      ...(typeof primera.fecha === 'string' && primera.fecha !== '' ? { fecha: primera.fecha } : {}),
    };
    porTipo.integridad_del_libro.push(consejo);
  });

  // 6. Meta cumplida: la juzgable que alcanzo su objetivo; la injuzgable es falta de los cinco y aqui calla.
  for (const meta of entrada.metas ?? []) {
    const juzgable = typeof meta.objetivo === 'number' && Number.isFinite(meta.objetivo) && meta.objetivo > 0
      && typeof meta.ahorrado === 'number' && Number.isFinite(meta.ahorrado);
    if (!juzgable) continue;
    if (meta.ahorrado < meta.objetivo) continue;
    porTipo.meta_cumplida.push({
      tipo: 'meta_cumplida',
      nombre: meta.nombre,
      objetivo: redondear2(meta.objetivo),
      ahorrado: redondear2(meta.ahorrado),
    });
  }

  // 7. Tarjeta con saldo a favor: el abono que paso a la deuda.
  for (const tarjeta of entrada.tarjetas ?? []) {
    if (typeof tarjeta.saldo !== 'number' || !Number.isFinite(tarjeta.saldo)) continue;
    if (!(tarjeta.saldo < 0)) continue;
    porTipo.tarjeta_con_saldo_a_favor.push({
      tipo: 'tarjeta_con_saldo_a_favor',
      cuenta: tarjeta.cuenta,
      aFavor: redondear2(-tarjeta.saldo),
    });
  }

  const sujetoDe = (c: ConsejoUniverso): string => {
    switch (c.tipo) {
      case 'categoria_cerca_del_tope': return c.categoria;
      case 'gasto_sin_presupuesto': return c.categoria;
      case 'programa_vencido': return c.cuenta;
      case 'entrada_programada': return c.cuenta;
      case 'integridad_del_libro': return String(c.lineas[0] ?? 0).padStart(8, '0');
      case 'meta_cumplida': return c.nombre;
      case 'tarjeta_con_saldo_a_favor': return c.cuenta;
    }
  };
  const orden: readonly string[] = [
    'categoria_cerca_del_tope',
    'gasto_sin_presupuesto',
    'programa_vencido',
    'entrada_programada',
    'integridad_del_libro',
    'meta_cumplida',
    'tarjeta_con_saldo_a_favor',
  ];
  const consejos: ConsejoUniverso[] = [];
  for (const tipo of orden) {
    const delTipo = porTipo[tipo];
    delTipo.sort((a, b) => {
      const sujetoA = sujetoDe(a);
      const sujetoB = sujetoDe(b);
      return sujetoA < sujetoB ? -1 : sujetoA > sujetoB ? 1 : 0;
    });
    consejos.push(...delTipo);
  }

  return {
    consejos,
    faltas,
    conteos: {
      disparados: consejos.length,
      categoriaCercaDelTope: porTipo.categoria_cerca_del_tope.length,
      gastoSinPresupuesto: porTipo.gasto_sin_presupuesto.length,
      programaVencido: porTipo.programa_vencido.length,
      entradaProgramada: porTipo.entrada_programada.length,
      integridadDelLibro: porTipo.integridad_del_libro.length,
      metaCumplida: porTipo.meta_cumplida.length,
      tarjetaConSaldoAFavor: porTipo.tarjeta_con_saldo_a_favor.length,
    },
  };
}
