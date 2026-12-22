import type {
  DeudaInteres,
  EntradaIntereses,
  FiguraServida,
  FilaPrecision,
  SalidaIntereses,
} from './tipos.ts';

/**
 * La verificación del banco, en dos mitades.
 *
 * `recomputar` vuelve a derivar la salida desde el libro
 * con la especificación del modelo sellado, sin leer el
 * esperado de la fila ni el código del lector: las
 * lecturas entran por sus cercas en orden (sin cuenta,
 * falta; fecha con forma y no real, falta; fecha sin
 * forma o futura, no entra y no es falta; monto no
 * finito o negativo, falta; duplicada del mismo día,
 * deuda y moneda, falta y vale la primera, y ocupa su
 * día aunque caiga fuera de la ventana), la ventana es
 * inclusiva en sus dos bordes, el total es la suma de la
 * ventana a dos decimales, el último cargo es la lectura
 * más reciente de la ventana, y los totales por moneda
 * suman los totales de las deudas sin mezclar monedas.
 * Las faltas se fijan por dato y línea.
 *
 * `verificarFila` exige además que el universo servido
 * sea exactamente el del esperado: el total y el último
 * cargo de cada deuda y los totales por moneda, cada
 * figura con su cita verdadera.
 */

const identidad = (nombre: string): string =>
  nombre.trim().replace(/\s+/g, ' ').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const conForma = (fecha: string): boolean => /^\d{4}-\d{2}-\d{2}$/.test(fecha);

function esReal(fecha: string): boolean {
  if (!conForma(fecha)) return false;
  const anio = Number(fecha.slice(0, 4));
  const mes = Number(fecha.slice(5, 7));
  const dia = Number(fecha.slice(8, 10));
  if (mes < 1 || mes > 12 || dia < 1) return false;
  const dias = [31, (anio % 4 === 0 && anio % 100 !== 0) || anio % 400 === 0 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return dia <= dias[mes - 1];
}

const redondear2 = (valor: number): number => Math.round((valor + Number.EPSILON) * 100) / 100;

export function recomputar(entrada: EntradaIntereses): SalidaIntereses {
  const { libro, hoy, desde, hasta } = entrada;
  const faltas: SalidaIntereses['faltas'][number][] = [];
  const nombres = new Map<string, string>();
  for (const linea of libro) {
    if (linea.cuenta === undefined || linea.cuenta.trim() === '') continue;
    const id = identidad(linea.cuenta);
    if (!nombres.has(id)) nombres.set(id, linea.cuenta.trim());
  }
  const posiciones = new Map<string, { id: string; moneda: string; lista: { fecha: string; monto: number }[] }>();
  const dias = new Set<string>();
  let aplicadas = 0;

  libro.forEach((linea, indice) => {
    if (linea.tipo !== 'interes') return;
    if (linea.cuenta === undefined || linea.cuenta.trim() === '') {
      faltas.push({ dato: 'cuenta', linea: indice });
      return;
    }
    if (!esReal(linea.fecha)) {
      if (conForma(linea.fecha)) faltas.push({ dato: 'fecha', linea: indice });
      return;
    }
    if (linea.fecha > hoy) return;
    if (typeof linea.monto !== 'number' || !Number.isFinite(linea.monto) || linea.monto < 0) {
      faltas.push({ dato: 'monto', linea: indice });
      return;
    }
    const id = identidad(linea.cuenta);
    const clave = id + String.fromCharCode(0) + linea.moneda;
    const claveDia = clave + String.fromCharCode(0) + linea.fecha;
    if (dias.has(claveDia)) {
      faltas.push({ dato: 'interes_duplicado', linea: indice });
      return;
    }
    dias.add(claveDia);
    if (linea.fecha < desde || linea.fecha > hasta) return;
    if (!posiciones.has(clave)) posiciones.set(clave, { id, moneda: linea.moneda, lista: [] });
    posiciones.get(clave)!.lista.push({ fecha: linea.fecha, monto: linea.monto });
    aplicadas += 1;
  });

  const porDeuda: DeudaInteres[] = [];
  const porMoneda = new Map<string, number>();
  for (const pos of posiciones.values()) {
    const ordenadas = [...pos.lista].sort((a, b) => (a.fecha < b.fecha ? -1 : 1));
    const total = redondear2(ordenadas.reduce((s, l) => s + l.monto, 0));
    porDeuda.push({
      cuenta: nombres.get(pos.id)!,
      moneda: pos.moneda,
      totalPeriodo: total,
      ultimoCargo: ordenadas[ordenadas.length - 1],
      lecturas: ordenadas.length,
    });
    porMoneda.set(pos.moneda, redondear2((porMoneda.get(pos.moneda) ?? 0) + total));
  }
  porDeuda.sort((a, b) => (a.cuenta !== b.cuenta
    ? (a.cuenta < b.cuenta ? -1 : 1)
    : (a.moneda < b.moneda ? -1 : a.moneda > b.moneda ? 1 : 0)));
  const totales = [...porMoneda.entries()]
    .map(([moneda, monto]) => ({ moneda, monto }))
    .sort((a, b) => (a.moneda < b.moneda ? -1 : 1));
  return {
    porDeuda,
    totales,
    faltas,
    conteos: { lineasLibro: libro.length, deudas: porDeuda.length, lecturasAplicadas: aplicadas },
  };
}

// ——— El universo servido que un esperado manda ———

function figurasDe(esperado: SalidaIntereses, entrada: EntradaIntereses): FiguraServida[] {
  const figuras: FiguraServida[] = [];
  esperado.porDeuda.forEach((deuda, indice) => {
    figuras.push({
      posicion: indice, campo: 'totalPeriodo', valor: deuda.totalPeriodo,
      cita: { fuente: 'intereses', sujeto: deuda.cuenta, detalle: `total del periodo ${entrada.desde} a ${entrada.hasta} en ${deuda.moneda}` },
    });
    const citaUltimo = { fuente: 'intereses' as const, sujeto: deuda.cuenta, detalle: `último cargo del ${deuda.ultimoCargo.fecha} en ${deuda.moneda}` };
    figuras.push({ posicion: indice, campo: 'ultimoMonto', valor: deuda.ultimoCargo.monto, cita: citaUltimo });
    figuras.push({ posicion: indice, campo: 'ultimaFecha', valor: deuda.ultimoCargo.fecha, cita: citaUltimo });
  });
  esperado.totales.forEach((total, indice) => {
    figuras.push({
      posicion: indice, campo: 'totalMoneda', valor: total.monto,
      cita: { fuente: 'intereses', sujeto: total.moneda, detalle: `total del periodo ${entrada.desde} a ${entrada.hasta}` },
    });
  });
  return figuras;
}

const claveFigura = (f: FiguraServida): string => `${f.campo}|${f.posicion}|${f.cita.sujeto}`;

/** Los problemas de una fila; la lista vacía es la fila íntegra. */
export function verificarFila(fila: FilaPrecision): string[] {
  const problemas: string[] = [];

  const recomputado = recomputar(fila.entrada);
  if (JSON.stringify(recomputado) !== JSON.stringify(fila.esperado)) {
    problemas.push('el esperado no es el que el libro recomputado manda');
  }

  const mandadas = new Map<string, FiguraServida>();
  for (const figura of figurasDe(fila.esperado, fila.entrada)) mandadas.set(claveFigura(figura), figura);
  const servidas = new Map<string, FiguraServida>();
  for (const figura of fila.servida) {
    if (servidas.has(claveFigura(figura))) {
      problemas.push(`la figura ${figura.campo} de ${figura.cita.sujeto} va servida dos veces`);
    }
    servidas.set(claveFigura(figura), figura);
  }
  for (const [clave, mandada] of mandadas) {
    const servida = servidas.get(clave);
    if (!servida) {
      problemas.push(`falta la figura ${mandada.campo} de ${mandada.cita.sujeto} en el universo servido`);
      continue;
    }
    if (servida.valor !== mandada.valor) {
      problemas.push(`la figura ${mandada.campo} de ${mandada.cita.sujeto} va servida con otro valor`);
    }
    if (servida.cita.fuente !== mandada.cita.fuente || servida.cita.sujeto !== mandada.cita.sujeto
      || servida.cita.detalle !== mandada.cita.detalle) {
      problemas.push(`la figura ${mandada.campo} de ${mandada.cita.sujeto} va servida con otra cita`);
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
