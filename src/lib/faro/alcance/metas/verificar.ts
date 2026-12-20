import type { CasoBanco, Falta, Linea, Meta, ResultadoMetas } from './tipos.ts';

/**
 * La cuenta de referencia del banco: recomputa cada caso desde la
 * especificacion, sin leer el esperado, para comprobar que las cifras
 * fijadas a mano en banco.ts son las que la especificacion manda.
 * No es el modulo: su unico oficio es que el banco no se contradiga a
 * si mismo. El modulo vive en metas.ts.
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

/** La identidad de una meta (y de una cuenta) en la casa: la forma normalizada de la cerca 13 de los bancos v1.2. */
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

interface MetaEnCurso {
  nombre: string;
  objetivo: number;
  apartado: number;
  inicio: string;
  plazo: string;
  moneda: string;
}

export function calcularMetas(libro: readonly Linea[]): ResultadoMetas {
  const faltas: Falta[] = [];
  const porIdentidad = new Map<string, MetaEnCurso>();
  const orden: MetaEnCurso[] = [];

  // Primera pasada: las declaraciones. El orden del libro no manda:
  // una declaracion vale para todo el libro, venga donde venga.
  libro.forEach((linea, indice) => {
    if (normalizarTipo(linea.tipo) !== 'meta') return;
    const nombre = String(linea.meta ?? '').trim();
    if (nombre === '') {
      faltas.push({ dato: 'nombre', linea: indice, detalle: `La declaracion de la linea ${indice} no nombra su meta; no entro.` });
      return;
    }
    const inicio = String(linea.fecha ?? '').slice(0, 10);
    if (!FORMA_FECHA.test(inicio) || !esFechaReal(inicio)) {
      faltas.push({ dato: 'fecha', linea: indice, detalle: `La fecha de inicio de la linea ${indice} no es una fecha real; la declaracion no entro.` });
      return;
    }
    const plazo = String(linea.plazo ?? '').slice(0, 10);
    if (!FORMA_FECHA.test(plazo) || !esFechaReal(plazo) || plazo <= inicio) {
      faltas.push({ dato: 'plazo', linea: indice, detalle: `El plazo de la linea ${indice} no es una fecha real o no es posterior a su inicio; la declaracion no entro.` });
      return;
    }
    if (typeof linea.monto !== 'number' || !Number.isFinite(linea.monto) || linea.monto <= 0) {
      faltas.push({ dato: 'monto', linea: indice, detalle: `El objetivo de la linea ${indice} no es un numero finito mayor que cero; la declaracion no entro.` });
      return;
    }
    const clave = identidad(nombre);
    if (porIdentidad.has(clave)) {
      faltas.push({ dato: 'meta_duplicada', linea: indice, detalle: `La meta ${nombre} ya estaba declarada; vale la primera y esta no entro.` });
      return;
    }
    const meta: MetaEnCurso = {
      nombre,
      objetivo: linea.monto,
      apartado: 0,
      inicio,
      plazo,
      moneda: codigoMoneda(linea.moneda),
    };
    porIdentidad.set(clave, meta);
    orden.push(meta);
  });

  // Segunda pasada: los apartados, las lineas de ahorro que nombran su meta.
  let apartadosAplicados = 0;
  libro.forEach((linea, indice) => {
    if (normalizarTipo(linea.tipo) !== 'ahorro') return;
    if (String(linea.meta ?? '').trim() === '') return;
    const meta = porIdentidad.get(identidad(linea.meta));
    if (!meta) {
      faltas.push({ dato: 'meta', linea: indice, detalle: `El apartado de la linea ${indice} nombra una meta que el libro no declara; no se aplico.` });
      return;
    }
    const fecha = String(linea.fecha ?? '').slice(0, 10);
    if (!FORMA_FECHA.test(fecha)) return;
    if (!esFechaReal(fecha)) {
      faltas.push({ dato: 'fecha', linea: indice, detalle: `La fecha del apartado de la linea ${indice} no es una fecha real; no se aplico.` });
      return;
    }
    if (typeof linea.monto !== 'number' || !Number.isFinite(linea.monto)) {
      faltas.push({ dato: 'monto', linea: indice, detalle: `El monto del apartado de la linea ${indice} no es un numero finito; no se aplico.` });
      return;
    }
    let valor: number;
    if (codigoMoneda(linea.moneda) === meta.moneda) {
      valor = Math.abs(linea.monto);
    } else {
      const tasa = (linea.tasas ?? []).find(
        (t) => codigoMoneda(t.de) === codigoMoneda(linea.moneda) && codigoMoneda(t.a) === meta.moneda
          && Number.isFinite(t.tasa) && t.tasa > 0,
      );
      if (!tasa) {
        faltas.push({ dato: 'tasa', linea: indice, detalle: `Falta la tasa de ${codigoMoneda(linea.moneda)} a ${meta.moneda} para el apartado de la linea ${indice}; no se aplico.` });
        return;
      }
      valor = Math.abs(linea.monto) * tasa.tasa;
    }
    meta.apartado += valor;
    apartadosAplicados++;
  });

  const metas: Meta[] = orden.map((m) => ({
    nombre: m.nombre,
    objetivo: redondear2(m.objetivo),
    apartado: redondear2(m.apartado),
    inicio: m.inicio,
    plazo: m.plazo,
    moneda: m.moneda,
  }));

  return {
    metas,
    faltas,
    conteos: { lineasLibro: libro.length, metas: metas.length, apartadosAplicados },
  };
}

/** Compara la cuenta de referencia contra el esperado fijado a mano, campo por campo. */
export function verificarCaso(caso: CasoBanco): readonly string[] {
  const obtenido = calcularMetas(caso.libro);
  const fallos: string[] = [];
  const igual = (campo: string, a: unknown, b: unknown) => {
    if (JSON.stringify(a) !== JSON.stringify(b)) {
      fallos.push(`${campo}: esperado ${JSON.stringify(b)}, obtenido ${JSON.stringify(a)}`);
    }
  };
  igual('metas', obtenido.metas, caso.esperado.metas);
  igual('conteos', obtenido.conteos, caso.esperado.conteos);
  const faltasObtenidas = obtenido.faltas.map((f) => ({ dato: f.dato, linea: f.linea }));
  const faltasEsperadas = caso.esperado.faltas.map((f) => ({ dato: f.dato, linea: f.linea }));
  igual('faltas', faltasObtenidas, faltasEsperadas);
  return fallos;
}

export function verificarBanco(casos: readonly CasoBanco[]): { caso: string; fallos: readonly string[] }[] {
  return casos
    .map((caso) => ({ caso: caso.id, fallos: verificarCaso(caso) }))
    .filter((r) => r.fallos.length > 0);
}
