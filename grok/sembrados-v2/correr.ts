import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { CASOS_SEMBRADOS } from './casos.ts';
import { CENSO_FALLOS } from './censo.ts';
import { aplicarFallo } from './mutar.ts';
import type { CasoSembrado, FalloSembrado, LectorId, ResultadoCenso, ResultadoFallo } from './tipos.ts';

/**
 * Las rutas del terreno de medida: las carpetas de los seis
 * lectores cerrados con sus suites, la carpeta del
 * componedor entregado y el archivo del banco de compuestas.
 * `trabajo` es la carpeta de rasguño donde el corredor
 * copia y muta; nada fuera de ella se toca.
 */
export interface OpcionesCenso {
  lectores: Record<LectorId, string>;
  componedor: string;
  banco: string;
  trabajo: string;
  /** El censo a correr; por defecto, el declarado en `censo.ts`. */
  censo?: FalloSembrado[];
  /** Los casos a sembrar; por defecto, los declarados en `casos.ts`. */
  casos?: readonly CasoSembrado[];
}

const LECTORES: LectorId[] = ['cifras', 'fechas', 'rangos', 'relativas', 'correcciones', 'modalidad'];

const SUITES: Record<LectorId, string> = {
  cifras: 'cifras.test.ts',
  fechas: 'fechas.test.ts',
  rangos: 'rangos.test.ts',
  relativas: 'relativas.test.ts',
  correcciones: 'correcciones.test.ts',
  modalidad: 'modalidad.test.ts',
};

/**
 * Corre la suite de un lector en su copia de rasguño,
 * sembrando antes el caso de ese lector si lo trae: el
 * archivo del caso se escribe en la copia y corre junto a
 * la suite del lector, como un archivo de pruebas más.
 */
function correrSuite(dir: string, lector: LectorId, casos: readonly CasoSembrado[]): boolean {
  const archivos = [join(dir, SUITES[lector])];
  const caso = casos.find((c) => c.lector === lector);
  if (caso) {
    writeFileSync(join(dir, caso.archivo), caso.contenido);
    archivos.push(join(dir, caso.archivo));
  }
  // El hijo no hereda el contexto de corredor de pruebas del
  // padre: con `NODE_TEST_CONTEXT` presente, un `node --test`
  // hijo reporta verde aunque su suite salga en rojo, y la
  // caza se perdería en silencio.
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  try {
    execFileSync('node', ['--test', ...archivos], { stdio: 'pipe', timeout: 180_000, env });
    return true;
  } catch {
    return false;
  }
}

function copiarLector(origen: string, destino: string, conSuite: boolean): void {
  cpSync(origen, destino, {
    recursive: true,
    filter: (src: string) => conSuite || (!src.endsWith('.test.ts') && !src.endsWith('LEEME.md')),
  });
}

interface FilaBanco {
  frase: string;
  idioma: 'es' | 'en';
  entero: { lector: string; esperado: unknown } | null;
  segmentos: { lector: string; esperado: unknown }[];
}

const eq = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

/** Corre el componedor de una carpeta contra el banco y cuenta aciertos exactos. */
async function medirBanco(
  componedorDir: string,
  bancoRuta: string,
): Promise<{ aciertos: number; total: number }> {
  const bancoMod = (await import(pathToFileURL(bancoRuta).href)) as {
    BANCO_COMPUESTAS: FilaBanco[];
    HOY_DEL_BANCO: string;
  };
  const compMod = (await import(pathToFileURL(join(componedorDir, 'index.ts')).href)) as {
    leerComposicion: (
      frase: string,
      idioma: 'es' | 'en',
      opciones: { hoy: string },
    ) => { lector: string; lectura: unknown }[] | null;
  };
  let aciertos = 0;
  for (const fila of bancoMod.BANCO_COMPUESTAS) {
    const got = compMod.leerComposicion(fila.frase, fila.idioma, { hoy: bancoMod.HOY_DEL_BANCO });
    const gotSegs = (got ?? []).map((s) => ({ lector: s.lector, lectura: s.lectura }));
    // Una fila sin segmentos y con blanco en el entero (las
    // relativas anidadas) se mide contra ese blanco.
    const wantSegs = fila.segmentos.length === 0 && fila.entero !== null && fila.entero.esperado !== null
      ? [{ lector: fila.entero.lector, lectura: fila.entero.esperado }]
      : fila.segmentos.map((s) => ({ lector: s.lector, lectura: s.esperado }));
    if (eq(gotSegs, wantSegs)) aciertos++;
  }
  return { aciertos, total: bancoMod.BANCO_COMPUESTAS.length };
}

/**
 * Corre el censo entero de la v2: el mismo censo de 24
 * fallos de la v1, con los casos sembrados dentro. Primero
 * la base sin mutar (suites en verde con sus casos
 * sembrados dentro, y banco entero; si la base no sale
 * íntegra, la corrida no cuenta y `baseIntegra` lo dice:
 * un caso que cae sobre el lector cerrado está mal
 * sembrado, no es una caza). Después, cada fallo sobre
 * copias de rasguño, contra la suite de su lector (con el
 * caso sembrado, si ese lector lo trae) y contra el banco
 * a través del componedor. Lo que ningún banco caza es un
 * escape, y va nombrado en el resultado.
 */
export async function correrCenso(op: OpcionesCenso): Promise<ResultadoCenso> {
  const censo = op.censo ?? CENSO_FALLOS;
  const casos = op.casos ?? CASOS_SEMBRADOS;
  mkdirSync(op.trabajo, { recursive: true });

  let baseIntegra = true;
  for (const lector of LECTORES) {
    const dir = join(op.trabajo, 'base', lector);
    copiarLector(op.lectores[lector], dir, true);
    if (!correrSuite(dir, lector, casos)) baseIntegra = false;
  }
  const baseCompDir = join(op.trabajo, 'base-componedor');
  cpSync(op.componedor, baseCompDir, { recursive: true });
  const base = await medirBanco(baseCompDir, op.banco);
  if (base.aciertos !== base.total) baseIntegra = false;

  const resultados: ResultadoFallo[] = [];
  for (const fallo of censo) {
    const lector = fallo.lector;
    const mutDir = join(op.trabajo, 'mut', fallo.id);
    copiarLector(op.lectores[lector], mutDir, true);
    const ruta = join(mutDir, fallo.archivo);
    const mutado = aplicarFallo(readFileSync(ruta, 'utf8'), fallo);
    if (mutado === null) {
      resultados.push({
        id: fallo.id, lector, aplicado: false,
        cazadoPorSuite: false, cazadoPorBanco: false, aciertosBanco: base.aciertos,
      });
      continue;
    }
    writeFileSync(ruta, mutado);
    const suiteVerde = correrSuite(mutDir, lector, casos);

    const compDir = join(op.trabajo, 'mut-comp', fallo.id);
    cpSync(op.componedor, compDir, { recursive: true });
    const destino = join(compDir, 'lectores', lector);
    rmSync(destino, { recursive: true, force: true });
    copiarLector(op.lectores[lector], destino, false);
    const rutaComp = join(destino, fallo.archivo);
    const mutadoComp = aplicarFallo(readFileSync(rutaComp, 'utf8'), fallo);
    if (mutadoComp !== null) writeFileSync(rutaComp, mutadoComp);
    const medida = await medirBanco(compDir, op.banco);

    resultados.push({
      id: fallo.id, lector, aplicado: true,
      cazadoPorSuite: !suiteVerde,
      cazadoPorBanco: medida.aciertos < base.aciertos,
      aciertosBanco: medida.aciertos,
    });
  }

  const escapes = resultados
    .filter((r) => r.aplicado && !r.cazadoPorSuite && !r.cazadoPorBanco)
    .map((r) => r.id);
  return { baseIntegra, aciertosBase: base.aciertos, totalBanco: base.total, resultados, escapes };
}
