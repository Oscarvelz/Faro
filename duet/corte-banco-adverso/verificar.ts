/**
 * La cuenta de consistencia del banco adverso del lector de corte.
 *
 * Comprueba que cada esperado fijado a mano es consistente con las
 * identidades de la especificacion cerrada del lector: los conteos
 * cuadran con el libro, cada tarjeta esperada trae su nombre
 * recortado y su corte valido, ninguna identidad se repite, cada
 * falta trae un dato del lector y cae en una linea del libro o
 * nombra su cuenta, y las lineas de deuda esperadas no pasan de los
 * movimientos que el libro trae. No corre el modulo: eso es la
 * medicion, y corre tras el sello en el asiento declarado.
 */
import type { CasoAdverso, DatoFaltanteAdverso } from './tipos.ts';

const DATOS: readonly DatoFaltanteAdverso[] = [
  'cuenta', 'corte', 'tarjeta_duplicada', 'fecha', 'monto', 'tasa',
];

function normalizarTexto(s: string): string {
  return String(s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}

function identidad(nombre: string): string {
  return normalizarTexto(nombre).trim().replace(/\s+/g, ' ');
}

function normalizarTipo(tipo: string): string {
  return normalizarTexto(tipo).replace(/[\s-]+/g, '_').replace(/^_+|_+$/g, '');
}

const TIPOS_MOVIMIENTO: ReadonlySet<string> = new Set([
  'compra_credito', 'compra_a_credito', 'abono', 'deuda',
]);

export function verificarCaso(caso: CasoAdverso): string[] {
  const errores: string[] = [];
  const e = caso.esperado;

  if (e.conteos.lineasLibro !== caso.libro.length) {
    errores.push(`conteos.lineasLibro: fijado ${e.conteos.lineasLibro}, el libro trae ${caso.libro.length}`);
  }
  if (e.conteos.tarjetas !== e.tarjetas.length) {
    errores.push(`conteos.tarjetas: fijado ${e.conteos.tarjetas}, la salida trae ${e.tarjetas.length} tarjetas`);
  }

  const identidades = new Set<string>();
  for (const t of e.tarjetas) {
    if (t.nombre !== t.nombre.trim() || t.nombre === '') {
      errores.push(`la tarjeta esperada «${t.nombre}» no trae su nombre recortado`);
    }
    if (!Number.isInteger(t.corte) || t.corte < 1 || t.corte > 31) {
      errores.push(`la tarjeta «${t.nombre}» trae un corte que no es un entero de 1 a 31: ${t.corte}`);
    }
    if (!Number.isFinite(t.saldo)) {
      errores.push(`la tarjeta «${t.nombre}» trae un saldo no finito: ${t.saldo}`);
    }
    const id = identidad(t.nombre);
    if (identidades.has(id)) errores.push(`la identidad «${id}» se repite entre las tarjetas esperadas`);
    identidades.add(id);
  }

  for (const f of e.faltas) {
    if (!DATOS.includes(f.dato)) errores.push(`la falta «${f.dato}» no es un dato del lector`);
    const tieneLinea = f.linea !== undefined;
    const tieneCuenta = f.cuenta !== undefined;
    if (tieneLinea === tieneCuenta) {
      errores.push(`la falta «${f.dato}» debe traer su linea o su cuenta, y trae ${tieneLinea ? 'las dos' : 'ninguna'}`);
    }
    if (tieneLinea && (!Number.isInteger(f.linea) || (f.linea as number) < 0 || (f.linea as number) >= caso.libro.length)) {
      errores.push(`la falta «${f.dato}» cae en la linea ${f.linea}, fuera del libro`);
    }
    if (tieneCuenta && (String(f.cuenta).trim() === '')) {
      errores.push(`la falta «${f.dato}» nombra una cuenta vacia`);
    }
  }

  const movimientos = caso.libro.filter((l) => TIPOS_MOVIMIENTO.has(normalizarTipo(l.tipo))).length;
  if (e.conteos.lineasDeuda > movimientos) {
    errores.push(
      `conteos.lineasDeuda: fijado ${e.conteos.lineasDeuda}, el libro trae ${movimientos} movimientos`,
    );
  }

  return errores;
}
