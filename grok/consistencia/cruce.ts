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
import type { Hallazgo, LineaLibro } from './tipos.ts';

const TIPOS_DEUDA = new Set(['deuda', 'compra a credito', 'compra credito']);
/** Base registrada de la clase 16: la misma de la clase 11 tras su toque. */
const TIPOS_REGISTRADOS = new Set([...TIPOS_DEUDA, 'prestamo']);

const ISO_MONEDAS = new Set([
  'USD',
  'NIO',
  'EUR',
  'MXN',
  'COP',
  'CRC',
  'GBP',
  'CAD',
  'ARS',
  'CLP',
  'PEN',
  'GTQ',
  'HNL',
  'DOP',
  'UYU',
  'BRL',
  'JPY',
  'CHF',
]);

/** Nombres inequívocos de una palabra. `peso` solo queda fuera: es ambiguo. */
const NOMBRE_MONEDA: Readonly<Record<string, string>> = {
  dolar: 'USD',
  dolares: 'USD',
  dollar: 'USD',
  dollars: 'USD',
  cordoba: 'NIO',
  cordobas: 'NIO',
  euro: 'EUR',
  euros: 'EUR',
  colon: 'CRC',
  colones: 'CRC',
  libra: 'GBP',
  libras: 'GBP',
  pound: 'GBP',
  pounds: 'GBP',
  sol: 'PEN',
  soles: 'PEN',
  quetzal: 'GTQ',
  quetzales: 'GTQ',
  lempira: 'HNL',
  lempiras: 'HNL',
  real: 'BRL',
  reales: 'BRL',
  yen: 'JPY',
  yenes: 'JPY',
  franco: 'CHF',
  francos: 'CHF',
};

/** Nombres de dos palabras, para no leer `dolar canadiense` como `USD`. */
const NOMBRE_MONEDA_DOS: Readonly<Record<string, string>> = {
  'peso mexicano': 'MXN',
  'pesos mexicanos': 'MXN',
  'peso colombiano': 'COP',
  'pesos colombianos': 'COP',
  'dolar canadiense': 'CAD',
  'dolares canadienses': 'CAD',
  'canadian dollar': 'CAD',
  'canadian dollars': 'CAD',
  'peso argentino': 'ARS',
  'pesos argentinos': 'ARS',
  'peso chileno': 'CLP',
  'pesos chilenos': 'CLP',
  'peso dominicano': 'DOP',
  'pesos dominicanos': 'DOP',
  'peso uruguayo': 'UYU',
  'pesos uruguayos': 'UYU',
  'libra esterlina': 'GBP',
  'libras esterlinas': 'GBP',
  'franco suizo': 'CHF',
  'francos suizos': 'CHF',
};

type CuboMoneda = {
  indices: number[];
  total: number;
};

type EntidadCruce = {
  clave: string;
  etiqueta: string;
  deudas: Map<string, CuboMoneda>;
  abonos: Map<string, CuboMoneda>;
};

function indicesOrdenados(indices: number[]): number[] {
  return indices.slice().sort((a, b) => a - b);
}

function claveEntidad(linea: LineaLibro): { clave: string; etiqueta: string } | null {
  const cuenta = cuentaRecortada(linea.cuenta);
  if (cuenta !== '') return { clave: `c:${claveNormalizada(cuenta)}`, etiqueta: cuenta };
  const nota = notaRecortada(linea.nota);
  if (nota !== '') return { clave: `n:${claveNormalizada(nota)}`, etiqueta: nota };
  return null;
}

function nombreEntidad(clave: string): string {
  return clave.startsWith('c:') || clave.startsWith('n:') ? clave.slice(2) : clave;
}

function textoPalabras(valor: unknown): string {
  return claveNormalizada(valor)
    .replace(/\p{P}/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function contieneSecuenciaPalabras(texto: string, entidad: string): boolean {
  if (texto === '' || entidad === '') return false;
  return ` ${texto} `.includes(` ${entidad} `);
}

function agregarCubo(mapa: Map<string, CuboMoneda>, moneda: string, indice: number, monto: number): void {
  const actual = mapa.get(moneda);
  if (actual) {
    actual.indices.push(indice);
    actual.total += monto;
  } else {
    mapa.set(moneda, { indices: [indice], total: monto });
  }
}

function monedaDeToken(token: string): string | null {
  if (token === '') return null;
  const iso = token.toUpperCase();
  if (ISO_MONEDAS.has(iso)) return iso;
  return NOMBRE_MONEDA[token] ?? null;
}

function monedasEnTexto(valor: unknown): Set<string> {
  const palabras = textoPalabras(valor).split(' ').filter((p) => p !== '');
  const halladas = new Set<string>();
  const usadas = new Set<number>();
  for (let i = 0; i < palabras.length - 1; i++) {
    const par = `${palabras[i]} ${palabras[i + 1]}`;
    const moneda = NOMBRE_MONEDA_DOS[par];
    if (!moneda) continue;
    halladas.add(moneda);
    usadas.add(i);
    usadas.add(i + 1);
  }
  for (let i = 0; i < palabras.length; i++) {
    if (usadas.has(i)) continue;
    const moneda = monedaDeToken(palabras[i]);
    if (moneda) halladas.add(moneda);
  }
  return halladas;
}

function monedasEnCampoMoneda(moneda: unknown): Set<string> {
  const cruda = typeof moneda === 'string' ? moneda : '';
  const halladas = monedasEnTexto(cruda);
  const unica = monedaNormalizada(cruda);
  if (ISO_MONEDAS.has(unica)) halladas.add(unica);
  const nombre = NOMBRE_MONEDA[claveNormalizada(cruda)];
  if (nombre) halladas.add(nombre);
  const partida = cruda
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toUpperCase()
    .split(/(?:->|→|\/|,|\||\s+|-)+/)
    .map((p) => p.trim())
    .filter((p) => p !== '');
  for (const parte of partida) {
    if (ISO_MONEDAS.has(parte)) halladas.add(parte);
    const porNombre = NOMBRE_MONEDA[parte.toLowerCase()];
    if (porNombre) halladas.add(porNombre);
  }
  return halladas;
}

function fechaCambioAceptable(fecha: unknown): boolean {
  if (fecha === undefined || fecha === null || fecha === '') return true;
  return esFechaIsoValida(fecha);
}

function cambioCubreEntidad(linea: LineaLibro, nombre: string): boolean {
  if (nombre === '') return false;
  if (claveNormalizada(cuentaRecortada(linea.cuenta)) === nombre) return true;
  return contieneSecuenciaPalabras(textoPalabras(notaComoCadena(linea.nota)), nombre);
}

function cambioNombraPar(linea: LineaLibro, monedaA: string, monedaB: string): boolean {
  const halladas = monedasEnCampoMoneda(linea.moneda);
  for (const moneda of monedasEnTexto(notaComoCadena(linea.nota))) halladas.add(moneda);
  return halladas.has(monedaA) && halladas.has(monedaB);
}

function hayCambioParaPar(
  lineas: readonly LineaLibro[],
  nombre: string,
  monedaA: string,
  monedaB: string,
): boolean {
  for (let i = 0; i < lineas.length; i++) {
    const linea = lineas[i];
    if (normalizarTipo(linea.tipo) !== 'cambio') continue;
    if (montoEstaRoto(linea.monto)) continue;
    if (!fechaCambioAceptable(linea.fecha)) continue;
    if (!cambioCubreEntidad(linea, nombre)) continue;
    if (!cambioNombraPar(linea, monedaA, monedaB)) continue;
    return true;
  }
  return false;
}

function detalleCruce(
  etiqueta: string,
  monedaA: string,
  totalA: number,
  monedaB: string,
  totalB: number,
): string {
  return `Entidad ${textoObservado(etiqueta)}: deuda o préstamo registrado por ${totalA} ${monedaA} y abono por ${totalB} ${monedaB} sin línea de cambio que cubra el par ${monedaA}/${monedaB}.`;
}

/**
 * Clase 16: abono en una moneda B sin deuda registrada en B, con deuda o
 * préstamo en otra moneda A, y sin línea de cambio que cubra el par {A, B}.
 * No convierte montos ni sugiere una tasa. No muta `lineas`.
 */
export function hallazgosAbonoEnOtraMonedaSinCambio(lineas: readonly LineaLibro[]): Hallazgo[] {
  const entidades = new Map<string, EntidadCruce>();

  for (let i = 0; i < lineas.length; i++) {
    const linea = lineas[i];
    const tipo = normalizarTipo(linea.tipo);
    const esAbono = tipo === 'abono';
    const esRegistrado = TIPOS_REGISTRADOS.has(tipo);
    if (!esAbono && !esRegistrado) continue;
    if (montoEstaRoto(linea.monto)) continue;
    const moneda = monedaNormalizada(linea.moneda);
    if (moneda === '') continue;
    const entidad = claveEntidad(linea);
    if (entidad === null) continue;
    const actual = entidades.get(entidad.clave);
    const cubo = actual ?? {
      clave: entidad.clave,
      etiqueta: entidad.etiqueta,
      deudas: new Map<string, CuboMoneda>(),
      abonos: new Map<string, CuboMoneda>(),
    };
    if (!actual) entidades.set(entidad.clave, cubo);
    if (esAbono) agregarCubo(cubo.abonos, moneda, i, linea.monto);
    else agregarCubo(cubo.deudas, moneda, i, linea.monto);
  }

  const hallazgos: Hallazgo[] = [];
  for (const cubo of entidades.values()) {
    const nombre = nombreEntidad(cubo.clave);
    const monedasAbono = [...cubo.abonos.keys()].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    const monedasDeuda = [...cubo.deudas.keys()].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    for (const monedaB of monedasAbono) {
      if (cubo.deudas.has(monedaB)) continue;
      const abono = cubo.abonos.get(monedaB);
      if (!abono) continue;
      for (const monedaA of monedasDeuda) {
        if (monedaA === monedaB) continue;
        const deuda = cubo.deudas.get(monedaA);
        if (!deuda) continue;
        if (hayCambioParaPar(lineas, nombre, monedaA, monedaB)) continue;
        const orden = indicesOrdenados([...deuda.indices, ...abono.indices]);
        hallazgos.push({
          clase: 'abono_en_otra_moneda_sin_cambio',
          severidad: 'sospecha',
          lineas: orden,
          detalle: detalleCruce(cubo.etiqueta, monedaA, deuda.total, monedaB, abono.total),
        });
      }
    }
  }
  return hallazgos;
}
