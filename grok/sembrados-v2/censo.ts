import type { FalloSembrado } from './tipos.ts';

/**
 * El censo de fallos sembrados, declarado antes de correr:
 * 24 fallos, 4 por lector, cada uno rompiendo una conducta
 * nombrada del contrato de su lector. Las anclas son texto
 * exacto de las fuentes cerradas; si una fuente cambia, el
 * ancla deja de aplicar y el fallo se reporta no aplicado,
 * nunca como escape.
 */
export const CENSO_FALLOS: FalloSembrado[] = [
  /* ---------------- cifras ---------------- */
  {
    id: 'CF-1', lector: 'cifras', archivo: 'digitos.ts',
    buscar: "    const agrupada = leerEnteroAgrupado(s, ',');\n    if (agrupada !== null) return entero(agrupada, signo);",
    reemplazar: "    const agrupada = null;\n    if (agrupada !== null) return entero(agrupada, signo);",
    rompe: 'La coma de miles española no lee: «2,400» y «1,250» caen a null en vez de valer 2400 y 1250.',
  },
  {
    id: 'CF-2', lector: 'cifras', archivo: 'digitos.ts',
    buscar: "    // Coma decimal: una sola coma con 1 o 2 dígitos detrás no puede\n    // ser separador de miles, así que no hay segunda lectura.\n    if (s.split(',').length !== 2) return null;\n    const [izq, der] = s.split(',');\n    if (!izq || der.length < 1 || der.length > 2) return null;",
    reemplazar: "    // Coma decimal: una sola coma con 1 o 2 dígitos detrás no puede\n    // ser separador de miles, así que no hay segunda lectura.\n    if (s.split(',').length !== 2) return null;\n    const [izq, der] = s.split(',');\n    if (!izq || der.length < 1 || der.length > 1) return null;",
    rompe: 'El borde A se cierra a un dígito: «142,35» cae a null en vez de valer 142.35.',
  },
  {
    id: 'CF-3', lector: 'cifras', archivo: 'palabras.ts',
    buscar: "  if (peek(c) === 'millon') {\n    eat(c);\n    return 1_000_000n;\n  }",
    reemplazar: "  if (peek(c) === 'millon') {\n    eat(c);\n    return 1_000n;\n  }",
    rompe: '«un millón» vale mil: la escala mayor se lee por la menor.',
  },
  {
    id: 'CF-4', lector: 'cifras', archivo: 'leerCifra.ts',
    buscar: "  if (moneda === null) return { valor: n };",
    reemplazar: "  if (moneda === null) return { valor: n, moneda: 'USD' };",
    rompe: 'Toda cifra sin moneda nombrada sale con moneda USD: la forma de la lectura miente.',
  },

  /* ---------------- fechas ---------------- */
  {
    id: 'FE-1', lector: 'fechas', archivo: 'relativas.ts',
    buscar: "  if (texto === 'manana') return desplazar(hoy, 1);",
    reemplazar: "  if (texto === 'manana') return desplazar(hoy, 2);",
    rompe: '«mañana» corre dos días: la relativa más común del libro sale corrida.',
  },
  {
    id: 'FE-2', lector: 'fechas', archivo: 'numericas.ts',
    buscar: "    if (idioma === 'es') return armar(hoy.anio, b, a);",
    reemplazar: "    if (idioma === 'es') return armar(hoy.anio, a, b);",
    rompe: 'La fecha numérica española se lee en orden de Estados Unidos: «5/12» sale el 12 de mayo.',
  },
  {
    id: 'FE-3', lector: 'fechas', archivo: 'relativas.ts',
    buscar: "  if (texto === 'ayer') return desplazar(hoy, -1);",
    reemplazar: "  if (texto === 'ayer') return desplazar(hoy, 0);",
    rompe: '«ayer» vale hoy: el asiento de ayer se asienta en el día en curso.',
  },
  {
    id: 'FE-4', lector: 'fechas', archivo: 'calendario.ts',
    buscar: "  return (anio % 4 === 0 && anio % 100 !== 0) || anio % 400 === 0;",
    reemplazar: "  return true;",
    rompe: 'Todo año es bisiesto: el 29 de febrero imposible se acepta como fecha real.',
  },

  /* ---------------- rangos ---------------- */
  {
    id: 'RA-1', lector: 'rangos', archivo: 'leerRango.ts',
    buscar: "  return a ?? b;",
    reemplazar: "  return a;",
    rompe: 'La moneda nombrada solo al final no se hereda: «between 50 and 80 dollars» sale sin moneda.',
  },
  {
    id: 'RA-2', lector: 'rangos', archivo: 'numeros.ts',
    buscar: "  // c apunta a «con».\n  eat(c);",
    reemplazar: "  // c apunta a «con».\n  return null;\n  eat(c);",
    rompe: 'Los centavos con «con» no leen: «diez con cincuenta» deja de valer 10.5.',
  },
  {
    id: 'RA-3', lector: 'rangos', archivo: 'leerRango.ts',
    buscar: "  if (i !== tokens.length) return null;\n\n  return cerrarIntervalo(izq.valor, der.valor, moneda);",
    reemplazar: "  return cerrarIntervalo(izq.valor, der.valor, moneda);",
    rompe: 'El intervalo lee con cola: el residuo tras el segundo extremo ya no se exige fuera.',
  },
  {
    id: 'RA-4', lector: 'rangos', archivo: 'leerRango.ts',
    buscar: "  if (comparar(desde, hasta) > 0) return null; // invertido: nunca se ordena en silencio",
    reemplazar: "  if (comparar(desde, hasta) > 0) { const tmp = desde; desde = hasta; hasta = tmp; } // sembrado: ordena en silencio",
    rompe: 'El rango invertido se ordena en silencio en vez de salir null.',
  },

  /* ---------------- relativas ---------------- */
  {
    id: 'RE-1', lector: 'relativas', archivo: 'leerRelativa.ts',
    buscar: "  return { numerador: n / a, denominador: d / a };",
    reemplazar: "  return { numerador: n, denominador: d };",
    rompe: 'Las fracciones no se reducen: «dos cuartos» sale 2/4 en vez de 1/2.',
  },
  {
    id: 'RE-2', lector: 'relativas', archivo: 'leerRelativa.ts',
    buscar: "    (t.length === 1 && t[0] === 'mitad') ||",
    reemplazar: "    (t.length === 1 && (t[0] === 'mitad' || t[0] === 'medio')) ||",
    rompe: '«medio» suelto entra como un medio: la cerca declarada contra el sustantivo cae.',
  },
  {
    id: 'RE-3', lector: 'relativas', archivo: 'leerRelativa.ts',
    buscar: "  doble: 2, triple: 3, cuadruple: 4, quintuple: 5,",
    reemplazar: "  doble: 3, triple: 3, cuadruple: 4, quintuple: 5,",
    rompe: 'El doble vale tres: la tabla de multiplicadores sale corrida en su primera fila.',
  },
  {
    id: 'RE-4', lector: 'relativas', archivo: 'leerRelativa.ts',
    buscar: "  tercera: 3, cuarta: 4, quinta: 5, sexta: 6, septima: 7,",
    reemplazar: "  tercera: 4, cuarta: 4, quinta: 5, sexta: 6, septima: 7,",
    rompe: 'La tercera parte vale un cuarto: la tabla de ordinales sale corrida en su primera fila.',
  },

  /* ---------------- correcciones ---------------- */
  {
    id: 'CO-1', lector: 'correcciones', archivo: 'leerCorreccion.ts',
    buscar: "  if (t[0] === cortesia) {\n    t = t.slice(1);",
    reemplazar: "  if (t[0] === cortesia) {\n    t = t.slice(0);",
    rompe: 'La cortesía que abre no se aparta (la cura cerrada, revertida): «perdón, eran 200» cae a null.',
  },
  {
    id: 'CO-2', lector: 'correcciones', archivo: 'leerCorreccion.ts',
    buscar: "t[1] === 'lo' && (t[2] === 'de' || t[2] === 'del')",
    reemplazar: "t[1] === 'lo' && (t[2] === 'de')",
    rompe: 'El puente «lo del» se rompe: «quita lo del súper» ya no nombra su parte.',
  },
  {
    id: 'CO-3', lector: 'correcciones', archivo: 'leerCorreccion.ts',
    buscar: "  ['eran'], ['era'],\n];",
    reemplazar: "  ['eran'], ['era'], ['fueron'], ['fue'],\n];",
    rompe: '«fue» y «fueron» sueltos abren sustitución: los hechos con verbo de ser se leen como correcciones.',
  },
  {
    id: 'CO-4', lector: 'correcciones', archivo: 'leerCorreccion.ts',
    buscar: "['no', 'lo', 'anotes'], ",
    reemplazar: "",
    rompe: '«no lo anotes» sale del censo de retractaciones: la orden de no asentar no se oye.',
  },

  /* ---------------- modalidad ---------------- */
  {
    id: 'MO-1', lector: 'modalidad', archivo: 'leerModalidad.ts',
    buscar: "  if (frase.includes('?') || frase.includes('¿')) return 'pregunta';",
    reemplazar: "  if (frase.includes('¿')) return 'pregunta';",
    rompe: 'El signo «?» solo ya no pregunta: las preguntas en inglés pierden su señal.',
  },
  {
    id: 'MO-2', lector: 'modalidad', archivo: 'leerModalidad.ts',
    buscar: "    if (t.length >= 2 && NO_DE_CORRECCION.has(t[1]!)) return null;",
    reemplazar: "    if (t.length >= 2 && !NO_DE_CORRECCION.has(t[1]!)) return null;",
    rompe: 'La cerca del «no» de corrección se invierte: el hecho negado calla y la corrección niega.',
  },
  {
    id: 'MO-3', lector: 'modalidad', archivo: 'leerModalidad.ts',
    buscar: "  if (t[0] === 'quiero' || t[0] === 'quisiera' || abreCon(t, ['me', 'gustaria'])) return 'deseo';",
    reemplazar: "  if (t[0] === 'quiero' || t[0] === 'quisiera' || abreCon(t, ['me', 'gustaria'])) return 'futuro';",
    rompe: 'El deseo se lee como plan: «quiero» sale futuro en vez de deseo.',
  },
  {
    id: 'MO-4', lector: 'modalidad', archivo: 'leerModalidad.ts',
    buscar: "  for (const ancla of ANCLAS_PASADO_ES) {\n    if (contiene(t, ancla)) return 'pasado';\n  }",
    reemplazar: "  for (const ancla of ANCLAS_PASADO_ES) {\n    if (abreCon(t, ancla)) return 'pasado';\n  }",
    rompe: 'El ancla pasada solo vale en apertura: «compré el regalo ayer» pierde su pasado.',
  },
];
