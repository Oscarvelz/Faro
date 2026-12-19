import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { auditarLibro } from './index.ts';
import type { ClaseHallazgo, Hallazgo, LineaLibro } from './index.ts';

const DIR = dirname(fileURLToPath(import.meta.url));
const HOY = '2026-12-19';

const ORDEN: ClaseHallazgo[] = [
  'duplicada_exacta',
  'duplicada_cercana',
  'fecha_invalida',
  'fecha_futura',
  'monto_roto',
  'remesa_sin_direccion',
  'cuenta_en_dos_monedas',
  'prestamo_sin_nombre',
];

const ACUSATORIO =
  /anotaste|olvidaste|duplicaste|debiste|error del usuario|tu culpa|mal anotad/i;

function L(parcial: Partial<LineaLibro> & Pick<LineaLibro, 'fecha' | 'tipo' | 'monto' | 'moneda'>): LineaLibro {
  return { ...parcial };
}

function auditar(lineas: readonly LineaLibro[], hoy = HOY): Hallazgo[] {
  return auditarLibro(lineas, { hoy });
}

function clases(hallazgos: Hallazgo[]): ClaseHallazgo[] {
  return hallazgos.map((h) => h.clase);
}

function deClase(hallazgos: Hallazgo[], clase: ClaseHallazgo): Hallazgo[] {
  return hallazgos.filter((h) => h.clase === clase);
}

function assertOrdenCanonico(hallazgos: Hallazgo[]): void {
  for (let i = 1; i < hallazgos.length; i++) {
    const prev = hallazgos[i - 1];
    const cur = hallazgos[i];
    const ip = ORDEN.indexOf(prev.clase);
    const ic = ORDEN.indexOf(cur.clase);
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

function libroSemilla(): LineaLibro[] {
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
  ];
}

describe('libro vacío y libro limpio', () => {
  test('libro vacío → []', () => {
    assert.deepEqual(auditar([]), []);
  });

  test('libro limpio → []', () => {
    const limpio: LineaLibro[] = [
      L({ fecha: '2026-12-01', tipo: 'ingreso', monto: 100, moneda: 'CRC', cuenta: 'caja', nota: 'sueldo' }),
      L({ fecha: '2026-12-02', tipo: 'gasto', monto: 20, moneda: 'CRC', cuenta: 'caja', nota: 'bus' }),
      L({ fecha: '2026-12-03', tipo: 'remesa enviada', monto: 15, moneda: 'USD', cuenta: 'banco', nota: 'Ana' }),
      L({ fecha: '2026-12-04', tipo: 'préstamo', monto: 50, moneda: 'CRC', cuenta: 'Luis', nota: '' }),
      L({ fecha: '2024-02-29', tipo: 'programa', monto: 1, moneda: 'CRC', cuenta: 'meta', nota: 'viaje' }),
      // Tajada 3: class 12 (programa_vencido_sin_hecho) brought overdue unfulfilled programs into scope.
      L({ fecha: '2024-02-29', tipo: 'ahorro', monto: 1, moneda: 'CRC', cuenta: 'meta', nota: 'viaje' }),
    ];
    assert.deepEqual(auditar(limpio), []);
  });
});

describe('parámetro hoy inválido', () => {
  const libro = libroSemilla();

  for (const hoy of ['2025-02-29', '2026-13-01', '', 'hoy', '2026-02-30', '05/12/2026']) {
    test(`hoy=${JSON.stringify(hoy)} → un solo fecha_invalida y se detiene`, () => {
      const out = auditarLibro(libro, { hoy });
      assert.equal(out.length, 1);
      assert.equal(out[0].clase, 'fecha_invalida');
      assert.equal(out[0].severidad, 'hecho');
      assert.deepEqual(out[0].lineas, []);
      assert.match(out[0].detalle, /El parámetro «hoy» no es una fecha ISO válida \(YYYY-MM-DD\)\./);
      assert.match(out[0].detalle, /Valor observado:/);
      assert.equal(ACUSATORIO.test(out[0].detalle), false);
    });
  }

  test('hoy ausente en tiempo de ejecución también se detiene', () => {
    const out = auditarLibro(libro, {} as { hoy: string });
    assert.equal(out.length, 1);
    assert.deepEqual(out[0].lineas, []);
    assert.match(out[0].detalle, /Valor observado: «undefined»/);
  });
});

describe('libro semilla con las 8 clases', () => {
  test('un hallazgo de cada clase, severidades, índices y orden', () => {
    const out = auditar(libroSemilla());
    assert.equal(out.length, 8);
    assert.deepEqual(clases(out), ORDEN);
    assertOrdenCanonico(out);
    assertNeutral(out);

    assert.equal(out[0].severidad, 'hecho');
    assert.deepEqual(out[0].lineas, [0, 1]);

    assert.equal(out[1].severidad, 'sospecha');
    assert.deepEqual(out[1].lineas, [0, 1, 2]);

    assert.equal(out[2].severidad, 'hecho');
    assert.deepEqual(out[2].lineas, [3]);

    assert.equal(out[3].severidad, 'hecho');
    assert.deepEqual(out[3].lineas, [4]);

    assert.equal(out[4].severidad, 'hecho');
    assert.deepEqual(out[4].lineas, [5]);

    assert.equal(out[5].severidad, 'hecho');
    assert.deepEqual(out[5].lineas, [6]);

    assert.equal(out[6].severidad, 'sospecha');
    assert.deepEqual(out[6].lineas, [7, 8]);
    assert.match(out[6].detalle, /mixta/);
    assert.match(out[6].detalle, /CRC/);
    assert.match(out[6].detalle, /USD/);

    assert.equal(out[7].severidad, 'hecho');
    assert.deepEqual(out[7].lineas, [9]);
  });

  test('el orden de clases no depende de dónde estén los hallazgos en el libro', () => {
    const original = libroSemilla();
    const invertido = original.slice().reverse();
    const out = auditar(invertido);
    assert.deepEqual(clases(out), ORDEN);
    assert.equal(out.length, 8);
    assert.deepEqual(out[0].lineas, [8, 9]);
    assert.deepEqual(out[1].lineas, [7, 8, 9]);
    assert.deepEqual(out[2].lineas, [6]);
    assert.deepEqual(out[3].lineas, [5]);
    assert.deepEqual(out[4].lineas, [4]);
    assert.deepEqual(out[5].lineas, [3]);
    assert.deepEqual(out[6].lineas, [1, 2]);
    assert.deepEqual(out[7].lineas, [0]);
    assertOrdenCanonico(out);
  });
});

describe('1 · duplicada_exacta', () => {
  test('dos líneas idénticas, incluida cuenta ausente como vacía', () => {
    const out = auditar([
      L({ fecha: '2026-12-01', tipo: 'gasto', monto: 10, moneda: 'CRC', nota: 'pan' }),
      L({ fecha: '2026-12-01', tipo: 'gasto', monto: 10, moneda: 'CRC', cuenta: '', nota: 'pan' }),
    ]);
    const d = deClase(out, 'duplicada_exacta');
    assert.equal(d.length, 1);
    assert.equal(d[0].severidad, 'hecho');
    assert.deepEqual(d[0].lineas, [0, 1]);
    assert.match(d[0].detalle, /idénticas en fecha, tipo, monto, moneda, cuenta y nota/);
    assert.equal(deClase(out, 'duplicada_cercana').length, 0);
  });

  test('tres copias forman un solo grupo', () => {
    const fila = L({ fecha: '2026-12-01', tipo: 'gasto', monto: 10, moneda: 'CRC', cuenta: 'caja', nota: 'pan' });
    const out = auditar([fila, { ...fila }, { ...fila }]);
    const d = deClase(out, 'duplicada_exacta');
    assert.equal(d.length, 1);
    assert.deepEqual(d[0].lineas, [0, 1, 2]);
  });

  test('la nota cruda distingue mayúsculas: no es exacta', () => {
    const out = auditar([
      L({ fecha: '2026-12-01', tipo: 'gasto', monto: 10, moneda: 'CRC', cuenta: 'caja', nota: 'Pan' }),
      L({ fecha: '2026-12-01', tipo: 'gasto', monto: 10, moneda: 'CRC', cuenta: 'caja', nota: 'pan' }),
    ]);
    assert.equal(deClase(out, 'duplicada_exacta').length, 0);
    assert.equal(deClase(out, 'duplicada_cercana').length, 1);
  });

  test('dos grupos exactos se ordenan por el primer índice', () => {
    const a = L({ fecha: '2026-12-01', tipo: 'gasto', monto: 10, moneda: 'CRC', nota: 'a' });
    const b = L({ fecha: '2026-12-02', tipo: 'gasto', monto: 11, moneda: 'CRC', nota: 'b' });
    const out = auditar([a, b, { ...b }, { ...a }]);
    const d = deClase(out, 'duplicada_exacta');
    assert.equal(d.length, 2);
    assert.deepEqual(d[0].lineas, [0, 3]);
    assert.deepEqual(d[1].lineas, [1, 2]);
  });
});

describe('2 · duplicada_cercana', () => {
  test('notas que solo cambian caso, acento, espacio o puntuación', () => {
    const base = { fecha: '2026-12-01', tipo: 'gasto', monto: 10, moneda: 'CRC', cuenta: 'caja' } as const;
    const out = auditar([
      L({ ...base, nota: 'Canción  rara!' }),
      L({ ...base, nota: 'cancion rara' }),
    ]);
    assert.equal(deClase(out, 'duplicada_exacta').length, 0);
    const c = deClase(out, 'duplicada_cercana');
    assert.equal(c.length, 1);
    assert.equal(c[0].severidad, 'sospecha');
    assert.deepEqual(c[0].lineas, [0, 1]);
  });

  test('un par con la misma nota cruda emite solo duplicada_exacta', () => {
    const fila = L({
      fecha: '2026-12-01',
      tipo: 'gasto',
      monto: 10,
      moneda: 'CRC',
      cuenta: 'caja',
      nota: 'igual',
    });
    const out = auditar([fila, { ...fila }]);
    assert.equal(deClase(out, 'duplicada_exacta').length, 1);
    assert.equal(deClase(out, 'duplicada_cercana').length, 0);
  });

  test('notas distintas de verdad no son cercanas', () => {
    const out = auditar([
      L({ fecha: '2026-12-01', tipo: 'gasto', monto: 10, moneda: 'CRC', cuenta: 'caja', nota: 'pan' }),
      L({ fecha: '2026-12-01', tipo: 'gasto', monto: 10, moneda: 'CRC', cuenta: 'caja', nota: 'leche' }),
    ]);
    assert.equal(deClase(out, 'duplicada_cercana').length, 0);
    assert.equal(deClase(out, 'duplicada_exacta').length, 0);
  });

  test('grupo mixto: exactas más una cercana listan todos los índices', () => {
    const out = auditar([
      L({ fecha: '2026-12-01', tipo: 'gasto', monto: 10, moneda: 'CRC', cuenta: 'caja', nota: 'Pago' }),
      L({ fecha: '2026-12-01', tipo: 'gasto', monto: 10, moneda: 'CRC', cuenta: 'caja', nota: 'Pago' }),
      L({ fecha: '2026-12-01', tipo: 'gasto', monto: 10, moneda: 'CRC', cuenta: 'caja', nota: 'pago' }),
    ]);
    assert.deepEqual(deClase(out, 'duplicada_exacta')[0].lineas, [0, 1]);
    assert.deepEqual(deClase(out, 'duplicada_cercana')[0].lineas, [0, 1, 2]);
  });
});

describe('3 · fecha_invalida', () => {
  test('imposibles, no-ISO y vacío; 2024-02-29 es válida y 2025-02-29 no', () => {
    const out = auditar([
      L({ fecha: '2026-02-30', tipo: 'gasto', monto: 1, moneda: 'CRC', nota: 'a' }),
      L({ fecha: '2025-02-29', tipo: 'gasto', monto: 1, moneda: 'CRC', nota: 'b' }),
      L({ fecha: '2026-13-01', tipo: 'gasto', monto: 1, moneda: 'CRC', nota: 'c' }),
      L({ fecha: '05/12/2026', tipo: 'gasto', monto: 1, moneda: 'CRC', nota: 'd' }),
      L({ fecha: '', tipo: 'gasto', monto: 1, moneda: 'CRC', nota: 'e' }),
      L({ fecha: '2024-02-29', tipo: 'gasto', monto: 1, moneda: 'CRC', nota: 'f' }),
    ]);
    const f = deClase(out, 'fecha_invalida');
    assert.equal(f.length, 5);
    assert.deepEqual(
      f.map((h) => h.lineas),
      [[0], [1], [2], [3], [4]],
    );
    assert.equal(deClase(out, 'fecha_futura').length, 0);
    for (const h of f) assert.equal(h.severidad, 'hecho');
  });

  test('fecha inválida no emite fecha_futura aunque el texto parezca posterior', () => {
    const out = auditar([
      L({ fecha: '2026-13-40', tipo: 'gasto', monto: 1, moneda: 'CRC', nota: 'x' }),
    ]);
    assert.equal(deClase(out, 'fecha_invalida').length, 1);
    assert.equal(deClase(out, 'fecha_futura').length, 0);
  });
});

describe('4 · fecha_futura', () => {
  test('movimiento con fecha estrictamente posterior a hoy', () => {
    const out = auditar([
      L({ fecha: '2026-12-20', tipo: 'gasto', monto: 5, moneda: 'CRC', nota: 'mañana' }),
    ]);
    const f = deClase(out, 'fecha_futura');
    assert.equal(f.length, 1);
    assert.deepEqual(f[0].lineas, [0]);
    assert.equal(f[0].severidad, 'hecho');
  });

  test('hoy mismo no es futuro; programa futuro no dispara', () => {
    const out = auditar([
      L({ fecha: HOY, tipo: 'gasto', monto: 5, moneda: 'CRC', nota: 'hoy' }),
      L({ fecha: '2026-12-25', tipo: 'programa', monto: 5, moneda: 'CRC', nota: 'meta' }),
      L({ fecha: '2026-12-25', tipo: 'PROGRAMA', monto: 5, moneda: 'CRC', nota: 'otra' }),
    ]);
    assert.equal(deClase(out, 'fecha_futura').length, 0);
  });

  test('tipos de movimiento normalizados, incluidos remesa_enviada y préstamo', () => {
    const tipos = [
      'ingreso',
      'GASTO',
      'venta',
      'préstamo',
      'deuda',
      'abono',
      'ahorro',
      'remesa_enviada',
      'Remesa Recibida',
      'mover',
    ];
    const lineas = tipos.map((tipo, i) =>
      L({
        fecha: '2026-12-21',
        tipo,
        monto: 10 + i,
        moneda: 'CRC',
        cuenta: `c${i}`,
        nota: `n${i}`,
      }),
    );
    const out = auditar(lineas);
    const f = deClase(out, 'fecha_futura');
    assert.equal(f.length, tipos.length);
    assert.deepEqual(
      f.map((h) => h.lineas[0]),
      tipos.map((_, i) => i),
    );
  });
});

describe('5 · monto_roto', () => {
  test('NaN, Infinity, 0, -10 y no-número en tiempo de ejecución', () => {
    const out = auditarLibro(
      [
        L({ fecha: '2026-12-01', tipo: 'gasto', monto: Number.NaN, moneda: 'CRC', nota: 'nan' }),
        L({ fecha: '2026-12-01', tipo: 'gasto', monto: Infinity, moneda: 'CRC', nota: 'inf' }),
        L({ fecha: '2026-12-01', tipo: 'gasto', monto: -Infinity, moneda: 'CRC', nota: '-inf' }),
        L({ fecha: '2026-12-01', tipo: 'gasto', monto: 0, moneda: 'CRC', nota: 'cero' }),
        L({ fecha: '2026-12-01', tipo: 'gasto', monto: -10, moneda: 'CRC', nota: 'neg' }),
        { fecha: '2026-12-01', tipo: 'gasto', monto: '10' as unknown as number, moneda: 'CRC', nota: 'txt' },
        L({ fecha: '2026-12-01', tipo: 'gasto', monto: 0.5, moneda: 'CRC', nota: 'ok' }),
      ],
      { hoy: HOY },
    );
    const m = deClase(out, 'monto_roto');
    assert.equal(m.length, 6);
    assert.deepEqual(
      m.map((h) => h.lineas),
      [[0], [1], [2], [3], [4], [5]],
    );
    for (const h of m) assert.equal(h.severidad, 'hecho');
  });
});

describe('6 · remesa_sin_direccion', () => {
  test('remesa desnuda sí; enviada/recibida no', () => {
    const out = auditar([
      L({ fecha: '2026-12-01', tipo: 'remesa', monto: 10, moneda: 'USD', nota: 'a' }),
      L({ fecha: '2026-12-01', tipo: 'REMESA', monto: 11, moneda: 'USD', nota: 'b' }),
      L({ fecha: '2026-12-01', tipo: 'remesa enviada', monto: 12, moneda: 'USD', nota: 'c' }),
      L({ fecha: '2026-12-01', tipo: 'remesa_recibida', monto: 13, moneda: 'USD', nota: 'd' }),
      L({ fecha: '2026-12-01', tipo: 'remesa recibida', monto: 14, moneda: 'USD', nota: 'e' }),
    ]);
    const r = deClase(out, 'remesa_sin_direccion');
    assert.equal(r.length, 2);
    assert.deepEqual(r[0].lineas, [0]);
    assert.deepEqual(r[1].lineas, [1]);
  });
});

describe('7 · cuenta_en_dos_monedas', () => {
  test('usd y USD no disparan; CRC y USD sí, con monedas ordenadas', () => {
    const misma = auditar([
      L({ fecha: '2026-12-01', tipo: 'ingreso', monto: 10, moneda: 'usd', cuenta: 'caja', nota: 'a' }),
      L({ fecha: '2026-12-02', tipo: 'gasto', monto: 3, moneda: 'USD', cuenta: 'caja', nota: 'b' }),
    ]);
    assert.equal(deClase(misma, 'cuenta_en_dos_monedas').length, 0);

    const mixta = auditar([
      L({ fecha: '2026-12-01', tipo: 'ingreso', monto: 10, moneda: 'usd', cuenta: ' caja ', nota: 'a' }),
      L({ fecha: '2026-12-02', tipo: 'gasto', monto: 3, moneda: 'crc', cuenta: 'caja', nota: 'b' }),
      L({ fecha: '2026-12-03', tipo: 'gasto', monto: 1, moneda: '', cuenta: 'caja', nota: 'c' }),
    ]);
    const h = deClase(mixta, 'cuenta_en_dos_monedas');
    assert.equal(h.length, 1);
    assert.equal(h[0].severidad, 'sospecha');
    assert.deepEqual(h[0].lineas, [0, 1]);
    assert.match(h[0].detalle, /caja/);
    assert.match(h[0].detalle, /CRC, USD/);
  });

  test('cuenta vacía no agrupa', () => {
    const out = auditar([
      L({ fecha: '2026-12-01', tipo: 'ingreso', monto: 10, moneda: 'USD', nota: 'a' }),
      L({ fecha: '2026-12-02', tipo: 'gasto', monto: 3, moneda: 'CRC', cuenta: '  ', nota: 'b' }),
    ]);
    assert.equal(deClase(out, 'cuenta_en_dos_monedas').length, 0);
  });
});

describe('8 · prestamo_sin_nombre', () => {
  test('préstamo/deuda sin cuenta ni nota fallan; con cuenta o nota quedan limpios', () => {
    const out = auditar([
      L({ fecha: '2026-12-01', tipo: 'préstamo', monto: 10, moneda: 'CRC' }),
      L({ fecha: '2026-12-01', tipo: 'deuda', monto: 11, moneda: 'CRC', cuenta: '  ', nota: '  ' }),
      L({ fecha: '2026-12-01', tipo: 'prestamo', monto: 12, moneda: 'CRC', cuenta: 'Luis' }),
      L({ fecha: '2026-12-01', tipo: 'deuda', monto: 13, moneda: 'CRC', nota: 'María' }),
      L({ fecha: '2026-12-01', tipo: 'gasto', monto: 14, moneda: 'CRC' }),
    ]);
    const p = deClase(out, 'prestamo_sin_nombre');
    assert.equal(p.length, 2);
    assert.deepEqual(p[0].lineas, [0]);
    assert.deepEqual(p[1].lineas, [1]);
    for (const h of p) assert.equal(h.severidad, 'hecho');
  });
});

describe('pureza, inmutabilidad y redacción', () => {
  test('no muta las líneas de entrada', () => {
    const lineas = libroSemilla().map((l) => Object.freeze({ ...l }));
    const copia = lineas.map((l) => ({ ...l }));
    Object.freeze(lineas);
    auditar(lineas);
    assert.deepEqual(lineas, copia);
  });

  test('la misma entrada produce la misma salida', () => {
    const libro = libroSemilla();
    assert.deepEqual(auditar(libro), auditar(libro));
  });

  test('los fuentes no usan Date, Math.random ni escrituras', () => {
    const archivos = readdirSync(DIR).filter((n) => n.endsWith('.ts') && !n.endsWith('.test.ts'));
    for (const nombre of archivos) {
      const src = readFileSync(join(DIR, nombre), 'utf8');
      assert.equal(/\bDate\.now\s*\(/.test(src), false, `${nombre} llama Date.now`);
      assert.equal(/\bnew Date\s*\(/.test(src), false, `${nombre} llama new Date`);
      assert.equal(/\bMath\.random\s*\(/.test(src), false, `${nombre} llama Math.random`);
      assert.equal(/\bwriteFile/.test(src), false, `${nombre} escribe archivos`);
    }
  });

  test('detalle de cada clase nombra lo observado, sin acusar', () => {
    assertNeutral(auditar(libroSemilla()));
  });
});
