import type {
  Consejo,
  EntradaConsejos,
  Falta,
  ResultadoConsejos,
} from './tipos.ts';

/**
 * La pieza de los consejos deterministas del Asesor.
 *
 * Consume las salidas de los modulos cerrados en las proyecciones que
 * la especificacion del banco de consejos declara (duet/consejos-banco,
 * v1.1) y decide los disparos de los cinco consejos, con sus cifras
 * exactas, nombrando todo dato presente pero injuzgable. No escribe la
 * frase que la persona lee (eso es voz del Asesor) y no recalcula
 * saldos, presupuestos ni hallazgos: lee las salidas tal como salieron.
 *
 * Las cercas, una por consejo:
 * - Saldo negativo: dispara por cuenta con libre menor que cero, con el
 *   dia del cruce (los compromisos sumados en orden de fecha hasta pasar
 *   al saldo; nulo si el saldo ya es negativo sin compromisos) y la
 *   senal de ya negativo, que convive con el cruce cuando hay
 *   compromisos, porque responden a dos preguntas distintas (lectura
 *   fallada por el Juez · Circulo ❄️ y firmada por el comandante al
 *   sellar el banco adverso).
 * - Categoria disparada: solo el estado pasado; el cerca del tope es
 *   otro aviso y no es este consejo.
 * - Meta atrasada: el ritmo recto; la cumplida no dispara, la vencida
 *   sin cumplir dispara como vencida, y la que no se puede juzgar sale
 *   por su falta meta.
 * - Cobro duplicado: los hallazgos duplicada exacta (hecho) y cercana
 *   (sospecha) del auditor, con el cobro nombrado desde la primera
 *   linea del libro; si esa linea no esta, sale por su falta hallazgo.
 * - Tarjeta cerca del corte: saldo positivo y corte siguiente a cinco
 *   dias o menos, con el dia de corte ajustado al ultimo dia del mes
 *   corto; la que no se puede juzgar sale por su falta tarjeta.
 *
 * La salida va en el orden canonico de la ley y, dentro de cada tipo,
 * por sujeto. La pieza no lee el reloj, no muta sus entradas y la misma
 * entrada da la misma salida. La ventana de fin de mes es deber del
 * parque al correr la liquidez: esta pieza lee la ventana que recibe.
 */

function redondear2(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

/** Una fecha con la forma AAAA-MM-DD que ademas existe en el calendario. */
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

/** Dias enteros de a a b (b menos a), con fechas reales. */
function diasEntre(a: string, b: string): number {
  const ms = Date.UTC(Number(b.slice(0, 4)), Number(b.slice(5, 7)) - 1, Number(b.slice(8, 10)))
    - Date.UTC(Number(a.slice(0, 4)), Number(a.slice(5, 7)) - 1, Number(a.slice(8, 10)));
  return Math.round(ms / 86400000);
}

/** La fecha de corte siguiente: el dia de corte de este mes si aun no pasa, si no el del mes siguiente, ajustado al ultimo dia del mes. */
function fechaCorteSiguiente(hoy: string, diaCorte: number): string {
  let anio = Number(hoy.slice(0, 4));
  let mes = Number(hoy.slice(5, 7));
  for (let intento = 0; intento < 2; intento++) {
    const ultimoDia = new Date(Date.UTC(anio, mes, 0)).getUTCDate();
    const dia = Math.min(diaCorte, ultimoDia);
    const candidata = `${anio}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
    if (candidata >= hoy) return candidata;
    mes++;
    if (mes > 12) { mes = 1; anio++; }
  }
  return hoy;
}

export function evaluarConsejos(entrada: EntradaConsejos): ResultadoConsejos {
  const hoy = entrada.hoy;
  const faltas: Falta[] = [];
  const porTipo: Record<string, Consejo[]> = {
    saldo_negativo: [],
    categoria_disparada: [],
    meta_atrasada: [],
    cobro_duplicado: [],
    tarjeta_cerca_del_corte: [],
  };

  // 1. Saldo negativo antes de fin de mes, sobre la liquidez ya corrida con esa ventana.
  for (const cuenta of entrada.cuentas ?? []) {
    if (!(cuenta.libre < 0)) continue;
    let fechaCruce: string | null = null;
    let acumulado = 0;
    const ordenados = [...cuenta.compromisos].sort((a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0));
    for (const c of ordenados) {
      acumulado += c.monto;
      if (cuenta.saldo - acumulado < 0) { fechaCruce = c.fecha; break; }
    }
    porTipo.saldo_negativo.push({
      tipo: 'saldo_negativo',
      cuenta: cuenta.cuenta,
      saldo: redondear2(cuenta.saldo),
      comprometido: redondear2(cuenta.comprometido),
      libre: redondear2(cuenta.libre),
      fechaCruce,
      yaNegativo: cuenta.saldo < 0,
    });
  }

  // 2. Categoria disparada: solo el estado 'pasado' dispara; 'cerca_del_tope' es otro aviso y no es este.
  for (const cat of entrada.categorias ?? []) {
    if (cat.estado !== 'pasado') continue;
    porTipo.categoria_disparada.push({
      tipo: 'categoria_disparada',
      categoria: cat.categoria,
      tope: redondear2(cat.tope),
      gastado: redondear2(cat.gastado),
      exceso: redondear2(cat.gastado - cat.tope),
      porcentaje: cat.porcentaje === null ? null : redondear2(cat.porcentaje),
    });
  }

  // 3. Meta atrasada contra su ritmo recto.
  (entrada.metas ?? []).forEach((meta, indice) => {
    const objetivoMalo = typeof meta.objetivo !== 'number' || !Number.isFinite(meta.objetivo) || meta.objetivo <= 0;
    const ahorradoMalo = typeof meta.ahorrado !== 'number' || !Number.isFinite(meta.ahorrado) || meta.ahorrado < 0;
    if (objetivoMalo || ahorradoMalo || !esFechaReal(meta.fechaInicio) || !esFechaReal(meta.fechaLimite) || meta.fechaLimite <= meta.fechaInicio) {
      faltas.push({
        dato: 'meta',
        indice,
        detalle: `La meta ${indice} (${String(meta.nombre ?? '')}) trae un objetivo, un ahorrado o unas fechas que no se pueden juzgar; no se aconsejo sobre ella.`,
      });
      return;
    }
    if (meta.ahorrado >= meta.objetivo) return;
    const total = diasEntre(meta.fechaInicio, meta.fechaLimite);
    const transcurridos = Math.max(0, diasEntre(meta.fechaInicio, hoy));
    const vencida = hoy >= meta.fechaLimite;
    const esperado = vencida ? meta.objetivo : redondear2((meta.objetivo * transcurridos) / total);
    if (!vencida && meta.ahorrado >= esperado) return;
    const diasRestantes = vencida ? 0 : diasEntre(hoy, meta.fechaLimite);
    porTipo.meta_atrasada.push({
      tipo: 'meta_atrasada',
      nombre: meta.nombre,
      objetivo: redondear2(meta.objetivo),
      ahorrado: redondear2(meta.ahorrado),
      esperado,
      atraso: redondear2(esperado - meta.ahorrado),
      diasRestantes,
      ritmoDiario: vencida ? null : redondear2((meta.objetivo - meta.ahorrado) / diasRestantes),
      vencida,
    });
  });

  // 4. Cobro duplicado sospechado, desde el auditor.
  (entrada.hallazgos ?? []).forEach((hallazgo, indice) => {
    if (hallazgo.clase !== 'duplicada_exacta' && hallazgo.clase !== 'duplicada_cercana') return;
    const primera = hallazgo.lineas.length > 0 ? (entrada.lineas ?? [])[hallazgo.lineas[0]] : undefined;
    if (!primera) {
      faltas.push({
        dato: 'hallazgo',
        indice,
        detalle: `El hallazgo ${indice} (${hallazgo.clase}) nombra lineas que no estan en el libro dado; ese cobro no se aconsejo.`,
      });
      return;
    }
    porTipo.cobro_duplicado.push({
      tipo: 'cobro_duplicado',
      certeza: hallazgo.clase === 'duplicada_exacta' ? 'hecho' : 'sospecha',
      lineas: [...hallazgo.lineas],
      monto: redondear2(Math.abs(primera.monto)),
      cuenta: String(primera.cuenta ?? ''),
      fecha: String(primera.fecha ?? ''),
    });
  });

  // 5. Tarjeta cerca del corte con saldo.
  (entrada.tarjetas ?? []).forEach((tarjeta, indice) => {
    const diaMalo = !Number.isInteger(tarjeta.diaCorte) || tarjeta.diaCorte < 1 || tarjeta.diaCorte > 31;
    const saldoMalo = typeof tarjeta.saldo !== 'number' || !Number.isFinite(tarjeta.saldo);
    if (diaMalo || saldoMalo) {
      faltas.push({
        dato: 'tarjeta',
        indice,
        detalle: `La tarjeta ${indice} (${String(tarjeta.cuenta ?? '')}) trae un dia de corte o un saldo que no se puede juzgar; no se aconsejo sobre ella.`,
      });
      return;
    }
    if (tarjeta.saldo <= 0) return;
    const fechaCorte = fechaCorteSiguiente(hoy, tarjeta.diaCorte);
    const dias = diasEntre(hoy, fechaCorte);
    if (dias > 5) return;
    porTipo.tarjeta_cerca_del_corte.push({
      tipo: 'tarjeta_cerca_del_corte',
      cuenta: tarjeta.cuenta,
      saldo: redondear2(tarjeta.saldo),
      fechaCorte,
      diasParaCorte: dias,
    });
  });

  const sujetoDe = (c: Consejo): string => {
    switch (c.tipo) {
      case 'saldo_negativo': return c.cuenta;
      case 'categoria_disparada': return c.categoria;
      case 'meta_atrasada': return c.nombre;
      case 'cobro_duplicado': return String(c.lineas[0] ?? 0).padStart(8, '0');
      case 'tarjeta_cerca_del_corte': return c.cuenta;
    }
  };
  const orden: readonly string[] = ['saldo_negativo', 'categoria_disparada', 'meta_atrasada', 'cobro_duplicado', 'tarjeta_cerca_del_corte'];
  const consejos: Consejo[] = [];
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
      saldoNegativo: porTipo.saldo_negativo.length,
      categoriaDisparada: porTipo.categoria_disparada.length,
      metaAtrasada: porTipo.meta_atrasada.length,
      cobroDuplicado: porTipo.cobro_duplicado.length,
      tarjetaCercaDelCorte: porTipo.tarjeta_cerca_del_corte.length,
    },
  };
}
