import type {
  CasoBanco,
  CategoriaResultado,
  EstadoCategoria,
  FaltaBanco,
  LineaBanco,
  OpcionesBanco,
  Presupuesto,
  ResultadoPresupuesto,
} from './tipos.ts';

/**
 * La cuenta de referencia del banco: recomputa cada caso desde la
 * especificacion, sin leer el esperado, para comprobar que las cifras
 * fijadas a mano en banco.ts son las que la especificacion manda.
 * No es el modulo futuro: no produce textos para una persona, no tiene
 * declaraciones de salida y no pretende integrarse. Su unico oficio es
 * que el banco no se contradiga a si mismo.
 */

function codigoMoneda(moneda: string): string {
  return String(moneda ?? '').trim().toUpperCase();
}

function normalizarTexto(texto: string): string {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function normalizarTipo(tipo: string): string {
  return normalizarTexto(tipo).replace(/[\s-]+/g, '_').replace(/^_+|_+$/g, '');
}

function redondear2(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

/** Una fecha con la forma AAAA-MM-DD que ademas existe en el calendario (cerca 11). */
/**
 * El ajuste al mes corto de una fecha de referencia (cerca 15): si la
 * fecha tiene la forma y su dia pasa del ultimo dia de su mes sin
 * pasar de 31, se desplaza a ese ultimo dia; en cualquier otro caso
 * queda como esta escrita.
 */
function ajustarAlMesCorto(fecha: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return fecha;
  const anio = Number(fecha.slice(0, 4));
  const mes = Number(fecha.slice(5, 7));
  const dia = Number(fecha.slice(8, 10));
  if (mes < 1 || mes > 12 || dia < 1 || dia > 31) return fecha;
  const bisiesto = (anio % 4 === 0 && anio % 100 !== 0) || anio % 400 === 0;
  const dias = [31, bisiesto ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const ultimo = dias[mes - 1];
  if (dia <= ultimo) return fecha;
  return `${fecha.slice(0, 8)}${String(ultimo).padStart(2, '0')}`;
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

/** Los tipos que cuentan como gasto de categoria (ESPECIFICACION, cercas 1 y 14: la tabla alineada con la de liquidez, con las dos escrituras del codigo de credito). */
const TIPOS_GASTO = new Set(['gasto', 'compra_credito', 'compra_a_credito']);

/** El umbral de 'cerca_del_tope', en porcentaje (ESPECIFICACION, cerca 6). */
const UMBRAL_CERCA = 80;

function estadoDe(tope: number, gastado: number, porcentaje: number | null): EstadoCategoria {
  if (gastado > tope) return 'pasado';
  if (porcentaje === null) return 'en_rango';
  if (porcentaje === 100) return 'en_el_tope';
  if (porcentaje >= UMBRAL_CERCA) return 'cerca_del_tope';
  return 'en_rango';
}

export function calcularPresupuesto(
  libro: readonly LineaBanco[],
  presupuestos: readonly Presupuesto[],
  opciones: OpcionesBanco,
): ResultadoPresupuesto {
  const reporte = codigoMoneda(opciones.moneda);
  const faltas: FaltaBanco[] = [];

  // Presupuestos vigentes: moneda de reporte, tope valido, sin duplicados.
  const vigentes = new Map<string, Presupuesto>();
  for (const p of presupuestos) {
    const categoria = String(p.categoria ?? '').trim();
    if (codigoMoneda(p.moneda) !== reporte) {
      faltas.push({
        dato: 'moneda_presupuesto',
        detalle: `El presupuesto de ${categoria} esta en ${codigoMoneda(p.moneda)} y el reporte es en ${reporte}; no entro.`,
      });
      continue;
    }
    if (typeof p.tope !== 'number' || !Number.isFinite(p.tope) || p.tope < 0) {
      faltas.push({
        dato: 'tope_invalido',
        detalle: `El tope de ${categoria} es ${String(p.tope)}; no entro.`,
      });
      continue;
    }
    const clave = normalizarTexto(categoria);
    if (vigentes.has(clave)) {
      faltas.push({
        dato: 'presupuesto_duplicado',
        detalle: `Hay dos presupuestos para ${categoria}; vale el primero y este no entro.`,
      });
      continue;
    }
    vigentes.set(clave, { categoria, tope: p.tope, moneda: reporte });
  }

  // Las fechas de referencia del periodo, ajustadas al mes corto
  // (cerca 15): una referencia que nombra un dia que su mes no tiene
  // se desplaza al ultimo dia de ese mes.
  const desde = ajustarAlMesCorto(String(opciones.desde ?? '').slice(0, 10));
  const hasta = ajustarAlMesCorto(String(opciones.hasta ?? '').slice(0, 10));

  // Gasto por categoria.
  const gastoPorCategoria = new Map<string, { nombre: string; total: number }>();
  let enPeriodo = 0;
  let aplicadas = 0;
  let noAplican = 0;

  libro.forEach((linea, indice) => {
    const fecha = String(linea.fecha ?? '').slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return;
    if (!esFechaReal(fecha)) {
      faltas.push({
        dato: 'fecha',
        linea: indice,
        detalle: `La fecha ${fecha} de la linea ${indice} no es una fecha real del calendario; la linea no entro.`,
      });
      return;
    }
    if (fecha < desde || fecha > hasta) return;
    enPeriodo++;
    if (typeof linea.monto !== 'number' || !Number.isFinite(linea.monto)) {
      faltas.push({
        dato: 'monto',
        linea: indice,
        detalle: `El monto de la linea ${indice} no es un numero finito; la linea no entro.`,
      });
      return;
    }
    if (!TIPOS_GASTO.has(normalizarTipo(linea.tipo))) {
      noAplican++;
      return;
    }
    let valor: number;
    if (codigoMoneda(linea.moneda) === reporte) {
      valor = Math.abs(linea.monto);
    } else {
      const tasa = (linea.tasas ?? []).find(
        (t) => codigoMoneda(t.de) === codigoMoneda(linea.moneda) && codigoMoneda(t.a) === reporte
          && Number.isFinite(t.tasa) && t.tasa > 0,
      );
      if (!tasa) {
        faltas.push({
          dato: 'tasa',
          linea: indice,
          detalle: `Falta la tasa de ${codigoMoneda(linea.moneda)} a ${reporte} para la linea ${indice}; ese gasto no entro.`,
        });
        return;
      }
      valor = Math.abs(linea.monto) * tasa.tasa;
    }
    const nombre = String(linea.categoria ?? '').trim() || '(sin categoría)';
    const clave = normalizarTexto(nombre);
    const previo = gastoPorCategoria.get(clave);
    gastoPorCategoria.set(clave, { nombre: previo?.nombre ?? nombre, total: (previo?.total ?? 0) + valor });
    aplicadas++;
  });

  // Salida por categoria, en el orden de los presupuestos recibidos.
  const porCategoria: CategoriaResultado[] = [];
  let topeTotal = 0;
  let gastadoTotal = 0;
  for (const p of vigentes.values()) {
    const gastado = redondear2(gastoPorCategoria.get(normalizarTexto(p.categoria))?.total ?? 0);
    const porcentaje = p.tope > 0 ? redondear2((gastado / p.tope) * 100) : null;
    porCategoria.push({
      categoria: p.categoria,
      tope: redondear2(p.tope),
      gastado,
      restante: redondear2(p.tope - gastado),
      porcentaje,
      estado: estadoDe(p.tope, gastado, porcentaje),
    });
    topeTotal += p.tope;
    gastadoTotal += gastado;
  }

  // Gasto sin presupuesto vigente, ordenado por nombre de categoria.
  const sinPresupuesto = [...gastoPorCategoria.entries()]
    .filter(([clave]) => !vigentes.has(clave))
    .map(([, v]) => ({ categoria: v.nombre, gastado: redondear2(v.total) }))
    .sort((a, b) => (a.categoria < b.categoria ? -1 : a.categoria > b.categoria ? 1 : 0));
  const gastadoSinPresupuesto = sinPresupuesto.reduce((s, c) => s + c.gastado, 0);

  return {
    porCategoria,
    sinPresupuesto,
    totales: {
      tope: redondear2(topeTotal),
      gastado: redondear2(gastadoTotal),
      restante: redondear2(topeTotal - gastadoTotal),
      gastadoSinPresupuesto: redondear2(gastadoSinPresupuesto),
    },
    faltas,
    conteos: { enPeriodo, aplicadas, noAplican },
  };
}

/** Compara la cuenta de referencia contra el esperado fijado a mano, campo por campo. */
export function verificarCaso(caso: CasoBanco): readonly string[] {
  const obtenido = calcularPresupuesto(caso.libro, caso.presupuestos, caso.opciones);
  const fallos: string[] = [];
  const igual = (campo: string, a: unknown, b: unknown) => {
    if (JSON.stringify(a) !== JSON.stringify(b)) {
      fallos.push(`${campo}: esperado ${JSON.stringify(b)}, obtenido ${JSON.stringify(a)}`);
    }
  };
  igual('porCategoria', obtenido.porCategoria, caso.esperado.porCategoria);
  igual('sinPresupuesto', obtenido.sinPresupuesto, caso.esperado.sinPresupuesto);
  igual('totales', obtenido.totales, caso.esperado.totales);
  igual('conteos', obtenido.conteos, caso.esperado.conteos);
  const faltasObtenidas = obtenido.faltas.map((f) => ({ dato: f.dato, linea: f.linea ?? null }));
  const faltasEsperadas = caso.esperado.faltas.map((f) => ({ dato: f.dato, linea: f.linea ?? null }));
  igual('faltas', faltasObtenidas, faltasEsperadas);
  return fallos;
}

export function verificarBanco(casos: readonly CasoBanco[]): { caso: string; fallos: readonly string[] }[] {
  return casos
    .map((caso) => ({ caso: caso.id, fallos: verificarCaso(caso) }))
    .filter((r) => r.fallos.length > 0);
}
