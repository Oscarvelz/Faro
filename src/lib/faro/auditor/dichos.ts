import { esFechaIsoValida } from './fecha.ts';
import {
  claveNormalizada,
  cuentaRecortada,
  monedaNormalizada,
  montoEstaRoto,
  normalizarTipo,
  notaComoCadena,
  notaRecortada,
  textoObservado,
} from './normalizar.ts';
import type { Dicho, DichoDeuda, DichoSaldo, Hallazgo, LineaLibro } from './tipos.ts';

const TIPOS_DEUDA_DEBO = new Set(['deuda', 'compra a credito', 'compra credito']);

const SIGNOS_SALDO: Readonly<Record<string, number>> = {
  ingreso: 1,
  gasto: -1,
  venta: 1,
  prestamo: -1,
  deuda: 1,
  abono: -1,
  ahorro: 1,
  'remesa enviada': -1,
  'remesa recibida': 1,
};

function indicesOrdenados(indices: number[]): number[] {
  return indices.slice().sort((a, b) => a - b);
}

/**
 * `|a - b| > 0.01` con holgura IEEE-754.
 * `100.00` frente a `100.01` no dispara; `100.011` y `100.02` sí.
 */
export function fueraDeToleranciaCentavo(a: number, b: number): boolean {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return true;
  return Math.abs(a - b) > 0.01 + 1e-9;
}

function fechaCorteDe(dicho: Dicho, hoy: string): string | null {
  if (dicho.fecha === null || dicho.fecha === undefined) return hoy;
  if (!esFechaIsoValida(dicho.fecha)) return null;
  return dicho.fecha;
}

function lineaEntraAlCorte(linea: LineaLibro, fechaCorte: string): boolean {
  if (!esFechaIsoValida(linea.fecha)) return false;
  if (linea.fecha > fechaCorte) return false;
  if (montoEstaRoto(linea.monto)) return false;
  return true;
}

function signoMover(nota: unknown): number {
  const texto = claveNormalizada(notaComoCadena(nota));
  if (texto === '') return 0;
  const salida = /(?:^|\s)(?:->|hacia|para|to|a)\s+\S/.exec(texto);
  const entrada = /(?:^|\s)(?:desde|from|de)\s+\S/.exec(texto);
  if (salida && entrada) {
    return salida.index <= entrada.index ? -1 : 1;
  }
  if (salida) return -1;
  if (entrada) return 1;
  if (/(?:^|\s)->(?:\s+\S|$)/.test(texto)) return -1;
  return 0;
}

function signoSaldo(linea: LineaLibro): number {
  const tipo = normalizarTipo(linea.tipo);
  if (tipo === 'programa') return 0;
  if (tipo === 'mover') return signoMover(linea.nota);
  return SIGNOS_SALDO[tipo] ?? 0;
}

function monedasDe(indices: readonly number[], lineas: readonly LineaLibro[]): string[] {
  const set = new Set<string>();
  for (const i of indices) {
    const moneda = monedaNormalizada(lineas[i].moneda);
    if (moneda !== '') set.add(moneda);
  }
  return [...set].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}

function hallazgoFechaDichoInvalida(dicho: Dicho, indice: number): Hallazgo {
  const etiqueta = dicho.clase === 'saldo' ? 'saldo dicho' : 'deuda dicha';
  return {
    clase: 'fecha_invalida',
    severidad: 'hecho',
    lineas: [],
    detalle: `El ${etiqueta} ${indice} tiene fecha ${textoObservado(dicho.fecha)}, que no es una fecha ISO válida (YYYY-MM-DD).`,
  };
}

function detalleSaldoDesconocido(
  dicho: DichoSaldo,
  fechaCorte: string,
  monedaDicha: string,
): string {
  const monedaTxt = monedaDicha === '' ? textoObservado(dicho.moneda) : textoObservado(monedaDicha);
  return `El saldo dicho de la cuenta ${textoObservado(dicho.nombre)} al ${textoObservado(fechaCorte)} es ${dicho.cantidad} ${monedaTxt}; el libro no tiene movimientos registrados para esa cuenta a esa fecha y computa 0 ${monedaTxt}.`;
}

function detalleSaldoMoneda(
  dicho: DichoSaldo,
  fechaCorte: string,
  monedaDicha: string,
  monedasLibro: readonly string[],
  indices: readonly number[],
): string {
  const monedaTxt = monedaDicha === '' ? textoObservado(dicho.moneda) : textoObservado(monedaDicha);
  return `El saldo dicho de la cuenta ${textoObservado(dicho.nombre)} al ${textoObservado(fechaCorte)} es ${dicho.cantidad} ${monedaTxt}; los movimientos del libro para esa cuenta a esa fecha están en ${monedasLibro.join(', ')} (líneas ${indices.join(', ')}).`;
}

function detalleSaldoDistinto(
  dicho: DichoSaldo,
  fechaCorte: string,
  monedaDicha: string,
  computado: number,
  indices: readonly number[],
): string {
  const monedaTxt = monedaDicha === '' ? textoObservado(dicho.moneda) : textoObservado(monedaDicha);
  return `El saldo dicho de la cuenta ${textoObservado(dicho.nombre)} al ${textoObservado(fechaCorte)} es ${dicho.cantidad} ${monedaTxt}; el libro computa ${computado} ${monedaTxt} para esa cuenta a esa fecha (líneas ${indices.join(', ')}).`;
}

function etiquetaDireccion(direccion: DichoDeuda['direccion']): string {
  return direccion === 'me_deben' ? 'me deben' : 'debo';
}

function detalleDeudaDesconocida(
  dicho: DichoDeuda,
  fechaCorte: string,
  monedaDicha: string,
): string {
  const monedaTxt = monedaDicha === '' ? textoObservado(dicho.moneda) : textoObservado(monedaDicha);
  return `La deuda dicha (${etiquetaDireccion(dicho.direccion)}) de ${textoObservado(dicho.nombre)} al ${textoObservado(fechaCorte)} es ${dicho.cantidad} ${monedaTxt}; el libro no tiene deuda registrada para ese sujeto en esa dirección a esa fecha y computa 0 ${monedaTxt}.`;
}

function detalleDeudaMoneda(
  dicho: DichoDeuda,
  fechaCorte: string,
  monedaDicha: string,
  monedasLibro: readonly string[],
  indices: readonly number[],
): string {
  const monedaTxt = monedaDicha === '' ? textoObservado(dicho.moneda) : textoObservado(monedaDicha);
  return `La deuda dicha (${etiquetaDireccion(dicho.direccion)}) de ${textoObservado(dicho.nombre)} al ${textoObservado(fechaCorte)} es ${dicho.cantidad} ${monedaTxt}; lo registrado en el libro para ese sujeto en esa dirección a esa fecha está en ${monedasLibro.join(', ')} (líneas ${indices.join(', ')}).`;
}

function detalleDeudaDistinta(
  dicho: DichoDeuda,
  fechaCorte: string,
  monedaDicha: string,
  computado: number,
  indices: readonly number[],
): string {
  const monedaTxt = monedaDicha === '' ? textoObservado(dicho.moneda) : textoObservado(monedaDicha);
  return `La deuda dicha (${etiquetaDireccion(dicho.direccion)}) de ${textoObservado(dicho.nombre)} al ${textoObservado(fechaCorte)} es ${dicho.cantidad} ${monedaTxt}; el libro computa ${computado} ${monedaTxt} para ese sujeto en esa dirección a esa fecha (líneas ${indices.join(', ')}).`;
}

function recolectarLineasCuenta(
  lineas: readonly LineaLibro[],
  nombre: string,
  fechaCorte: string,
): number[] {
  const clave = claveNormalizada(nombre);
  if (clave === '') return [];
  const indices: number[] = [];
  for (let i = 0; i < lineas.length; i++) {
    const linea = lineas[i];
    if (normalizarTipo(linea.tipo) === 'programa') continue;
    if (!lineaEntraAlCorte(linea, fechaCorte)) continue;
    if (claveNormalizada(cuentaRecortada(linea.cuenta)) !== clave) continue;
    indices.push(i);
  }
  return indices;
}

function claveSujetoLinea(linea: LineaLibro): string {
  const cuenta = cuentaRecortada(linea.cuenta);
  if (cuenta !== '') return claveNormalizada(cuenta);
  return claveNormalizada(notaRecortada(linea.nota));
}

function sujetoTienePrincipal(
  lineas: readonly LineaLibro[],
  sujeto: string,
  fechaCorte: string,
  direccion: 'debo' | 'me_deben',
): boolean {
  for (let i = 0; i < lineas.length; i++) {
    const linea = lineas[i];
    if (!lineaEntraAlCorte(linea, fechaCorte)) continue;
    if (claveSujetoLinea(linea) !== sujeto) continue;
    const tipo = normalizarTipo(linea.tipo);
    if (direccion === 'debo' && TIPOS_DEUDA_DEBO.has(tipo)) return true;
    if (direccion === 'me_deben' && tipo === 'prestamo') return true;
  }
  return false;
}

function recolectarLineasDeuda(
  lineas: readonly LineaLibro[],
  dicho: DichoDeuda,
  fechaCorte: string,
): { principales: number[]; abonos: number[]; todas: number[] } {
  const sujeto = claveNormalizada(dicho.nombre);
  const principales: number[] = [];
  const abonos: number[] = [];
  if (sujeto === '') return { principales, abonos, todas: [] };

  const hayDebo = sujetoTienePrincipal(lineas, sujeto, fechaCorte, 'debo');
  const hayMeDeben = sujetoTienePrincipal(lineas, sujeto, fechaCorte, 'me_deben');

  for (let i = 0; i < lineas.length; i++) {
    const linea = lineas[i];
    if (!lineaEntraAlCorte(linea, fechaCorte)) continue;
    if (claveSujetoLinea(linea) !== sujeto) continue;
    const tipo = normalizarTipo(linea.tipo);
    if (dicho.direccion === 'debo' && TIPOS_DEUDA_DEBO.has(tipo)) {
      principales.push(i);
      continue;
    }
    if (dicho.direccion === 'me_deben' && tipo === 'prestamo') {
      principales.push(i);
      continue;
    }
    if (tipo !== 'abono') continue;
    if (dicho.direccion === 'debo' && hayDebo) abonos.push(i);
    else if (dicho.direccion === 'me_deben' && hayMeDeben && !hayDebo) abonos.push(i);
  }

  return { principales, abonos, todas: indicesOrdenados([...principales, ...abonos]) };
}

function hallazgoSaldo(
  lineas: readonly LineaLibro[],
  dicho: DichoSaldo,
  hoy: string,
  indiceDicho: number,
): Hallazgo | null {
  const fechaCorte = fechaCorteDe(dicho, hoy);
  if (fechaCorte === null) return hallazgoFechaDichoInvalida(dicho, indiceDicho);

  const monedaDicha = monedaNormalizada(dicho.moneda);
  const indices = recolectarLineasCuenta(lineas, dicho.nombre, fechaCorte);

  if (indices.length === 0) {
    return {
      clase: 'saldo_dicho_contra_libro',
      severidad: 'sospecha',
      lineas: [],
      detalle: detalleSaldoDesconocido(dicho, fechaCorte, monedaDicha),
    };
  }

  const mismaMoneda = indices.filter((i) => monedaNormalizada(lineas[i].moneda) === monedaDicha);
  if (mismaMoneda.length === 0) {
    const orden = indicesOrdenados(indices);
    return {
      clase: 'saldo_dicho_contra_libro',
      severidad: 'sospecha',
      lineas: orden,
      detalle: detalleSaldoMoneda(dicho, fechaCorte, monedaDicha, monedasDe(orden, lineas), orden),
    };
  }

  let computado = 0;
  for (const i of mismaMoneda) {
    computado += signoSaldo(lineas[i]) * lineas[i].monto;
  }
  if (!fueraDeToleranciaCentavo(dicho.cantidad, computado)) return null;

  const orden = indicesOrdenados(mismaMoneda);
  return {
    clase: 'saldo_dicho_contra_libro',
    severidad: 'sospecha',
    lineas: orden,
    detalle: detalleSaldoDistinto(dicho, fechaCorte, monedaDicha, computado, orden),
  };
}

function hallazgoDeuda(
  lineas: readonly LineaLibro[],
  dicho: DichoDeuda,
  hoy: string,
  indiceDicho: number,
): Hallazgo | null {
  const fechaCorte = fechaCorteDe(dicho, hoy);
  if (fechaCorte === null) return hallazgoFechaDichoInvalida(dicho, indiceDicho);

  const monedaDicha = monedaNormalizada(dicho.moneda);
  const cubo = recolectarLineasDeuda(lineas, dicho, fechaCorte);

  if (cubo.todas.length === 0) {
    if (!(dicho.cantidad > 0.01 + 1e-9)) return null;
    return {
      clase: 'deuda_dicha_contra_libro',
      severidad: 'sospecha',
      lineas: [],
      detalle: detalleDeudaDesconocida(dicho, fechaCorte, monedaDicha),
    };
  }

  const mismaMoneda = cubo.todas.filter((i) => monedaNormalizada(lineas[i].moneda) === monedaDicha);
  if (mismaMoneda.length === 0) {
    return {
      clase: 'deuda_dicha_contra_libro',
      severidad: 'sospecha',
      lineas: cubo.todas,
      detalle: detalleDeudaMoneda(dicho, fechaCorte, monedaDicha, monedasDe(cubo.todas, lineas), cubo.todas),
    };
  }

  const principales = cubo.principales.filter(
    (i) => monedaNormalizada(lineas[i].moneda) === monedaDicha,
  );
  const abonos = cubo.abonos.filter((i) => monedaNormalizada(lineas[i].moneda) === monedaDicha);

  if (principales.length === 0 && abonos.length === 0) {
    if (!(dicho.cantidad > 0.01 + 1e-9)) return null;
    return {
      clase: 'deuda_dicha_contra_libro',
      severidad: 'sospecha',
      lineas: [],
      detalle: detalleDeudaDesconocida(dicho, fechaCorte, monedaDicha),
    };
  }

  let principal = 0;
  for (const i of principales) principal += lineas[i].monto;
  let abonado = 0;
  for (const i of abonos) abonado += lineas[i].monto;
  const computado = principal - abonado;

  if (!fueraDeToleranciaCentavo(dicho.cantidad, computado)) return null;

  const orden = indicesOrdenados([...principales, ...abonos]);
  return {
    clase: 'deuda_dicha_contra_libro',
    severidad: 'sospecha',
    lineas: orden,
    detalle: detalleDeudaDistinta(dicho, fechaCorte, monedaDicha, computado, orden),
  };
}

/**
 * Clases 13 y 14: concilia saldos y deudas dichos contra el libro.
 * No muta `lineas` ni `dichos`. Sin dichos, devuelve `[]`.
 */
export function hallazgosDichos(
  lineas: readonly LineaLibro[],
  dichos: readonly Dicho[] | undefined,
  hoy: string,
): Hallazgo[] {
  if (!dichos || dichos.length === 0) return [];
  const hallazgos: Hallazgo[] = [];
  for (let i = 0; i < dichos.length; i++) {
    const dicho = dichos[i];
    if (!dicho || typeof dicho !== 'object') continue;
    if (dicho.clase === 'saldo') {
      const hallazgo = hallazgoSaldo(lineas, dicho, hoy, i);
      if (hallazgo) hallazgos.push(hallazgo);
    } else if (dicho.clase === 'deuda') {
      const hallazgo = hallazgoDeuda(lineas, dicho, hoy, i);
      if (hallazgo) hallazgos.push(hallazgo);
    }
  }
  return hallazgos;
}
