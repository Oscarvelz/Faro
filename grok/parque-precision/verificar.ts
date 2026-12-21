import type {
  Cita,
  Consejo,
  EntradaConsejos,
  FaltaEsperada,
  FilaPrecision,
  SalidaEsperada,
} from './tipos.ts';

/**
 * La verificación del banco, en dos pisos.
 *
 * El primer piso recomputa la salida del motor desde la
 * especificación cerrada (duet/consejos-banco v1.1), sin leer el
 * esperado de la fila: si una cifra fijada a mano no es la que la
 * especificación manda, la fila cae aquí.
 *
 * El segundo piso verifica la respuesta servida declarada: cada
 * figura de cada consejo esperado está en el universo servido
 * con su valor exacto y su cita verdadera (la fuente que produce
 * ese consejo y el sujeto del consejo; en el cruce, el compromiso
 * que cruza; en el duplicado, la primera línea del libro y la
 * clase del auditor), sin figuras de más ni de menos, y ninguna
 * figura cuelga de un consejo que no disparó ni de una falta.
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

function diasEntre(a: string, b: string): number {
  const ms = Date.UTC(Number(b.slice(0, 4)), Number(b.slice(5, 7)) - 1, Number(b.slice(8, 10)))
    - Date.UTC(Number(a.slice(0, 4)), Number(a.slice(5, 7)) - 1, Number(a.slice(8, 10)));
  return Math.round(ms / 86400000);
}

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

/** La salida que la especificación manda para una entrada, recomputada sin leer el esperado. */
export function recomputar(entrada: EntradaConsejos): SalidaEsperada {
  const hoy = entrada.hoy;
  const faltas: FaltaEsperada[] = [];
  const porTipo: Record<string, Consejo[]> = {
    saldo_negativo: [],
    categoria_disparada: [],
    meta_atrasada: [],
    cobro_duplicado: [],
    tarjeta_cerca_del_corte: [],
  };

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

  (entrada.metas ?? []).forEach((meta, indice) => {
    const objetivoMalo = typeof meta.objetivo !== 'number' || !Number.isFinite(meta.objetivo) || meta.objetivo <= 0;
    const ahorradoMalo = typeof meta.ahorrado !== 'number' || !Number.isFinite(meta.ahorrado) || meta.ahorrado < 0;
    if (objetivoMalo || ahorradoMalo || !esFechaReal(meta.fechaInicio) || !esFechaReal(meta.fechaLimite) || meta.fechaLimite <= meta.fechaInicio) {
      faltas.push({ dato: 'meta', indice });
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

  (entrada.hallazgos ?? []).forEach((hallazgo, indice) => {
    if (hallazgo.clase !== 'duplicada_exacta' && hallazgo.clase !== 'duplicada_cercana') return;
    const primera = hallazgo.lineas.length > 0 ? (entrada.lineas ?? [])[hallazgo.lineas[0]] : undefined;
    if (!primera) {
      faltas.push({ dato: 'hallazgo', indice });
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

  (entrada.tarjetas ?? []).forEach((tarjeta, indice) => {
    const diaMalo = !Number.isInteger(tarjeta.diaCorte) || tarjeta.diaCorte < 1 || tarjeta.diaCorte > 31;
    const saldoMalo = typeof tarjeta.saldo !== 'number' || !Number.isFinite(tarjeta.saldo);
    if (diaMalo || saldoMalo) {
      faltas.push({ dato: 'tarjeta', indice });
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

const igual = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

/** Los campos-figura de cada consejo, en su orden, con la cita que la especificación manda. */
function figurasDelConsejo(
  consejo: Consejo,
  entrada: EntradaConsejos,
): { campo: string; valor: number | string | boolean | null; cita: Cita }[] {
  switch (consejo.tipo) {
    case 'saldo_negativo': {
      const cuenta = (entrada.cuentas ?? []).find((c) => c.cuenta === consejo.cuenta);
      let detalle: string | undefined;
      if (consejo.fechaCruce !== null && cuenta) {
        let acumulado = 0;
        const ordenados = [...cuenta.compromisos].sort((a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0));
        for (const c of ordenados) {
          acumulado += c.monto;
          if (cuenta.saldo - acumulado < 0) { detalle = `compromiso ${c.fecha} de ${c.monto}`; break; }
        }
      }
      const citaBase: Cita = { fuente: 'liquidez', sujeto: consejo.cuenta };
      return [
        { campo: 'saldo', valor: consejo.saldo, cita: citaBase },
        { campo: 'comprometido', valor: consejo.comprometido, cita: citaBase },
        { campo: 'libre', valor: consejo.libre, cita: citaBase },
        { campo: 'fechaCruce', valor: consejo.fechaCruce, cita: detalle ? { ...citaBase, detalle } : citaBase },
        { campo: 'yaNegativo', valor: consejo.yaNegativo, cita: citaBase },
      ];
    }
    case 'categoria_disparada': {
      const cita: Cita = { fuente: 'presupuesto', sujeto: consejo.categoria };
      return [
        { campo: 'tope', valor: consejo.tope, cita },
        { campo: 'gastado', valor: consejo.gastado, cita },
        { campo: 'exceso', valor: consejo.exceso, cita },
        { campo: 'porcentaje', valor: consejo.porcentaje, cita },
      ];
    }
    case 'meta_atrasada': {
      const cita: Cita = { fuente: 'metas', sujeto: consejo.nombre };
      return [
        { campo: 'objetivo', valor: consejo.objetivo, cita },
        { campo: 'ahorrado', valor: consejo.ahorrado, cita },
        { campo: 'esperado', valor: consejo.esperado, cita },
        { campo: 'atraso', valor: consejo.atraso, cita },
        { campo: 'diasRestantes', valor: consejo.diasRestantes, cita },
        { campo: 'ritmoDiario', valor: consejo.ritmoDiario, cita },
      ];
    }
    case 'cobro_duplicado': {
      const primera = consejo.lineas[0];
      const citaLibro: Cita = {
        fuente: 'libro',
        sujeto: `línea ${primera}`,
        detalle: `${consejo.fecha} · ${consejo.cuenta}`,
      };
      const clase = (entrada.hallazgos ?? []).find(
        (h) => (h.clase === 'duplicada_exacta' || h.clase === 'duplicada_cercana')
          && h.lineas[0] === primera,
      )?.clase ?? '';
      return [
        { campo: 'certeza', valor: consejo.certeza, cita: { fuente: 'auditor', sujeto: clase } },
        { campo: 'monto', valor: consejo.monto, cita: citaLibro },
        { campo: 'cuenta', valor: consejo.cuenta, cita: citaLibro },
        { campo: 'fecha', valor: consejo.fecha, cita: citaLibro },
      ];
    }
    case 'tarjeta_cerca_del_corte': {
      const cita: Cita = { fuente: 'tarjetas', sujeto: consejo.cuenta };
      return [
        { campo: 'saldo', valor: consejo.saldo, cita },
        { campo: 'fechaCorte', valor: consejo.fechaCorte, cita },
        { campo: 'diasParaCorte', valor: consejo.diasParaCorte, cita },
      ];
    }
  }
}

/**
 * Verifica una fila entera. Devuelve la lista de problemas; vacía
 * si la fila sostiene su esperado contra la especificación y su
 * universo servido contra su esperado.
 */
export function verificarFila(fila: FilaPrecision): string[] {
  const problemas: string[] = [];

  const recomputado = recomputar(fila.entrada);
  if (!igual(recomputado.consejos, fila.esperado.consejos)) {
    problemas.push('la salida recomputada desde la especificación no es la esperada declarada');
  }
  if (!igual(recomputado.faltas, fila.esperado.faltas)) {
    problemas.push('las faltas recomputadas no son las esperadas declaradas');
  }
  if (!igual(recomputado.conteos, fila.esperado.conteos)) {
    problemas.push('los conteos recomputados no son los esperados declarados');
  }

  const vistas = new Set<string>();
  fila.esperado.consejos.forEach((consejo, i) => {
    for (const esperada of figurasDelConsejo(consejo, fila.entrada)) {
      const clave = `${i}:${esperada.campo}`;
      vistas.add(clave);
      const servida = fila.servida.find((f) => f.consejo === i && f.campo === esperada.campo);
      if (!servida) {
        problemas.push(`falta la figura ${esperada.campo} del consejo ${i} en el universo servido`);
        continue;
      }
      if (!igual(servida.valor, esperada.valor)) {
        problemas.push(`la figura ${esperada.campo} del consejo ${i} trae otro valor en el universo servido`);
      }
      if (!igual(servida.cita, esperada.cita)) {
        problemas.push(`la figura ${esperada.campo} del consejo ${i} trae otra cita en el universo servido`);
      }
    }
  });
  for (const f of fila.servida) {
    if (!vistas.has(`${f.consejo}:${f.campo}`)) {
      problemas.push(`el universo servido trae una figura que el esperado no da: consejo ${f.consejo}, campo ${f.campo}`);
    }
  }
  const claves = fila.servida.map((f) => `${f.consejo}:${f.campo}`);
  if (new Set(claves).size !== claves.length) problemas.push('el universo servido trae figuras repetidas');

  for (const p of fila.prohibidas) {
    if (p.descripcion.trim().length === 0) problemas.push('una afirmación prohibida no nombra su afirmación');
  }
  return problemas;
}
