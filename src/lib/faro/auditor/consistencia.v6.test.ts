import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { auditarLibro } from './index.ts';
import type {
  ClaseHallazgo,
  Dicho,
  Hallazgo,
  LineaLibro,
  ProgramaRecurrenteEntrada,
} from './index.ts';
import { ORDEN_CLASES } from './tipos.ts';

const DIR = dirname(fileURLToPath(import.meta.url));
const HOY = '2026-12-19';

const ACUSATORIO =
  /anotaste|olvidaste|duplicaste|debiste|error del usuario|tu culpa|mal anotad|miente|incorrecto|equivocad|dej[oó] de pagar/i;

const TASA_O_CONVERSION = /tasa|equivale|convert|tipo de cambio|\ba \d/i;

function L(parcial: Partial<LineaLibro> & Pick<LineaLibro, 'fecha' | 'tipo' | 'monto' | 'moneda'>): LineaLibro {
  return { ...parcial };
}

function S(parcial: Partial<Dicho> & Pick<Extract<Dicho, { clase: 'saldo' }>, 'nombre' | 'cantidad' | 'moneda'>): Dicho {
  /* ENMIENDA DE CANON (1.3.963): molde de tipado solamente;
   * el objeto construido es el mismo que midió el asiento. */
  return { clase: 'saldo', fecha: null, ...parcial } as Dicho;
}

function D(
  parcial: Partial<Extract<Dicho, { clase: 'deuda' }>> &
    Pick<Extract<Dicho, { clase: 'deuda' }>, 'direccion' | 'nombre' | 'cantidad' | 'moneda'>,
): Dicho {
  return { clase: 'deuda', fecha: null, ...parcial };
}

function P(
  parcial: Partial<ProgramaRecurrenteEntrada> &
    Pick<ProgramaRecurrenteEntrada, 'sujeto' | 'cantidad' | 'moneda' | 'ritmo' | 'ancla'>,
): ProgramaRecurrenteEntrada {
  return { ...parcial };
}

function auditar(
  lineas: readonly LineaLibro[],
  programas?: readonly ProgramaRecurrenteEntrada[],
  hoy = HOY,
  dichos?: readonly Dicho[],
): Hallazgo[] {
  return auditarLibro(lineas, {
    hoy,
    ...(dichos === undefined ? {} : { dichos }),
    ...(programas === undefined ? {} : { programasRecurrentes: programas }),
  });
}

function deClase(hallazgos: Hallazgo[], clase: ClaseHallazgo): Hallazgo[] {
  return hallazgos.filter((h) => h.clase === clase);
}

function assertOrdenCanonico(hallazgos: Hallazgo[]): void {
  for (let i = 1; i < hallazgos.length; i++) {
    const prev = hallazgos[i - 1];
    const cur = hallazgos[i];
    const ip = ORDEN_CLASES.indexOf(prev.clase);
    const ic = ORDEN_CLASES.indexOf(cur.clase);
    assert.ok(ip <= ic, `clase ${prev.clase} no puede ir después de ${cur.clase}`);
    if (ip === ic) {
      const a = prev.lineas;
      const b = cur.lineas;
      let cmp = 0;
      const n = Math.max(a.length, b.length);
      for (let k = 0; k < n; k++) {
        const av = a[k];
        const bv = b[k];
        if (av === undefined) {
          cmp = -1;
          break;
        }
        if (bv === undefined) {
          cmp = 1;
          break;
        }
        if (av !== bv) {
          cmp = av - bv;
          break;
        }
      }
      assert.ok(cmp <= 0, `dentro de ${cur.clase} el orden de lineas no es determinista`);
    }
  }
}

function assertNeutral(hallazgos: Hallazgo[]): void {
  for (const h of hallazgos) {
    assert.equal(ACUSATORIO.test(h.detalle), false, `detalle acusatorio: ${h.detalle}`);
    assert.ok(h.detalle.length > 0);
    const copia = h.lineas.slice().sort((a, b) => a - b);
    assert.deepEqual(h.lineas, copia, 'lineas debe ir ordenado ascendente');
  }
}

function assertSinTasaNiConversion(hallazgos: Hallazgo[]): void {
  for (const h of hallazgos) {
    assert.equal(TASA_O_CONVERSION.test(h.detalle), false, `detalle convierte o sugiere tasa: ${h.detalle}`);
  }
}

function libroCarlosCruzado(): LineaLibro[] {
  return [
    L({ fecha: '2026-12-01', tipo: 'deuda', monto: 3600, moneda: 'NIO', cuenta: 'Carlos', nota: 'corte' }),
    L({ fecha: '2026-12-08', tipo: 'abono', monto: 100, moneda: 'USD', cuenta: 'Carlos', nota: 'pago' }),
  ];
}

function libroCatorceClases(): LineaLibro[] {
  return [
    L({ fecha: '2026-12-01', tipo: 'gasto', monto: 25, moneda: 'CRC', cuenta: 'caja', nota: 'panadería' }),
    L({ fecha: '2026-12-01', tipo: 'gasto', monto: 25, moneda: 'CRC', cuenta: 'caja', nota: 'panadería' }),
    L({ fecha: '2026-12-01', tipo: 'gasto', monto: 25, moneda: 'CRC', cuenta: 'caja', nota: 'Panaderia' }),
    L({ fecha: '2026-02-30', tipo: 'ingreso', monto: 10, moneda: 'CRC', cuenta: 'banco', nota: 'sueldo' }),
    L({ fecha: '2026-12-25', tipo: 'venta', monto: 40, moneda: 'CRC', cuenta: 'tienda', nota: 'pedido' }),
    L({ fecha: '2026-12-10', tipo: 'gasto', monto: 0, moneda: 'CRC', cuenta: 'efectivo', nota: 'cero' }),
    L({ fecha: '2026-12-11', tipo: 'remesa', monto: 50, moneda: 'USD', cuenta: 'western', nota: 'familia' }),
    L({ fecha: '2026-12-12', tipo: 'ingreso', monto: 100, moneda: 'USD', cuenta: 'mixta', nota: 'usd' }),
    L({ fecha: '2026-12-13', tipo: 'ingreso', monto: 200, moneda: 'CRC', cuenta: 'mixta', nota: 'crc' }),
    L({ fecha: '2026-12-14', tipo: 'préstamo', monto: 300, moneda: 'CRC' }),
    L({ fecha: '2026-12-05', tipo: 'mover', monto: 15, moneda: 'CRC', cuenta: 'origen', nota: 'suelto' }),
    L({ fecha: '2026-12-06', tipo: 'mover', monto: 80, moneda: 'CRC', cuenta: 'sobre', nota: 'a cartera' }),
    L({ fecha: '2026-12-06', tipo: 'mover', monto: 70, moneda: 'CRC', cuenta: 'cartera', nota: 'de sobre' }),
    L({ fecha: '2026-12-07', tipo: 'deuda', monto: 100, moneda: 'CRC', cuenta: 'visa', nota: 'corte' }),
    L({ fecha: '2026-12-08', tipo: 'abono', monto: 150, moneda: 'CRC', cuenta: 'visa', nota: 'pago' }),
    L({ fecha: '2026-12-01', tipo: 'programa', monto: 7, moneda: 'CRC', cuenta: 'meta', nota: 'viaje' }),
    L({ fecha: '2026-12-15', tipo: 'ingreso', monto: 40, moneda: 'CRC', cuenta: 'ahorro', nota: 'base' }),
    L({ fecha: '2026-12-16', tipo: 'prestamo', monto: 80, moneda: 'CRC', cuenta: 'pedro', nota: 'presté' }),
  ];
}

const MENSUAL_VISA = P({
  sujeto: 'visa',
  cantidad: 200,
  moneda: 'USD',
  ritmo: { unidad: 'mes', cada: 1 },
  ancla: { tipo: 'dia_mes', dia: 15 },
  desde: '2026-11-15',
});

describe('v6 · compatibilidad con la tajada 5', () => {
  test('el libro de v5 sin cruce de monedas no emite la clase 16', () => {
    const dichos: Dicho[] = [
      S({ nombre: 'ahorro', cantidad: 1, moneda: 'CRC' }),
      D({ direccion: 'me_deben', nombre: 'pedro', cantidad: 10, moneda: 'CRC' }),
    ];
    const out = auditar(libroCatorceClases(), [MENSUAL_VISA], HOY, dichos);
    assert.equal(deClase(out, 'abono_en_otra_moneda_sin_cambio').length, 0);
    assert.equal(out.length, 15);
  });
});

describe('16 · abono_en_otra_moneda_sin_cambio', () => {
  test('deuda en NIO abonada en USD sin cambio dispara y nombra entidad, monedas y montos', () => {
    const out = auditar(libroCarlosCruzado());
    const h = deClase(out, 'abono_en_otra_moneda_sin_cambio');
    assert.equal(h.length, 1);
    assert.equal(h[0].severidad, 'sospecha');
    assert.deepEqual(h[0].lineas, [0, 1]);
    assert.match(h[0].detalle, /Carlos/);
    assert.match(h[0].detalle, /3600/);
    assert.match(h[0].detalle, /NIO/);
    assert.match(h[0].detalle, /100/);
    assert.match(h[0].detalle, /USD/);
    assert.equal(h[0].detalle.includes('3600 NIO'), true);
    assert.equal(h[0].detalle.includes('100 USD'), true);
    assertNeutral(h);
    assertSinTasaNiConversion(h);
  });

  test('línea de cambio de esa entidad y ese par apaga el hallazgo', () => {
    const conNota = auditar([
      ...libroCarlosCruzado(),
      L({
        fecha: '2026-12-08',
        tipo: 'cambio',
        monto: 100,
        moneda: 'USD',
        cuenta: 'Carlos',
        nota: 'a 3600 NIO',
      }),
    ]);
    assert.equal(deClase(conNota, 'abono_en_otra_moneda_sin_cambio').length, 0);

    const conPar = auditar([
      ...libroCarlosCruzado(),
      L({
        fecha: '2026-12-08',
        tipo: 'cambio',
        monto: 100,
        moneda: 'USD/NIO',
        cuenta: 'Carlos',
        nota: 'cruce',
      }),
    ]);
    assert.equal(deClase(conPar, 'abono_en_otra_moneda_sin_cambio').length, 0);

    const conParInverso = auditar([
      ...libroCarlosCruzado(),
      L({
        fecha: '2026-12-08',
        tipo: 'cambio',
        monto: 100,
        moneda: 'NIO/USD',
        cuenta: 'Carlos',
        nota: 'cruce',
      }),
    ]);
    assert.equal(deClase(conParInverso, 'abono_en_otra_moneda_sin_cambio').length, 0);

    const conFlecha = auditar([
      ...libroCarlosCruzado(),
      L({
        fecha: '2026-12-08',
        tipo: 'cambio',
        monto: 100,
        moneda: 'USD->NIO',
        cuenta: 'Carlos',
        nota: 'cruce',
      }),
    ]);
    assert.equal(deClase(conFlecha, 'abono_en_otra_moneda_sin_cambio').length, 0);
  });

  test('cambio de otra entidad o de otro par no apaga el hallazgo', () => {
    const otraEntidad = auditar([
      ...libroCarlosCruzado(),
      L({
        fecha: '2026-12-08',
        tipo: 'cambio',
        monto: 100,
        moneda: 'USD',
        cuenta: 'Maria',
        nota: 'a 3600 NIO',
      }),
    ]);
    const hEntidad = deClase(otraEntidad, 'abono_en_otra_moneda_sin_cambio');
    assert.equal(hEntidad.length, 1);
    assert.match(hEntidad[0].detalle, /Carlos/);

    const otroPar = auditar([
      ...libroCarlosCruzado(),
      L({
        fecha: '2026-12-08',
        tipo: 'cambio',
        monto: 100,
        moneda: 'USD',
        cuenta: 'Carlos',
        nota: 'a 90 EUR',
      }),
    ]);
    const hPar = deClase(otroPar, 'abono_en_otra_moneda_sin_cambio');
    assert.equal(hPar.length, 1);
    assert.match(hPar[0].detalle, /NIO/);
    assert.match(hPar[0].detalle, /USD/);
  });

  test('cuenta de dos monedas sin deuda ni abono no dispara la clase 16', () => {
    const out = auditar([
      L({ fecha: '2026-12-12', tipo: 'ingreso', monto: 100, moneda: 'USD', cuenta: 'mixta', nota: 'usd' }),
      L({ fecha: '2026-12-13', tipo: 'gasto', monto: 200, moneda: 'NIO', cuenta: 'mixta', nota: 'nio' }),
    ]);
    assert.equal(deClase(out, 'abono_en_otra_moneda_sin_cambio').length, 0);
    assert.equal(deClase(out, 'cuenta_en_dos_monedas').length, 1);
  });

  test('préstamo en NIO con abono en USD dispara; con cambio no dispara', () => {
    const cruzado = auditar([
      L({ fecha: '2026-12-01', tipo: 'prestamo', monto: 3600, moneda: 'NIO', cuenta: 'Carlos', nota: 'presté' }),
      L({ fecha: '2026-12-08', tipo: 'abono', monto: 100, moneda: 'USD', cuenta: 'Carlos', nota: 'devolución' }),
    ]);
    const h = deClase(cruzado, 'abono_en_otra_moneda_sin_cambio');
    assert.equal(h.length, 1);
    assert.equal(h[0].severidad, 'sospecha');
    assert.deepEqual(h[0].lineas, [0, 1]);
    assert.match(h[0].detalle, /Carlos/);
    assert.match(h[0].detalle, /3600 NIO/);
    assert.match(h[0].detalle, /100 USD/);
    assertNeutral(h);
    assertSinTasaNiConversion(h);

    const cubierto = auditar([
      L({ fecha: '2026-12-01', tipo: 'prestamo', monto: 3600, moneda: 'NIO', cuenta: 'Carlos', nota: 'presté' }),
      L({ fecha: '2026-12-08', tipo: 'abono', monto: 100, moneda: 'USD', cuenta: 'Carlos', nota: 'devolución' }),
      L({
        fecha: '2026-12-08',
        tipo: 'cambio',
        monto: 100,
        moneda: 'USD',
        cuenta: 'Carlos',
        nota: 'a 3600 NIO',
      }),
    ]);
    assert.equal(deClase(cubierto, 'abono_en_otra_moneda_sin_cambio').length, 0);
  });

  test('deuda en NIO y deuda en USD con abono en USD no dispara', () => {
    const out = auditar([
      L({ fecha: '2026-12-01', tipo: 'deuda', monto: 3600, moneda: 'NIO', cuenta: 'Carlos', nota: 'nio' }),
      L({ fecha: '2026-12-02', tipo: 'deuda', monto: 200, moneda: 'USD', cuenta: 'Carlos', nota: 'usd' }),
      L({ fecha: '2026-12-08', tipo: 'abono', monto: 100, moneda: 'USD', cuenta: 'Carlos', nota: 'pago' }),
    ]);
    assert.equal(deClase(out, 'abono_en_otra_moneda_sin_cambio').length, 0);
  });

  test('nombres de moneda en la nota del cambio también cubren el par', () => {
    const out = auditar([
      ...libroCarlosCruzado(),
      L({
        fecha: '2026-12-08',
        tipo: 'cambio',
        monto: 100,
        moneda: 'USD',
        cuenta: 'caja',
        nota: 'Carlos dolares a cordobas',
      }),
    ]);
    assert.equal(deClase(out, 'abono_en_otra_moneda_sin_cambio').length, 0);
  });
});

describe('v6 · orden de las 16 clases, tono y pureza', () => {
  test('las 16 clases salen en orden canónico y la 16 va al final', () => {
    const dichos: Dicho[] = [
      S({ nombre: 'ahorro', cantidad: 1, moneda: 'CRC' }),
      D({ direccion: 'me_deben', nombre: 'pedro', cantidad: 10, moneda: 'CRC' }),
    ];
    const libro = [
      ...libroCatorceClases(),
      L({ fecha: '2026-12-17', tipo: 'deuda', monto: 3600, moneda: 'NIO', cuenta: 'Carlos', nota: 'corte' }),
      L({ fecha: '2026-12-18', tipo: 'abono', monto: 100, moneda: 'USD', cuenta: 'Carlos', nota: 'pago' }),
    ];
    const out = auditar(libro, [MENSUAL_VISA], HOY, dichos);
    assert.equal(ORDEN_CLASES.length, 16);
    assert.equal(ORDEN_CLASES[14], 'programa_recurrente_sin_hecho');
    assert.equal(ORDEN_CLASES[15], 'abono_en_otra_moneda_sin_cambio');
    const clases = out.map((h) => h.clase);
    for (const clase of ORDEN_CLASES) {
      assert.equal(clases.includes(clase), true, `falta la clase ${clase}`);
    }
    assert.equal(out[out.length - 1].clase, 'abono_en_otra_moneda_sin_cambio');
    assert.equal(out[out.length - 1].severidad, 'sospecha');
    assertOrdenCanonico(out);
    assertNeutral(out);
    const cruce = deClase(out, 'abono_en_otra_moneda_sin_cambio');
    assert.equal(cruce.length, 1);
    assert.match(cruce[0].detalle, /Carlos/);
    assert.match(cruce[0].detalle, /3600 NIO/);
    assert.match(cruce[0].detalle, /100 USD/);
    assertSinTasaNiConversion(cruce);
  });

  test('no muta lineas; la misma entrada produce la misma salida', () => {
    const lineas = libroCarlosCruzado().map((l) => Object.freeze({ ...l }));
    const copia = lineas.map((l) => ({ ...l }));
    Object.freeze(lineas);
    const a = auditarLibro(lineas, { hoy: HOY });
    const b = auditarLibro(lineas, { hoy: HOY });
    assert.deepEqual(lineas, copia);
    assert.deepEqual(a, b);
    assert.equal(deClase(a, 'abono_en_otra_moneda_sin_cambio').length, 1);
  });

  test('los fuentes no usan Date, Intl, Temporal, performance, Math.random ni escrituras', () => {
    const archivos = readdirSync(DIR).filter((n) => n.endsWith('.ts') && !n.endsWith('.test.ts'));
    for (const nombre of archivos) {
      const src = readFileSync(join(DIR, nombre), 'utf8');
      assert.equal(/\bDate\.now\s*\(/.test(src), false, `${nombre} llama Date.now`);
      assert.equal(/\bnew Date\s*\(/.test(src), false, `${nombre} llama new Date`);
      assert.equal(/\bIntl\b/.test(src), false, `${nombre} usa Intl`);
      assert.equal(/\bTemporal\b/.test(src), false, `${nombre} usa Temporal`);
      assert.equal(/\bperformance\b/.test(src), false, `${nombre} usa performance`);
      assert.equal(/\bMath\.random\s*\(/.test(src), false, `${nombre} llama Math.random`);
      assert.equal(/\bwriteFile/.test(src), false, `${nombre} escribe archivos`);
    }
  });
});
