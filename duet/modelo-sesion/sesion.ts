import type {
  EstadoSesion,
  Falta,
  MarcaSesion,
  ResultadoSesion,
} from './tipos.ts';

/**
 * El lector del modelo propuesto del estado de sesion: un modelo
 * ejecutable en papel, no la pieza de la app. Lee el registro de
 * marcas y trae la sesion mas reciente que no pase de hoy.
 *
 * La sesion vieja se nombra vieja en el dato: el lector no
 * disfraza el dia de una sesion pasada como si fuera el de hoy.
 * El registro guarda marcas, no texto: que se miro y de que se
 * hablo, con su dia. No lee el reloj, no muta su entrada y la
 * misma entrada da la misma salida.
 */

const CLASES: readonly string[] = ['foco', 'tema', 'cosa'];

function conForma(fecha: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(fecha);
}

function esReal(fecha: string): boolean {
  if (!conForma(fecha)) return false;
  const anio = Number(fecha.slice(0, 4));
  const mes = Number(fecha.slice(5, 7));
  const dia = Number(fecha.slice(8, 10));
  if (mes < 1 || mes > 12 || dia < 1) return false;
  const diasMes = [31, (anio % 4 === 0 && anio % 100 !== 0) || anio % 400 === 0 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return dia <= diasMes[mes - 1];
}

export function leerSesion(
  registro: readonly MarcaSesion[],
  opciones: { hoy: string },
): ResultadoSesion {
  const hoy = opciones.hoy;
  const faltas: Falta[] = [];
  const validas: { fecha: string; clase: string; nombre: string }[] = [];

  registro.forEach((marca, indice) => {
    if (!esReal(marca.fecha)) {
      if (conForma(marca.fecha)) {
        faltas.push({ dato: 'fecha', linea: indice, detalle: `La fecha de la marca de la linea ${indice} no es un dia real y la marca no entro.` });
      }
      return;
    }
    if (marca.fecha > hoy) return;
    if (
      marca.clase === undefined || !CLASES.includes(marca.clase)
      || marca.nombre === undefined || marca.nombre.trim() === ''
    ) {
      faltas.push({ dato: 'dato', linea: indice, detalle: `La marca de la linea ${indice} no trae su clase o su nombre y no entro.` });
      return;
    }
    validas.push({ fecha: marca.fecha, clase: marca.clase, nombre: marca.nombre.trim() });
  });

  if (validas.length === 0) {
    const vacia: EstadoSesion = { dia: null, esDeHoy: false, foco: null, temas: [], cosas: [] };
    return { sesion: vacia, faltas, conteos: { marcasRegistro: registro.length, marcasSesion: 0 } };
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
    sesion: {
      dia,
      esDeHoy: dia === hoy,
      foco,
      temas,
      cosas: [...cosasEnOrden].reverse(),
    },
    faltas,
    conteos: { marcasRegistro: registro.length, marcasSesion: delDia.length },
  };
}
