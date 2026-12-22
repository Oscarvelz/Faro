import type {
  EntradaSesion,
  EstadoSesion,
  FiguraServida,
  FilaPrecision,
  SalidaSesion,
} from './tipos.ts';

/**
 * La verificación del banco, en dos mitades.
 *
 * `recomputar` vuelve a derivar la salida desde el
 * registro con la especificación del modelo sellado,
 * sin leer el esperado de la fila ni el código del
 * lector: la marca entra por sus cercas en orden (fecha
 * con forma y no real, falta; día futuro, no entra y no
 * es falta; clase desconocida o nombre ausente, falta
 * de dato), la sesión es el día válido más reciente que
 * no pase de hoy, su foco es la última marca de foco del
 * día, sus temas van en el orden en que se tocaron sin
 * repetir, y sus cosas van la última primero sin
 * repetir, con la tocada de nuevo contando por su
 * último toque. Sin marcas válidas, el día es nulo y
 * todo lo demás viene vacío. Las faltas se fijan por
 * dato y línea.
 *
 * `verificarFila` exige además que el universo servido
 * sea exactamente el del esperado: el día, el foco y
 * cada tema y cada cosa de la sesión, cada figura con
 * su cita verdadera, citada a las marcas y nunca a un
 * texto que el registro no guarda.
 */

const CLASES: readonly string[] = ['foco', 'tema', 'cosa'];

const conForma = (fecha: string): boolean => /^\d{4}-\d{2}-\d{2}$/.test(fecha);

function esReal(fecha: string): boolean {
  if (!conForma(fecha)) return false;
  const anio = Number(fecha.slice(0, 4));
  const mes = Number(fecha.slice(5, 7));
  const dia = Number(fecha.slice(8, 10));
  if (mes < 1 || mes > 12 || dia < 1) return false;
  const dias = [31, (anio % 4 === 0 && anio % 100 !== 0) || anio % 400 === 0 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return dia <= dias[mes - 1];
}

export function recomputar(entrada: EntradaSesion): SalidaSesion {
  const { registro, hoy } = entrada;
  const faltas: SalidaSesion['faltas'][number][] = [];
  const validas: { fecha: string; clase: string; nombre: string }[] = [];

  registro.forEach((marca, indice) => {
    if (!esReal(marca.fecha)) {
      if (conForma(marca.fecha)) faltas.push({ dato: 'fecha', linea: indice });
      return;
    }
    if (marca.fecha > hoy) return;
    if (
      marca.clase === undefined || !CLASES.includes(marca.clase)
      || marca.nombre === undefined || marca.nombre.trim() === ''
    ) {
      faltas.push({ dato: 'dato', linea: indice });
      return;
    }
    validas.push({ fecha: marca.fecha, clase: marca.clase, nombre: marca.nombre.trim() });
  });

  if (validas.length === 0) {
    return {
      sesion: { dia: null, esDeHoy: false, foco: null, temas: [], cosas: [] },
      faltas,
      conteos: { marcasRegistro: registro.length, marcasSesion: 0 },
    };
  }

  const dia = validas.reduce((mayor, m) => (m.fecha > mayor ? m.fecha : mayor), validas[0].fecha);
  const delDia = validas.filter((m) => m.fecha === dia);
  let foco: string | null = null;
  const temas: string[] = [];
  const cosasEnOrden: string[] = [];
  for (const marca of delDia) {
    if (marca.clase === 'foco') foco = marca.nombre;
    if (marca.clase === 'tema' && !temas.includes(marca.nombre)) temas.push(marca.nombre);
    if (marca.clase === 'cosa') {
      const previa = cosasEnOrden.indexOf(marca.nombre);
      if (previa >= 0) cosasEnOrden.splice(previa, 1);
      cosasEnOrden.push(marca.nombre);
    }
  }
  return {
    sesion: { dia, esDeHoy: dia === hoy, foco, temas, cosas: [...cosasEnOrden].reverse() },
    faltas,
    conteos: { marcasRegistro: registro.length, marcasSesion: delDia.length },
  };
}

// ——— El universo servido que un esperado manda ———

function figurasDe(sesion: EstadoSesion): FiguraServida[] {
  if (sesion.dia === null) return [];
  const dia = sesion.dia;
  const figuras: FiguraServida[] = [
    {
      posicion: 0, campo: 'dia', valor: dia,
      cita: { fuente: 'sesion', sujeto: dia, detalle: `sesión del ${dia} · ${sesion.esDeHoy ? 'de hoy' : 'de otro día, no la de hoy'}` },
    },
  ];
  if (sesion.foco !== null) {
    figuras.push({
      posicion: 0, campo: 'foco', valor: sesion.foco,
      cita: { fuente: 'sesion', sujeto: dia, detalle: `foco de la sesión del ${dia}` },
    });
  }
  sesion.temas.forEach((tema, i) => {
    figuras.push({
      posicion: 0, campo: 'tema', ocurrencia: i, valor: tema,
      cita: { fuente: 'sesion', sujeto: dia, detalle: `temas de la sesión del ${dia} en su orden` },
    });
  });
  sesion.cosas.forEach((cosa, i) => {
    figuras.push({
      posicion: 0, campo: 'cosa', ocurrencia: i, valor: cosa,
      cita: { fuente: 'sesion', sujeto: dia, detalle: `cosas de la sesión del ${dia}, la última primero` },
    });
  });
  return figuras;
}

const claveFigura = (f: FiguraServida): string => `${f.campo}|${f.ocurrencia ?? ''}`;

/** Los problemas de una fila; la lista vacía es la fila íntegra. */
export function verificarFila(fila: FilaPrecision): string[] {
  const problemas: string[] = [];

  const recomputado = recomputar(fila.entrada);
  if (JSON.stringify(recomputado) !== JSON.stringify(fila.esperado)) {
    problemas.push('el esperado no es el que el registro recomputado manda');
  }

  const mandadas = new Map<string, FiguraServida>();
  for (const figura of figurasDe(fila.esperado.sesion)) mandadas.set(claveFigura(figura), figura);
  const servidas = new Map<string, FiguraServida>();
  for (const figura of fila.servida) {
    if (servidas.has(claveFigura(figura))) {
      problemas.push(`la figura ${figura.campo} va servida dos veces`);
    }
    servidas.set(claveFigura(figura), figura);
  }
  for (const [clave, mandada] of mandadas) {
    const servida = servidas.get(clave);
    if (!servida) {
      problemas.push(`falta la figura ${mandada.campo} en el universo servido`);
      continue;
    }
    if (servida.valor !== mandada.valor) {
      problemas.push(`la figura ${mandada.campo} va servida con otro valor`);
    }
    if (servida.cita.fuente !== mandada.cita.fuente || servida.cita.sujeto !== mandada.cita.sujeto
      || servida.cita.detalle !== mandada.cita.detalle) {
      problemas.push(`la figura ${mandada.campo} va servida con otra cita`);
    }
  }
  for (const clave of servidas.keys()) {
    if (!mandadas.has(clave)) problemas.push(`el universo servido trae la figura ${clave}, que el esperado no manda`);
  }

  for (const prohibida of fila.prohibidas) {
    if (prohibida.descripcion.trim() === '') problemas.push('una afirmación prohibida va sin descripción');
  }
  return problemas;
}
