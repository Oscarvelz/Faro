// Las formas del encargo, en los dos idiomas, con signos, sin signos y dictadas.
// Cada forma: el resultado, la operación leída y el paso declarado.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { calcular } from './calculadora.ts';
import { calculado, variantes } from './ayuda-prueba.ts';
import type { Idioma, Operacion } from './tipos.ts';

interface Caso {
  q: string;
  idioma: Idioma;
  operacion: Operacion;
  resultado: number;
  paso: string;
  redondeado?: boolean;
}

function revisar(casos: Caso[]) {
  for (const c of casos) {
    for (const v of variantes(c.q)) {
      it(`«${v}» = ${c.resultado}`, () => {
        const r = calculado(calcular(v, c.idioma));
        assert.equal(r.idioma, c.idioma);
        assert.equal(r.operacion, c.operacion);
        assert.equal(r.resultado, c.resultado);
        assert.equal(r.paso, c.paso);
        assert.equal(r.resumen, c.paso);
        assert.equal(r.redondeado, c.redondeado ?? false);
        assert.ok(r.declaraciones[0].length > 0);
      });
    }
  }
}

describe('porcentaje de una cifra nombrada en la frase', () => {
  revisar([
    { q: '¿Cuánto es el 15 por ciento de 2.300?', idioma: 'es', operacion: 'porcentaje', resultado: 345, paso: '15 por ciento de 2.300 = 0,15 × 2.300 = 345' },
    { q: '¿Cuánto es el 20 por ciento de 450?', idioma: 'es', operacion: 'porcentaje', resultado: 90, paso: '20 por ciento de 450 = 0,2 × 450 = 90' },
    { q: '¿Cuánto es el 15% de 2.300?', idioma: 'es', operacion: 'porcentaje', resultado: 345, paso: '15 por ciento de 2.300 = 0,15 × 2.300 = 345' },
    { q: 'What is 20 percent of 450?', idioma: 'en', operacion: 'porcentaje', resultado: 90, paso: '20 percent of 450 = 0.2 × 450 = 90' },
    { q: 'What is 15 percent of 2,300?', idioma: 'en', operacion: 'porcentaje', resultado: 345, paso: '15 percent of 2,300 = 0.15 × 2,300 = 345' },
    { q: "What's 20% of 450?", idioma: 'en', operacion: 'porcentaje', resultado: 90, paso: '20 percent of 450 = 0.2 × 450 = 90' },
    { q: 'What is 20 per cent of 450?', idioma: 'en', operacion: 'porcentaje', resultado: 90, paso: '20 percent of 450 = 0.2 × 450 = 90' },
  ]);
});

describe('fracción de una cifra', () => {
  revisar([
    { q: '¿Cuánto es la mitad de 450?', idioma: 'es', operacion: 'fraccion', resultado: 225, paso: 'la mitad de 450 = 450 × 1 ÷ 2 = 225' },
    { q: '¿Cuánto es un tercio de 900?', idioma: 'es', operacion: 'fraccion', resultado: 300, paso: 'un tercio de 900 = 900 × 1 ÷ 3 = 300' },
    { q: '¿Cuánto es la cuarta parte de 1.000?', idioma: 'es', operacion: 'fraccion', resultado: 250, paso: 'la cuarta parte de 1.000 = 1.000 × 1 ÷ 4 = 250' },
    { q: '¿Cuánto son tres cuartos de 800?', idioma: 'es', operacion: 'fraccion', resultado: 600, paso: 'tres cuartos de 800 = 800 × 3 ÷ 4 = 600' },
    { q: '¿Cuánto son dos tercios de 900?', idioma: 'es', operacion: 'fraccion', resultado: 600, paso: 'dos tercios de 900 = 900 × 2 ÷ 3 = 600' },
    { q: '¿Cuánto son las dos terceras partes de 900?', idioma: 'es', operacion: 'fraccion', resultado: 600, paso: 'dos terceras partes de 900 = 900 × 2 ÷ 3 = 600' },
    { q: 'What is half of 450?', idioma: 'en', operacion: 'fraccion', resultado: 225, paso: 'half of 450 = 450 × 1 ÷ 2 = 225' },
    { q: 'What is a third of 900?', idioma: 'en', operacion: 'fraccion', resultado: 300, paso: 'a third of 900 = 900 × 1 ÷ 3 = 300' },
    { q: 'What is two thirds of 900?', idioma: 'en', operacion: 'fraccion', resultado: 600, paso: 'two thirds of 900 = 900 × 2 ÷ 3 = 600' },
    { q: 'What is a quarter of 1,000?', idioma: 'en', operacion: 'fraccion', resultado: 250, paso: 'a quarter of 1,000 = 1,000 × 1 ÷ 4 = 250' },
    { q: 'What is three quarters of 800?', idioma: 'en', operacion: 'fraccion', resultado: 600, paso: 'three quarters of 800 = 800 × 3 ÷ 4 = 600' },
    { q: 'What is three fourths of 800?', idioma: 'en', operacion: 'fraccion', resultado: 600, paso: 'three fourths of 800 = 800 × 3 ÷ 4 = 600' },
  ]);
});

describe('operaciones de dos cifras', () => {
  revisar([
    { q: '¿Cuánto es 2300 entre 4?', idioma: 'es', operacion: 'division', resultado: 575, paso: '2.300 entre 4 = 2.300 ÷ 4 = 575' },
    { q: '¿Cuánto es 15 por 3?', idioma: 'es', operacion: 'multiplicacion', resultado: 45, paso: '15 por 3 = 15 × 3 = 45' },
    { q: '¿Cuánto es 120 más 35?', idioma: 'es', operacion: 'suma', resultado: 155, paso: '120 más 35 = 120 + 35 = 155' },
    { q: '¿Cuánto es 500 menos 125?', idioma: 'es', operacion: 'resta', resultado: 375, paso: '500 menos 125 = 500 - 125 = 375' },
    { q: '¿Cuánto es 2.300 dividido entre 4?', idioma: 'es', operacion: 'division', resultado: 575, paso: '2.300 entre 4 = 2.300 ÷ 4 = 575' },
    { q: '¿Cuánto es 2.300 dividido por 4?', idioma: 'es', operacion: 'division', resultado: 575, paso: '2.300 entre 4 = 2.300 ÷ 4 = 575' },
    { q: '¿Cuánto es 15 multiplicado por 3?', idioma: 'es', operacion: 'multiplicacion', resultado: 45, paso: '15 por 3 = 15 × 3 = 45' },
    { q: 'What is 2300 divided by 4?', idioma: 'en', operacion: 'division', resultado: 575, paso: '2,300 divided by 4 = 2,300 ÷ 4 = 575' },
    { q: 'What is 15 times 3?', idioma: 'en', operacion: 'multiplicacion', resultado: 45, paso: '15 times 3 = 15 × 3 = 45' },
    { q: 'What is 120 plus 35?', idioma: 'en', operacion: 'suma', resultado: 155, paso: '120 plus 35 = 120 + 35 = 155' },
    { q: 'What is 500 minus 125?', idioma: 'en', operacion: 'resta', resultado: 375, paso: '500 minus 125 = 500 - 125 = 375' },
    { q: 'What is 15 multiplied by 3?', idioma: 'en', operacion: 'multiplicacion', resultado: 45, paso: '15 times 3 = 15 × 3 = 45' },
  ]);
});

describe('el redondeo se declara: dos decimales, la mitad lejos del cero', () => {
  revisar([
    { q: '¿Cuánto es 100 entre 3?', idioma: 'es', operacion: 'division', resultado: 33.33, redondeado: true, paso: '100 entre 3 = 100 ÷ 3 = 33,33 (redondeado a dos decimales)' },
    { q: 'What is 100 divided by 3?', idioma: 'en', operacion: 'division', resultado: 33.33, redondeado: true, paso: '100 divided by 3 = 100 ÷ 3 = 33.33 (rounded to two decimals)' },
    { q: '¿Cuánto es 2 entre 3?', idioma: 'es', operacion: 'division', resultado: 0.67, redondeado: true, paso: '2 entre 3 = 2 ÷ 3 = 0,67 (redondeado a dos decimales)' },
    { q: 'What is 1 divided by 8?', idioma: 'en', operacion: 'division', resultado: 0.13, redondeado: true, paso: '1 divided by 8 = 1 ÷ 8 = 0.13 (rounded to two decimals)' },
    { q: '¿Cuánto es un tercio de 100?', idioma: 'es', operacion: 'fraccion', resultado: 33.33, redondeado: true, paso: 'un tercio de 100 = 100 × 1 ÷ 3 = 33,33 (redondeado a dos decimales)' },
    { q: '¿Cuánto es el 12,5 por ciento de 333?', idioma: 'es', operacion: 'porcentaje', resultado: 41.63, redondeado: true, paso: '12,5 por ciento de 333 = 0,125 × 333 = 41,63 (redondeado a dos decimales)' },
    { q: '¿Cuánto es 0 menos 0,005?', idioma: 'es', operacion: 'resta', resultado: -0.01, redondeado: true, paso: '0 menos 0,005 = 0 - 0,005 = -0,01 (redondeado a dos decimales)' },
    // Exactos con decimales: dos decimales siempre, sin declaración de redondeo.
    { q: '¿Cuánto es 45 entre 4?', idioma: 'es', operacion: 'division', resultado: 11.25, paso: '45 entre 4 = 45 ÷ 4 = 11,25' },
    { q: 'What is 45 divided by 2?', idioma: 'en', operacion: 'division', resultado: 22.5, paso: '45 divided by 2 = 45 ÷ 2 = 22.50' },
  ]);

  it('el redondeo trae su declaración con el valor exacto; el exacto no la trae', () => {
    const r = calculado(calcular('¿Cuánto es 100 entre 3?', 'es'));
    assert.equal(r.exacto, '100/3');
    assert.ok(r.declaraciones.some((d) => d.includes('Redondeado a dos decimales') && d.includes('100/3')), JSON.stringify(r.declaraciones));
    const e = calculado(calcular('¿Cuánto es 45 entre 4?', 'es'));
    assert.equal(e.exacto, '45/4');
    assert.ok(!e.declaraciones.some((d) => d.includes('Redondeado')));
  });

  it('un resultado negativo se da tal cual y se declara', () => {
    const r = calculado(calcular('¿Cuánto es 125 menos 500?', 'es'));
    assert.equal(r.resultado, -375);
    assert.equal(r.paso, '125 menos 500 = 125 - 500 = -375');
    assert.ok(r.declaraciones.some((d) => d.includes('negativo')));
  });
});

describe('cifras en palabras, en los dos idiomas', () => {
  revisar([
    { q: '¿Cuánto es el quince por ciento de dos mil trescientos?', idioma: 'es', operacion: 'porcentaje', resultado: 345, paso: '15 por ciento de 2.300 = 0,15 × 2.300 = 345' },
    { q: '¿Cuánto es la mitad de cuatrocientos cincuenta?', idioma: 'es', operacion: 'fraccion', resultado: 225, paso: 'la mitad de 450 = 450 × 1 ÷ 2 = 225' },
    { q: '¿Cuánto es ciento veinte más treinta y cinco?', idioma: 'es', operacion: 'suma', resultado: 155, paso: '120 más 35 = 120 + 35 = 155' },
    { q: '¿Cuánto es quinientos menos ciento veinticinco?', idioma: 'es', operacion: 'resta', resultado: 375, paso: '500 menos 125 = 500 - 125 = 375' },
    { q: '¿Cuánto es dos mil trescientos entre cuatro?', idioma: 'es', operacion: 'division', resultado: 575, paso: '2.300 entre 4 = 2.300 ÷ 4 = 575' },
    { q: '¿Cuánto es quince por tres?', idioma: 'es', operacion: 'multiplicacion', resultado: 45, paso: '15 por 3 = 15 × 3 = 45' },
    { q: '¿Cuánto es mil entre tres?', idioma: 'es', operacion: 'division', resultado: 333.33, redondeado: true, paso: '1.000 entre 3 = 1.000 ÷ 3 = 333,33 (redondeado a dos decimales)' },
    { q: '¿Cuánto es 3 mil por 2?', idioma: 'es', operacion: 'multiplicacion', resultado: 6000, paso: '3.000 por 2 = 3.000 × 2 = 6.000' },
    { q: '¿Cuánto es un millón entre cuatro?', idioma: 'es', operacion: 'division', resultado: 250000, paso: '1.000.000 entre 4 = 1.000.000 ÷ 4 = 250.000' },
    { q: 'What is fifteen percent of two thousand three hundred?', idioma: 'en', operacion: 'porcentaje', resultado: 345, paso: '15 percent of 2,300 = 0.15 × 2,300 = 345' },
    { q: 'What is half of four hundred fifty?', idioma: 'en', operacion: 'fraccion', resultado: 225, paso: 'half of 450 = 450 × 1 ÷ 2 = 225' },
    { q: 'What is one hundred twenty plus thirty-five?', idioma: 'en', operacion: 'suma', resultado: 155, paso: '120 plus 35 = 120 + 35 = 155' },
    { q: 'What is five hundred minus one hundred and twenty-five?', idioma: 'en', operacion: 'resta', resultado: 375, paso: '500 minus 125 = 500 - 125 = 375' },
    { q: 'What is two thousand three hundred divided by four?', idioma: 'en', operacion: 'division', resultado: 575, paso: '2,300 divided by 4 = 2,300 ÷ 4 = 575' },
    { q: 'What is fifteen times three?', idioma: 'en', operacion: 'multiplicacion', resultado: 45, paso: '15 times 3 = 15 × 3 = 45' },
    { q: 'What is a hundred divided by three?', idioma: 'en', operacion: 'division', resultado: 33.33, redondeado: true, paso: '100 divided by 3 = 100 ÷ 3 = 33.33 (rounded to two decimals)' },
    { q: 'What is 3 thousand times 2?', idioma: 'en', operacion: 'multiplicacion', resultado: 6000, paso: '3,000 times 2 = 3,000 × 2 = 6,000' },
  ]);

  it('la cifra leída en palabras se declara', () => {
    const r = calculado(calcular('¿Cuánto es la mitad de cuatrocientos cincuenta?', 'es'));
    assert.ok(r.declaraciones.some((d) => d === 'Cifra leída en palabras: «cuatrocientos cincuenta» = 450.'), JSON.stringify(r.declaraciones));
    assert.deepEqual(r.cifras.map((c) => [c.valor, c.lectura]), [[450, 'palabras']]);
  });
});

describe('«por» en español: por (veces) y por ciento (porcentaje)', () => {
  revisar([
    // «por ciento» seguido de un número que continúa el ciento es multiplicación: 15 × 120.
    { q: '¿Cuánto es 15 por ciento veinte?', idioma: 'es', operacion: 'multiplicacion', resultado: 1800, paso: '15 por 120 = 15 × 120 = 1.800' },
    { q: '¿Cuánto es quince por ciento veinte?', idioma: 'es', operacion: 'multiplicacion', resultado: 1800, paso: '15 por 120 = 15 × 120 = 1.800' },
    { q: '¿Cuánto es 15 por cien mil?', idioma: 'es', operacion: 'multiplicacion', resultado: 1500000, paso: '15 por 100.000 = 15 × 100.000 = 1.500.000' },
    // «por cien» seguido de «de» es porcentaje, y se declara.
    { q: '¿Cuánto es el 15 por cien de 2.300?', idioma: 'es', operacion: 'porcentaje', resultado: 345, paso: '15 por ciento de 2.300 = 0,15 × 2.300 = 345' },
  ]);

  it('«por cien» leído como «por ciento» se declara', () => {
    const r = calculado(calcular('¿Cuánto es el 15 por cien de 2.300?', 'es'));
    assert.ok(r.declaraciones.includes('«por cien» se leyó como «por ciento».'));
  });
});

describe('la moneda nombrada viaja con el resultado, sin conversión', () => {
  it('«el 15 por ciento de 2.300 córdobas» → 345 NIO', () => {
    const r = calculado(calcular('¿Cuánto es el 15 por ciento de 2.300 córdobas?', 'es'));
    assert.equal(r.resultado, 345);
    assert.equal(r.moneda, 'NIO');
    assert.ok(r.declaraciones.some((d) => d.includes('no convierte')));
  });
  it('«$2,300 divided by 4» → 575 USD', () => {
    const r = calculado(calcular('What is $2,300 divided by 4?', 'en'));
    assert.equal(r.resultado, 575);
    assert.equal(r.moneda, 'USD');
  });
  it('«C$ 2.300 entre 4» → 575 NIO', () => {
    const r = calculado(calcular('¿Cuánto es C$ 2.300 entre 4?', 'es'));
    assert.equal(r.resultado, 575);
    assert.equal(r.moneda, 'NIO');
  });
  it('sin moneda nombrada, moneda es null', () => {
    assert.equal(calculado(calcular('¿Cuánto es 120 más 35?', 'es')).moneda, null);
  });
});
