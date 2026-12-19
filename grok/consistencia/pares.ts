import { esFechaIsoValida } from './fecha.ts';
import {
  claveNormalizada,
  cuentaRecortada,
  listaIndices,
  mayorQueConHolgura,
  monedaNormalizada,
  montoEstaRoto,
  normalizarTipo,
  notaComoCadena,
  notaRecortada,
  textoObservado,
} from './normalizar.ts';
import type { Hallazgo, LineaLibro } from './tipos.ts';

type PiernaMover = {
  indice: number;
  fecha: string;
  monto: number;
  moneda: string;
  cuenta: string;
  cuentaClave: string;
  nota: string;
};

type ParIndices = { i: number; j: number };

const TIPOS_DEUDA = new Set(['deuda', 'compra a credito', 'compra credito']);
/** Base registrada de la clase 11: deuda, compra a crédito y préstamo. */
const TIPOS_REGISTRADOS_ABONO = new Set([...TIPOS_DEUDA, 'prestamo']);

function indicesOrdenados(indices: number[]): number[] {
  return indices.slice().sort((a, b) => a - b);
}

function claveFechaMoneda(fecha: string, moneda: string): string {
  return `${fecha}\0${moneda}`;
}

function escaparRegex(texto: string): string {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Contraparte nombrada en `nota` con frase direccional
 * (`a`, `hacia`, `para`, `->`, `de`, `desde`, `to`, `from`).
 */
export function contraparteEnNota(nota: unknown): string | null {
  const texto = claveNormalizada(notaComoCadena(nota));
  if (texto === '') return null;
  const m =
    /(?:^|\s)(?:->|hacia|desde|para|from|to|de|a)\s+(.+)$/.exec(texto) ??
    /(?:^|\s)->\s*(.+)$/.exec(texto);
  if (!m) return null;
  const nombre = m[1].replace(/[.,;:!?]+$/g, '').trim();
  return nombre === '' ? null : nombre;
}

function nombresCoinciden(nombrada: string, cuentaClave: string): boolean {
  if (nombrada === cuentaClave) return true;
  if (cuentaClave !== '' && nombrada.startsWith(`${cuentaClave} `)) return true;
  const primera = nombrada.split(' ')[0] ?? '';
  return primera !== '' && primera === cuentaClave;
}

/** La nota nombra esa cuenta tras un marcador direccional. */
export function notaNombraCuenta(nota: unknown, cuenta: string): boolean {
  const cuentaClave = claveNormalizada(cuenta);
  if (cuentaClave === '') return false;
  const texto = claveNormalizada(notaComoCadena(nota));
  if (texto === '') return false;
  const escaped = escaparRegex(cuentaClave);
  const re = new RegExp(
    `(?:^|\\s)(?:->|hacia|desde|para|from|to|de|a)\\s+${escaped}(?:\\s|$|[.,;:!?])`,
  );
  if (re.test(texto)) return true;
  const nombrada = contraparteEnNota(nota);
  return nombrada !== null && nombresCoinciden(nombrada, cuentaClave);
}

function nombraConflicto(pierna: PiernaMover, otra: PiernaMover): boolean {
  const nombrada = contraparteEnNota(pierna.nota);
  if (nombrada === null) return false;
  return !nombresCoinciden(nombrada, otra.cuentaClave) && !notaNombraCuenta(pierna.nota, otra.cuenta);
}

function seRefieren(a: PiernaMover, b: PiernaMover): boolean {
  if (nombraConflicto(a, b) || nombraConflicto(b, a)) return false;
  return notaNombraCuenta(a.nota, b.cuenta) || notaNombraCuenta(b.nota, a.cuenta);
}

function mismoGrupo(a: PiernaMover, b: PiernaMover): boolean {
  return a.fecha === b.fecha && a.moneda === b.moneda && a.cuentaClave !== b.cuentaClave;
}

function recolectarMovers(lineas: readonly LineaLibro[]): {
  emparejables: PiernaMover[];
  sinCuenta: number[];
} {
  const emparejables: PiernaMover[] = [];
  const sinCuenta: number[] = [];
  for (let i = 0; i < lineas.length; i++) {
    const linea = lineas[i];
    if (normalizarTipo(linea.tipo) !== 'mover') continue;
    if (!esFechaIsoValida(linea.fecha)) continue;
    if (montoEstaRoto(linea.monto)) continue;
    const cuenta = cuentaRecortada(linea.cuenta);
    if (cuenta === '') {
      sinCuenta.push(i);
      continue;
    }
    emparejables.push({
      indice: i,
      fecha: linea.fecha,
      monto: linea.monto,
      moneda: monedaNormalizada(linea.moneda),
      cuenta,
      cuentaClave: claveNormalizada(cuenta),
      nota: notaComoCadena(linea.nota),
    });
  }
  return { emparejables, sinCuenta };
}

function candidatos(
  piernas: readonly PiernaMover[],
  libres: ReadonlySet<number>,
  pred: (a: PiernaMover, b: PiernaMover) => boolean,
): ParIndices[] {
  const pares: ParIndices[] = [];
  for (let x = 0; x < piernas.length; x++) {
    const a = piernas[x];
    if (!libres.has(a.indice)) continue;
    for (let y = x + 1; y < piernas.length; y++) {
      const b = piernas[y];
      if (!libres.has(b.indice)) continue;
      if (!pred(a, b)) continue;
      pares.push({ i: a.indice, j: b.indice });
    }
  }
  pares.sort((p, q) => (p.i !== q.i ? p.i - q.i : p.j - q.j));
  return pares;
}

function emparejarGreedy(pares: readonly ParIndices[], libres: Set<number>, parejaDe: Map<number, number>): void {
  for (const par of pares) {
    if (!libres.has(par.i) || !libres.has(par.j)) continue;
    libres.delete(par.i);
    libres.delete(par.j);
    parejaDe.set(par.i, par.j);
    parejaDe.set(par.j, par.i);
  }
}

function detalleSinPareja(linea: LineaLibro, indice: number, cuenta: string): string {
  const moneda = monedaNormalizada(linea.moneda);
  const monedaTxt = moneda === '' ? textoObservado(linea.moneda) : textoObservado(moneda);
  if (cuenta === '') {
    return `La línea ${indice} es un mover del ${textoObservado(linea.fecha)} por ${linea.monto} ${monedaTxt}, sin cuenta observada, y no puede formar un par de dos cuentas.`;
  }
  return `La línea ${indice} es un mover del ${textoObservado(linea.fecha)} por ${linea.monto} ${monedaTxt} en la cuenta ${textoObservado(cuenta)}, sin pierna pareja observada.`;
}

function detalleMontosDistintos(a: PiernaMover, b: PiernaMover): string {
  const izq = a.indice < b.indice ? a : b;
  const der = a.indice < b.indice ? b : a;
  const monedaTxt = izq.moneda === '' ? '«»' : textoObservado(izq.moneda);
  return `Las líneas ${izq.indice} y ${der.indice} son piernas mover del ${textoObservado(izq.fecha)} en ${textoObservado(izq.cuenta)} por ${izq.monto} ${monedaTxt} y en ${textoObservado(der.cuenta)} por ${der.monto} ${monedaTxt}.`;
}

/**
 * Empareja piernas `mover` 1 a 1 y emite clases 9 y 10.
 * Omite fechas inválidas y montos rotos: esas filas las cubren las clases 3 y 5.
 */
export function hallazgosParesMover(lineas: readonly LineaLibro[]): Hallazgo[] {
  const { emparejables, sinCuenta } = recolectarMovers(lineas);
  const porIndice = new Map<number, PiernaMover>(emparejables.map((p) => [p.indice, p]));
  const libres = new Set<number>(emparejables.map((p) => p.indice));
  const parejaDe = new Map<number, number>();

  const pass1Nota = candidatos(emparejables, libres, (a, b) => {
    return mismoGrupo(a, b) && a.monto === b.monto && seRefieren(a, b);
  });
  emparejarGreedy(pass1Nota, libres, parejaDe);

  const pass1Resto = candidatos(emparejables, libres, (a, b) => {
    return mismoGrupo(a, b) && a.monto === b.monto;
  });
  emparejarGreedy(pass1Resto, libres, parejaDe);

  const hallazgos: Hallazgo[] = [];
  const paresDistintos: ParIndices[] = [];

  const pass2Nota = candidatos(emparejables, libres, (a, b) => {
    return mismoGrupo(a, b) && a.monto !== b.monto && seRefieren(a, b);
  });
  for (const par of pass2Nota) {
    if (!libres.has(par.i) || !libres.has(par.j)) continue;
    libres.delete(par.i);
    libres.delete(par.j);
    paresDistintos.push(par);
  }

  const grupos = new Map<string, number[]>();
  for (const indice of [...libres].sort((a, b) => a - b)) {
    const pierna = porIndice.get(indice);
    if (!pierna) continue;
    const clave = claveFechaMoneda(pierna.fecha, pierna.moneda);
    const grupo = grupos.get(clave);
    if (grupo) grupo.push(indice);
    else grupos.set(clave, [indice]);
  }

  for (const indices of grupos.values()) {
    if (indices.length !== 2) continue;
    const a = porIndice.get(indices[0]);
    const b = porIndice.get(indices[1]);
    if (!a || !b) continue;
    if (a.cuentaClave === b.cuentaClave) continue;
    if (a.monto === b.monto) continue;
    if (nombraConflicto(a, b) || nombraConflicto(b, a)) continue;
    libres.delete(a.indice);
    libres.delete(b.indice);
    paresDistintos.push({ i: a.indice, j: b.indice });
  }

  paresDistintos.sort((p, q) => (p.i !== q.i ? p.i - q.i : p.j - q.j));
  for (const par of paresDistintos) {
    const a = porIndice.get(par.i);
    const b = porIndice.get(par.j);
    if (!a || !b) continue;
    hallazgos.push({
      clase: 'piernas_con_monto_distinto',
      severidad: 'sospecha',
      lineas: [par.i, par.j],
      detalle: detalleMontosDistintos(a, b),
    });
  }

  const sinPareja = [...sinCuenta, ...libres].sort((a, b) => a - b);
  for (const indice of sinPareja) {
    const linea = lineas[indice];
    hallazgos.push({
      clase: 'mover_sin_pareja',
      severidad: 'hecho',
      lineas: [indice],
      detalle: detalleSinPareja(linea, indice, cuentaRecortada(linea.cuenta)),
    });
  }

  return hallazgos;
}

type CuboDeuda = {
  etiqueta: string;
  moneda: string;
  monedaCruda: string;
  indices: number[];
  abonado: number;
  registrado: number;
};

function claveEntidad(linea: LineaLibro): { clave: string; etiqueta: string } | null {
  const cuenta = cuentaRecortada(linea.cuenta);
  if (cuenta !== '') return { clave: `c:${claveNormalizada(cuenta)}`, etiqueta: cuenta };
  const nota = notaRecortada(linea.nota);
  if (nota !== '') return { clave: `n:${claveNormalizada(nota)}`, etiqueta: nota };
  return null;
}

function esLineaRegistradaAbono(tipo: string): boolean {
  return TIPOS_REGISTRADOS_ABONO.has(tipo);
}

/**
 * Compara abonos acumulados contra lo registrado por entidad y moneda.
 * Lo registrado suma `deuda`, `compra a credito` y `prestamo`.
 * Un pago exacto, incluido el ruido IEEE-754, no emite hallazgo.
 */
export function hallazgosAbonoQuePasa(lineas: readonly LineaLibro[]): Hallazgo[] {
  const cubos = new Map<string, CuboDeuda>();

  for (let i = 0; i < lineas.length; i++) {
    const linea = lineas[i];
    const tipo = normalizarTipo(linea.tipo);
    const esAbono = tipo === 'abono';
    const esRegistrado = esLineaRegistradaAbono(tipo);
    if (!esAbono && !esRegistrado) continue;
    if (montoEstaRoto(linea.monto)) continue;
    const entidad = claveEntidad(linea);
    if (entidad === null) continue;
    const moneda = monedaNormalizada(linea.moneda);
    const clave = `${entidad.clave}\0${moneda}`;
    const actual = cubos.get(clave);
    if (actual) {
      actual.indices.push(i);
      if (esAbono) actual.abonado += linea.monto;
      else actual.registrado += linea.monto;
    } else {
      cubos.set(clave, {
        etiqueta: entidad.etiqueta,
        moneda,
        monedaCruda: typeof linea.moneda === 'string' ? linea.moneda : '',
        indices: [i],
        abonado: esAbono ? linea.monto : 0,
        registrado: esRegistrado ? linea.monto : 0,
      });
    }
  }

  const hallazgos: Hallazgo[] = [];
  for (const cubo of cubos.values()) {
    if (!mayorQueConHolgura(cubo.abonado, cubo.registrado)) continue;
    const orden = indicesOrdenados(cubo.indices);
    const monedaTxt =
      cubo.moneda === '' ? textoObservado(cubo.monedaCruda) : textoObservado(cubo.moneda);
    hallazgos.push({
      clase: 'abono_que_pasa',
      severidad: 'hecho',
      lineas: orden,
      detalle: `En la entidad ${textoObservado(cubo.etiqueta)} y moneda ${monedaTxt}, lo abonado es ${cubo.abonado} y lo registrado es ${cubo.registrado} (líneas ${listaIndices(orden)}).`,
    });
  }
  return hallazgos;
}
