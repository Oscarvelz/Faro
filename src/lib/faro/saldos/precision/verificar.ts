import type {
  EntradaSaldos,
  FiguraServida,
  FilaPrecision,
  LineaLibro,
  PosicionSaldo,
  SalidaSaldos,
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
 * finito, falta; duplicada del mismo día, cuenta y
 * moneda, falta y vale la primera), la vigente es la
 * última en o antes de hoy, la diferencia es lo que los
 * movimientos suman hasta su día menos el declarado, y
 * el saldo anclado es el declarado más los movimientos
 * posteriores a su día, sin contar dos veces los de su
 * día. Las faltas se fijan por dato y línea.
 *
 * `verificarFila` exige además que el universo servido
 * sea exactamente el del esperado: el declarado, su
 * fecha, la diferencia y el saldo de cada posición, cada
 * figura con su cita verdadera.
 */

const SUMAN = new Set(['ingreso', 'ahorro', 'venta', 'remesa_recibida']);
const RESTAN = new Set(['gasto', 'abono', 'remesa_enviada']);
const POR_DIRECCION = new Set(['prestamo', 'préstamo', 'remesa']);
const POR_LADOS = new Set(['mover', 'transferencia']);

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

function efecto(linea: LineaLibro, id: string): number {
  const monto = Math.abs(linea.monto);
  if (POR_LADOS.has(linea.tipo)) {
    let e = 0;
    if (linea.cuenta !== undefined && identidad(linea.cuenta) === id) e -= monto;
    if (linea.hacia !== undefined && identidad(linea.hacia) === id) e += monto;
    return e;
  }
  if (linea.cuenta === undefined || identidad(linea.cuenta) !== id) return 0;
  if (SUMAN.has(linea.tipo)) return monto;
  if (RESTAN.has(linea.tipo)) return -monto;
  if (POR_DIRECCION.has(linea.tipo)) return linea.direccion === 'enviado' ? -monto : monto;
  return 0;
}

export function recomputar(entrada: EntradaSaldos): SalidaSaldos {
  const { libro, hoy } = entrada;
  const faltas: SalidaSaldos['faltas'][number][] = [];
  const nombres = new Map<string, string>();
  for (const linea of libro) {
    for (const nombre of [linea.cuenta, linea.hacia]) {
      if (nombre === undefined || nombre.trim() === '') continue;
      const id = identidad(nombre);
      if (!nombres.has(id)) nombres.set(id, nombre.trim());
    }
  }
  const lecturas = new Map<string, { id: string; moneda: string; lista: { fecha: string; monto: number }[] }>();
  const dias = new Set<string>();
  libro.forEach((linea, indice) => {
    if (linea.tipo !== 'saldo') return;
    if (linea.cuenta === undefined || linea.cuenta.trim() === '') {
      faltas.push({ dato: 'cuenta', linea: indice });
      return;
    }
    if (!esReal(linea.fecha)) {
      if (conForma(linea.fecha)) faltas.push({ dato: 'fecha', linea: indice });
      return;
    }
    if (linea.fecha > hoy) return;
    if (typeof linea.monto !== 'number' || !Number.isFinite(linea.monto)) {
      faltas.push({ dato: 'monto', linea: indice });
      return;
    }
    const id = identidad(linea.cuenta);
    const clave = id + String.fromCharCode(0) + linea.moneda;
    const claveDia = clave + String.fromCharCode(0) + linea.fecha;
    if (dias.has(claveDia)) {
      faltas.push({ dato: 'saldo_duplicado', linea: indice });
      return;
    }
    dias.add(claveDia);
    if (!lecturas.has(clave)) lecturas.set(clave, { id, moneda: linea.moneda, lista: [] });
    lecturas.get(clave)!.lista.push({ fecha: linea.fecha, monto: linea.monto });
  });

  const saldos: PosicionSaldo[] = [];
  let lecturasAplicadas = 0;
  for (const entradaPos of lecturas.values()) {
    const ordenadas = [...entradaPos.lista].sort((a, b) => (a.fecha < b.fecha ? -1 : 1));
    const vigente = ordenadas[ordenadas.length - 1];
    lecturasAplicadas += ordenadas.length;
    let hasta = 0;
    let despues = 0;
    for (const linea of libro) {
      if (linea.tipo === 'saldo') continue;
      if (!esReal(linea.fecha) || linea.fecha > hoy) continue;
      if (linea.moneda !== entradaPos.moneda) continue;
      if (typeof linea.monto !== 'number' || !Number.isFinite(linea.monto)) continue;
      const e = efecto(linea, entradaPos.id);
      if (e === 0) continue;
      if (linea.fecha <= vigente.fecha) hasta += e;
      else despues += e;
    }
    saldos.push({
      cuenta: nombres.get(entradaPos.id)!,
      moneda: entradaPos.moneda,
      declarado: vigente.monto,
      fechaLectura: vigente.fecha,
      diferenciaEnLectura: redondear2(hasta - vigente.monto),
      saldo: redondear2(vigente.monto + despues),
      lecturas: ordenadas.length,
    });
  }
  saldos.sort((a, b) => (a.cuenta !== b.cuenta
    ? (a.cuenta < b.cuenta ? -1 : 1)
    : (a.moneda < b.moneda ? -1 : a.moneda > b.moneda ? 1 : 0)));
  return {
    saldos,
    faltas,
    conteos: { lineasLibro: libro.length, posiciones: saldos.length, lecturasAplicadas },
  };
}

// ——— El universo servido que un esperado manda ———

function figurasDe(indice: number, posicion: PosicionSaldo, hoy: string): FiguraServida[] {
  const citaLectura = { fuente: 'saldos' as const, sujeto: posicion.cuenta, detalle: `lectura del ${posicion.fechaLectura} en ${posicion.moneda}` };
  return [
    { posicion: indice, campo: 'declarado', valor: posicion.declarado, cita: citaLectura },
    { posicion: indice, campo: 'fechaLectura', valor: posicion.fechaLectura, cita: citaLectura },
    {
      posicion: indice, campo: 'diferencia', valor: posicion.diferenciaEnLectura,
      cita: { fuente: 'saldos', sujeto: posicion.cuenta, detalle: `diferencia en la lectura del ${posicion.fechaLectura}` },
    },
    {
      posicion: indice, campo: 'saldo', valor: posicion.saldo,
      cita: { fuente: 'saldos', sujeto: posicion.cuenta, detalle: `saldo anclado al ${hoy}` },
    },
  ];
}

const claveFigura = (f: FiguraServida): string => `${f.posicion}|${f.campo}`;

/** Los problemas de una fila; la lista vacía es la fila íntegra. */
export function verificarFila(fila: FilaPrecision): string[] {
  const problemas: string[] = [];

  const recomputado = recomputar(fila.entrada);
  if (JSON.stringify(recomputado) !== JSON.stringify(fila.esperado)) {
    problemas.push('el esperado no es el que el libro recomputado manda');
  }

  const mandadas = new Map<string, FiguraServida>();
  fila.esperado.saldos.forEach((posicion, indice) => {
    for (const figura of figurasDe(indice, posicion, fila.entrada.hoy)) mandadas.set(claveFigura(figura), figura);
  });
  const servidas = new Map<string, FiguraServida>();
  for (const figura of fila.servida) {
    if (servidas.has(claveFigura(figura))) {
      problemas.push(`la figura ${figura.campo} de la posición ${figura.posicion} va servida dos veces`);
    }
    servidas.set(claveFigura(figura), figura);
  }
  for (const [clave, mandada] of mandadas) {
    const servida = servidas.get(clave);
    if (!servida) {
      problemas.push(`falta la figura ${mandada.campo} de la posición ${mandada.posicion} en el universo servido`);
      continue;
    }
    if (servida.valor !== mandada.valor) {
      problemas.push(`la figura ${mandada.campo} de la posición ${mandada.posicion} va servida con otro valor`);
    }
    if (servida.cita.fuente !== mandada.cita.fuente || servida.cita.sujeto !== mandada.cita.sujeto
      || servida.cita.detalle !== mandada.cita.detalle) {
      problemas.push(`la figura ${mandada.campo} de la posición ${mandada.posicion} va servida con otra cita`);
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
