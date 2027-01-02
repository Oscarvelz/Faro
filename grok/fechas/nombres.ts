/** Tablas de meses, días de semana, ordinales y números de día dictados. */

export const MESES_ES: Record<string, number> = {
  enero: 1,
  febrero: 2,
  marzo: 3,
  abril: 4,
  mayo: 5,
  junio: 6,
  julio: 7,
  agosto: 8,
  septiembre: 9,
  setiembre: 9,
  octubre: 10,
  noviembre: 11,
  diciembre: 12,
};

export const MESES_EN: Record<string, number> = {
  january: 1,
  jan: 1,
  february: 2,
  feb: 2,
  march: 3,
  mar: 3,
  april: 4,
  apr: 4,
  may: 5,
  june: 6,
  jun: 6,
  july: 7,
  jul: 7,
  august: 8,
  aug: 8,
  september: 9,
  sept: 9,
  sep: 9,
  october: 10,
  oct: 10,
  november: 11,
  nov: 11,
  december: 12,
  dec: 12,
};

/** 0 = lunes … 6 = domingo. Variantes sin tilde incluidas tras el pliegue. */
export const DIAS_SEMANA_ES: Record<string, number> = {
  lunes: 0,
  martes: 1,
  miercoles: 2,
  jueves: 3,
  viernes: 4,
  sabado: 5,
  domingo: 6,
};

export const DIAS_SEMANA_EN: Record<string, number> = {
  monday: 0,
  tuesday: 1,
  wednesday: 2,
  thursday: 3,
  friday: 4,
  saturday: 5,
  sunday: 6,
};

const UNIDADES_ES = [
  '',
  'uno',
  'dos',
  'tres',
  'cuatro',
  'cinco',
  'seis',
  'siete',
  'ocho',
  'nueve',
];

/** Palabras de día 1–31, ya plegadas. */
export const DIA_PALABRA_ES: Record<string, number> = (() => {
  const mapa: Record<string, number> = {
    primero: 1,
    primer: 1,
    uno: 1,
    un: 1,
    diez: 10,
    once: 11,
    doce: 12,
    trece: 13,
    catorce: 14,
    quince: 15,
    dieciseis: 16,
    diecisiete: 17,
    dieciocho: 18,
    diecinueve: 19,
    veinte: 20,
    veintiuno: 21,
    veintiun: 21,
    veintidos: 22,
    veintitres: 23,
    veinticuatro: 24,
    veinticinco: 25,
    veintiseis: 26,
    veintisiete: 27,
    veintiocho: 28,
    veintinueve: 29,
    treinta: 30,
    'treinta y uno': 31,
    'treinta y un': 31,
  };
  for (let n = 2; n <= 9; n += 1) mapa[UNIDADES_ES[n]!] = n;
  return mapa;
})();

export const NUMERO_ES: Record<string, number> = {
  un: 1,
  uno: 1,
  una: 1,
  dos: 2,
  tres: 3,
  cuatro: 4,
  cinco: 5,
  seis: 6,
  siete: 7,
  ocho: 8,
  nueve: 9,
  diez: 10,
  once: 11,
  doce: 12,
  trece: 13,
  catorce: 14,
  quince: 15,
  dieciseis: 16,
  diecisiete: 17,
  dieciocho: 18,
  diecinueve: 19,
  veinte: 20,
  veintiuno: 21,
  veintiun: 21,
  veintidos: 22,
  veintitres: 23,
  veinticuatro: 24,
  veinticinco: 25,
  veintiseis: 26,
  veintisiete: 27,
  veintiocho: 28,
  veintinueve: 29,
  treinta: 30,
  'treinta y uno': 31,
  'treinta y un': 31,
};

export const NUMERO_EN: Record<string, number> = {
  a: 1,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
  twenty: 20,
  'twenty one': 21,
  'twenty-one': 21,
  'twenty two': 22,
  'twenty-two': 22,
  'twenty three': 23,
  'twenty-three': 23,
  'twenty four': 24,
  'twenty-four': 24,
  'twenty five': 25,
  'twenty-five': 25,
  'twenty six': 26,
  'twenty-six': 26,
  'twenty seven': 27,
  'twenty-seven': 27,
  'twenty eight': 28,
  'twenty-eight': 28,
  'twenty nine': 29,
  'twenty-nine': 29,
  thirty: 30,
  'thirty one': 31,
  'thirty-one': 31,
};

export function mesEs(nombre: string): number | null {
  return MESES_ES[nombre] ?? null;
}

export function mesEn(nombre: string): number | null {
  const limpio = nombre.endsWith('.') ? nombre.slice(0, -1) : nombre;
  return MESES_EN[limpio] ?? null;
}

export function ordinalInglesValido(dia: number, sufijo: string | undefined): boolean {
  if (!sufijo) return true;
  const s = sufijo.toLowerCase();
  const mod100 = dia % 100;
  const mod10 = dia % 10;
  let esperado = 'th';
  if (mod100 < 11 || mod100 > 13) {
    if (mod10 === 1) esperado = 'st';
    else if (mod10 === 2) esperado = 'nd';
    else if (mod10 === 3) esperado = 'rd';
  }
  return s === esperado;
}

export function leerEnteroCorto(texto: string): number | null {
  if (!/^\d{1,3}$/.test(texto)) return null;
  const n = Number(texto);
  if (!Number.isInteger(n) || n < 1 || n > 366) return null;
  return n;
}

export function leerCantidadEs(texto: string): number | null {
  const d = leerEnteroCorto(texto);
  if (d !== null) return d;
  return NUMERO_ES[texto] ?? null;
}

export function leerCantidadEn(texto: string): number | null {
  const d = leerEnteroCorto(texto);
  if (d !== null) return d;
  return NUMERO_EN[texto] ?? null;
}

export function leerDiaNombradoEs(texto: string): number | null {
  if (/^\d{1,2}$/.test(texto)) {
    const n = Number(texto);
    if (n >= 1 && n <= 31) return n;
    return null;
  }
  return DIA_PALABRA_ES[texto] ?? null;
}
