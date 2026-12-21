import type { CasoBanco, Falta, Linea, Opciones, ResultadoCorte, Tarjeta } from './tipos.ts';

/**
 * La cuenta de referencia del banco: recomputa cada caso desde la
 * especificacion, sin leer el esperado, para comprobar que las cifras
 * fijadas a mano en banco.ts son las que la especificacion manda.
 * No es el modulo: su unico oficio es que el banco no se contradiga a
 * si mismo. El modulo vive en corte.ts.
 */

function codigoMoneda(moneda: string): string {
  return String(moneda ?? '').trim().toUpperCase();
}

function normalizarTexto(texto: string): string {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}

function normalizarTipo(tipo: string): string {
  return normalizarTexto(tipo).replace(/[\s-]+/g, '_').replace(/^_+|_+$/g, '');
}

/** La identidad de una tarjeta (y de una cuenta) en la casa: la forma normalizada de la cerca 13 de los bancos v1.2. */
function identidad(nombre: string | undefined): string {
  return normalizarTexto(String(nombre ?? '').trim().replace(/\s+/g, ' '));
}

function redondear2(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

function esFechaReal(fecha: string): boolean {
  const anio = Number(fecha.slice(0, 4));
  const mes = Number(fecha.slice(5, 7));
  const dia = Number(fecha.slice(8, 10));
  if (mes < 1 || mes > 12 || dia < 1) return false;
  const bisiesto = (anio % 4 === 0 && anio % 100 !== 0) || anio % 400 === 0;
  const dias = [31, bisiesto ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return dia <= dias[mes - 1];
}

const FORMA_FECHA = /^\d{4}-\d{2}-\d{2}$/;
const SUMAN = new Set(['compra_credito', 'compra_a_credito', 'deuda']);
const RESTAN = new Set(['abono']);

interface Declarada {
  nombre: string;
  corte: number;
  moneda: string;
}

interface Movimiento {
  nombre: string;
  moneda: string | null;
  saldo: number;
  lineas: number;
}

export function calcularCorte(libro: readonly Linea[], opciones: Opciones): ResultadoCorte {
  const faltas: Falta[] = [];

  // Primera pasada: las declaraciones de tarjeta.
  const declaradas = new Map<string, Declarada>();
  const ordenDeclaracion: string[] = [];
  const declaradaInvalida = new Set<string>();
  libro.forEach((linea, indice) => {
    if (normalizarTipo(linea.tipo) !== 'tarjeta') return;
    const nombre = String(linea.cuenta ?? '').trim();
    if (nombre === '') {
      faltas.push({ dato: 'cuenta', linea: indice, detalle: `La declaracion de la linea ${indice} no nombra su tarjeta; no entro.` });
      return;
    }
    const clave = identidad(nombre);
    if (declaradas.has(clave) || declaradaInvalida.has(clave)) {
      faltas.push({ dato: 'tarjeta_duplicada', linea: indice, detalle: `La tarjeta ${nombre} ya estaba declarada; vale la primera y esta no entro.` });
      return;
    }
    const corte = linea.corte;
    if (typeof corte !== 'number' || !Number.isFinite(corte) || !Number.isInteger(corte) || corte < 1 || corte > 31) {
      faltas.push({ dato: 'corte', linea: indice, detalle: `La declaracion de la tarjeta ${nombre} no trae un dia de corte valido, de 1 a 31; la tarjeta no entro.` });
      declaradaInvalida.add(clave);
      return;
    }
    declaradas.set(clave, { nombre, corte, moneda: codigoMoneda(linea.moneda) });
    ordenDeclaracion.push(clave);
  });

  // Segunda pasada: los movimientos de deuda.
  const movimientos = new Map<string, Movimiento>();
  libro.forEach((linea, indice) => {
    const tipo = normalizarTipo(linea.tipo);
    const esCompraUAbono = tipo === 'compra_credito' || tipo === 'compra_a_credito' || tipo === 'abono';
    const esDeuda = tipo === 'deuda';
    if (!esCompraUAbono && !esDeuda) return;
    const clave = identidad(linea.cuenta);
    if (esDeuda && !declaradas.has(clave)) return; // La deuda suelta no es de tarjeta: cerca 3.
    const nombre = String(linea.cuenta ?? '').trim();
    if (nombre === '') {
      faltas.push({ dato: 'cuenta', linea: indice, detalle: `El movimiento de la linea ${indice} no nombra su tarjeta; no entro.` });
      return;
    }
    const fecha = String(linea.fecha ?? '').slice(0, 10);
    if (FORMA_FECHA.test(fecha) && !esFechaReal(fecha)) {
      faltas.push({ dato: 'fecha', linea: indice, detalle: `La fecha ${fecha} de la linea ${indice} no es una fecha real del calendario; la linea no entro.` });
      return;
    }
    if (!FORMA_FECHA.test(fecha) || fecha > opciones.hoy) return;
    if (typeof linea.monto !== 'number' || !Number.isFinite(linea.monto)) {
      faltas.push({ dato: 'monto', linea: indice, detalle: `El monto de la linea ${indice} no es un numero finito; la linea no entro.` });
      return;
    }
    let mov = movimientos.get(clave);
    if (!mov) {
      mov = { nombre, moneda: declaradas.get(clave)?.moneda ?? null, saldo: 0, lineas: 0 };
      movimientos.set(clave, mov);
    }
    const monedaDestino = mov.moneda ?? codigoMoneda(linea.moneda);
    let valor: number;
    if (codigoMoneda(linea.moneda) === monedaDestino) {
      valor = Math.abs(linea.monto);
    } else {
      const tasa = (linea.tasas ?? []).find(
        (t) => codigoMoneda(t.de) === codigoMoneda(linea.moneda) && codigoMoneda(t.a) === monedaDestino
          && Number.isFinite(t.tasa) && t.tasa > 0,
      );
      if (!tasa) {
        faltas.push({ dato: 'tasa', linea: indice, detalle: `Falta la tasa de ${codigoMoneda(linea.moneda)} a ${monedaDestino} para la linea ${indice}; no entro.` });
        return;
      }
      valor = Math.abs(linea.monto) * tasa.tasa;
    }
    if (mov.moneda === null) mov.moneda = monedaDestino;
    mov.saldo += SUMAN.has(tipo) ? valor : -valor;
    mov.lineas++;
  });

  // La salida: las tarjetas declaradas, y el corte que falta donde hay deuda sin declaracion.
  const tarjetas: Tarjeta[] = [];
  for (const clave of ordenDeclaracion) {
    const d = declaradas.get(clave)!;
    const mov = movimientos.get(clave);
    tarjetas.push({ nombre: d.nombre, saldo: redondear2(mov?.saldo ?? 0), corte: d.corte, moneda: d.moneda });
  }
  for (const [clave, mov] of movimientos) {
    if (declaradas.has(clave) || declaradaInvalida.has(clave)) continue;
    if (mov.lineas === 0) continue;
    faltas.push({ dato: 'corte', cuenta: mov.nombre, detalle: `La tarjeta ${mov.nombre} tiene deuda en el libro y ningun dia de corte guardado; no entro.` });
  }

  // El conteo de lineas de deuda cuenta solo las que entraron en el
  // saldo de una tarjeta de la salida: las de una tarjeta sin corte no
  // entraron en ningun saldo que se entregue.
  const lineasDeuda = ordenDeclaracion.reduce(
    (suma, clave) => suma + (movimientos.get(clave)?.lineas ?? 0),
    0,
  );

  return {
    tarjetas,
    faltas,
    conteos: { lineasLibro: libro.length, tarjetas: tarjetas.length, lineasDeuda },
  };
}

/** Compara la cuenta de referencia contra el esperado fijado a mano, campo por campo. */
export function verificarCaso(caso: CasoBanco): readonly string[] {
  const obtenido = calcularCorte(caso.libro, caso.opciones);
  const fallos: string[] = [];
  const igual = (campo: string, a: unknown, b: unknown) => {
    if (JSON.stringify(a) !== JSON.stringify(b)) {
      fallos.push(`${campo}: esperado ${JSON.stringify(b)}, obtenido ${JSON.stringify(a)}`);
    }
  };
  igual('tarjetas', obtenido.tarjetas, caso.esperado.tarjetas);
  igual('conteos', obtenido.conteos, caso.esperado.conteos);
  const faltasObtenidas = obtenido.faltas.map((f) => ({ dato: f.dato, linea: f.linea, cuenta: f.cuenta }));
  const faltasEsperadas = caso.esperado.faltas.map((f) => ({ dato: f.dato, linea: f.linea, cuenta: f.cuenta }));
  igual('faltas', faltasObtenidas, faltasEsperadas);
  return fallos;
}

export function verificarBanco(casos: readonly CasoBanco[]): { caso: string; fallos: readonly string[] }[] {
  return casos
    .map((caso) => ({ caso: caso.id, fallos: verificarCaso(caso) }))
    .filter((r) => r.fallos.length > 0);
}
