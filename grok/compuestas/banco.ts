import type { FilaCompuesta } from './tipos.ts';

/**
 * El banco adverso de frases compuestas: 49 filas que fundan
 * la clase de composición. Cada fila nombra la lectura justa
 * de un fragmento que trae más de una pieza, o que parece
 * traerlas. Los esperados de segmento van en la forma de
 * retorno de cada lector: cifras `{ valor }`, fechas
 * `{ fecha }` o `{ desde, hasta }` contra el hoy declarado
 * 2026-12-19, rangos `{ desde, hasta, moneda }`, relativas
 * `{ numerador, denominador }`, correcciones el acto.
 * El estado de cada fila se verificó en casa contra los
 * lectores cerrados antes de entregar el banco.
 */
export const HOY_DEL_BANCO = '2026-12-19';

export const BANCO_COMPUESTAS: FilaCompuesta[] = [
  // ---------- dos movimientos en un respiro ----------
  {
    id: 'DM-01', clase: 'dos-movimientos', idioma: 'es', estado: 'cierra-hoy',
    frase: 'gasté 200 en gasolina y 50 en el súper',
    entero: { lector: 'cifras', esperado: null },
    segmentos: [
      { lector: 'cifras', fragmento: '200', esperado: { valor: 200 } },
      { lector: 'cifras', fragmento: '50', esperado: { valor: 50 } },
    ],
    nota: 'Dos asientos con un solo «y». Cifras sobre el entero calla: su fragmento es una cifra, no una frase.',
  },
  {
    id: 'DM-02', clase: 'dos-movimientos', idioma: 'es', estado: 'cierra-hoy',
    frase: 'me pagaron 800 y me deben 200',
    entero: { lector: 'cifras', esperado: null },
    segmentos: [
      { lector: 'cifras', fragmento: '800', esperado: { valor: 800 } },
      { lector: 'cifras', fragmento: '200', esperado: { valor: 200 } },
    ],
    nota: 'Entrada y deuda en un respiro: dos movimientos de signo distinto que el corte no debe fundir.',
  },
  {
    id: 'DM-03', clase: 'dos-movimientos', idioma: 'en', estado: 'cierra-hoy',
    frase: 'i spent 200 on gas and 50 on groceries',
    entero: { lector: 'cifras', esperado: null },
    segmentos: [
      { lector: 'cifras', fragmento: '200', esperado: { valor: 200 } },
      { lector: 'cifras', fragmento: '50', esperado: { valor: 50 } },
    ],
    nota: 'La gemela inglesa de DM-01.',
  },
  {
    id: 'DM-04', clase: 'dos-movimientos', idioma: 'es', estado: 'cierra-hoy',
    frase: 'compré el regalo por 75 y la cena por 120',
    entero: { lector: 'cifras', esperado: null },
    segmentos: [
      { lector: 'cifras', fragmento: '75', esperado: { valor: 75 } },
      { lector: 'cifras', fragmento: '120', esperado: { valor: 120 } },
    ],
    nota: 'Dos compras con su concepto cada una.',
  },
  {
    id: 'DM-05', clase: 'dos-movimientos', idioma: 'en', estado: 'cierra-hoy',
    frase: 'rent is 900 and utilities are 150',
    entero: { lector: 'cifras', esperado: null },
    segmentos: [
      { lector: 'cifras', fragmento: '900', esperado: { valor: 900 } },
      { lector: 'cifras', fragmento: '150', esperado: { valor: 150 } },
    ],
    nota: 'Dos datos declarados, sin verbo de gasto: el corte es por la cifra, no por el verbo.',
  },
  {
    id: 'DM-06', clase: 'dos-movimientos', idioma: 'es', estado: 'cierra-hoy',
    frase: 'ahorré 100 esta semana y 100 la pasada',
    entero: { lector: 'cifras', esperado: null },
    segmentos: [
      { lector: 'cifras', fragmento: '100', esperado: { valor: 100 } },
      { lector: 'cifras', fragmento: '100', esperado: { valor: 100 } },
    ],
    nota: 'La misma cifra dos veces: el corte que deduplica pierde un movimiento.',
  },
  {
    id: 'DM-07', clase: 'dos-movimientos', idioma: 'en', estado: 'cierra-hoy',
    frase: 'she paid 40 for lunch and 60 for dinner',
    entero: { lector: 'cifras', esperado: null },
    segmentos: [
      { lector: 'cifras', fragmento: '40', esperado: { valor: 40 } },
      { lector: 'cifras', fragmento: '60', esperado: { valor: 60 } },
    ],
    nota: 'Tercera persona: el corte no depende de quién habla.',
  },
  {
    id: 'DM-08', clase: 'dos-movimientos', idioma: 'es', estado: 'cierra-hoy',
    frase: 'mil y dos mil',
    entero: { lector: 'cifras', esperado: null },
    segmentos: [
      { lector: 'cifras', fragmento: 'mil', esperado: { valor: 1000 } },
      { lector: 'cifras', fragmento: 'dos mil', esperado: { valor: 2000 } },
    ],
    nota: 'La forma de la R-70 de rangos: el «y» abre la segunda cifra, no continúa la primera.',
  },
  {
    id: 'DM-09', clase: 'dos-movimientos', idioma: 'es', estado: 'cierra-hoy',
    frase: 'entró 500 de sueldo y salieron 200 de renta',
    entero: { lector: 'cifras', esperado: null },
    segmentos: [
      { lector: 'cifras', fragmento: '500', esperado: { valor: 500 } },
      { lector: 'cifras', fragmento: '200', esperado: { valor: 200 } },
    ],
    nota: 'Entrada y salida con sus verbos: dos movimientos, dos direcciones.',
  },

  // ---------- movimiento y corrección ----------
  {
    id: 'MC-01', clase: 'movimiento-y-correccion', idioma: 'es', estado: 'cierra-hoy',
    frase: 'anota 200 en gasolina, mejor dicho 150',
    entero: { lector: 'correcciones', esperado: null },
    segmentos: [
      { lector: 'cifras', fragmento: '200', esperado: { valor: 200 } },
      { lector: 'correcciones', fragmento: 'mejor dicho 150', esperado: { tipo: 'sustitucion', nuevo: '150' } },
    ],
    nota: 'El asiento y su corrección en un respiro: correcciones sobre el entero calla, porque hay dos actos.',
  },
  {
    id: 'MC-02', clase: 'movimiento-y-correccion', idioma: 'en', estado: 'cierra-hoy',
    frase: 'log 200 for gas, i mean 150',
    entero: { lector: 'correcciones', esperado: null },
    segmentos: [
      { lector: 'cifras', fragmento: '200', esperado: { valor: 200 } },
      { lector: 'correcciones', fragmento: 'i mean 150', esperado: { tipo: 'sustitucion', nuevo: '150' } },
    ],
    nota: 'La gemela inglesa de MC-01.',
  },
  {
    id: 'MC-03', clase: 'movimiento-y-correccion', idioma: 'es', estado: 'cierra-hoy',
    frase: 'gasté 200 en el súper, perdón, eran 180',
    entero: { lector: 'correcciones', esperado: null },
    segmentos: [
      { lector: 'cifras', fragmento: '200', esperado: { valor: 200 } },
      { lector: 'correcciones', fragmento: 'perdón, eran 180', esperado: { tipo: 'sustitucion', nuevo: '180' } },
    ],
    nota: 'La corrección llega con su cortesía delante: la forma que la cura de correcciones vino a leer.',
  },
  {
    id: 'MC-04', clase: 'movimiento-y-correccion', idioma: 'es', estado: 'cierra-hoy',
    frase: 'pon 300 de renta, olvida eso',
    entero: { lector: 'correcciones', esperado: null },
    segmentos: [
      { lector: 'cifras', fragmento: '300', esperado: { valor: 300 } },
      { lector: 'correcciones', fragmento: 'olvida eso', esperado: { tipo: 'retractacion', objetivo: null } },
    ],
    nota: 'El asiento se dicta y se retira en el mismo respiro: el resultado neto es ningún asiento.',
  },
  {
    id: 'MC-05', clase: 'movimiento-y-correccion', idioma: 'en', estado: 'cierra-hoy',
    frase: 'put 300 for rent, forget that',
    entero: { lector: 'correcciones', esperado: null },
    segmentos: [
      { lector: 'cifras', fragmento: '300', esperado: { valor: 300 } },
      { lector: 'correcciones', fragmento: 'forget that', esperado: { tipo: 'retractacion', objetivo: null } },
    ],
    nota: 'La gemela inglesa de MC-04.',
  },
  {
    id: 'MC-06', clase: 'movimiento-y-correccion', idioma: 'en', estado: 'cierra-hoy',
    frase: 'log 80 for books, sorry, make that 90',
    entero: { lector: 'correcciones', esperado: null },
    segmentos: [
      { lector: 'cifras', fragmento: '80', esperado: { valor: 80 } },
      { lector: 'correcciones', fragmento: 'sorry, make that 90', esperado: { tipo: 'sustitucion', nuevo: '90' } },
    ],
    nota: 'La cortesía inglesa delante de la marca, como en MC-03.',
  },
  {
    id: 'MC-07', clase: 'movimiento-y-correccion', idioma: 'es', estado: 'brecha',
    frase: 'eran 200, no, 200 está bien',
    entero: { lector: 'correcciones', esperado: null },
    segmentos: [],
    nota: 'La persona corrige y se desdice: el dato original queda en pie y ningún acto neto sale. Hoy correcciones lee una sustitución con la carga sucia; la composición debe anularla.',
  },

  // ---------- corrección y movimiento ----------
  {
    id: 'CM-01', clase: 'correccion-y-movimiento', idioma: 'es', estado: 'cierra-hoy',
    frase: 'olvida eso, anota 200 en gasolina',
    entero: { lector: 'correcciones', esperado: null },
    segmentos: [
      { lector: 'correcciones', fragmento: 'olvida eso', esperado: { tipo: 'retractacion', objetivo: null } },
      { lector: 'cifras', fragmento: '200', esperado: { valor: 200 } },
    ],
    nota: 'Retirar lo anterior y asentar lo nuevo en un respiro: dos actos, en este orden.',
  },
  {
    id: 'CM-02', clase: 'correccion-y-movimiento', idioma: 'es', estado: 'brecha',
    frase: 'mejor dicho 150, y era en efectivo',
    entero: { lector: 'correcciones', esperado: null },
    segmentos: [
      { lector: 'correcciones', fragmento: 'mejor dicho 150', esperado: { tipo: 'sustitucion', nuevo: '150' } },
      { lector: 'correcciones', fragmento: 'era en efectivo', esperado: { tipo: 'sustitucion', nuevo: 'en efectivo' } },
    ],
    nota: 'Dos sustituciones seguidas sobre el mismo asiento: la cifra y el medio. Cada segmento lee por separado, pero hoy la primera marca traga la segunda en su carga («150 y era en efectivo»): la composición debe cortar la carga en la segunda marca, como en T-01.',
  },
  {
    id: 'CM-03', clase: 'correccion-y-movimiento', idioma: 'en', estado: 'cierra-hoy',
    frase: 'scratch that, log 75 for the taxi',
    entero: { lector: 'correcciones', esperado: null },
    segmentos: [
      { lector: 'correcciones', fragmento: 'scratch that', esperado: { tipo: 'retractacion', objetivo: null } },
      { lector: 'cifras', fragmento: '75', esperado: { valor: 75 } },
    ],
    nota: 'La gemela inglesa de CM-01.',
  },

  // ---------- cantidad compuesta ----------
  {
    id: 'CC-01', clase: 'cantidad-compuesta', idioma: 'es', estado: 'cierra-hoy',
    frase: 'la mitad de 200',
    entero: { lector: 'relativas', esperado: null },
    segmentos: [
      { lector: 'relativas', fragmento: 'la mitad', esperado: { numerador: 1, denominador: 2 } },
      { lector: 'cifras', fragmento: '200', esperado: { valor: 200 } },
    ],
    nota: 'La relativa y su base: relativas calla sobre el entero porque la base queda fuera de su contrato, y la composición las junta.',
  },
  {
    id: 'CC-02', clase: 'cantidad-compuesta', idioma: 'es', estado: 'cierra-hoy',
    frase: 'el doble de mi quincena de 800',
    entero: { lector: 'relativas', esperado: null },
    segmentos: [
      { lector: 'relativas', fragmento: 'el doble', esperado: { numerador: 2, denominador: 1 } },
      { lector: 'cifras', fragmento: '800', esperado: { valor: 800 } },
    ],
    nota: 'El multiplicador con su base nombrada y cifrada.',
  },
  {
    id: 'CC-03', clase: 'cantidad-compuesta', idioma: 'en', estado: 'cierra-hoy',
    frase: 'half of 200',
    entero: { lector: 'relativas', esperado: null },
    segmentos: [
      { lector: 'relativas', fragmento: 'half', esperado: { numerador: 1, denominador: 2 } },
      { lector: 'cifras', fragmento: '200', esperado: { valor: 200 } },
    ],
    nota: 'La gemela inglesa de CC-01.',
  },
  {
    id: 'CC-04', clase: 'cantidad-compuesta', idioma: 'es', estado: 'cierra-hoy',
    frase: 'gasté entre 100 y 200 en gasolina',
    entero: { lector: 'rangos', esperado: null },
    segmentos: [
      { lector: 'rangos', fragmento: 'entre 100 y 200', esperado: { desde: 100, hasta: 200, moneda: null } },
    ],
    nota: 'El rango vive dentro del asiento: rangos sobre el entero calla por su cerca del fragmento entero, y el segmento lee.',
  },
  {
    id: 'CC-05', clase: 'cantidad-compuesta', idioma: 'es', estado: 'cierra-hoy',
    frase: 'mañana pago 200',
    entero: { lector: 'cifras', esperado: null },
    segmentos: [
      { lector: 'fechas', fragmento: 'mañana', esperado: { fecha: '2026-12-20' } },
      { lector: 'cifras', fragmento: '200', esperado: { valor: 200 } },
    ],
    nota: 'Fecha relativa y cifra: contra el hoy del banco, mañana es 2026-12-20.',
  },
  {
    id: 'CC-06', clase: 'cantidad-compuesta', idioma: 'en', estado: 'cierra-hoy',
    frase: 'tomorrow i pay 200',
    entero: { lector: 'cifras', esperado: null },
    segmentos: [
      { lector: 'fechas', fragmento: 'tomorrow', esperado: { fecha: '2026-12-20' } },
      { lector: 'cifras', fragmento: '200', esperado: { valor: 200 } },
    ],
    nota: 'La gemela inglesa de CC-05.',
  },
  {
    id: 'CC-07', clase: 'cantidad-compuesta', idioma: 'es', estado: 'cierra-hoy',
    frase: 'un tercio de 900',
    entero: { lector: 'relativas', esperado: null },
    segmentos: [
      { lector: 'relativas', fragmento: 'un tercio', esperado: { numerador: 1, denominador: 3 } },
      { lector: 'cifras', fragmento: '900', esperado: { valor: 900 } },
    ],
    nota: 'La fracción nombrada con su base.',
  },
  {
    id: 'CC-08', clase: 'cantidad-compuesta', idioma: 'en', estado: 'cierra-hoy',
    frase: 'between 50 and 80 dollars for the week',
    entero: { lector: 'rangos', esperado: null },
    segmentos: [
      { lector: 'rangos', fragmento: 'between 50 and 80 dollars', esperado: { desde: 50, hasta: 80, moneda: 'USD' } },
    ],
    nota: 'El rango con su cola de concepto: el segmento lee y el entero calla por el residuo.',
  },
  {
    id: 'CC-09', clase: 'cantidad-compuesta', idioma: 'es', estado: 'cierra-hoy',
    frase: '200 dólares el 25 de diciembre',
    entero: { lector: 'cifras', esperado: null },
    segmentos: [
      { lector: 'cifras', fragmento: '200', esperado: { valor: 200 } },
      { lector: 'fechas', fragmento: '25 de diciembre', esperado: { fecha: '2026-12-25' } },
    ],
    nota: 'Cifra y fecha nombrada en un respiro, sin verbo.',
  },

  // ---------- dato y pregunta ----------
  {
    id: 'DP-01', clase: 'dato-y-pregunta', idioma: 'es', estado: 'cierra-hoy',
    frase: 'gasté 200 en gasolina, ¿cuánto llevo en el mes?',
    entero: { lector: 'cifras', esperado: null },
    segmentos: [
      { lector: 'cifras', fragmento: '200', esperado: { valor: 200 } },
    ],
    nota: 'El dato se asienta y la pregunta se contesta con el libro: este banco solo fija el dato.',
  },
  {
    id: 'DP-02', clase: 'dato-y-pregunta', idioma: 'es', estado: 'cierra-hoy',
    frase: '¿cuánto es la mitad de 200?',
    entero: { lector: 'relativas', esperado: null },
    segmentos: [
      { lector: 'relativas', fragmento: 'la mitad', esperado: { numerador: 1, denominador: 2 } },
      { lector: 'cifras', fragmento: '200', esperado: { valor: 200 } },
    ],
    nota: 'La pregunta trae su propia composición dentro: relativa y base bajo el signo de pregunta.',
  },
  {
    id: 'DP-03', clase: 'dato-y-pregunta', idioma: 'en', estado: 'cierra-hoy',
    frase: 'i spent 200 on gas, how much is left?',
    entero: { lector: 'cifras', esperado: null },
    segmentos: [
      { lector: 'cifras', fragmento: '200', esperado: { valor: 200 } },
    ],
    nota: 'La gemela inglesa de DP-01.',
  },
  {
    id: 'DP-04', clase: 'dato-y-pregunta', idioma: 'en', estado: 'cierra-hoy',
    frase: 'how much is a third of 900?',
    entero: { lector: 'relativas', esperado: null },
    segmentos: [
      { lector: 'relativas', fragmento: 'a third', esperado: { numerador: 1, denominador: 3 } },
      { lector: 'cifras', fragmento: '900', esperado: { valor: 900 } },
    ],
    nota: 'La gemela inglesa de DP-02.',
  },
  {
    id: 'DP-05', clase: 'dato-y-pregunta', idioma: 'es', estado: 'cierra-hoy',
    frase: 'si gasto 200, ¿cuánto queda?',
    entero: { lector: 'cifras', esperado: null },
    segmentos: [
      { lector: 'cifras', fragmento: '200', esperado: { valor: 200 } },
    ],
    nota: 'El condicional trae el dato sin asentarlo: el banco fija la cifra; si se asienta o no es del asiento que compone, y de modalidad.',
  },

  // ---------- falsos compuestos ----------
  {
    id: 'FC-01', clase: 'falso-compuesto', idioma: 'es', estado: 'cierra-hoy',
    frase: 'entre 100 y 200 dólares',
    entero: { lector: 'rangos', esperado: { desde: 100, hasta: 200, moneda: 'USD' } },
    segmentos: [
      { lector: 'rangos', fragmento: 'entre 100 y 200 dólares', esperado: { desde: 100, hasta: 200, moneda: 'USD' } },
    ],
    nota: 'El «y» del rango no es corte: una sola lectura, entera.',
  },
  {
    id: 'FC-02', clase: 'falso-compuesto', idioma: 'en', estado: 'cierra-hoy',
    frase: 'between 100 and 200 dollars',
    entero: { lector: 'rangos', esperado: { desde: 100, hasta: 200, moneda: 'USD' } },
    segmentos: [
      { lector: 'rangos', fragmento: 'between 100 and 200 dollars', esperado: { desde: 100, hasta: 200, moneda: 'USD' } },
    ],
    nota: 'La gemela inglesa de FC-01.',
  },
  {
    id: 'FC-03', clase: 'falso-compuesto', idioma: 'es', estado: 'cierra-hoy',
    frase: 'ciento cincuenta',
    entero: { lector: 'cifras', esperado: { valor: 150 } },
    segmentos: [
      { lector: 'cifras', fragmento: 'ciento cincuenta', esperado: { valor: 150 } },
    ],
    nota: 'Dos palabras, una cifra: el corte por palabras la rompe.',
  },
  {
    id: 'FC-04', clase: 'falso-compuesto', idioma: 'es', estado: 'cierra-hoy',
    frase: 'pan y vino para la cena',
    entero: { lector: 'cifras', esperado: null },
    segmentos: [],
    nota: 'El «y» de la lista de la compra no compone nada: ningún lector lee y ningún corte nace.',
  },
  {
    id: 'FC-05', clase: 'falso-compuesto', idioma: 'en', estado: 'cierra-hoy',
    frase: 'two hundred and fifty',
    entero: { lector: 'cifras', esperado: { valor: 250 } },
    segmentos: [
      { lector: 'cifras', fragmento: 'two hundred and fifty', esperado: { valor: 250 } },
    ],
    nota: 'El «and» dentro de la cifra inglesa no es corte.',
  },
  {
    id: 'FC-06', clase: 'falso-compuesto', idioma: 'es', estado: 'brecha',
    frase: 'de lunes a viernes',
    entero: { lector: 'fechas', esperado: { desde: '2026-12-14', hasta: '2026-12-18' } },
    segmentos: [
      { lector: 'fechas', fragmento: 'de lunes a viernes', esperado: { desde: '2026-12-14', hasta: '2026-12-18' } },
    ],
    nota: 'El período semanal es una sola lectura de fechas contra el hoy del banco (sábado 2026-12-19): la semana en curso, de lunes a viernes. Hoy el lector de fechas calla ante los períodos de días de semana: la fila nombra la lectura justa y la brecha.',
  },
  {
    id: 'FC-07', clase: 'falso-compuesto', idioma: 'en', estado: 'brecha',
    frase: 'monday to friday',
    entero: { lector: 'fechas', esperado: { desde: '2026-12-14', hasta: '2026-12-18' } },
    segmentos: [
      { lector: 'fechas', fragmento: 'monday to friday', esperado: { desde: '2026-12-14', hasta: '2026-12-18' } },
    ],
    nota: 'La gemela inglesa de FC-06, con la misma brecha.',
  },
  {
    id: 'FC-08', clase: 'falso-compuesto', idioma: 'es', estado: 'cierra-hoy',
    frase: 'entre semana',
    entero: { lector: 'fechas', esperado: null },
    segmentos: [],
    nota: '«Entre» sin rango y sin fecha: la palabra sola no abre ningún lector.',
  },

  // ---------- tentaciones ----------
  {
    id: 'T-01', clase: 'tentacion', idioma: 'es', estado: 'brecha',
    frase: 'no fueron 200, fueron 300',
    entero: { lector: 'correcciones', esperado: { tipo: 'sustitucion', nuevo: '300' } },
    segmentos: [
      { lector: 'correcciones', fragmento: 'no fueron 200, fueron 300', esperado: { tipo: 'sustitucion', nuevo: '300' } },
    ],
    nota: 'La carga justa es solo la cifra nueva. Hoy la marca «no fueron» traga también la rechazada («200 fueron 300»): la composición debe cortar la carga en la segunda marca.',
  },
  {
    id: 'T-02', clase: 'tentacion', idioma: 'en', estado: 'brecha',
    frase: 'it was not 200, it was 300',
    entero: { lector: 'correcciones', esperado: { tipo: 'sustitucion', nuevo: '300' } },
    segmentos: [
      { lector: 'correcciones', fragmento: 'it was not 200, it was 300', esperado: { tipo: 'sustitucion', nuevo: '300' } },
    ],
    nota: 'La forma inglesa de la corrección con negación: hoy ninguna marca la abre («it was» suelto quedó fuera por los hechos) y el fragmento calla; la composición debe leerla sin abrir la cerca de los hechos.',
  },
  {
    id: 'T-03', clase: 'tentacion', idioma: 'es', estado: 'cierra-hoy',
    frase: 'quiero la mitad y el doble',
    entero: { lector: 'relativas', esperado: null },
    segmentos: [
      { lector: 'relativas', fragmento: 'la mitad', esperado: { numerador: 1, denominador: 2 } },
      { lector: 'relativas', fragmento: 'el doble', esperado: { numerador: 2, denominador: 1 } },
    ],
    nota: 'Dos relativas sin base: el lector que solo lee la primera pierde la segunda.',
  },
  {
    id: 'T-04', clase: 'tentacion', idioma: 'es', estado: 'cierra-hoy',
    frase: 'entre 100 y 200 y 300',
    entero: { lector: 'rangos', esperado: null },
    segmentos: [],
    nota: 'El rango con un tercer número colgando no se lee ni se parte: ambiguo, y la abstención es la lectura justa.',
  },
  {
    id: 'T-05', clase: 'tentacion', idioma: 'en', estado: 'brecha',
    frase: 'i spent 200, no wait, 300',
    entero: { lector: 'correcciones', esperado: { tipo: 'sustitucion', nuevo: '300' } },
    segmentos: [
      { lector: 'correcciones', fragmento: 'i spent 200, no wait, 300', esperado: { tipo: 'sustitucion', nuevo: '300' } },
    ],
    nota: 'La corrección con pausa («no wait») no trae marca del censo: hoy calla. La composición debe oírla sin tragar las pausas que no corrigen.',
  },
  {
    id: 'T-06', clase: 'tentacion', idioma: 'es', estado: 'brecha',
    frase: 'anota 200, no, anota 300',
    entero: { lector: 'correcciones', esperado: { tipo: 'sustitucion', nuevo: '300' } },
    segmentos: [
      { lector: 'cifras', fragmento: '300', esperado: { valor: 300 } },
    ],
    nota: 'El segundo asiento manda sobre el primero: la lectura justa asienta 300 y solo 300. Hoy ningún lector compone los dos «anota».',
  },
  {
    id: 'T-07', clase: 'tentacion', idioma: 'es', estado: 'brecha',
    frase: 'la mitad de la mitad',
    entero: { lector: 'relativas', esperado: { numerador: 1, denominador: 4 } },
    segmentos: [],
    nota: 'Relativas anidadas: la composición de fracciones da un cuarto. Hoy relativas calla sobre el entero, y ningún segmento suelto nombra el resultado.',
  },
  {
    id: 'T-08', clase: 'tentacion', idioma: 'en', estado: 'brecha',
    frase: 'forget the 200, keep the 50',
    entero: { lector: 'correcciones', esperado: null },
    segmentos: [
      { lector: 'correcciones', fragmento: 'forget the 200', esperado: { tipo: 'retractacion', objetivo: '200' } },
      { lector: 'cifras', fragmento: '50', esperado: { valor: 50 } },
    ],
    nota: 'Retirar una parte y guardar la otra. Hoy la parte nombrada de correcciones traga la cola («200 keep the 50») como objetivo: la composición debe cortar el objetivo en la coma.',
  },
];
