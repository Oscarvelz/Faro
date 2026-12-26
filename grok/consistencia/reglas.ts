import { esFechaIsoValida, fechaIsoPosterior } from './fecha.ts';
import {
  claveNotaCruda,
  cuentaParaDuplicado,
  cuentaRecortada,
  listaIndices,
  monedaNormalizada,
  montoEsFinito,
  montoEstaRoto,
  normalizarNotaCercana,
  normalizarTipo,
  notaRecortada,
  textoObservado,
} from './normalizar.ts';
import type { Hallazgo, LineaLibro } from './tipos.ts';
import { TIPOS_MOVIMIENTO } from './tipos.ts';

const MOVIMIENTOS = new Set(TIPOS_MOVIMIENTO);

function indicesOrdenados(indices: number[]): number[] {
  return indices.slice().sort((a, b) => a - b);
}

function agrupar(
  lineas: readonly LineaLibro[],
  claveDe: (linea: LineaLibro, indice: number) => string | null,
): Map<string, number[]> {
  const grupos = new Map<string, number[]>();
  for (let i = 0; i < lineas.length; i++) {
    const clave = claveDe(lineas[i], i);
    if (clave === null) continue;
    const grupo = grupos.get(clave);
    if (grupo) grupo.push(i);
    else grupos.set(clave, [i]);
  }
  return grupos;
}

function claveCamposDuplicado(linea: LineaLibro): string | null {
  if (!montoEsFinito(linea.monto)) return null;
  return JSON.stringify([
    linea.fecha,
    linea.tipo,
    linea.monto,
    linea.moneda,
    cuentaParaDuplicado(linea.cuenta),
  ]);
}

export function hallazgosDuplicadaExacta(lineas: readonly LineaLibro[]): Hallazgo[] {
  const grupos = agrupar(lineas, (linea) => {
    const base = claveCamposDuplicado(linea);
    if (base === null) return null;
    return `${base}\0${claveNotaCruda(linea.nota)}`;
  });

  const hallazgos: Hallazgo[] = [];
  for (const indices of grupos.values()) {
    if (indices.length < 2) continue;
    const orden = indicesOrdenados(indices);
    hallazgos.push({
      clase: 'duplicada_exacta',
      severidad: 'hecho',
      lineas: orden,
      detalle: `${orden.length} líneas idénticas en fecha, tipo, monto, moneda, cuenta y nota (índices ${listaIndices(orden)}).`,
    });
  }
  return hallazgos;
}

export function hallazgosDuplicadaCercana(lineas: readonly LineaLibro[]): Hallazgo[] {
  const grupos = agrupar(lineas, (linea) => {
    const base = claveCamposDuplicado(linea);
    if (base === null) return null;
    return `${base}\0${normalizarNotaCercana(linea.nota)}`;
  });

  const hallazgos: Hallazgo[] = [];
  for (const indices of grupos.values()) {
    if (indices.length < 2) continue;
    const crudas = new Set(indices.map((i) => claveNotaCruda(lineas[i].nota)));
    if (crudas.size < 2) continue;
    const orden = indicesOrdenados(indices);
    hallazgos.push({
      clase: 'duplicada_cercana',
      severidad: 'sospecha',
      lineas: orden,
      detalle: `${orden.length} líneas coinciden en fecha, tipo, monto, moneda y cuenta; las notas coinciden al ignorar mayúsculas, acentos, espacios y puntuación, y no son idénticas en texto crudo (índices ${listaIndices(orden)}).`,
    });
  }
  return hallazgos;
}

export function hallazgosFechaInvalida(lineas: readonly LineaLibro[]): Hallazgo[] {
  const hallazgos: Hallazgo[] = [];
  for (let i = 0; i < lineas.length; i++) {
    const fecha = lineas[i].fecha;
    if (esFechaIsoValida(fecha)) continue;
    hallazgos.push({
      clase: 'fecha_invalida',
      severidad: 'hecho',
      lineas: [i],
      detalle: `La línea ${i} tiene fecha ${textoObservado(fecha)}, que no es una fecha ISO válida (YYYY-MM-DD).`,
    });
  }
  return hallazgos;
}

export function hallazgosFechaFutura(lineas: readonly LineaLibro[], hoy: string): Hallazgo[] {
  const hallazgos: Hallazgo[] = [];
  for (let i = 0; i < lineas.length; i++) {
    const linea = lineas[i];
    if (!esFechaIsoValida(linea.fecha)) continue;
    if (!fechaIsoPosterior(linea.fecha, hoy)) continue;
    const tipo = normalizarTipo(linea.tipo);
    if (!MOVIMIENTOS.has(tipo)) continue;
    hallazgos.push({
      clase: 'fecha_futura',
      severidad: 'hecho',
      lineas: [i],
      detalle: `La línea ${i} tiene fecha ${textoObservado(linea.fecha)}, posterior a hoy ${textoObservado(hoy)}, y tipo de movimiento ${textoObservado(linea.tipo)}.`,
    });
  }
  return hallazgos;
}

export function hallazgosMontoRoto(lineas: readonly LineaLibro[]): Hallazgo[] {
  const hallazgos: Hallazgo[] = [];
  for (let i = 0; i < lineas.length; i++) {
    const monto = lineas[i].monto as unknown;
    if (!montoEstaRoto(monto)) continue;
    hallazgos.push({
      clase: 'monto_roto',
      severidad: 'hecho',
      lineas: [i],
      detalle: `La línea ${i} tiene monto ${textoObservado(monto)}, que no es un número finito mayor que 0.`,
    });
  }
  return hallazgos;
}

export function hallazgosRemesaSinDireccion(lineas: readonly LineaLibro[]): Hallazgo[] {
  const hallazgos: Hallazgo[] = [];
  for (let i = 0; i < lineas.length; i++) {
    if (normalizarTipo(lineas[i].tipo) !== 'remesa') continue;
    hallazgos.push({
      clase: 'remesa_sin_direccion',
      severidad: 'hecho',
      lineas: [i],
      detalle: `La línea ${i} tiene tipo ${textoObservado(lineas[i].tipo)}, sin dirección enviada o recibida.`,
    });
  }
  return hallazgos;
}

export function hallazgosCuentaEnDosMonedas(lineas: readonly LineaLibro[]): Hallazgo[] {
  type Acumulado = { indices: number[]; monedas: Set<string> };
  const porCuenta = new Map<string, Acumulado>();

  for (let i = 0; i < lineas.length; i++) {
    const cuenta = cuentaRecortada(lineas[i].cuenta);
    if (cuenta === '') continue;
    const moneda = monedaNormalizada(lineas[i].moneda);
    if (moneda === '') continue;
    const actual = porCuenta.get(cuenta);
    if (actual) {
      actual.indices.push(i);
      actual.monedas.add(moneda);
    } else {
      porCuenta.set(cuenta, { indices: [i], monedas: new Set([moneda]) });
    }
  }

  const hallazgos: Hallazgo[] = [];
  for (const [cuenta, datos] of porCuenta) {
    if (datos.monedas.size < 2) continue;
    const orden = indicesOrdenados(datos.indices);
    const monedas = [...datos.monedas].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    hallazgos.push({
      clase: 'cuenta_en_dos_monedas',
      severidad: 'sospecha',
      lineas: orden,
      detalle: `La cuenta ${textoObservado(cuenta)} aparece con las monedas ${monedas.join(', ')} en las líneas ${listaIndices(orden)}.`,
    });
  }
  return hallazgos;
}

export function hallazgosPrestamoSinNombre(lineas: readonly LineaLibro[]): Hallazgo[] {
  const hallazgos: Hallazgo[] = [];
  for (let i = 0; i < lineas.length; i++) {
    const tipo = normalizarTipo(lineas[i].tipo);
    if (tipo !== 'prestamo' && tipo !== 'deuda') continue;
    if (cuentaRecortada(lineas[i].cuenta) !== '') continue;
    if (notaRecortada(lineas[i].nota) !== '') continue;
    hallazgos.push({
      clase: 'prestamo_sin_nombre',
      severidad: 'hecho',
      lineas: [i],
      detalle: `La línea ${i} tiene tipo ${textoObservado(lineas[i].tipo)} y cuenta y nota vacías.`,
    });
  }
  return hallazgos;
}
