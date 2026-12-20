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
import { diaSemanaNumero } from './fecha.ts';
import { ORDEN_CLASES } from './tipos.ts';

const DIR = dirname(fileURLToPath(import.meta.url));
const HOY = '2026-12-19';

const ACUSATORIO =
  /anotaste|olvidaste|duplicaste|debiste|error del usuario|tu culpa|mal anotad|miente|incorrecto|equivocad|dej[oó] de pagar/i;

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
    assert.equal(/dej[oó] de pagar/i.test(h.detalle), false, `detalle atribuye impago: ${h.detalle}`);
    assert.ok(h.detalle.length > 0);
    const copia = h.lineas.slice().sort((a, b) => a - b);
    assert.deepEqual(h.lineas, copia, 'lineas debe ir ordenado ascendente');
  }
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

describe('v5 · compatibilidad con la tajada 4', () => {
  test('sin programasRecurrentes, undefined y [] la salida es idéntica a v4', () => {
    const libro = libroCatorceClases();
    const dichos: Dicho[] = [
      S({ nombre: 'ahorro', cantidad: 1, moneda: 'CRC' }),
      D({ direccion: 'me_deben', nombre: 'pedro', cantidad: 10, moneda: 'CRC' }),
    ];
    const v4 = auditarLibro(libro, { hoy: HOY, dichos });
    const undef = auditarLibro(libro, { hoy: HOY, dichos, programasRecurrentes: undefined });
    const vacio = auditarLibro(libro, { hoy: HOY, dichos, programasRecurrentes: [] });
    const sin = auditarLibro(libro, { hoy: HOY, dichos });
    assert.deepEqual(undef, v4);
    assert.deepEqual(vacio, v4);
    assert.deepEqual(sin, v4);
    assert.equal(deClase(v4, 'programa_recurrente_sin_hecho').length, 0);
    assert.equal(v4.length, 14);
  });

  test('sin hoy válido la clase 15 no emite', () => {
    const programas = [MENSUAL_VISA];
    const ausente = auditarLibro([], { hoy: undefined as unknown as string, programasRecurrentes: programas });
    assert.equal(ausente.length, 1);
    assert.equal(ausente[0].clase, 'fecha_invalida');
    assert.equal(deClase(ausente, 'programa_recurrente_sin_hecho').length, 0);

    const invalido = auditarLibro([], { hoy: '2025-02-29', programasRecurrentes: programas });
    assert.equal(invalido.length, 1);
    assert.equal(invalido[0].clase, 'fecha_invalida');
    assert.equal(deClase(invalido, 'programa_recurrente_sin_hecho').length, 0);
  });
});

describe('15 · programa_recurrente_sin_hecho', () => {
  test('mensual cumplido no emite; mensual vencido declara sujeto, fecha debida y monto', () => {
    const cumplido = auditar(
      [L({ fecha: '2026-11-15', tipo: 'abono', monto: 200, moneda: 'USD', cuenta: 'visa', nota: 'corte' })],
      [MENSUAL_VISA],
    );
    assert.equal(deClase(cumplido, 'programa_recurrente_sin_hecho').length, 0);
    assertNeutral(cumplido);

    const vencido = auditar([], [MENSUAL_VISA]);
    const h = deClase(vencido, 'programa_recurrente_sin_hecho');
    assert.equal(h.length, 1);
    assert.equal(h[0].severidad, 'sospecha');
    assert.deepEqual(h[0].lineas, []);
    assert.match(h[0].detalle, /visa/);
    assert.match(h[0].detalle, /2026-11-15/);
    assert.match(h[0].detalle, /200/);
    assert.match(h[0].detalle, /USD/);
    assertNeutral(h);
  });

  test('regla de mes corto: día 31 cae en 28/29 de febrero y en 30 de abril', () => {
    const programa = P({
      sujeto: 'renta',
      cantidad: 500,
      moneda: 'CRC',
      ritmo: { unidad: 'mes', cada: 1 },
      ancla: { tipo: 'dia_mes', dia: 31 },
      desde: '2026-01-31',
    });
    const out = auditar([], [programa], '2026-05-15');
    const h = deClase(out, 'programa_recurrente_sin_hecho');
    assert.deepEqual(
      h.map((x) => x.detalle.match(/\d{4}-\d{2}-\d{2}/)?.[0]),
      ['2026-01-31', '2026-02-28', '2026-03-31', '2026-04-30'],
    );
    assertNeutral(h);

    const bisiesto = auditar(
      [],
      [
        P({
          sujeto: 'renta',
          cantidad: 500,
          moneda: 'CRC',
          ritmo: { unidad: 'mes', cada: 1 },
          ancla: { tipo: 'dia_mes', dia: 31 },
          desde: '2024-01-31',
        }),
      ],
      '2024-03-15',
    );
    const hb = deClase(bisiesto, 'programa_recurrente_sin_hecho');
    assert.deepEqual(
      hb.map((x) => x.detalle.match(/\d{4}-\d{2}-\d{2}/)?.[0]),
      ['2024-01-31', '2024-02-29'],
    );
  });

  test('semanal cumplido por día de semana no emite; semanal vencido sí', () => {
    assert.equal(diaSemanaNumero('2026-12-07'), 1);
    const programa = P({
      sujeto: 'gimnasio',
      cantidad: 15,
      moneda: 'USD',
      ritmo: { unidad: 'semana', cada: 1 },
      ancla: { tipo: 'dia_semana', dia: 'lunes' },
      desde: '2026-12-07',
    });
    const cumplido = auditar(
      [L({ fecha: '2026-12-07', tipo: 'gasto', monto: 15, moneda: 'USD', cuenta: 'gimnasio', nota: 'semana' })],
      [programa],
    );
    assert.equal(deClase(cumplido, 'programa_recurrente_sin_hecho').length, 0);

    const vencido = auditar([], [programa]);
    const h = deClase(vencido, 'programa_recurrente_sin_hecho');
    assert.equal(h.length, 1);
    assert.match(h[0].detalle, /gimnasio/);
    assert.match(h[0].detalle, /2026-12-07/);
    assert.match(h[0].detalle, /15/);
    assert.match(h[0].detalle, /USD/);
    assertNeutral(h);
  });

  test('quincenal desde fecha de inicio: cumplido sin hallazgo y vencido con hallazgo', () => {
    const programa = P({
      sujeto: 'ahorro',
      cantidad: 40,
      moneda: 'CRC',
      ritmo: { unidad: 'dia', cada: 15 },
      ancla: { tipo: 'fecha_inicio', fecha: '2026-11-15' },
    });
    const cumplido = auditar(
      [
        L({ fecha: '2026-11-15', tipo: 'ahorro', monto: 40, moneda: 'CRC', cuenta: 'ahorro', nota: 'quincena' }),
        L({ fecha: '2026-11-30', tipo: 'ahorro', monto: 40, moneda: 'CRC', cuenta: 'ahorro', nota: 'quincena' }),
      ],
      [programa],
    );
    assert.equal(deClase(cumplido, 'programa_recurrente_sin_hecho').length, 0);

    const vencido = auditar([], [programa]);
    const h = deClase(vencido, 'programa_recurrente_sin_hecho');
    assert.equal(h.length, 2);
    assert.match(h[0].detalle, /2026-11-15/);
    assert.match(h[1].detalle, /2026-11-30/);
    assertNeutral(h);
  });

  test('gracia de 10 días: el día +10 no emite; el día +11 sí', () => {
    const enGracia = auditar(
      [],
      [
        P({
          sujeto: 'visa',
          cantidad: 200,
          moneda: 'USD',
          ritmo: { unidad: 'mes', cada: 1 },
          ancla: { tipo: 'fecha_inicio', fecha: '2026-12-09' },
        }),
      ],
    );
    assert.equal(deClase(enGracia, 'programa_recurrente_sin_hecho').length, 0);

    const vencido = auditar(
      [],
      [
        P({
          sujeto: 'visa',
          cantidad: 200,
          moneda: 'USD',
          ritmo: { unidad: 'mes', cada: 1 },
          ancla: { tipo: 'fecha_inicio', fecha: '2026-12-08' },
        }),
      ],
    );
    const h = deClase(vencido, 'programa_recurrente_sin_hecho');
    assert.equal(h.length, 1);
    assert.match(h[0].detalle, /2026-12-08/);
    assertNeutral(h);
  });

  test('primera fecha debida aún no llegada no emite hallazgo', () => {
    const out = auditar(
      [],
      [
        P({
          sujeto: 'visa',
          cantidad: 200,
          moneda: 'USD',
          ritmo: { unidad: 'mes', cada: 1 },
          ancla: { tipo: 'dia_mes', dia: 25 },
          desde: '2026-12-01',
        }),
      ],
    );
    assert.equal(deClase(out, 'programa_recurrente_sin_hecho').length, 0);
    assert.deepEqual(out, []);
  });

  test('programa sin ancla va al censo y no emite hallazgo', () => {
    const sinAncla = auditar(
      [],
      [
        P({
          sujeto: 'visa',
          cantidad: 200,
          moneda: 'USD',
          ritmo: { unidad: 'mes', cada: 1 },
          ancla: null,
          desde: '2026-01-15',
        }),
        P({
          sujeto: 'luz',
          cantidad: 30,
          moneda: 'CRC',
          ritmo: { unidad: 'dia', cada: 15 },
          ancla: null,
          desde: '2026-01-01',
        }),
        P({
          sujeto: 'agua',
          cantidad: 12,
          moneda: 'CRC',
          ritmo: { unidad: 'semana', cada: 1 },
          ancla: null,
        }),
      ],
    );
    assert.equal(deClase(sinAncla, 'programa_recurrente_sin_hecho').length, 0);
    assert.deepEqual(sinAncla, []);
  });

  test('el hecho cumple por la nota aunque la cuenta no case', () => {
    const out = auditar(
      [L({ fecha: '2026-11-16', tipo: 'gasto', monto: 200, moneda: 'USD', cuenta: 'caja', nota: 'pago visa noviembre' })],
      [MENSUAL_VISA],
    );
    assert.equal(deClase(out, 'programa_recurrente_sin_hecho').length, 0);
  });

  test('viernes suelto perdido dispara aunque los viernes siguientes sí depositen', () => {
    const programa = P({
      sujeto: 'nomina',
      cantidad: 80,
      moneda: 'USD',
      ritmo: { unidad: 'semana', cada: 1 },
      ancla: { tipo: 'dia_semana', dia: 'viernes' },
      desde: '2026-11-06',
    });
    const out = auditar(
      [
        L({ fecha: '2026-11-13', tipo: 'ingreso', monto: 80, moneda: 'USD', cuenta: 'nomina', nota: 'semana' }),
        L({ fecha: '2026-11-20', tipo: 'ingreso', monto: 80, moneda: 'USD', cuenta: 'nomina', nota: 'semana' }),
      ],
      [programa],
      '2026-11-25',
    );
    const h = deClase(out, 'programa_recurrente_sin_hecho');
    assert.equal(h.length, 1);
    assert.match(h[0].detalle, /2026-11-06/);
    assert.equal(/2026-11-13/.test(h[0].detalle), false);
    assert.equal(/2026-11-20/.test(h[0].detalle), false);
    assertNeutral(h);
  });

  test('depósito 5 días tarde dentro de su propio período semanal cumple sin hallazgo', () => {
    const programa = P({
      sujeto: 'nomina',
      cantidad: 80,
      moneda: 'USD',
      ritmo: { unidad: 'semana', cada: 1 },
      ancla: { tipo: 'dia_semana', dia: 'viernes' },
      desde: '2026-11-06',
    });
    const out = auditar(
      [L({ fecha: '2026-11-11', tipo: 'ingreso', monto: 80, moneda: 'USD', cuenta: 'nomina', nota: 'tarde' })],
      [programa],
      '2026-11-17',
    );
    assert.equal(deClase(out, 'programa_recurrente_sin_hecho').length, 0);
    assert.deepEqual(out, []);
  });

  test('dos viernes perdidos seguidos disparan dos hallazgos aunque el tercero reanude', () => {
    const programa = P({
      sujeto: 'nomina',
      cantidad: 80,
      moneda: 'USD',
      ritmo: { unidad: 'semana', cada: 1 },
      ancla: { tipo: 'dia_semana', dia: 'viernes' },
      desde: '2026-11-06',
    });
    const out = auditar(
      [L({ fecha: '2026-11-20', tipo: 'ingreso', monto: 80, moneda: 'USD', cuenta: 'nomina', nota: 'reanuda' })],
      [programa],
      '2026-11-25',
    );
    const h = deClase(out, 'programa_recurrente_sin_hecho');
    assert.equal(h.length, 2);
    assert.match(h[0].detalle, /2026-11-06/);
    assert.match(h[1].detalle, /2026-11-13/);
    assertNeutral(h);
  });

  test('dos períodos vencidos sin hecho emiten dos hallazgos; un hecho no cumple dos períodos', () => {
    const programa = P({
      sujeto: 'visa',
      cantidad: 200,
      moneda: 'USD',
      ritmo: { unidad: 'mes', cada: 1 },
      ancla: { tipo: 'fecha_inicio', fecha: '2026-10-15' },
    });
    const dos = auditar([], [programa]);
    const h = deClase(dos, 'programa_recurrente_sin_hecho');
    assert.equal(h.length, 2);
    assert.match(h[0].detalle, /2026-10-15/);
    assert.match(h[1].detalle, /2026-11-15/);
    assertNeutral(h);

    const unHecho = auditar(
      [L({ fecha: '2026-10-15', tipo: 'abono', monto: 200, moneda: 'USD', cuenta: 'visa', nota: 'octubre' })],
      [programa],
    );
    const resto = deClase(unHecho, 'programa_recurrente_sin_hecho');
    assert.equal(resto.length, 1);
    assert.match(resto[0].detalle, /2026-11-15/);
    assert.equal(/2026-10-15/.test(resto[0].detalle), false);
  });
});

describe('v5 · orden de las 15 clases, tono y pureza', () => {
  test('un hallazgo de cada clase 1..15 en orden canónico', () => {
    const dichos: Dicho[] = [
      S({ nombre: 'ahorro', cantidad: 1, moneda: 'CRC' }),
      D({ direccion: 'me_deben', nombre: 'pedro', cantidad: 10, moneda: 'CRC' }),
    ];
    const out = auditar(libroCatorceClases(), [MENSUAL_VISA], HOY, dichos);
    // Tajada 6: ORDEN_CLASES grew to 16 classes with class 16 (abono_en_otra_moneda_sin_cambio).
    assert.equal(ORDEN_CLASES.slice(0, 15).length, 15);
    assert.equal(ORDEN_CLASES[14], 'programa_recurrente_sin_hecho');
    assert.equal(out.length, 15);
    assert.deepEqual(
      out.map((h) => h.clase),
      // Tajada 6: ORDEN_CLASES grew to 16 classes with class 16 (abono_en_otra_moneda_sin_cambio).
      [...ORDEN_CLASES.slice(0, 15)],
    );
    assertOrdenCanonico(out);
    assertNeutral(out);
    assert.equal(out[14].severidad, 'sospecha');
    assert.match(out[14].detalle, /visa/);
    assert.match(out[14].detalle, /2026-11-15/);
    assert.match(out[14].detalle, /200/);
    assert.match(out[14].detalle, /USD/);
    assert.equal(/dej[oó] de pagar/i.test(out[14].detalle), false);
  });

  test('no muta lineas ni programasRecurrentes; la misma entrada produce la misma salida', () => {
    const lineas = [
      Object.freeze(L({ fecha: '2026-11-15', tipo: 'abono', monto: 200, moneda: 'USD', cuenta: 'visa', nota: 'corte' })),
    ];
    const programas = [Object.freeze({ ...MENSUAL_VISA, ritmo: Object.freeze({ ...MENSUAL_VISA.ritmo }), ancla: Object.freeze({ ...(MENSUAL_VISA.ancla as object) }) })];
    const copiaLineas = lineas.map((l) => ({ ...l }));
    const copiaProgramas = programas.map((p) => ({ ...p, ritmo: { ...p.ritmo }, ancla: p.ancla ? { ...p.ancla } : null }));
    Object.freeze(lineas);
    Object.freeze(programas);
    /* ENMIENDA DE CANON (1.3.963): molde de tipado solamente
     * en las dos llamadas; los programas son los medidos. */
    const a = auditarLibro(lineas, { hoy: HOY, programasRecurrentes: programas as never });
    const b = auditarLibro(lineas, { hoy: HOY, programasRecurrentes: programas as never });
    assert.deepEqual(lineas, copiaLineas);
    assert.deepEqual(programas, copiaProgramas);
    assert.deepEqual(a, b);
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
