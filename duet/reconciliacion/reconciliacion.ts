// Reconciliación bimoneda del libro de Faro: separa, en un período, el neto real (los movimientos a su tasa propia)
// del efecto cambiario (la diferencia entre valorar los saldos a la tasa de cierre y valorarlos a sus tasas propias).
// Reconcilia lo que ya pasó; no proyecta nada. Ninguna tasa sale de fuera del libro: las del movimiento las guarda el
// libro en la propia línea; las de apertura y cierre son opciones explícitas de la entrada. La tasa propia del libro
// se aplica en el sentido que el reporte necesita: si el reporte va contra el sentido de la cotización, la
// conversión divide entre la cotización misma (fallo del comandante, 2026-12-20; la ley aclarada vive en el LEEME).
// Lo prohibido es inventar una tasa para un par que el libro no cotiza, encadenar dos tasas y tomar la del vecino
// o la de fuera. Nada se escribe: la función devuelve un objeto nuevo y no toca la entrada.

import { aMillonesimas, aMonto, convertir, convertirDividiendo } from './centavos.ts';
import { fechaISO } from './fechas.ts';
import { DIRECCION, SIGNO_H1, clave, direccionDeLinea, leerLinea } from './libro.ts';
import type { LineaLeida } from './libro.ts';
import { codigoMoneda } from './texto.ts';
import type {
  CuentaReconciliada,
  Dinero,
  Falta,
  Linea,
  Opciones,
  Posicion,
  Resultado,
  Tasa,
  Total,
} from './tipos.ts';

interface Acumulado {
  readonly moneda: string;
  /** Centavos nativos. */
  saldoInicial: number;
  saldoFinal: number;
  /** Centavos en la moneda de reporte. */
  entradas: number;
  salidas: number;
  traspasos: number;
  movimientos: number;
  completa: boolean;
}

interface CuentaAcumulada {
  readonly cuenta: string;
  readonly posiciones: Map<string, Acumulado>;
}

type Busqueda = { readonly millonesimas: number; readonly tasa: number } | { readonly falta: string };

/** La tasa exacta de → a en una lista. Nunca invierte ni encadena. Una tasa con más de seis decimales no sirve. */
function buscarTasa(tasas: readonly Tasa[] | undefined, de: string, a: string): Busqueda {
  let conDecimales = false;
  for (const t of tasas ?? []) {
    if (!t || typeof t.de !== 'string' || typeof t.a !== 'string') continue;
    if (codigoMoneda(t.de) !== de || codigoMoneda(t.a) !== a) continue;
    const m = aMillonesimas(t.tasa);
    if (m !== null) return { millonesimas: m, tasa: t.tasa };
    conDecimales = true;
  }
  return { falta: conDecimales ? 'la tasa dada no es positiva o trae más de seis decimales' : 'no está' };
}

type Conversion =
  | { readonly millonesimas: number; readonly tasa: number; readonly dividir: boolean }
  | { readonly falta: string };

/**
 * La conversión de `de` a `a` con una lista de tasas: primero la tasa directa guardada
 * para ese par; si el libro solo cotiza el par al revés (`a` → `de`), la conversión
 * divide entre esa cotización misma, que es la tasa propia del libro aplicada en el
 * sentido que el reporte necesita (fallo del comandante, 2026-12-20). La falta que se
 * nombra es siempre la de la dirección pedida.
 */
function buscarConversion(tasas: readonly Tasa[] | undefined, de: string, a: string): Conversion {
  const directa = buscarTasa(tasas, de, a);
  if (!('falta' in directa)) return { ...directa, dividir: false };
  const inversa = buscarTasa(tasas, a, de);
  if (!('falta' in inversa)) return { ...inversa, dividir: true };
  return directa;
}

/** Aplica una conversión hallada: multiplica por la tasa directa o divide entre la cotización inversa. */
function aplicarConversion(centavos: number, c: { readonly millonesimas: number; readonly dividir: boolean }): number {
  return c.dividir ? convertirDividiendo(centavos, c.millonesimas) : convertir(centavos, c.millonesimas);
}

function dinero(centavos: number, moneda: string): Dinero {
  return { monto: aMonto(centavos), moneda };
}

function validarTasas(nombre: string, tasas: unknown): void {
  if (tasas === undefined) return;
  if (!Array.isArray(tasas)) throw new TypeError(`opciones.${nombre} debe ser una lista de tasas`);
}

/**
 * reconciliar(libro, opciones): el neto real y el efecto cambiario del período, por posición (cuenta × moneda),
 * por cuenta y en total, en la moneda de reporte, con la lista de faltas. Ver LEEME.
 */
export function reconciliar(libro: readonly Linea[], opciones: Opciones): Resultado {
  if (!Array.isArray(libro)) throw new TypeError('el libro debe ser una lista de líneas');
  if (!opciones || typeof opciones.moneda !== 'string' || opciones.moneda.trim() === '') {
    throw new TypeError('opciones.moneda (la moneda de reporte) es obligatoria');
  }
  const desde = fechaISO(opciones.desde);
  const hasta = fechaISO(opciones.hasta);
  if (!desde || !hasta || opciones.desde.length !== 10 || opciones.hasta.length !== 10) {
    throw new TypeError("opciones.desde y opciones.hasta deben ser fechas 'AAAA-MM-DD'");
  }
  if (desde > hasta) throw new TypeError('opciones.desde no puede ser posterior a opciones.hasta');
  validarTasas('tasasCierre', opciones.tasasCierre);
  validarTasas('tasasApertura', opciones.tasasApertura);
  const R = codigoMoneda(opciones.moneda);

  const faltas: Falta[] = [];
  const cuentas = new Map<string, CuentaAcumulada>();
  let enPeriodo = 0;
  let posteriores = 0;
  let fueraDelSaldo = 0;
  let bimoneda = false;
  let fueraPorFalta = 0;

  const posicion = (cuenta: string, moneda: string): Acumulado => {
    const k = clave(cuenta);
    let c = cuentas.get(k);
    if (!c) {
      c = { cuenta, posiciones: new Map() };
      cuentas.set(k, c);
    }
    let p = c.posiciones.get(moneda);
    if (!p) {
      p = { moneda, saldoInicial: 0, saldoFinal: 0, entradas: 0, salidas: 0, traspasos: 0, movimientos: 0, completa: true };
      c.posiciones.set(moneda, p);
    }
    return p;
  };

  const nombrar = (l: LineaLeida): string =>
    `movimiento ${l.indice} (${l.fecha}, ${l.tipo || 'sin tipo'} ${(l.centavos / 100).toFixed(2)} ${l.moneda}` +
    `${l.cuenta ? `, ${l.cuenta}` : ''}${l.hacia ? ` → ${l.hacia}` : ''})`;

  const faltaDeLinea = (l: LineaLeida, dato: Falta['dato'], par: string | null, porque: string): void => {
    faltas.push({ dato, linea: l.indice, id: l.id, cuenta: l.cuenta || null, par, detalle: `${nombrar(l)}: ${porque}` });
    fueraPorFalta++;
  };

  libro.forEach((bruta, indice) => {
    // Una línea posterior al período no se lee, aunque traiga otros defectos.
    const fechaBruta = fechaISO(bruta?.fecha);
    if (fechaBruta && fechaBruta > hasta) {
      posteriores++;
      return;
    }
    const leida = leerLinea(bruta, indice);
    if ('ilegible' in leida) {
      faltas.push({
        dato: 'linea_ilegible',
        linea: indice,
        id: typeof bruta?.id === 'string' && bruta.id !== '' ? bruta.id : null,
        cuenta: typeof bruta?.cuenta === 'string' && bruta.cuenta !== '' ? bruta.cuenta : null,
        par: null,
        detalle: `movimiento ${indice}: ${leida.ilegible}; queda fuera de toda cifra`,
      });
      fueraPorFalta++;
      return;
    }
    const l = leida;
    const delPeriodo = l.fecha >= desde;
    if (delPeriodo) enPeriodo++;
    const s = SIGNO_H1[l.tipo];
    if (s === 'fuera') {
      fueraDelSaldo++;
      return;
    }
    if (l.moneda !== R || l.monedaHacia !== R) bimoneda = true;

    // ---------------------------------------------------------------- traspaso entre cuentas del libro
    if (s === 'mover' && l.hacia !== '') {
      if (clave(l.cuenta) === '') {
        faltaDeLinea(l, 'cuenta', null, 'el traspaso no nombra su cuenta de salida');
        return;
      }
      const c1 = l.moneda;
      const c2 = l.monedaHacia;
      let entra = l.centavos;
      if (c1 !== c2) {
        const t = buscarConversion(l.tasas, c1, c2);
        if ('falta' in t) {
          posicion(l.cuenta, c1).completa = false;
          posicion(l.hacia, c2).completa = false;
          faltaDeLinea(l, 'tasa', `${c1}→${c2}`, `el traspaso cambia de moneda y su tasa propia ${c1}→${c2} ${t.falta}; sale de las dos cuentas`);
          return;
        }
        entra = aplicarConversion(l.centavos, t);
      }
      let valor = 0;
      if (delPeriodo) {
        if (c1 === R) valor = l.centavos;
        else if (c2 === R) valor = entra;
        else {
          const t = buscarConversion(l.tasas, c1, R);
          if ('falta' in t) {
            posicion(l.cuenta, c1).completa = false;
            posicion(l.hacia, c2).completa = false;
            faltaDeLinea(l, 'tasa', `${c1}→${R}`, `su tasa propia ${c1}→${R} ${t.falta}; sale de las dos cuentas`);
            return;
          }
          valor = aplicarConversion(l.centavos, t);
        }
      }
      const sale = posicion(l.cuenta, c1);
      const llega = posicion(l.hacia, c2);
      sale.saldoFinal -= l.centavos;
      llega.saldoFinal += entra;
      if (delPeriodo) {
        sale.traspasos -= valor;
        llega.traspasos += valor;
        sale.movimientos++;
        llega.movimientos++;
      } else {
        sale.saldoInicial -= l.centavos;
        llega.saldoInicial += entra;
      }
      return;
    }

    // ---------------------------------------------------------------- movimiento de una cuenta
    if (clave(l.cuenta) === '') {
      faltaDeLinea(l, 'cuenta', null, 'no nombra su cuenta');
      return;
    }
    let signo: 1 | -1 | null;
    if (s === 1 || s === -1) signo = s;
    else if (s === 'remesa') signo = direccionDeLinea(l, DIRECCION.remesa);
    else if (s === 'prestamo') signo = direccionDeLinea(l, DIRECCION.prestamo);
    else if (s === 'mover') signo = direccionDeLinea(l, DIRECCION.mover);
    else signo = null;
    const p = posicion(l.cuenta, l.moneda);
    if (signo === null) {
      p.completa = false;
      const porque =
        s === undefined
          ? `la casa no ha dicho el signo del tipo «${l.tipo || 'sin tipo'}»`
          : 'firma por dirección y la línea no dice si entra o sale (la dirección no se adivina)';
      faltaDeLinea(l, 'signo', null, porque);
      return;
    }
    let valor = 0;
    if (delPeriodo) {
      if (l.moneda === R) valor = l.centavos;
      else {
        const t = buscarConversion(l.tasas, l.moneda, R);
        if ('falta' in t) {
          p.completa = false;
          faltaDeLinea(l, 'tasa', `${l.moneda}→${R}`, `su tasa propia ${l.moneda}→${R} ${t.falta}; sale por su falta, sin tasa inventada`);
          return;
        }
        valor = aplicarConversion(l.centavos, t);
      }
    }
    p.saldoFinal += signo * l.centavos;
    if (delPeriodo) {
      if (signo === 1) p.entradas += valor;
      else p.salidas += valor;
      p.movimientos++;
    } else {
      p.saldoInicial += signo * l.centavos;
    }
  });

  // ---------------------------------------------------------------- valoración y cierre de cada posición
  const faltasDePosicion: Falta[] = [];
  const salida: CuentaReconciliada[] = [];
  let tEntradas = 0;
  let tSalidas = 0;
  let tTraspasos = 0;
  let tNeto = 0;
  let tEfecto: number | null = 0;
  let tInicial: number | null = 0;
  let tFinal: number | null = 0;

  const valorar = (centavos: number, moneda: string, tasas: readonly Tasa[] | undefined, dato: 'tasa_apertura' | 'tasa_cierre', cuenta: string):
    { valor: number | null; tasa: number | null } => {
    if (moneda === R) return { valor: centavos, tasa: null };
    if (centavos === 0) return { valor: 0, tasa: null };
    const t = buscarConversion(tasas, moneda, R);
    if ('falta' in t) {
      const cual = dato === 'tasa_cierre' ? 'de cierre' : 'de apertura';
      const saldo = dato === 'tasa_cierre' ? 'final' : 'inicial';
      faltasDePosicion.push({
        dato,
        linea: null,
        id: null,
        cuenta,
        par: `${moneda}→${R}`,
        detalle: `${cuenta} en ${moneda}: el saldo ${saldo} es ${(centavos / 100).toFixed(2)} ${moneda} y la tasa ${cual} ${moneda}→${R} ${t.falta} en la entrada; sin ella no hay efecto cambiario de esta posición`,
      });
      return { valor: null, tasa: null };
    }
    // La tasa que se reporta es la cotización guardada que se aplicó: la directa, o la
    // inversa entre la que se dividió. Nunca un recíproco calculado.
    return { valor: aplicarConversion(centavos, t), tasa: t.tasa };
  };

  for (const c of cuentas.values()) {
    const posiciones: Posicion[] = [];
    let cNeto = 0;
    let cEfecto: number | null = 0;
    let cInicial: number | null = 0;
    let cFinal: number | null = 0;
    for (const p of c.posiciones.values()) {
      const ini = valorar(p.saldoInicial, p.moneda, opciones.tasasApertura, 'tasa_apertura', c.cuenta);
      const fin = valorar(p.saldoFinal, p.moneda, opciones.tasasCierre, 'tasa_cierre', c.cuenta);
      const neto = p.entradas - p.salidas + p.traspasos;
      const efecto = ini.valor !== null && fin.valor !== null ? fin.valor - ini.valor - neto : null;
      posiciones.push({
        moneda: p.moneda,
        saldoInicial: dinero(p.saldoInicial, p.moneda),
        saldoFinal: dinero(p.saldoFinal, p.moneda),
        tasaApertura: ini.tasa,
        tasaCierre: fin.tasa,
        valorInicial: ini.valor === null ? null : dinero(ini.valor, R),
        valorFinal: fin.valor === null ? null : dinero(fin.valor, R),
        entradas: dinero(p.entradas, R),
        salidas: dinero(p.salidas, R),
        traspasos: dinero(p.traspasos, R),
        netoReal: dinero(neto, R),
        efectoCambiario: efecto === null ? null : dinero(efecto, R),
        movimientos: p.movimientos,
        completa: p.completa,
      });
      cNeto += neto;
      cEfecto = cEfecto === null || efecto === null ? null : cEfecto + efecto;
      cInicial = cInicial === null || ini.valor === null ? null : cInicial + ini.valor;
      cFinal = cFinal === null || fin.valor === null ? null : cFinal + fin.valor;
      tEntradas += p.entradas;
      tSalidas += p.salidas;
      tTraspasos += p.traspasos;
    }
    salida.push({
      cuenta: c.cuenta,
      posiciones,
      netoReal: dinero(cNeto, R),
      efectoCambiario: cEfecto === null ? null : dinero(cEfecto, R),
      valorInicial: cInicial === null ? null : dinero(cInicial, R),
      valorFinal: cFinal === null ? null : dinero(cFinal, R),
    });
    tNeto += cNeto;
    tEfecto = tEfecto === null || cEfecto === null ? null : tEfecto + cEfecto;
    tInicial = tInicial === null || cInicial === null ? null : tInicial + cInicial;
    tFinal = tFinal === null || cFinal === null ? null : tFinal + cFinal;
  }

  const total: Total = {
    entradas: dinero(tEntradas, R),
    salidas: dinero(tSalidas, R),
    traspasos: dinero(tTraspasos, R),
    netoReal: dinero(tNeto, R),
    efectoCambiario: tEfecto === null ? null : dinero(tEfecto, R),
    valorInicial: tInicial === null ? null : dinero(tInicial, R),
    valorFinal: tFinal === null ? null : dinero(tFinal, R),
  };

  const declaraciones: string[] = [
    `Moneda de reporte: ${R}. Período del ${desde} al ${hasta}, los dos días dentro.`,
    'Neto real: cada movimiento del período convertido a su tasa propia, la que el libro guarda en la línea; cuando el reporte va contra el sentido de la cotización, la conversión divide entre la tasa misma del libro; nunca se inventa una tasa para un par que el libro no cotiza ni se encadenan dos tasas.',
    'Efecto cambiario: el saldo final a la tasa de cierre, menos el saldo inicial a la tasa de apertura, menos el neto real.',
    'Cada conversión se redondea al centavo, la mitad lejos del cero; el efecto cambiario es lo que queda para que la identidad cierre al centavo.',
    'Las tasas de apertura y de cierre son opciones explícitas de la entrada; este módulo no busca ninguna tasa fuera del libro y de la entrada.',
    'Cada traspaso entre cuentas del libro cuenta una sola vez: un solo valor, el de su tasa propia, sale de una cuenta y entra en la otra; en el total se anula.',
    'Este módulo reconcilia lo que ya pasó; no proyecta nada.',
  ];
  if (!bimoneda) {
    declaraciones.push(`Ningún movimiento viene en otra moneda que ${R}: la reconciliación es trivial y válida, con efecto cambiario cero.`);
  }
  if (fueraPorFalta > 0) {
    declaraciones.push(
      `${fueraPorFalta} ${fueraPorFalta === 1 ? 'movimiento quedó fuera por su falta' : 'movimientos quedaron fuera por su falta'}; su posición se reconcilia sin ${fueraPorFalta === 1 ? 'él' : 'ellos'} (completa: false).`,
    );
  }
  if (fueraDelSaldo > 0) {
    declaraciones.push(`${fueraDelSaldo} ${fueraDelSaldo === 1 ? 'línea de deuda o compra a crédito no entra' : 'líneas de deuda o compra a crédito no entran'}: no son saldo de una cuenta de dinero.`);
  }

  return {
    forma: 'reconciliacion',
    moneda: R,
    desde,
    hasta,
    bimoneda,
    cuentas: salida,
    total,
    faltas: [...faltas, ...faltasDePosicion],
    lineas: { libro: libro.length, enPeriodo, posteriores, fueraDelSaldo },
    declaraciones,
  };
}
