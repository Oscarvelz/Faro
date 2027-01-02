/* Novedades — la nota de cada versión, escrita para el usuario
 * (Oscar, 2026-11-20): cada cambio mayor llega con su nota breve en el
 * idioma del usuario, en lenguaje llano — no el asiento técnico. Las
 * notas viven aquí, como dato, y se alimentan en la MISMA entrega que
 * trae el cambio (la cerca novedades346 exige que la versión vigente
 * tenga su nota: ninguna entrega futura la olvida).
 *
 * Dos niveles, como Oscar lo pidió: «grande» se anuncia UNA vez al
 * abrir tras la actualización (la app compara su versión con la última
 * que este teléfono ya vio — funciona igual si la actualización llega
 * por la web, sin tocar el APK); «menor» se acumula en silencio en
 * Ajustes, en el pliegue «Novedades». Después del anuncio, silencio:
 * la nota queda guardada en Ajustes para releerla.
 *
 * Fallo de Oscar (2026-11-29, ola 533): lo que él pide nace «grande» —
 * una función que el usuario encargó no pasa en silencio jamás; «menor»
 * queda para arreglos y puertos internos. Y un tramo sin grandes tampoco
 * calla: sus menores se presentan una vez al abrir, resumidas en UN solo
 * punto, como el cambio de una versión a la otra (summaryFor, abajo).
 * La sequía de menores 473–531 — funciones pedidas que nadie anunció —
 * es el caso que este fallo cierra.
 *
 * El área «Acerca de» vive en el mismo pliegue de Ajustes: qué es Faro
 * y qué busca, con la versión al pie. */

import { findTopic } from "../manual/topics.ts";

export type NewsLevel = "grande" | "menor";

/** LA CLASE DE LA NOTA (ola de Novedades, fallo de Oscar del
 * 2026-12-25): cada cambio lleva su clase marcada — «fix» para
 * lo que se solucionó o arregló, como lo nombran los
 * desarrolladores; lo demás es añadidura o trabajo hecho. Sin
 * clase, el usuario no sabe si lo que lee es un arreglo o una
 * función nueva, y la hoja fundía todo bajo «Cambios menores».
 * La clase nace con la ola: las notas ya publicadas no la
 * llevan y no se reescriben (nunca retrospectivo); desde
 * NEWS_CLASS_SINCE, toda nota nueva la trae — la cerca de la
 * batería novedades-clase lo exige. */
export type NewsClass = "fix" | "anadidura" | "trabajo";

/** La primera versión cuya nota debe traer clase: la de la
 * propia ola al aterrizar. Canon la fija a esa versión al
 * componer la ola, con su enmienda escrita, como re-fija los
 * demás sellos de versión. */
/* ENMIENDA DE CANON (1.3.1132): la ola aterriza como la
 * 1.3.1132, así que el sello se fija a esa versión, la de la
 * propia ola, como pidió el acta de su entrega. */
export const NEWS_CLASS_SINCE = "1.3.1132";

export function newsClassLabel(clase: NewsClass, lang: "es" | "en"): string {
  if (lang === "en") return clase === "fix" ? "fix" : clase === "anadidura" ? "new" : "work done";
  return clase === "fix" ? "fix" : clase === "anadidura" ? "añadidura" : "trabajo hecho";
}

export interface NewsEntry {
  version: string;
  date: string; // ISO yyyy-mm-dd
  level: NewsLevel;
  /** La clase del cambio (ola de Novedades): fix, añadidura o
   * trabajo hecho. Ausente en las notas anteriores a la ola. */
  clase?: NewsClass;
  title: { es: string; en: string };
  points: { es: string[]; en: string[] };
  /** La puerta de la nota (1.3.354, Oscar): el tema del Manual cuyo
   * lugar nombra la nota. En el pliegue, la nota lleva su «Ir allí»
   * por la vía de ese tema y atrás devuelve a Novedades. Sin tema,
   * la nota es solo texto — nunca una puerta inventada. La tarjeta
   * del anuncio no lleva puerta: las puertas viven en el pliegue.
   * OLA 31 (Familia 9): la nota que ANUNCIA una pregunta o una
   * función lleva su puerta como las de la .382/.383 — la de la
   * .403 anunciaba la pregunta nueva del Asesor sin topic y la de
   * la .400 hacía lo mismo con el «¿por qué?»: el mecanismo es uno,
   * y la cerca de modos-ola31 lo clava. */
  topic?: string;
}

/** De la más nueva a la más vieja — el orden de esta lista ES el orden
 * en que se leen en Ajustes. */
export const NEWS: NewsEntry[] = [
  {
    version: "1.3.1189",
    date: "2027-01-02",
    level: "menor",
    clase: "fix",
    title: {
      es: "Cuando una cifra calculada cruza de una moneda a otra, el Asesor lo dice",
      en: "When a calculated figure crosses from one currency to another, the Advisor says so",
    },
    points: {
      es: [
        "Pregunta por una diferencia, un promedio o una proyección entre monedas: si la cifra salió convirtiendo, la respuesta lo avisa una vez, «Calculado con todo convertido a…».",
      ],
      en: [
        "Ask for a difference, an average or a projection across currencies: if the figure came out by converting, the answer says so once, “Calculated with everything converted to…”.",
      ],
    },
  },
  {
    version: "1.3.1188",
    date: "2027-01-02",
    level: "menor",
    clase: "fix",
    title: {
      es: "El Asesor ya dice cada cifra en la moneda en que la anotaste",
      en: "The Advisor now says each figure in the currency you noted it in",
    },
    points: {
      es: [
        "Pregunta «¿Cuánto le mandé a Primo Diego este año?»: la respuesta da primero la cifra anotada, en su moneda, y la convertida va nombrada al lado. Una deuda de $500 ya no sale como C$500.",
      ],
      en: [
        "Ask “How much did I send Primo Diego this year?”: the answer gives the noted figure first, in its currency, and the converted one named beside it. A $500 debt no longer comes out as C$500.",
      ],
    },
  },
  {
    version: "1.3.1187",
    date: "2027-01-02",
    level: "grande",
    clase: "fix",
    title: {
      es: "Faro abre sin esperar a la red, y vuelves a lo que hacías",
      en: "Faro opens without waiting for the network, and you return to what you were doing",
    },
    points: {
      es: [
        "Abre Faro en modo avión: entra con tu libro guardado, sin esperar a la red. Lo que anotes sin conexión sube solo cuando vuelve la señal.",
        "Sal a otra app y vuelve: Faro sigue en lo que estabas haciendo, detrás de tu huella, sin desmontar la pantalla.",
        "Si el teléfono cierra Faro mientras estás en otra app, al volver caes en la misma página y el mismo mes, no en Central.",
      ],
      en: [
        "Open Faro in airplane mode: it comes in with your saved book, without waiting for the network. What you write offline uploads on its own when the signal returns.",
        "Leave to another app and come back: Faro stays on what you were doing, behind your fingerprint, without taking the screen apart.",
        "If your phone closes Faro while you are in another app, coming back lands on the same page and the same month, not on Central.",
      ],
    },
  },
  {
    version: "1.3.1186",
    date: "2027-01-02",
    level: "menor",
    clase: "trabajo",
    topic: "ahorros-banda",
    title: {
      es: "La presentación de Ahorros, en llano",
      en: "The Savings presentation, in plain words",
    },
    points: {
      es: [
        "La presentación guiada de Ahorros ya explica el apartado con la misma palabra en todas sus escenas: lo apartado, sin «ya tiene nombre».",
      ],
      en: [
        "The guided Savings presentation now explains the set-aside with the same word in every scene: set aside, no “already has a name”.",
      ],
    },
  },
  {
    version: "1.3.1185",
    date: "2027-01-01",
    level: "menor",
    clase: "trabajo",
    topic: "ahorros-banda",
    title: {
      es: "Las ayudas de Ahorros, en llano",
      en: "The Savings helps, in plain words",
    },
    points: {
      es: [
        "Las tarjetas de «De dónde sale» de tus cuentas, tus fondos aparte y lo libre ya dicen las cosas en llano, y sus cuentas se leen como suma con el resultado.",
        "La línea de cada cuenta ahora dice «Apartado» y su ayuda muestra la resta entera: saldo − apartado = libre.",
      ],
      en: [
        "The “Where it's from” cards for your accounts, your set-apart funds and the free amount now say things in plain words, and their math reads as a sum with the result.",
        "Each account's line now says “Set aside” and its help shows the whole subtraction: balance − set aside = free.",
      ],
    },
  },
  {
    version: "1.3.1184",
    date: "2027-01-01",
    level: "menor",
    clase: "trabajo",
    topic: "ahorros-banda",
    title: {
      es: "La ayuda del total de Ahorros, en llano",
      en: "The Savings total's help, in plain words",
    },
    points: {
      es: [
        "Toca el total de Ahorros: su tarjeta ahora dice en llano qué es y muestra la suma entera, parte por parte y con el resultado.",
      ],
      en: [
        "Tap the Savings total: its card now says in plain words what it is and shows the whole sum, part by part and with the result.",
      ],
    },
  },
  {
    version: "1.3.1183",
    date: "2027-01-01",
    level: "menor",
    clase: "trabajo",
    topic: "ahorros-banda",
    title: {
      es: "El escudo del apartado, en su sitio",
      en: "The set-aside shield, in its place",
    },
    points: {
      es: [
        "El escudo que acompaña a tu cifra de apartado se sentaba encima de ella, en su propia línea; ya va a su izquierda, en la misma línea, y la cifra con su tamaño propio.",
      ],
      en: [
        "The shield beside your set-aside figure was sitting above it, on its own line; it now stands at its left, on the same line, and the figure carries its own size.",
      ],
    },
  },
  {
    version: "1.3.1182",
    date: "2027-01-01",
    level: "grande",
    clase: "trabajo",
    topic: "ahorros-banda",
    title: {
      es: "Tus apartados en Ahorros se explican solos",
      en: "Your set-asides in Savings explain themselves",
    },
    points: {
      es: [
        "Bajo el total de Ahorros, tu dinero apartado lleva su escudo y su cifra, con la pastilla de su porciento y una barra que se llena en esa misma proporción.",
        "Toca la cifra del apartado, la barra o el porciento de una ficha: su tarjeta te da la cuenta completa en una línea, con el redondeo nombrado si aplica.",
        "La tarjeta de «Meta de este mes» muestra la multiplicación exacta, tu ingreso por tu factor con tu porciento, y su puerta «Cambiar mi porcentaje» te lleva directo a ese campo en Ajustes.",
        "En Ajustes, los campos que guardan un porciento llevan su % dentro de la caja, y las flechitas de deshacer y rehacer cuelgan sobre la línea entre la brújula y la lupa.",
      ],
      en: [
        "Under the Savings total, your set-aside money carries its shield and its figure, with its percentage pill and a bar that fills in that same proportion.",
        "Tap the set-aside figure, the bar or a card's percentage: its card gives you the whole sum in one line, with the rounding named when it applies.",
        "The “This month's goal” card shows the exact multiplication, your income times your factor with your percentage, and its “Change my percentage” door takes you straight to that field in Settings.",
        "In Settings, the fields that hold a percentage carry their % inside the box, and the undo and redo arrows hang over the line between the compass and the search icons.",
      ],
    },
  },
  {
    version: "1.3.1181",
    date: "2027-01-01",
    level: "menor",
    clase: "fix",
    title: {
      es: "El botón «Programarlo» de un pago por atender ya responde al toque",
      en: "The “Schedule it” button on a payment needing attention now answers the tap",
    },
    points: {
      es: [
        "Ese botón y el de «Anotarlo hoy» no hacían nada al tocarlos: ahora responden, y tocar la bandeja del pago abre su gasto.",
      ],
      en: [
        "That button and “Book it today” did nothing when tapped: now they respond, and tapping the payment's tray opens its expense.",
      ],
    },
  },
  {
    version: "1.3.1180",
    date: "2027-01-01",
    level: "menor",
    clase: "fix",
    title: {
      es: "«En qué mes vendí más» ya se oye como pregunta, no como dictado",
      en: "“Which month did I sell the most” is now heard as a question, not a dictation",
    },
    points: {
      es: [
        "Una pregunta sin signos como esa nacía como un apunte y el Asesor pedía el monto: ahora la reconoce como pregunta y la contesta.",
      ],
      en: [
        "A question without question marks like that one used to be born as an entry and the Advisor asked for the amount: now it recognizes it as a question and answers it.",
      ],
    },
  },
  {
    version: "1.3.1179",
    date: "2027-01-01",
    level: "menor",
    clase: "fix",
    title: {
      es: "«¿Cuánto debo en la BAC en córdobas?» ya contesta en córdobas",
      en: "“How much do I owe on the BAC in córdobas?” now answers in córdobas",
    },
    points: {
      es: [
        "Cuando pides una cifra de tu tarjeta en la otra moneda, el Asesor la sirve en esa moneda con la tasa de tu libro declarada, en vez de darte la cifra en la moneda de la tarjeta.",
      ],
      en: [
        "When you ask for a card figure in the other currency, the Advisor serves it in that currency with your book's rate declared, instead of giving you the figure in the card's own currency.",
      ],
    },
  },
  {
    version: "1.3.1178",
    date: "2027-01-01",
    level: "menor",
    clase: "fix",
    title: {
      es: "«¿Cuánto tenía en Wells Fargo en octubre?» ya contesta con tu saldo",
      en: "“How much did I have in Wells Fargo in October?” now answers with your balance",
    },
    points: {
      es: [
        "Esa pregunta recibía «gastaste $0» porque una cuenta no gasta: ahora el Asesor contesta con el saldo guardado de ese mes, y «¿cuánto ha bajado Banpro?» con el cambio entre dos saldos.",
      ],
      en: [
        "That question used to get “you spent $0” because an account doesn't spend: now the Advisor answers with that month's saved balance, and “how much has Banpro gone down?” with the change between two balances.",
      ],
    },
  },
  {
    version: "1.3.1177",
    date: "2027-01-01",
    level: "menor",
    clase: "fix",
    title: {
      es: "«¿Cuánto debo al corte de mi BAC?» ya contesta con tu saldo al corte",
      en: "“How much do I owe at my BAC statement cut?” now answers with your statement balance",
    },
    points: {
      es: [
        "Pregunta por el saldo al corte o por el crédito disponible de una tarjeta nombrada: el Asesor contesta con la cifra de esa tarjeta, también en córdobas cuando la pides así.",
      ],
      en: [
        "Ask for a named card's statement balance or its available credit: the Advisor answers with that card's figure, in córdobas too when you ask for it that way.",
      ],
    },
  },
  {
    version: "1.3.1176",
    date: "2027-01-01",
    level: "menor",
    clase: "fix",
    title: {
      es: "Los cobros y abonos ya encuentran a su persona",
      en: "Loan collections and payments now find their person",
    },
    points: {
      es: [
        "Di «me pagó Kevin» aunque el libro lo guarde con el concepto compuesto, o «le aboné a mi tío» sin el apellido: el Asesor ata el cobro o el abono a la persona correcta. Y lo que tu compañero te devuelve de la renta ya no cuenta como ingreso: se nombra aparte.",
      ],
      en: [
        "Say “Kevin paid me” even if the book stores it under the compound concept, or “I paid my uncle” without the last name: the Advisor ties the collection or payment to the right person. And what your roommate pays back toward the rent no longer counts as income: it is named apart.",
      ],
    },
  },
  {
    version: "1.3.1175",
    date: "2027-01-01",
    level: "menor",
    clase: "fix",
    title: {
      es: "«¿Cuál fue mi gasto más grande en enero?» ya contesta con la línea mayor",
      en: "“What was my biggest expense in January?” now answers with the biggest line",
    },
    points: {
      es: [
        "Esa pregunta con mes nombrado quedaba sin respuesta o solo daba la categoría; ahora contesta con la línea más grande de ese mes, y «¿y el segundo?» sigue con el segundo puesto.",
      ],
      en: [
        "That question with a named month went unanswered or only gave the category; now it answers with that month's biggest line, and “and the second?” follows with the runner-up.",
      ],
    },
  },
  {
    version: "1.3.1174",
    date: "2027-01-01",
    level: "menor",
    clase: "fix",
    title: {
      es: "Un mes antes de que empiece tu libro ya no contesta «$0»",
      en: "A month before your book starts no longer answers “$0”",
    },
    points: {
      es: [
        "Pregunta por un mes y luego «¿y el mes anterior?», cayendo antes del primer mes de tu libro: el Asesor te dice que el libro no llega hasta allá, en vez de darte un total en cero como si no hubiera nada.",
      ],
      en: [
        "Ask about a month and then “and the month before?”, landing before your book's first month: the Advisor tells you the book doesn't reach back that far, instead of giving you a zero total as if there were nothing.",
      ],
    },
  },
  {
    version: "1.3.1173",
    date: "2027-01-01",
    level: "menor",
    clase: "fix",
    title: {
      es: "«Necesito saber, gasté 50 en comida» ya asienta tu gasto",
      en: "“I need to know, I spent 50 on food” now records your expense",
    },
    points: {
      es: [
        "El dictado que empieza con «necesito saber» se tomaba por pregunta y no asentaba nada; ahora construye tu gasto igual que sin la muletilla, y las preguntas de verdad con «necesito saber» siguen siendo preguntas.",
      ],
      en: [
        "A dictation starting with “I need to know” was taken for a question and recorded nothing; now it builds your expense just like without the filler, and true questions with “I need to know” stay questions.",
      ],
    },
  },
  {
    version: "1.3.1172",
    date: "2027-01-01",
    level: "menor",
    clase: "fix",
    title: {
      es: "Corregir el monto dictado ya vale: «no, fueron 25»",
      en: "Correcting a dictated amount now counts: “no, it was 25”",
    },
    points: {
      es: [
        "Dictas un gasto y corriges el monto, y la tarjeta viva toma la cifra nueva; al confirmar, se asienta la nueva, no la primera.",
      ],
      en: [
        "Dictate an expense and correct the amount, and the live card takes the new figure; on confirming, the new one settles, not the first.",
      ],
    },
  },
  {
    version: "1.3.1171",
    date: "2027-01-01",
    level: "menor",
    clase: "fix",
    title: {
      es: "«Necesito saber cuánto debo entre las dos tarjetas» ya llega a tus cuentas",
      en: "“I need to know how much I owe on both cards” now reaches your accounts",
    },
    points: {
      es: [
        "Esa pregunta se desviaba a otra parte de la app y nunca llegaba a tus tarjetas; ahora contesta con el conjunto, como su forma directa.",
      ],
      en: [
        "That question was diverted elsewhere in the app and never reached your cards; now it answers with the set, like its direct form.",
      ],
    },
  },
  {
    version: "1.3.1170",
    date: "2027-01-01",
    level: "menor",
    clase: "fix",
    title: {
      es: "«Olvídalo» y «¿ya quedó anotado?» ya tienen respuesta",
      en: "“Forget it” and “did it save?” now get an answer",
    },
    points: {
      es: [
        "Di «olvídalo» y el Asesor descarta lo que traías; pregunta «¿ya quedó anotado?» y te confirma; y «¿qué te dije que gasté hoy?» te recuerda lo dictado. Antes esos tres turnos quedaban en silencio.",
      ],
      en: [
        "Say “forget it” and the Advisor discards what you had going; ask “did it save?” and it confirms; and “what did I tell you I spent today?” recalls your dictation. Before, those three turns met silence.",
      ],
    },
  },
  {
    version: "1.3.1169",
    date: "2027-01-01",
    level: "menor",
    clase: "fix",
    title: {
      es: "«¿Cuánto debo en las dos tarjetas?» ya contesta con el conjunto",
      en: "“How much do I owe on both cards?” now answers with the set",
    },
    points: {
      es: [
        "Pregunta por las dos tarjetas juntas y el Asesor sirve el conjunto: la deuda y los mínimos de cada una en su moneda, con el total en la moneda de la parte mayor y la tasa declarada.",
      ],
      en: [
        "Ask about both cards together and the Advisor serves the set: each one's debt and minimums in its own currency, with the total in the majority currency and the rate declared.",
      ],
    },
  },
  {
    version: "1.3.1168",
    date: "2027-01-01",
    level: "menor",
    clase: "fix",
    title: {
      es: "Cada deuda se dice primero en su propia moneda",
      en: "Each debt is stated first in its own currency",
    },
    points: {
      es: [
        "Lo que debes a una persona y el total de tus tarjetas se dicen primero en la moneda de cada deuda; la conversión viene después, con la tasa declarada.",
      ],
      en: [
        "What you owe a person and your card total are stated first in each debt's own currency; the conversion comes after, with the rate declared.",
      ],
    },
  },
  {
    version: "1.3.1167",
    date: "2027-01-01",
    level: "menor",
    clase: "fix",
    title: {
      es: "El límite en dólares y el porcentaje usado ya salen en su moneda",
      en: "The dollar limit and the used percentage now come out in their currency",
    },
    points: {
      es: [
        "Si tu tarjeta tiene el límite en dólares, el Asesor lo sirve en córdobas cuando preguntas en córdobas, y el porcentaje usado se calcula sin mezclar monedas.",
      ],
      en: [
        "If your card's limit is in dollars, the Advisor serves it in córdobas when you ask in córdobas, and the used percentage is computed without mixing currencies.",
      ],
    },
  },
  {
    version: "1.3.1166",
    date: "2026-12-31",
    level: "menor",
    clase: "fix",
    title: {
      es: "Las remesas y el café en la otra lengua ya completan su respuesta",
      en: "Remittances and coffee in the other language now complete their answer",
    },
    points: {
      es: [
        "Las formas que quedaban del puente de lengua ya sirven su total: la remesa a tu mamá o a tu papá en sus formas frescas, y el café da su cifra principal con su vista en dólares.",
      ],
      en: [
        "The language bridge's remaining forms now serve their total: remittances to your mom or dad in their fresh forms, and coffee gives its main figure with its dollar view.",
      ],
    },
  },
  {
    version: "1.3.1165",
    date: "2026-12-31",
    level: "menor",
    clase: "fix",
    title: {
      es: "«¿De cuánto es la colegiatura?» y tu deuda total ya dan la cifra correcta",
      en: "“How much is the tuition?” and your total debt now give the right figure",
    },
    points: {
      es: [
        "La colegiatura contesta con lo del último mes con líneas, no con lo acumulado de todo el libro, y tu deuda total se sirve también en las formas cortas de la pregunta.",
      ],
      en: [
        "Tuition answers with the last month that has entries, not the whole book's accumulated total, and your total debt is served in the question's short forms too.",
      ],
    },
  },
  {
    version: "1.3.1164",
    date: "2026-12-31",
    level: "menor",
    clase: "fix",
    title: {
      es: "«¿De cuánto es…?» sobre tus tarjetas y pagos ya contesta con la cifra",
      en: "“How much is…?” about your cards and payments now answers with the figure",
    },
    points: {
      es: [
        "Pregunta «¿de cuánto es el pago de esta tarjeta?» o «¿de cuánto es la colegiatura?» y el Asesor contesta con la cifra de tu libro; antes negaba preguntas que sí podía servir.",
      ],
      en: [
        "Ask “how much is this card's payment?” or “how much is the tuition?” and the Advisor answers with your book's figure; before, it turned away questions it could serve.",
      ],
    },
  },
  {
    version: "1.3.1163",
    date: "2026-12-31",
    level: "menor",
    clase: "fix",
    title: {
      es: "Un error de dedo en el nombre ya no pierde tu pregunta",
      en: "A typo in the name no longer loses your question",
    },
    points: {
      es: [
        "Si escribes un nombre con una letra cambiada, como «remesaz» por remesas, el Asesor lo entiende contra los nombres de tu libro y contesta; antes decía que ese concepto no existe.",
      ],
      en: [
        "If you type a name with one letter off, like “remesaz” for remittances, the Advisor matches it against your book's names and answers; before, it said that concept does not exist.",
      ],
    },
  },
  {
    version: "1.3.1162",
    date: "2026-12-31",
    level: "menor",
    clase: "fix",
    title: {
      es: "El Asesor halla lo anotado en la otra lengua",
      en: "The Advisor finds what was recorded in the other language",
    },
    points: {
      es: [
        "Si tu libro guarda «Gas» y preguntas por «gasolina», o guarda «Coffee» y preguntas por «café», el Asesor halla la misma anotación; antes decía que no había nada.",
      ],
      en: [
        "If your book keeps “Gas” and you ask about “gasolina”, or keeps “Coffee” and you ask about “café”, the Advisor finds the same entry; before, it said there was nothing.",
      ],
    },
  },
  {
    version: "1.3.1161",
    date: "2026-12-31",
    level: "menor",
    clase: "fix",
    title: {
      es: "Dictar un gasto con saludo o con rodeos ya lo anota igual",
      en: "Dictating an expense with a greeting or roundabout wording now records it the same",
    },
    points: {
      es: [
        "Dicta «buenas, gasté 200 en comida» y el Asesor anota el gasto con su concepto, como sin el saludo; antes el saludo se quedaba como concepto.",
      ],
      en: [
        "Dictate “hi, I spent 200 on food” and the Advisor records the expense with its concept, same as without the greeting; before, the greeting stuck as the concept.",
      ],
    },
  },
  {
    version: "1.3.1160",
    date: "2026-12-31",
    level: "menor",
    clase: "fix",
    title: {
      es: "«¿Qué categoría subió más de un mes a otro?» ya compara los dos meses",
      en: "“What category went up the most from one month to another?” now compares the two months",
    },
    points: {
      es: [
        "Pregunta «¿qué categoría subió más de octubre a noviembre?» y el Asesor compara los dos meses y nombra la que más subió; antes servía la categoría mayor de un solo mes.",
      ],
      en: [
        "Ask “what category went up the most from October to November?” and the Advisor compares the two months and names the one that rose most; before, it served the biggest category of a single month.",
      ],
    },
  },
  {
    version: "1.3.1159",
    date: "2026-12-31",
    level: "menor",
    clase: "fix",
    title: {
      es: "«¿En qué gasté más?» ya nombra el gasto, no la categoría",
      en: "“What did I spend the most on?” now names the expense, not the category",
    },
    points: {
      es: [
        "Pregunta «¿en qué gasté más en enero?» y el Asesor nombra tu gasto más grande de ese mes, con su monto y su día; antes nombraba la categoría mayor.",
      ],
      en: [
        "Ask “what did I spend the most on in January?” and the Advisor names your single biggest expense of that month, with its amount and day; before, it named the biggest category.",
      ],
    },
  },
  {
    version: "1.3.1158",
    date: "2026-12-31",
    level: "menor",
    clase: "fix",
    title: {
      es: "Preguntar por los intereses de un préstamo ya recibe su cuenta",
      en: "Asking about a loan's interest now gets its account",
    },
    points: {
      es: [
        "Pregunta «¿cuánto llevo en intereses del préstamo?» y el Asesor suma el interés pagado de ese préstamo y dice su tasa; antes no servía esa cuenta.",
      ],
      en: [
        "Ask “how much interest have I paid on the loan?” and the Advisor adds up the interest paid on that loan and states its rate; before, it did not serve that account.",
      ],
    },
  },
  {
    version: "1.3.1157",
    date: "2026-12-31",
    level: "menor",
    clase: "fix",
    title: {
      es: "«¿Cuánto me han pagado de clases?» ya suma lo acumulado",
      en: "“How much have I been paid for classes?” now adds up the accumulated total",
    },
    points: {
      es: [
        "Pregunta con «han» cuánto te han pagado de una fuente y el Asesor suma lo acumulado en todo el libro; antes sumaba solo este mes.",
      ],
      en: [
        "Ask with “have” how much you have been paid from a source and the Advisor adds up the accumulated total across the book; before, it added up only this month.",
      ],
    },
  },
  {
    version: "1.3.1156",
    date: "2026-12-31",
    level: "menor",
    clase: "fix",
    title: {
      es: "Escribir «sí» ante una tarjeta pendiente ya confirma como el botón",
      en: "Typing “yes” at a pending card now confirms like the button",
    },
    points: {
      es: [
        "Cuando el Asesor te muestra una tarjeta por confirmar, escribir «sí» la asienta igual que tocar Confirmar; antes el «sí» escrito se perdía.",
      ],
      en: [
        "When the Advisor shows you a card to confirm, typing “yes” settles it just like tapping Confirm; before, the typed “yes” was lost.",
      ],
    },
  },
  {
    version: "1.3.1155",
    date: "2026-12-31",
    level: "menor",
    clase: "fix",
    title: {
      es: "«Mach» ya no se confunde con marzo cuando es un gasto",
      en: "“Mach” is no longer confused with March when it is an expense",
    },
    points: {
      es: [
        "Si escribes «mach» queriendo decir marzo, el Asesor te sigue entendiendo; y si «mach» es el nombre de un gasto, ya no lo confunde con el mes: pregúntale «¿cuánto gasté en mach este mes?».",
      ],
      en: [
        "If you write “mach” meaning March, the Advisor still understands you; and if “mach” is the name of an expense, it no longer confuses it with the month: ask it “how much did I spend on mach this month?”.",
      ],
    },
  },
  {
    version: "1.3.1154",
    date: "2026-12-31",
    level: "menor",
    clase: "fix",
    title: {
      es: "El «si me gasto tanto, ¿cuánto me queda?» ya resta lo programado",
      en: "“If I spend this much, what is left?” now subtracts what is scheduled",
    },
    points: {
      es: [
        "Pregunta cuánto te quedaría si gastaras una cantidad y el Asesor resta también lo programado que aún sale este mes, nombrándolo; antes lo olvidaba.",
      ],
      en: [
        "Ask what would be left if you spent an amount and the Advisor also subtracts what is still scheduled to go out this month, naming it; before, it forgot it.",
      ],
    },
  },
  {
    version: "1.3.1153",
    date: "2026-12-31",
    level: "menor",
    clase: "fix",
    title: {
      es: "El simulador de deuda ya no lee el plazo como dinero",
      en: "The debt simulator no longer reads the term as money",
    },
    points: {
      es: [
        "Pregunta en cuánto tiempo sales de una deuda y el Asesor usa el plazo como plazo y el abono extra como ritmo; antes los tomaba como montos.",
      ],
      en: [
        "Ask how long it takes to get out of a debt and the Advisor uses the term as a term and the extra payment as the rhythm; before, it took them as amounts.",
      ],
    },
  },
  {
    version: "1.3.1152",
    date: "2026-12-31",
    level: "menor",
    clase: "fix",
    title: {
      es: "Preguntar si algo quedó anotado dos veces ya cuenta las líneas",
      en: "Asking whether something was written down twice now counts the lines",
    },
    points: {
      es: [
        "Pregunta «¿ya anoté esto dos veces?» y el Asesor cuenta las líneas de verdad: con una sola contesta que hay una, y con dos o más las nombra.",
      ],
      en: [
        "Ask “did I write this down twice?” and the Advisor counts the real lines: with only one it says there is one, and with two or more it names them.",
      ],
    },
  },
  {
    version: "1.3.1151",
    date: "2026-12-31",
    level: "menor",
    clase: "fix",
    title: {
      es: "«¿Cuánto me habían pagado de clases?» ya suma lo acumulado",
      en: "“How much had I been paid for classes?” now adds up the accumulated total",
    },
    points: {
      es: [
        "Pregunta con «habían» cuánto te han pagado de una fuente y el Asesor suma lo acumulado en todo el libro; antes contestaba con el gasto del mes.",
      ],
      en: [
        "Ask with “had” how much you have been paid from a source and the Advisor adds up the accumulated total across the book; before, it answered with the month's spending.",
      ],
    },
  },
  {
    version: "1.3.1150",
    date: "2026-12-31",
    level: "menor",
    clase: "fix",
    title: {
      es: "Lo depositado en un mes ya no se confunde con lo apartado",
      en: "What was deposited in a month is no longer confused with what was set aside",
    },
    points: {
      es: [
        "Pregunta cuánto te depositaron en un mes y el Asesor suma los depósitos de ese mes; antes sumaba lo apartado para ahorros.",
      ],
      en: [
        "Ask how much was deposited to you in a month and the Advisor adds up that month's deposits; before, it added up the savings set-asides.",
      ],
    },
  },
  {
    version: "1.3.1149",
    date: "2026-12-31",
    level: "menor",
    clase: "fix",
    title: {
      es: "«¿Ya me pagaron este mes?» ya recibe su confirmación",
      en: "“Have I been paid this month?” now gets its confirmation",
    },
    points: {
      es: [
        "Pregunta «¿ya me pagaron este mes?» y el Asesor confirma lo que ya cayó, con su fecha y su monto; antes negaba un salario que sí estaba anotado.",
      ],
      en: [
        "Ask “have I been paid this month?” and the Advisor confirms what already landed, with its date and amount; before, it denied a salary that was in the book.",
      ],
    },
  },
  {
    version: "1.3.1148",
    date: "2026-12-31",
    level: "menor",
    clase: "fix",
    topic: "remesas-personas",
    title: {
      es: "«¿Cuánto transferí hoy?» ya recibe su cifra",
      en: "“How much did I transfer today?” now gets its figure",
    },
    points: {
      es: [
        "Pregunta «¿cuánto transferí hoy?» y el Asesor contesta con lo que mandaste hoy; antes esa forma con «hoy» no llegaba a la puerta de remesas.",
      ],
      en: [
        "Ask “how much did I transfer today?” and the Advisor answers with what you sent today; before, that phrasing with “today” never reached the remittance door.",
      ],
    },
  },
  {
    version: "1.3.1147",
    date: "2026-12-31",
    level: "grande",
    clase: "fix",
    topic: "avisos-pagos",
    title: {
      es: "Toca un pago y caes en ese pago",
      en: "Tap a payment and you land on that payment",
    },
    points: {
      es: [
        "Abre el panel de la campana y toca una fila de «Pagos por atender»: Faro abre ese pago mismo, su editor en su libro y en su mes, listo para anotar o corregir.",
        "Si la fila es una tarjeta, se abre la hoja de esa tarjeta, con su saldo y su botón de abonar; ya no caes en la sección entera.",
      ],
      en: [
        "Open the bell panel and tap a row in “Payments to take care of”: Faro opens that very payment, its editor in its book and its month, ready to book or fix.",
        "If the row is a card, that card's own sheet opens, with its balance and its Pay button; you no longer land on the whole section.",
      ],
    },
  },
  {
    version: "1.3.1146",
    date: "2026-12-30",
    level: "menor",
    clase: "fix",
    topic: "remesas-personas",
    title: {
      es: "«¿Cuánto transferí a mi hermana?» ya recibe su cifra",
      en: "“How much did I transfer to my sister?” now gets its figure",
    },
    points: {
      es: [
        "Pregunta «¿cuánto transferí a mi hermana el mes pasado?» y el Asesor contesta con lo transferido a esa persona en ese periodo; antes esa forma caía en el gasto entero del mes.",
      ],
      en: [
        "Ask “how much did I transfer to my sister last month?” and the Advisor answers with what you transferred to that person in that period; before, that phrasing fell through to the whole month's spending.",
      ],
    },
  },
  {
    version: "1.3.1145",
    date: "2026-12-30",
    level: "grande",
    clase: "trabajo",
    topic: "ahorros-banda",
    title: {
      es: "En Central, la barra y tus ahorros se leen de un vistazo",
      en: "On Desk, the bar and your savings read at a glance",
    },
    points: {
      es: [
        "La barra de Central ya no lleva la barrita bajo el porcentaje de usado: el número solo manda, y «Usado» se lee a la izquierda, como «Queda».",
        "Toca el icono del Asesor en la barra de arriba: su vista abre con el teclado listo para escribir, sin tocar la caja otra vez.",
        "Cada bolsillo de Ahorros lleva su nombre en su propia banda, su cifra grande y una línea que se llena con su parte; bajo la línea dice lo que entró este mes, o «Sin entradas» si no entró nada.",
        "La meta del mes se lee «Meta de este mes» con su monto redondeado, y el botón del banco de Ahorros lleva un aro violeta sereno.",
      ],
      en: [
        "The Desk bar no longer carries the little bar under the used percentage: the number alone rules, and “Used” reads on the left, like “Left”.",
        "Tap the Advisor icon in the top bar: its view opens with the keyboard ready to type, without tapping the box again.",
        "Each savings pocket carries its name on its own band, its big figure and a line that fills with its share; under the line it says what came in this month, or “No entries” if nothing came in.",
        "The month's goal reads “This month's goal” with its amount rounded, and the Savings bank button carries a calm violet ring.",
      ],
    },
  },
  {
    version: "1.3.1144",
    date: "2026-12-30",
    level: "grande",
    clase: "trabajo",
    title: {
      es: "El editor de tus bolsillos, en una ventana definida",
      en: "Your pocket editor, in a defined window",
    },
    points: {
      es: [
        "Abre un bolsillo y toca su nombre: el editor abre en una ventana verde con los campos en blanco y aire a los lados, sin rozar las palabras.",
        "Ícono y Detalles llevan fondo blanco y se leen como botones, con su icono en el color hondo de la pieza.",
        "En «Elige un ícono», la lista se corta justo en la raya bajo el título y el elegido se marca con el color de la pieza, ya no en negro; la hoja se llama «Apariencia» y lleva su propio icono.",
        "En el panel de avisos, un pago de «Pagos por atender» te lleva a su lugar y el panel se cierra solo; y la ayuda de «En guardia» abre su página completa en el Manual.",
      ],
      en: [
        "Open a pocket and tap its name: the editor opens in a green window with its fields in white and air at the sides, clear of the words.",
        "Icon and Details carry a white background and read as buttons, with their icon in the piece's deep colour.",
        "In “Choose an icon”, the list is cut right at the line under the heading and the chosen one is marked in the piece's colour, no longer in black; the sheet is called “Appearance” and carries its own icon.",
        "In the notices panel, a payment on “Payments to take care of” takes you to its place and the panel closes on its own; and the “On guard” help opens its full page in the Manual.",
      ],
    },
  },
  {
    version: "1.3.1143",
    date: "2026-12-30",
    level: "menor",
    clase: "anadidura",
    title: {
      es: "El Asesor entiende muchas más formas de preguntar",
      en: "The Advisor understands many more ways of asking",
    },
    points: {
      es: [
        "El Asesor ya entiende preguntas dichas de otras maneras: «¿y mis gastos, superan lo que entra siempre?» ahora recibe respuesta, con la pregunta entendida a la vista antes de la respuesta.",
      ],
      en: [
        "The Advisor now understands questions phrased in other ways: “do my expenses always run past what comes in?” now gets an answer, with the question it understood shown before the answer.",
      ],
    },
  },
  {
    version: "1.3.1142",
    date: "2026-12-30",
    level: "menor",
    clase: "fix",
    title: {
      es: "Preguntar por un mes nombrado ya contesta con ese mes",
      en: "Asking about a named month now answers with that month",
    },
    points: {
      es: [
        "Si preguntas «¿en qué gasté más en enero?» o «¿cuántas veces me pagaron en enero?», el Asesor ya contesta con los números de enero y dice enero, en vez de darte los del mes en curso.",
      ],
      en: [
        "If you ask “what did I spend the most on in January?” or “how many times was I paid in January?”, the Advisor now answers with January's numbers and says January, instead of giving you the current month's.",
      ],
    },
  },
  {
    version: "1.3.1141",
    date: "2026-12-30",
    level: "menor",
    clase: "trabajo",
    title: {
      es: "Esta versión solo ordena por dentro",
      en: "This version only tidies up inside",
    },
    points: {
      es: [
        "La app se ordenó por dentro; las pantallas, tus libros y lo que el Asesor responde quedan igual que ayer. No hay nada nuevo que probar en esta versión.",
      ],
      en: [
        "The app was tidied up inside; the screens, your books and what the Advisor answers stay just as they were yesterday. There is nothing new to try in this version.",
      ],
    },
  },
  {
    version: "1.3.1140",
    date: "2026-12-29",
    level: "menor",
    clase: "fix",
    title: {
      es: "El Asesor ya hace la cuenta del plan que le dictas",
      en: "The Advisor now works out the plan you dictate",
    },
    points: {
      es: [
        "El Asesor ya hace la cuenta del plan que le dictas: «si aparto 500 al mes empezando de cero, ¿en cuántos meses junto 6000?» recibe «en 12 meses»; «necesito 900 para abril, ¿cuánto guardo al mes?» recibe el aporte de cada mes; y «si pago 6000 al mes en vez de 3000, ¿en cuántos meses termino el carro?» recibe el plazo con el saldo de tu libro.",
      ],
      en: [
        "The Advisor now works out the plan you dictate: “if I set aside 500 a month starting from zero, in how many months do I reach 6000?” gets “in 12 months”; “I need 900 by April, how much do I save each month?” gets the monthly amount; and “if I pay 6000 a month instead of 3000, in how many months do I finish the car?” gets the term with your book's balance.",
      ],
    },
  },
  {
    version: "1.3.1139",
    date: "2026-12-29",
    level: "menor",
    clase: "fix",
    title: {
      es: "El Asesor sigue tus correcciones dentro de la conversación",
      en: "The Advisor follows your corrections inside the conversation",
    },
    points: {
      es: [
        "El Asesor ya sigue la conversación cuando corriges el mes y cuando le pides cuentas de lo que acabas de preguntar: si preguntas «¿cuánto gasté en despensa el mes pasado?», luego «¿y en octubre?» y corriges con «no, digo este mes», te responde con este mes en vez de decir que no pudo aplicar el cambio; y «¿cuál de los dos fue más?» te dice cuál fue más nombrando el gasto del que hablas: «fue más el mes pasado — en Despensa».",
      ],
      en: [
        "The Advisor now follows the conversation when you correct the month and when you ask it to account for what you just asked: if you ask “how much did I spend on groceries last month?”, then “and in October?” and correct it with “no, I mean this month”, it answers with this month instead of saying it could not apply the change; and “which of the two was more?” tells you which was more, naming the expense you mean: “last month was more — on Groceries”.",
      ],
    },
  },
  {
    version: "1.3.1138",
    date: "2026-12-29",
    level: "menor",
    clase: "fix",
    title: {
      es: "El Asesor sigue la conversación desde tus palabras",
      en: "The Advisor follows the conversation from your words",
    },
    points: {
      es: [
        "Si le preguntas al Asesor algo a tu manera y te responde, la conversación sigue desde tus palabras: un «¿y el mes pasado?» después se ancla en la pregunta que tú hiciste, no en la forma en que el Asesor la entendió por dentro.",
      ],
      en: [
        "If you ask the Advisor something in your own words and it answers, the conversation continues from your words: a follow-up “and last month?” anchors to the question you asked, not to the form the Advisor understood it in.",
      ],
    },
  },
  {
    version: "1.3.1137",
    date: "2026-12-29",
    level: "menor",
    clase: "fix",
    title: {
      es: "«Cuéntame qué gasté hoy» ya recibe respuesta",
      en: "“Tell me what I spent today” now gets an answer",
    },
    points: {
      es: [
        "El Asesor ya entiende «cuéntame qué gasté hoy» y «qué gasté hoy» como preguntas y te responde, en vez de pedirte el monto como si le estuvieras dictando un gasto; y en inglés ya responde «what did I spend today».",
      ],
      en: [
        "The Advisor now takes “tell me what I spent today” and “what did I spend today” as questions and answers them, instead of asking you for the amount as if you were dictating an expense.",
      ],
    },
  },
  {
    version: "1.3.1136",
    date: "2026-12-29",
    level: "menor",
    clase: "anadidura",
    title: {
      es: "El Asesor entiende más formas de preguntar",
      en: "The Advisor understands more ways of asking",
    },
    points: {
      es: [
        "Preguntas dichas a tu manera, como si ya pagaste algo, cuánto tienes disponible o cuánto llevas apartado, ahora reciben respuesta en vez de un «no he sabido leer».",
      ],
      en: [
        "Questions asked your own way, like whether you already paid something, how much you have available or how much you have set aside, now get an answer instead of an “I don't know how to read that.”",
      ],
    },
  },
  {
    version: "1.3.1135",
    date: "2026-12-29",
    level: "menor",
    clase: "fix",
    title: {
      es: "El Asesor ya anota en el otro libro y suma los dos libros",
      en: "The Advisor now writes in the other book and adds both books",
    },
    points: {
      es: [
        "El Asesor ya responde cuando le pides anotar algo en el otro libro o sumar los dos libros, y cuando preguntas «¿cuánto hemos gastado Tomás y yo el mes pasado?» te da el mes pasado, no el mes en curso.",
      ],
      en: [
        "The Advisor now answers when you ask it to write something in the other book or to add both books, and when you ask “how much did Tomás and I spend last month?” it gives you last month, not the current one.",
      ],
    },
  },
  {
    version: "1.3.1134",
    date: "2026-12-29",
    level: "menor",
    clase: "trabajo",
    title: {
      es: "La ventana de cambio se llama Divisas y remesas",
      en: "The exchange window is now Currencies and Remittances",
    },
    points: {
      es: [
        "La ventana que abre la casilla Divisas de Central se titula ahora «Divisas y remesas», y el tema del Manual se llama «Divisas en Central».",
        "La barrita que marca lo usado del mes aparece ahora en todos los temas, también en los claros, y va centrada con su cifra.",
        "La tarjeta de la Lista de espera se ve recompuesta: el anillo va en un medallón junto al nombre y el monto en su burbuja.",
      ],
      en: [
        "The window opened by Central's Currencies cell is now titled “Currencies and Remittances,” and the Manual topic is “Currencies on Desk.”",
        "The bar that marks how much of the month is used now appears in every theme, light ones included, centered with its figure.",
        "The Waiting List card has been recomposed: the ring sits in a medallion beside the name and the amount in its bubble.",
      ],
    },
  },
  {
    version: "1.3.1133",
    date: "2026-12-29",
    level: "menor",
    clase: "trabajo",
    title: {
      es: "En Central, Tengo, Gastaré y Pagos ahora se leen primero",
      en: "In Central, Have, Spending and Payments now read first",
    },
    points: {
      es: [
        "Las tres tarjetas de Central, Tengo, Gastaré y Pagos, llevan ahora las cifras más grandes de la pantalla, para que sean lo primero que se lee.",
        "La tercera casilla de la barra ya no dice «Tasa»: dice «Divisas», muestra la equivalencia, por ejemplo «$1 = C$36.62», y abre las divisas y las remesas.",
        "En el modo noche, la C de «C$» en la barra se ve ahora entera, y en el modo día el signo $ se lee limpio.",
      ],
      en: [
        "Central's three cards, Have, Spending and Payments, now carry the largest figures on the screen, so they are the first thing you read.",
        "The bar's third cell no longer says “Rate”: it says “Currencies,” shows the equivalence, for example “$1 = C$36.62,” and opens currencies and remittances.",
        "In night mode, the C of “C$” in the bar now shows whole, and in day mode the $ sign reads clean.",
      ],
    },
  },
  {
    version: "1.3.1132",
    date: "2026-12-29",
    level: "menor",
    clase: "fix",
    title: {
      es: "En Novedades, cada cambio trae su propia línea y su clase",
      en: "In What's new, each change now brings its own line and its class",
    },
    points: {
      es: [
        "En Novedades, cada cambio trae ahora su propia línea y su clase: «fix» si fue un arreglo, y si no, si es una función nueva o un trabajo hecho — ya no salen varios cambios fundidos en una sola línea bajo «Cambios menores».",
      ],
      en: [
        "In What's new, each change now brings its own line and its class: \u201cfix\u201d if it was a fix, and if not, whether it is a new feature or work done — several changes no longer come fused into a single line under \u201cMinor changes.\u201d",
      ],
    },
  },
  {
    version: "1.3.1131",
    date: "2026-12-29",
    level: "menor",
    topic: "asesor",
    title: {
      es: "Si dictas una remesa, la tarjeta ya nace en la moneda de tu libro",
      en: "If you dictate a remittance, the card is now born in your book's currency",
    },
    points: {
      es: [
        "Si dictas «envié 1000 de remesa», el Asesor ya te deja la tarjeta de asiento en la moneda de tu libro para que la confirmes, en vez de preguntarte «¿Lo asiento?» y decir «asentado» sin anotar nada; y cuando algo no llegó a tarjeta, un «sí» ya no te dice que quedó asentado: te dice que no entró a tu libro.",
      ],
      en: [
        "If you dictate \u201cI sent 1000 as a remittance,\u201d the Advisor now leaves you the entry card in your book's currency for you to confirm, instead of asking \u201cShall I enter it?\u201d and saying \u201centered\u201d without writing anything; and when something never reached a card, a \u201cyes\u201d no longer tells you it was entered: it tells you it did not enter your book.",
      ],
    },
  },
  {
    version: "1.3.1130",
    date: "2026-12-29",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor ya contesta qué cambió de un mes a otro",
      en: "The Advisor now answers what changed from one month to the next",
    },
    points: {
      es: [
        "«¿Qué cambió de octubre a noviembre?» ya recibe la cuenta de tu libro, con la categoría que más subió y la que más bajó.",
      ],
      en: [
        "\u201cWhat changed from October to November?\u201d now gets your book's count, with the category that rose most and the one that fell most.",
      ],
    },
  },
  {
    version: "1.3.1129",
    date: "2026-12-29",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor ya contesta si una compra te deja en rojo",
      en: "The Advisor now answers whether a purchase leaves you in the red",
    },
    points: {
      es: [
        "«Si compro una chaqueta de 900, ¿me deja en rojo?» ya recibe la cuenta de tu libro contando esa compra.",
      ],
      en: [
        "\u201cIf I buy a jacket for 900, will it leave me in the red?\u201d now gets your book's count with that purchase in it.",
      ],
    },
  },
  {
    version: "1.3.1128",
    date: "2026-12-29",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor ya contesta cuánto llevabas gastado a ese día",
      en: "The Advisor now answers how much you had spent by that day",
    },
    points: {
      es: [
        "«¿Cuánto llevaba gastado al 10 de noviembre?» ya recibe la cuenta de tu libro desde el día 1 hasta ese día.",
      ],
      en: [
        "\u201cHow much had I spent by November 10?\u201d now gets your book's count from the 1st to that day.",
      ],
    },
  },
  {
    version: "1.3.1127",
    date: "2026-12-29",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor ya contesta cuál fue tu gasto más grande",
      en: "The Advisor now answers which was your biggest expense",
    },
    points: {
      es: [
        "«¿Cuál fue mi gasto más grande en comida?» y «¿cuál fue mi cobro más chico?» ya reciben la respuesta de tu libro.",
      ],
      en: [
        "\u201cWhat was my biggest food expense?\u201d and \u201cwhat was my smallest charge?\u201d now get your book's answer.",
      ],
    },
  },
  {
    version: "1.3.1126",
    date: "2026-12-29",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor ya contesta qué habría pasado si no hubieras gastado",
      en: "The Advisor now answers what would have happened if you had not spent",
    },
    points: {
      es: [
        "«Si no hubiera comprado el carro, ¿cuánto tendría?» y «¿cuánto tendría si no hubiera pagado la renta?» ya reciben la respuesta de tu libro.",
      ],
      en: [
        "\u201cIf I had not bought the car, how much would I have?\u201d and \u201chow much would I have if I had not paid the rent?\u201d now get your book's answer.",
      ],
    },
  },
  {
    version: "1.3.1125",
    date: "2026-12-29",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor ya contesta qué tienes en la semana",
      en: "The Advisor now answers what you have this week",
    },
    points: {
      es: [
        "«¿Qué pagos tengo esta semana?» y «¿qué tengo el viernes?» ya reciben la respuesta de tu libro, con sus días.",
      ],
      en: [
        "\u201cWhat payments do I have this week?\u201d and \u201cwhat do I have on Friday?\u201d now get your book's answer, with its days.",
      ],
    },
  },
  {
    version: "1.3.1124",
    date: "2026-12-29",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor ya contesta con la fecha en la mano",
      en: "The Advisor now answers with the date in hand",
    },
    points: {
      es: [
        "«¿Cuánto gasté la semana pasada?» y «¿qué día cae el próximo pago?» ya reciben la respuesta de tu libro con su fecha.",
      ],
      en: [
        "“How much did I spend last week?” and “what day does the next payment fall on?” now get your book's answer with its date.",
      ],
    },
  },
  {
    version: "1.3.1123",
    date: "2026-12-29",
    level: "grande",
    topic: "avisos-pagos",
    title: {
      es: "Tus pagos viven en el panel, en una sola tarjeta",
      en: "Your payments live in the panel, on a single card",
    },
    points: {
      es: [
        "Abre el panel de la campana: arriba está la tarjeta «Pagos por atender», con tus pagos vencidos y los que vencen en la semana.",
        "Los pagos ya no salen sueltos como avisos: cada uno es una fila de su tarjeta, y tocar la fila te lleva a su lugar.",
      ],
      en: [
        "Open the bell panel: at the top sits the “Payments to take care of” card, with your overdue payments and those due within the week.",
        "Payments no longer come out as loose notices: each one is a row on its card, and tapping the row takes you to its place.",
      ],
    },
  },
  {
    version: "1.3.1122",
    date: "2026-12-28",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor ya te dice quién va primero en tus gastos",
      en: "The Advisor now tells you what comes first in your spending",
    },
    points: {
      es: [
        "«¿Cuál es mi gasto más grande?» y «¿en qué categoría gasto más?» ya reciben el orden de tu libro, del mayor al menor.",
      ],
      en: [
        "“What is my biggest expense?” and “which category do I spend the most on?” now get your book's order, largest first.",
      ],
    },
  },
  {
    version: "1.3.1121",
    date: "2026-12-28",
    level: "menor",
    title: {
      es: "Faro abre aunque la red no conteste",
      en: "Faro opens even when the network won't answer",
    },
    points: {
      es: [
        "Si tu conexión se queda colgada al abrir, la app ya no se queda en negro: entra con lo que tu teléfono ya tiene guardado.",
        "Toca una tarjeta guardada y se abre un solo editor: «Ícono» cambia el ícono y el color, y «Detalles» trae el formulario completo, con el nombre en su primer campo.",
        "En Retiro, Meta y Emergencia, «Pagado con» ya no ofrece tarjetas de crédito: una bolsa se llena con dinero que ya tienes.",
        "El menú de «Pagado con» se abre al ancho de toda la fila: los nombres de tus cuentas se leen enteros, sin cortes.",
      ],
      en: [
        "If your connection hangs while the app opens, it no longer stays black: it comes in with what your phone already has saved.",
        "Tap a saved card and a single editor opens: “Icon” changes the icon and color, and “Details” brings the full form, with the name in its first field.",
        "In Retirement, Goal and Emergency, “Paid with” no longer offers credit cards: a pocket is filled with money you already have.",
        "The “Paid with” menu now opens at the full width of the row: your account names read whole, with no cut-offs.",
      ],
    },
  },
  {
    version: "1.3.1119",
    date: "2026-12-28",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor ya contesta el promedio de tus gastos",
      en: "The Advisor now answers your average spending",
    },
    points: {
      es: [
        "«¿Cuánto gasto en promedio al mes en comida?» ya recibe el promedio de tu libro, calculado sobre los meses que el libro cubre.",
      ],
      en: [
        "“How much do I spend on food on average each month?” now gets the average from your book, figured over the months your book covers.",
      ],
    },
  },
  {
    version: "1.3.1118",
    date: "2026-12-28",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor ya compara tus meses y tus días",
      en: "The Advisor now compares your months and your days",
    },
    points: {
      es: [
        "«¿En qué mes gasto más?» y «¿qué día de la semana gasto más?» ya reciben la respuesta de tu libro, en vez de quedarse sin contestar.",
      ],
      en: [
        "“Which month do I spend the most in?” and “which day of the week do I spend the most on?” now get the answer from your book instead of going unanswered.",
      ],
    },
  },
  {
    version: "1.3.1117",
    date: "2026-12-28",
    level: "grande",
    topic: "presupuestos",
    title: {
      es: "Tus presupuestos tienen su página, y cada plan la suya",
      en: "Your budgets have their own page, and each plan has its own",
    },
    points: {
      es: [
        "Toca el icono de lista junto a «Presupuestos» en Central: se abre su página, con tus estimaciones y tus planes en dos vistas, y ahí buscas, filtras, ordenas y cierras los vencidos de una vez.",
        "Toca un plan y se abre en su propia página; con las flechas pasas al anterior y al siguiente, y si dejas la app cinco minutos sin tocarla, la página se cierra y un aviso te lo dice.",
      ],
      en: [
        "Tap the list icon next to “Budgets” on Central: its page opens, with your estimates and your plans in two views, and there you search, filter, sort and close the expired ones at once.",
        "Tap a plan and it opens on its own page; the arrows move to the previous and the next one, and if you leave the app untouched for five minutes, the page closes and a notice tells you.",
      ],
    },
  },
  {
    version: "1.3.1116",
    date: "2026-12-28",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor ya te dice en qué modo vive cada cosa",
      en: "The Advisor now tells you which mode each thing lives in",
    },
    points: {
      es: [
        "Si preguntas «¿cómo importo mi banco?» desde Ritmo o Esencial, te dice que Importar vive en Completo en vez de mandarte a una pantalla que no ves; «¿dónde agrego un préstamo?» y «¿dónde oculto un periodo?» reciben su puerta exacta, con su modo.",
      ],
      en: [
        "Ask “how do I import my bank?” from Rhythm or Essential and it tells you Import lives in Complete instead of sending you to a screen you can't see; “where do I add a loan?” and “where do I hide a period?” get their exact door, with its mode.",
      ],
    },
  },
  {
    version: "1.3.1115",
    date: "2026-12-28",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor ya programa lo que le pides que te recuerde",
      en: "The Advisor now schedules what you ask it to remind you",
    },
    points: {
      es: [
        "«Recuérdame pagar 300 de despensa el 28» queda programado para el 28, una sola vez, en vez de asentarse como un gasto del mes pasado.",
      ],
      en: [
        "“Remind me to pay 300 for groceries on the 28th” is now scheduled for the 28th, just once, instead of being settled as last month's expense.",
      ],
    },
  },
  {
    version: "1.3.1114",
    date: "2026-12-28",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor ya contesta cada cuánto y cuántas veces",
      en: "The Advisor now answers how often and how many times",
    },
    points: {
      es: [
        "«¿Cada cuánto pago el internet?» y «¿cuántas veces pagué la luz?» ya reciben su respuesta del libro, con su ritmo y su cuenta.",
      ],
      en: [
        "“How often do I pay for internet?” and “how many times did I pay the power bill?” now get their answer from your book, with the rhythm and the count.",
      ],
    },
  },
  {
    version: "1.3.1113",
    date: "2026-12-28",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor contesta el año que le pides, sin volverlo comparación",
      en: "The Advisor answers the year you ask about, without turning it into a comparison",
    },
    points: {
      es: [
        "«¿Cuánto me entró el año pasado?» ya recibe el ingreso de ese año entero; la comparación con este año queda para cuando la pides: «¿gasté más este año o el año pasado?».",
      ],
      en: [
        "“How much came in last year?” now gets that whole year's income; the comparison with this year stays for when you ask for it: “did I spend more this year or last year?”.",
      ],
    },
  },
  {
    version: "1.3.1112",
    date: "2026-12-28",
    level: "grande",
    topic: "asesor",
    title: {
      es: "El widget del Asesor ya contesta preguntas",
      en: "The Advisor widget now answers questions",
    },
    points: {
      es: [
        "Desde el widget ahora puedes preguntar sin abrir la app: toca Preguntar, escribe o dicta tu pregunta, y la respuesta del Asesor aparece en la tarjeta.",
        "Si tu pregunta necesita una aclaración, no se pierde: entra sola a la caja del Asesor dentro de la app, lista para seguirla allí.",
        "La tarjeta ya no enseña «null» cuando un dato falta, y la torre se dibuja solo cuando cabe entera en su celda; la cámara del widget abre la cámara propia de Faro.",
      ],
      en: [
        "From the widget you can now ask without opening the app: tap Ask, write or dictate your question, and the Advisor's answer appears on the card.",
        "If your question needs a clarification, it is not lost: it lands on its own in the Advisor box inside the app, ready to continue there.",
        "The card no longer shows “null” when a figure is missing, and the tower now draws only when it fits whole in its cell; the widget's camera opens Faro's own camera.",
      ],
    },
  },
  {
    version: "1.3.1111",
    date: "2026-12-28",
    level: "menor",
    title: {
      es: "La huella ya no se queda esperando en silencio",
      en: "The fingerprint no longer waits in silence",
    },
    points: {
      es: [
        "Si al abrir Faro la petición de tu huella se pierde, la pantalla pide otra vez sola a los pocos segundos; tocarla en cualquier parte también pide al momento, y si nadie contesta te lo dice en vez de esperar para siempre.",
      ],
      en: [
        "If the fingerprint prompt gets lost when Faro opens, the lock screen now asks again on its own after a few seconds; tapping it anywhere asks at once too, and if nothing answers it tells you instead of waiting forever.",
      ],
    },
  },
  {
    version: "1.3.1110",
    date: "2026-12-28",
    level: "menor",
    title: {
      es: "El calendario queda sin rejilla",
      en: "The calendar is now grid-free",
    },
    points: {
      es: [
        "Se retiró la rejilla leve que el calendario traía a prueba: los días quedan en limpio, y hoy y el día que eliges conservan su aro.",
      ],
      en: [
        "The light grid the calendar carried on trial is withdrawn: the days sit clean, and today and the day you pick keep their ring.",
      ],
    },
  },
  {
    version: "1.3.1109",
    date: "2026-12-28",
    level: "grande",
    topic: "ahorros-todas",
    title: {
      es: "Tu cuenta de bolsillo se toca por sus dos puertas, y su ícono se elige a tu gusto",
      en: "Your pocket account opens by its two doors, and its icon is yours to choose",
    },
    points: {
      es: [
        "Toca el nombre o el ícono de tu cuenta de bolsillo para cambiarle el nombre, y toca la tarjeta o el número para cambiar el monto o eliminar la cuenta: el lápiz permanente se fue.",
        "Al elegir el ícono puedes escoger su forma, redonda o de esquina suave, y su color queda plano, con los bordes y el dibujo en el tono oscuro de ese mismo color.",
      ],
      en: [
        "Tap your pocket account's name or icon to rename it, and tap the card or the number to change the amount or delete the account: the permanent pencil is gone.",
        "When you pick the icon you can choose its shape, round or soft square, and its color stays flat, with the borders and the glyph in the dark tone of that same color.",
      ],
    },
  },
  {
    version: "1.3.1108",
    date: "2026-12-27",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor ya contesta por trimestres y por el año pasado",
      en: "The Advisor now answers by quarters and by last year",
    },
    points: {
      es: [
        "Ya puedes preguntar «¿cuánto gasté el trimestre pasado?» y recibes la cifra del trimestre entero; y «¿cuánto gasté en octubre del año pasado?» recibe la de ese octubre, no la de este año.",
      ],
      en: [
        "You can now ask “how much did I spend last quarter?” and get the figure for the whole quarter; and “how much did I spend in October of last year?” gets that October's figure, not this year's.",
      ],
    },
  },
  {
    version: "1.3.1107",
    date: "2026-12-27",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor ya contesta el tramo entero que le pides",
      en: "The Advisor now answers the whole span you ask for",
    },
    points: {
      es: [
        "Ya puedes preguntar «¿cuánto gasté desde noviembre?», «¿cuánto gasté de noviembre a enero?», «¿cuánto gasté en noviembre y diciembre juntos?» o «¿cuánto gasté del 20 de diciembre al 5 de enero?» y recibes la cifra de todo el tramo, no la de un solo extremo.",
      ],
      en: [
        "You can now ask “how much did I spend since November?”, “how much did I spend from November to January?”, “how much did I spend in November and December together?” or “how much did I spend from December 20 to January 5?” and you get the figure for the whole span, not just one end of it.",
      ],
    },
  },
  {
    version: "1.3.1106",
    date: "2026-12-27",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor ya oye tu corrección y tu anulación en el mismo mensaje",
      en: "The Advisor now hears your correction and your cancellation in the same message",
    },
    points: {
      es: [
        "Ya puedes decir «gasté 200, no, perdón, 300 en despensa» y asienta solo los 300; y «gasté 300 en despensa, no, olvídalo» no asienta nada.",
      ],
      en: [
        "You can now say “I spent 200, no, sorry, 300 on groceries” and it settles only the 300; and “I spent 300 on groceries, no, never mind” settles nothing.",
      ],
    },
  },
  {
    version: "1.3.1105",
    date: "2026-12-27",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor ya contesta cuánto suman tus gastos fijos y tus variables",
      en: "The Advisor now answers how much your fixed and variable expenses add up to",
    },
    points: {
      es: [
        "Ya puedes preguntar «¿cuánto suman mis gastos fijos?», «¿cuál es mi gasto fijo más grande?» o «¿qué parte de mi gasto es fijo?»: el Asesor lee la clase de cada gasto en tu libro y te contesta con la cifra.",
      ],
      en: [
        "You can now ask “how much do my fixed expenses add up to?”, “what is my largest fixed expense?” or “what share of my spending is fixed?”: the Advisor reads the class of each expense in your book and answers with the figure.",
      ],
    },
  },
  {
    version: "1.3.1104",
    date: "2026-12-27",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor ya entiende el monto dictado a trozos",
      en: "The Advisor now understands amounts dictated in pieces",
    },
    points: {
      es: [
        "Ya puedes dictar «gasté 2 mil 300 en despensa», «gasté mil 200 en gasolina» o «spent twenty five fifty on gas»: asienta la cifra entera, con sus centavos cuando los dices.",
      ],
      en: [
        "You can now dictate “I spent 2 thousand 300 on groceries”, “I spent a thousand 200 on gas” or “spent twenty five fifty on gas”: it settles the whole figure, with its cents when you say them.",
      ],
    },
  },
  {
    version: "1.3.1103",
    date: "2026-12-27",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor ya entiende más formas de preguntar si puedes con un gasto",
      en: "The Advisor now understands more ways to ask if you can afford a purchase",
    },
    points: {
      es: [
        "Ya puedes decir «quiero gastar 200 en unos zapatos» o «si me compro esto de $500, ¿me alcanza?» con tus palabras: el Asesor hace la cuenta contra tu libro y te dice si puedes con ese gasto.",
      ],
      en: [
        "You can now say “I want to spend 200 on shoes” or “if I buy this for $500, can I afford it?” in your own words: the Advisor does the math against your book and tells you whether you can afford that purchase.",
      ],
    },
  },
  {
    version: "1.3.1102",
    date: "2026-12-27",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor ya contesta por días y no solo por meses",
      en: "The Advisor now answers by days, not only by months",
    },
    points: {
      es: [
        "Ya puedes preguntar «¿cuánto gasté en los últimos 10 días?» o «how much came in in the last 30 days?»: el Asesor te da la cifra de esa ventana, cruzando el mes cuando toca.",
      ],
      en: [
        "You can now ask “how much did I spend in the last 10 days?” or “¿cuánto gasté en los últimos 30 días?”: the Advisor gives you the figure for that window, crossing the month when it needs to.",
      ],
    },
  },
  {
    version: "1.3.1101",
    date: "2026-12-27",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor ya entiende más formas de ensayar un pago de deudas",
      en: "The Advisor now understands more ways to try out a debt payment",
    },
    points: {
      es: [
        "Ya puedes decir «si pago 300 al mes, ¿cuándo termino?» o «¿qué pasa si pago 150 cada quincena?» con tus palabras: el Asesor ensaya el pago contra tus deudas y te dice cuándo quedas libre.",
      ],
      en: [
        "You can now say “if I pay 300 a month, when am I done?” or “what if I pay 150 every two weeks?” in your own words: the Advisor tries the payment against your debts and tells you when you are free.",
      ],
    },
  },
  {
    version: "1.3.1100",
    date: "2026-12-27",
    level: "menor",
    title: {
      es: "Faro ya no se queda en la pantalla del faro al abrir",
      en: "Faro no longer stays on the lighthouse screen when it opens",
    },
    points: {
      es: [
        "Si al abrir Faro la red no contesta, la app ya no se queda en la pantalla del faro: entra a tu libro en unos segundos.",
      ],
      en: [
        "If the network does not answer when you open Faro, the app no longer stays on the lighthouse screen: it takes you into your book within a few seconds.",
      ],
    },
  },
  {
    version: "1.3.1099",
    date: "2026-12-27",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor ya entiende más formas de partir una cuenta",
      en: "The Advisor now understands more ways to split a bill",
    },
    points: {
      es: [
        "Ya puedes decir «reparte 200 entre 5», «somos 4, la cuenta fue 86» o «¿cuánto pone cada uno?» con tus palabras: el Asesor hace la división y te dice cuánto toca por persona.",
      ],
      en: [
        "You can now say “split 200 between 5”, “there are 4 of us, the bill was 86” or “how much does each of us put in?” in your own words: the Advisor does the division and tells you the share per person.",
      ],
    },
  },
  {
    version: "1.3.1098",
    date: "2026-12-27",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor ya entiende más formas de preguntar qué es un cargo",
      en: "The Advisor now understands more ways to ask what a charge is",
    },
    points: {
      es: [
        "Ya puedes preguntar «¿qué es este cargo de $125?» o «¿me cobraron dos veces lo mismo?» con tus palabras: el Asesor busca ese monto en tu libro y te dice qué es.",
      ],
      en: [
        "You can now ask “what is this $125 charge?” or “was I charged twice for the same thing?” in your own words: the Advisor looks that amount up in your book and tells you what it is.",
      ],
    },
  },
  {
    version: "1.3.1097",
    date: "2026-12-27",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor ya entiende más formas de preguntar cómo funciona Faro",
      en: "The Advisor now understands more ways to ask how Faro works",
    },
    points: {
      es: [
        "Ya puedes preguntar «¿cómo importo mi libro?», «¿dónde pongo la tasa?» o «¿cómo anoto eso?» con tus palabras: el Asesor entiende la forma y te explica el paso con el dato de la app.",
      ],
      en: [
        "You can now ask “how do I import my book?”, “where do I set the rate?” or “how do I note that?” in your own words: the Advisor understands the form and explains the step from the app itself.",
      ],
    },
  },
  {
    version: "1.3.1096",
    date: "2026-12-27",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor ya entiende más formas de preguntar por tu seguro de vida",
      en: "The Advisor now understands more ways to ask about your life insurance",
    },
    points: {
      es: [
        "Ya puedes preguntar «¿cuánto pago de seguro de vida?», «¿cuándo se cobra?», «¿quién es el beneficiario?» o «¿mi seguro de vida cuenta como ahorro?» con tus palabras: el Asesor entiende la forma y contesta con el dato de tu libro.",
      ],
      en: [
        "You can now ask “how much is my life insurance premium?”, “when is it charged?”, “who is the beneficiary?” or “does my life insurance count as savings?” in your own words: the Advisor understands the form and answers with the figure from your book.",
      ],
    },
  },
  {
    version: "1.3.1095",
    date: "2026-12-27",
    level: "menor",
    topic: "asesor",
    title: {
      es: "En un libro compartido, el Asesor distingue quién anotó cada gasto",
      en: "In a shared book, the Advisor tells who noted each expense",
    },
    points: {
      es: [
        "Si tu libro lo firman dos personas, ya puedes preguntar «¿cuánto gastó Tomás este mes?», «¿quién anotó la gasolina?» o «si partimos los gastos a la mitad, ¿cuánto me toca?»: el Asesor lee la firma de cada línea y contesta con la cifra de cada quien.",
      ],
      en: [
        "If two people sign your book, you can now ask “how much did Tomás spend this month?”, “who noted the gas?” or “if we split the expenses in half, how much is mine?”: the Advisor reads the signature on each line and answers with each person's figure.",
      ],
    },
  },
  {
    version: "1.3.1094",
    date: "2026-12-27",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor ya entiende más formas de preguntar por lo ahorrado",
      en: "The Advisor now understands more ways to ask about your savings",
    },
    points: {
      es: [
        "«¿Cuánto tengo ahorrado?», «¿cuánto llevo guardado en el fondo de emergencia?» y «¿cuánto ahorré en noviembre?» ya reciben la cifra de tu libro.",
      ],
      en: [
        "\"How much do I have saved?\", \"how much have I put away in the emergency fund?\" and \"how much did I save in November?\" now get the figure from your book.",
      ],
    },
  },
  {
    version: "1.3.1093",
    date: "2026-12-27",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor ya lee el libro que guardas en el Archivo, sin mezclarlo con el tuyo",
      en: "The Advisor now reads the book you keep in the Archive, without mixing it with yours",
    },
    points: {
      es: [
        "«¿Cuánto se gastó en el libro de Irene en septiembre?», «¿cuánto gasté entre los dos libros?» y «¿tengo libros archivados?» ya reciben la cifra de cada libro con su nombre.",
      ],
      en: [
        "\"How much was spent in Irene's book in September?\", \"how much did I spend across both books?\" and \"do I have archived books?\" now get each book's figure under its own name.",
      ],
    },
  },
  {
    version: "1.3.1092",
    date: "2026-12-27",
    level: "menor",
    topic: "asesor",
    title: {
      es: "Pagar con la tarjeta ya no se asienta como pago de la tarjeta",
      en: "Paying with the card no longer posts as a payment to the card",
    },
    points: {
      es: [
        "«Pagué 40 de uber usando la visa», «pagué 40 de uber con mi nueva visa» y «con la visa pagué 40 de uber» ya se asientan como el gasto de Uber, no como un abono a la tarjeta.",
      ],
      en: [
        "\"I paid 40 for uber using my visa\", \"paid 40 for uber with my new visa\" and paying with the card named first now post as the Uber expense, not as a payment to the card.",
      ],
    },
  },
  {
    version: "1.3.1091",
    date: "2026-12-27",
    level: "menor",
    topic: "escanear",
    title: {
      es: "El escáner ya escribe bien el nombre de CVS",
      en: "The scanner now writes the CVS name right",
    },
    points: {
      es: [
        "Al escanear un recibo de CVS, el nombre ya sale «CVS Pharmacy»: ni la cola del logotipo pegada al final ni el nombre fundido en una sola palabra.",
      ],
      en: [
        "When you scan a CVS receipt, the name now comes out \"CVS Pharmacy\": no logo tail stuck to the end and no name fused into a single word.",
      ],
    },
  },
  {
    version: "1.3.1090",
    date: "2026-12-27",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor contesta la ventana que le pides en inglés",
      en: "The Advisor answers the window you ask for in English",
    },
    points: {
      es: [
        "El Asesor ya contesta la ventana que le pides en inglés: «how much did I spend in the last 2 months?» recibe el gasto de esos dos meses, sin corregirte una cifra que no dijiste.",
      ],
      en: [
        "The Advisor now answers the window you ask for in English: \"how much did I spend in the last 2 months?\" gets the spending of those two months, without correcting you on a figure you never said.",
      ],
    },
  },
  {
    version: "1.3.1089",
    date: "2026-12-27",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor asienta y responde en el mismo mensaje",
      en: "The Advisor settles and answers in the same message",
    },
    points: {
      es: [
        "El Asesor ya asienta y responde en el mismo mensaje: «gasté 230 en despensa y gasté 95 en gasolina, ¿cuánto llevo gastado este mes?» presenta los dos gastos para confirmar y contesta la pregunta con lo ya asentado, nombrando aparte lo que acabas de dictar.",
      ],
      en: [
        "The Advisor now settles and answers in the same message: \"I spent 230 on groceries and 95 on gas, how much have I spent this month?\" shows both expenses for you to confirm and answers the question with what is already settled, naming separately what you just dictated.",
      ],
    },
  },
  {
    version: "1.3.1088",
    date: "2026-12-27",
    level: "grande",
    topic: "empezar-de-nuevo",
    title: {
      es: "Empezar de nuevo: borrar tu libro desde Ajustes",
      en: "Start over: erase your book from Settings",
    },
    points: {
      es: [
        "En Ajustes tienes una puerta nueva, «Empezar de nuevo»: abre la ventana «¿Borrar tu libro?», que te enseña cuántos movimientos, planes y deudas se van, guarda primero una copia de respaldo automática y te pide escribir tu correo letra por letra antes de borrar.",
        "La ventana de «Eliminar cuenta» se rehízo con la misma forma: la tarjeta de lo que desaparece con su sello, el botón «Descargar mi libro primero» y el campo de tu correo con su nota «Escribe tu correo letra por letra.»",
        "En el Archivo, la tarjeta de un período oculto ya dice «Período oculto» en vez de la fecha, y sus movimientos se ven separados, fila a fila.",
      ],
      en: [
        "Settings has a new door, \"Start over\": it opens the \"Erase your book?\" window, which shows you how many movements, plans and debts will go, first saves an automatic backup copy, and asks you to type your email letter by letter before erasing.",
        "The \"Delete account\" window was redone in the same form: the card of what disappears with its seal, the \"Download my book first\" button, and your email field with its note \"Type your email letter by letter.\"",
        "In the Archive, a hidden period's card now says \"Hidden period\" instead of the date, and its movements show separated, row by row.",
      ],
    },
  },
  {
    version: "1.3.1087",
    date: "2026-12-27",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor entiende más formas de preguntar lo mismo",
      en: "The Advisor understands more ways of asking the same thing",
    },
    points: {
      es: [
        "El Asesor ya entiende más formas de preguntar lo mismo: «¿cuánto me están debiendo?», «en q gaste el transporte» o «gaste en la farmacia» reciben su respuesta en vez del «todavía no lo sé responder».",
      ],
      en: [
        "The Advisor now understands more ways of asking the same thing: \"how much are they owing me?\", \"wat did i spend on transport\" or \"spent at the pharmacy\" get their answer instead of \"I don't know how to answer that yet\".",
      ],
    },
  },
  {
    version: "1.3.1086",
    date: "2026-12-26",
    level: "grande",
    topic: "asesor",
    title: {
      es: "El Asesor llega a tu pantalla de inicio",
      en: "The Advisor comes to your home screen",
    },
    points: {
      es: [
        "Ya puedes poner el widget del Asesor en tu pantalla de inicio: te enseña cuánto puedes gastar hoy sin abrir la app, y desde el mismo widget puedes asentar un gasto y preguntarle a tu Asesor; su respuesta se lee ahí mismo, entera.",
        "El widget de Vencimientos también se renovó: cada pago lleva su icono, y tocando el icono de una fila eliges otro entre 24, o lo dejas en Automático y el nombre lo propone.",
        "Se arregló la tarjeta «Billetera por notificaciones» de Ajustes: el interruptor ya no se monta sobre el texto, las apps se marcan con su casilla grande y la nota de privacidad quedó al final; y al revisar los borradores de la bandeja, Cancelar ya te devuelve a la bandeja, no te saca de ella.",
        "En el tema Tron, el título del mes actual del calendario se ve en ámbar; al pasar a otro mes sigue en celeste, para que sepas de un vistazo si estás en tu mes.",
      ],
      en: [
        "You can now put the Advisor widget on your home screen: it shows how much you can spend today without opening the app, and from the widget itself you can note a spend and ask your Advisor; its answer reads right there, in full.",
        "The Dues widget was renewed too: each payment carries its icon, and tapping a row's icon you pick another from 24, or leave it on Automatic and the name suggests it.",
        "The \"Wallet by notifications\" card in Settings was fixed: the switch no longer sits on top of the text, apps are ticked with their large checkbox and the privacy note now closes the card; and when reviewing your tray drafts, Cancel now takes you back to the tray instead of out of it.",
        "In the Tron theme, the calendar's current month title shows in amber; move to another month and it stays light blue, so you can tell at a glance whether you are in your month.",
      ],
    },
  },
  {
    version: "1.3.1085",
    date: "2026-12-26",
    level: "menor",
    topic: "asesor",
    title: {
      es: "«Porcentaje de mi dinero», a secas",
      en: "\"Percentage of my money\", just like that",
    },
    points: {
      es: ["Si preguntas «porcentaje de mi dinero» a secas, el Asesor ya te da el reparto de tus gastos y te dice cómo pedir la parte de una partida o tu porcentaje de ahorro."],
      en: ["If you ask \"percentage of my money\" just like that, the Advisor now gives you the breakdown of your spending and tells you how to ask for the share of one line or your savings percentage."],
    },
  },
  {
    version: "1.3.1084",
    date: "2026-12-26",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El hilo, cuarta puntada",
      en: "The thread, fourth stitch",
    },
    points: {
      es: ["El Asesor ya sigue la cuenta cuando comparas dos partidas del mismo mes («¿cuál de los dos fue más?», «¿y los dos juntos?») y entiende las correcciones en inglés («I mean what came in», «actually in October») sin tomarlas por un gasto dictado."],
      en: ["The Advisor now follows the account when you compare two lines of the same month (\"which of the two was more?\", \"and both together?\") and understands corrections in English (\"I mean what came in\", \"actually in October\") without taking them for a dictated spend."],
    },
  },
  {
    version: "1.3.1083",
    date: "2026-12-26",
    level: "menor",
    topic: "asesor",
    title: {
      es: "La parte, una sola cifra",
      en: "The share, one single figure",
    },
    points: {
      es: ["Preguntes como preguntes qué parte de tu gasto es una partida, el porcentaje sale de la misma base: las cuotas de préstamo no cuentan como gasto y se nombran aparte. Antes, dos formas de preguntarlo daban dos porcentajes distintos."],
      en: ["However you ask what share of your spending a line is, the percentage now comes from the same base: loan installments do not count as spending and are named apart. Before, two ways of asking gave two different percentages."],
    },
  },
  {
    version: "1.3.1082",
    date: "2026-12-26",
    level: "menor",
    topic: "asesor",
    title: {
      es: "Las cifras, como las escribes",
      en: "Figures, as you write them",
    },
    points: {
      es: ["Ahora el Asesor entiende las cifras como las escribes: «¿puedo gastar 1,250.50?» calcula con esa cifra, «16.5k» son dieciséis mil quinientos, y «can I spend 100 on the 20th?» te contesta si puedes, no cuánto salió ese día."],
      en: ["Now the Advisor understands figures as you write them: \"can I spend 1,250.50?\" computes with that figure, \"16.5k\" is sixteen thousand five hundred, and \"can I spend 100 on the 20th?\" tells you whether you can, not what went out that day."],
    },
  },
  {
    version: "1.3.1081",
    date: "2026-12-26",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El hilo, tercera puntada",
      en: "The thread, third stitch",
    },
    points: {
      es: ["En una conversación seguida, si corriges nombrando otro mes («mejor dicho, en octubre»), el Asesor mueve la cuenta a ese mes con el mismo tema, sin perder el hilo."],
      en: ["In a running conversation, if you correct by naming another month (\"I mean, in October\"), the Advisor moves the account to that month on the same topic, without losing the thread."],
    },
  },
  {
    version: "1.3.1080",
    date: "2026-12-26",
    level: "menor",
    topic: "asesor",
    title: {
      es: "«¿Puedo gastar?», con lo programado contado",
      en: "\"Can I spend?\", with what's scheduled counted",
    },
    points: {
      es: ["Cuando preguntas «¿puedo gastar $200?» o «¿puedo gastar $200 el día 20?», el Asesor descuenta primero lo que ya tienes programado pagar, la tarjeta y la cuota, y te nombra esos pagos en la respuesta."],
      en: ["When you ask \"can I spend $200?\" or \"can I spend $200 on the 20th?\", the Advisor first subtracts what you already have scheduled to pay, the card and the installment, and names those payments in the answer."],
    },
  },
  {
    version: "1.3.1079",
    date: "2026-12-26",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El reparto, con sus palabras",
      en: "The breakdown, in its own words",
    },
    points: {
      es: ["Pregunta «¿cómo se reparten mis gastos?» y el Asesor te da la composición de tus gastos del mes, la misma cuenta de la parte de cada gasto."],
      en: ["Ask \"how is my spending split?\" and the Advisor gives you the makeup of this month's spending, the same account as each expense's share."],
    },
  },
  {
    version: "1.3.1078",
    date: "2026-12-25",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El hilo, cosido entero",
      en: "The thread, sewn whole",
    },
    points: {
      es: ["En una conversación seguida, cuando corriges el tema, el mes o si preguntas por lo que gastaste o lo que te entró, el Asesor aplica la corrección sobre lo que venían hablando en vez de perder el hilo."],
      en: ["In a running conversation, when you correct the topic, the month, or whether you ask about what you spent or what came in, the Advisor applies the correction to what you were talking about instead of losing the thread."],
    },
  },
  {
    version: "1.3.1077",
    date: "2026-12-25",
    level: "menor",
    topic: "asesor",
    title: {
      es: "La parte de cada gasto",
      en: "Each expense's share",
    },
    points: {
      es: ["Pregunta «¿qué porcentaje de mis gastos es la renta?» o «¿cómo se reparten mis gastos?» y el Asesor te dice la parte y la composición de tus gastos, con las cuotas de préstamo nombradas aparte."],
      en: ["Ask \"what percentage of my spending is rent?\" or \"how is my spending split?\" and the Advisor tells you each share and the makeup of your spending, with loan installments named apart."],
    },
  },
  {
    version: "1.3.1076",
    date: "2026-12-25",
    level: "menor",
    topic: "presupuestos",
    title: {
      es: "El plan que tocas, en su tarjeta",
      en: "The plan you tap, on its card",
    },
    points: {
      es: ["Toca un plan en el resumen de Central y Estudio se abre con los Planes desplegados y la tarjeta de ese plan centrada y marcada, sin deslizar hasta encontrarlo."],
      en: ["Tap a plan in the Central summary and Study opens with Plans unfolded and that plan's card centered and marked, no scrolling to find it."],
    },
  },
  {
    version: "1.3.1075",
    date: "2026-12-25",
    level: "menor",
    topic: "asesor",
    title: {
      es: "Tus correcciones, aplicadas",
      en: "Your corrections, applied",
    },
    points: {
      es: ["Cuando corriges una pregunta («no, digo el mes pasado», «no, lo que me entró»), el Asesor aplica tu corrección en vez de decir que no logró aplicarla, y si preguntas «¿cuál de los dos fue más?» sobre lo que te acaba de contestar, te lo calcula con las dos cifras."],
      en: ["When you correct a question (\"no, I mean last month,\" \"no, what came in\"), the Advisor applies your correction instead of saying it could not, and if you ask \"which of the two was more?\" about what it just answered, it works it out with both figures."],
    },
  },
  {
    version: "1.3.1074",
    date: "2026-12-25",
    level: "menor",
    topic: "novedades",
    title: {
      es: "La luz de la barra, en su botón",
      en: "The dock light, on its own button",
    },
    points: {
      es: ["En la vista dividida, la luz de la barra de abajo ahora cubre solo el botón que elegiste, sin montarse sobre el vecino."],
      en: ["In split view, the bottom bar's light now covers only the button you chose, without spilling onto its neighbor."],
    },
  },
  {
    version: "1.3.1073",
    date: "2026-12-25",
    level: "menor",
    topic: "asesor",
    title: { es: "La verdad de tu último dictado", en: "The truth about your last dictation" },
    points: {
      es: ["Cuando sueltas un dictado o preguntas por un préstamo que nombraste, el Asesor te dice la verdad de ese acto (si no se asentó, si caducó, cuánto fue el anterior) en vez de contestar con el total del libro o con otra cifra."],
      en: ["When you let go of a dictation or ask about a loan you named, the Advisor tells you the truth of that act (whether it never settled, whether it expired, how much the previous one was) instead of answering with the book's total or another figure."],
    },
  },
  {
    version: "1.3.1072",
    date: "2026-12-25",
    level: "menor",
    topic: "novedades",
    title: { es: "La medida de tu ventana, en Ajustes", en: "Your window's measure, in Settings" },
    points: {
      es: ["En Ajustes, bajo la versión, Faro ahora muestra el tamaño de ventana que tu teléfono le reporta. Sirve para afinar la barra en pantalla dividida en cada aparato."],
      en: ["In Settings, under the version, Faro now shows the window size your phone reports to it. It helps tune the split-screen bar on each device."],
    },
  },
  {
    version: "1.3.1071",
    date: "2026-12-25",
    level: "menor",
    topic: "novedades",
    title: { es: "La barra se ajusta a la pantalla dividida", en: "The bar fits split screen" },
    points: {
      es: ["Si usas Faro en pantalla dividida, la barra de abajo (Central, Libros, Folios, Estudio) ahora se hace compacta para no cubrir tu ventana: botones más bajos y la misma barra de siempre al volver a pantalla completa."],
      en: ["If you use Faro in split screen, the bottom bar (Desk, Books, Folios, Study) now turns compact so it does not cover your window: shorter buttons, and the same bar as always back in full screen."],
    },
  },
  {
    version: "1.3.1070",
    date: "2026-12-25",
    level: "menor",
    topic: "asesor",
    title: { es: "«¿En qué gasto más?», con la verdad", en: "\"What do I spend most on?\", truthfully" },
    points: {
      es: ["Cuando preguntas «¿en qué gasto más?» y lo que más suma es gasto sin categoría, el Asesor te lo dice como lo que es y te nombra después tu mayor categoría verdadera, en vez de llamarlo una categoría."],
      en: ["When you ask \"What do I spend most on?\" and the biggest sum is uncategorized spending, the Advisor says so plainly and then names your biggest true category, instead of calling it a category."],
    },
  },
  {
    version: "1.3.1069",
    date: "2026-12-25",
    level: "menor",
    topic: "asesor",
    title: { es: "La cifra tal como la anotaste", en: "The figure as you recorded it" },
    points: {
      es: ["Cuando preguntas cuánto gastaste o cuánto te entró de algo que anotaste en la otra moneda, el Asesor te dice primero la cifra tal como la anotaste y después su equivalente en la moneda de tu pantalla, en vez de darte solo la convertida."],
      en: ["When you ask how much you spent or took in on something you recorded in the other currency, the Advisor tells you the figure as you recorded it first, then its equivalent in your screen's currency, instead of only the converted one."],
    },
  },
  {
    version: "1.3.1068",
    date: "2026-12-25",
    level: "menor",
    topic: "asesor",
    title: { es: "«250 peso», en singular", en: "\"250 peso\", singular" },
    points: {
      es: ["Si dictas «gasté 250 peso en comida», con «peso» en singular, el Asesor lo anota en córdobas igual que con «pesos»."],
      en: ["If you dictate \"I spent 250 peso on food\", with \"peso\" in the singular, the Advisor records it in córdobas just as with \"pesos\"."],
    },
  },
  {
    version: "1.3.1067",
    date: "2026-12-25",
    level: "menor",
    topic: "asesor",
    title: { es: "Si escribes solo «plata»", en: "If you write just \"money\"" },
    points: {
      es: ["Si escribes solo «plata» o «dinero», el Asesor ya no te contesta otra pregunta: te pregunta qué quieres saber de tu plata. Lo que quedó sin categoría se nombra aparte en tus resúmenes, y cuando dos categorías se llaman igual, te da las dos cifras con lo que las distingue, en vez de elegir una en silencio."],
      en: ["If you write just \"money\" or \"cash\", the Advisor no longer answers a different question: it asks what you want to know about your money. What was left uncategorized is named apart in your summaries, and when two categories share a name, it gives you both figures with what sets them apart, instead of silently picking one."],
    },
  },
  {
    version: "1.3.1066",
    date: "2026-12-25",
    level: "menor",
    topic: "asesor",
    title: { es: "«Te faltan» dice contra qué", en: "\"Short\" says what against" },
    points: {
      es: ["Cuando el mes te falta, la tarjeta ya lo dice contra qué: «Tus presupuestos apartan $…», con su cifra. Y su fila total ya se toca: abre la cuenta entera, lo que entró menos lo que salió, los pagos que faltan y lo apartado en tus presupuestos."],
      en: ["When the month comes up short, the card now says what against: \"Your budgets set aside $…\", with its figure. And its total row is now tappable: it opens the whole account, what came in less what went out, the payments still due and what your budgets set aside."],
    },
  },
  {
    version: "1.3.1065",
    date: "2026-12-25",
    level: "menor",
    topic: "asesor",
    title: { es: "Lo que quitaste ya no cuenta", en: "What you removed no longer counts" },
    points: {
      es: ["Un movimiento que quitaste ya no sigue contando en tus totales ni en el resumen del mes: lo que borraste deja de sumar en todas partes, no solo en la lista."],
      en: ["A movement you removed no longer keeps counting in your totals or in the month's summary: what you deleted stops adding up everywhere, not just in the list."],
    },
  },
  {
    version: "1.3.1064",
    date: "2026-12-25",
    level: "menor",
    topic: "asesor",
    title: { es: "La moneda que nombras manda", en: "The currency you name rules" },
    points: {
      es: ["Si dictas un gasto y nombras su moneda («gasté 20 verdes», «pagué 500 cords», «USD 5»), ahora se anota en esa moneda y no en la de siempre. La tasa que dictes junto a un gasto ya no se anota como un gasto más. Y el pago mínimo y el límite de tus tarjetas se dicen en la moneda de la tarjeta."],
      en: ["If you dictate a spend and name its currency (\"I spent 20 bucks\", \"I paid 500 cords\", \"USD 5\"), it is now posted in that currency, not the usual one. A rate you dictate next to a spend is no longer posted as one more spend. And your cards' minimum payment and limit are told in the card's currency."],
    },
  },
  {
    version: "1.3.1063",
    date: "2026-12-25",
    level: "menor",
    topic: "asesor",
    title: { es: "Lo que no sabe, lo dice sin rodeos", en: "What it doesn't know, it says plainly" },
    points: {
      es: ["Si preguntas algo que el Asesor todavía no sabe responder, vuelve a decírtelo sin más: ya no ofrece otra pregunta por la tuya ni contesta una que no hiciste. Y ya no hay ninguna mente que bajar: la caja queda como está."],
      en: ["If you ask something the Advisor can't answer yet, it tells you so plainly again: it no longer offers a different question for yours or answers one you didn't ask. And there is no mind to download anymore: the box stays as it is."],
    },
  },
  {
    version: "1.3.1062",
    date: "2026-12-25",
    level: "menor",
    topic: "asesor",
    title: { es: "Al anotar, pregunta antes de inventar", en: "When writing, it asks before inventing" },
    points: {
      es: ["Anota «tomé un préstamo de 300» y, si falta quién te prestó, el Asesor pregunta antes de anotar: ya no lo asienta del lado contrario ni con un nombre inventado. Lo mismo con un pago a quien te presta y con un depósito que no se sabe qué es."],
      en: ["Write \"I took a loan of 300\" and, if who lent it is missing, the Advisor asks before writing: it no longer posts it on the wrong side or under an invented name. The same with a payment to your lender and with a deposit nobody can tell what it is."],
    },
  },
  {
    version: "1.3.1061",
    date: "2026-12-24",
    level: "menor",
    topic: "asesor",
    title: { es: "Tu total, sin contar dos veces", en: "Your total, without counting twice" },
    points: {
      es: ["Pregunta «¿cuánto tengo en total?» y, si tu libro tiene cuentas, lo que sobró en el mes ya no se cuenta como dinero en mano. Y tu bolsillo de Navidad lee su cifra verdadera."],
      en: ["Ask \"what do I have in total?\" and, if your book holds accounts, the month's remainder no longer counts as cash in hand. And your Christmas pocket reads its true figure."],
    },
  },
  {
    version: "1.3.1060",
    date: "2026-12-24",
    level: "menor",
    topic: "estudio",
    title: { es: "Entra · Sale · Queda", en: "In · Out · Left" },
    points: {
      es: ["En la tabla del año en Estudio, la tercera columna se llama ahora «Queda», una palabra como las otras dos: Entra · Sale · Queda."],
      en: ["In the year table in Study, the third column is now called \"Left\", one word like the other two: In · Out · Left."],
    },
  },
  {
    version: "1.3.1059",
    date: "2026-12-24",
    level: "menor",
    topic: "asesor",
    title: { es: "El Asesor, sin preguntas a la mano", en: "The Advisor, with no questions at hand" },
    points: {
      es: ["Sin preguntas guardadas, «A la mano» ya no aparece: «Sugerencias» abre con «Qué puede hacer el asesor». Guarda tu primera pregunta y «A la mano» vuelve."],
      en: ["With no saved questions, \"At hand\" no longer appears: \"Suggestions\" opens with \"What can the Advisor do\". Save your first question and \"At hand\" returns."],
    },
  },
  {
    version: "1.3.1058",
    date: "2026-12-24",
    level: "menor",
    topic: "asesor",
    title: { es: "La pregunta repetida, en su tarjeta", en: "The repeated question, in its card" },
    points: {
      es: ["Si repites una pregunta, la tarjeta que aparece dice «Preguntaste esto el…» y cita la respuesta de aquel día, tal como fue."],
      en: ["If you repeat a question, the card that appears says \"You asked this on…\" and quotes that day's answer, exactly as it was."],
    },
  },
  {
    version: "1.3.1057",
    date: "2026-12-24",
    level: "menor",
    topic: "asesor",
    title: { es: "Lo nuevo de tu libro, en llano", en: "What is new in your book, in plain words" },
    points: {
      es: ["Pregunta «¿qué hay de nuevo?» y la respuesta dice lo que encontró en tu libro, en llano: sin el párrafo técnico de antes."],
      en: ["Ask \"what is new?\" and the answer says what it found in your book, in plain words, without the technical paragraph it carried before."],
    },
  },
  {
    version: "1.3.1056",
    date: "2026-12-24",
    level: "menor",
    topic: "asesor",
    title: { es: "El Asesor lee tu libro con las cuentas claras", en: "The Advisor reads your book with clear accounts" },
    points: {
      es: ["Pregunta «¿cuánto gasté?» y las cuotas de tu préstamo ya no se cuentan como gasto: se nombran aparte. Y lo que te devuelven de un préstamo que diste ya no cuenta como ingreso.", "Pregunta «¿cuánto gané de propinas?» y el Asesor contesta con esa fuente, no con el total equivocado. También entiende la pregunta en el otro idioma."],
      en: ["Ask \"how much did I spend?\" and your loan installments no longer count as spending: they are named apart. And what you are paid back on a loan you gave no longer counts as income.", "Ask \"how much did I make in tips?\" and the Advisor answers with that source, not the wrong total. It also understands the question in the other language."],
    },
  },
  {
    version: "1.3.1055",
    date: "2026-12-24",
    level: "grande",
    topic: "asesor",
    title: {
      es: "El Asesor ya escucha: dicta tu pregunta",
      en: "The Advisor listens now: dictate your question",
    },
    points: {
      es: [
        "Toca el micrófono dentro de la barra y dicta tu pregunta: cae escrita en la caja, la revisas y la envías como siempre.",
        "Mientras escucha, la barra entera se ilumina. Si algo no puede, una línea bajo la barra dice la causa.",
        "En la app de Android, el dictado llega con la actualización de la app: Faro pide el permiso de micrófono la primera vez que tocas la puerta, nunca antes.",
      ],
      en: [
        "Tap the microphone inside the bar and dictate your question: it lands written in the box, you check it, and you send it as always.",
        "While it listens, the whole bar lights up. If something can't, one line under the bar names the cause.",
        "In the Android app, dictation arrives with the app update: Faro asks for the microphone permission the first time you tap the door, never before.",
      ],
    },
  },
  {
    version: "1.3.1054",
    date: "2026-12-24",
    level: "menor",
    topic: "asesor",
    title: {
      es: "La caja pregunta una sola cosa",
      en: "The box asks one single thing",
    },
    points: {
      es: [
        "El campo de preguntar ahora saluda con «¿Cómo puedo ayudarte?» y ya no rota preguntas de ejemplo. Las sugerencias bajo el campo no cambian: salen de tu libro.",
      ],
      en: [
        "The ask field now greets you with “How can I help you?” and no longer rotates example questions. The suggestions under the field don't change: they come from your book.",
      ],
    },
  },
  {
    version: "1.3.1053",
    date: "2026-12-24",
    level: "menor",
    topic: "asesor",
    title: {
      es: "La cabecera del Asesor dice su nombre entero",
      en: "The Advisor's header says its full name",
    },
    points: {
      es: [
        "Arriba, el Asesor se presenta entero: «Asesor de Faro». Y su título y su ayudita quedan centrados en la misma línea que el compás, medidos al centro de su tinta.",
      ],
      en: [
        "At the top, the Advisor introduces itself in full: “Faro Advisor”. And its title and its little help now sit centered on the same line as the compass, measured to the center of their ink.",
      ],
    },
  },
  {
    version: "1.3.1052",
    date: "2026-12-24",
    level: "menor",
    topic: "presupuestos",
    title: {
      es: "Cuatro arreglos de campo en Presupuestos",
      en: "Four field fixes in Budgets",
    },
    points: {
      es: [
        "La nota de la ficha ya no se esconde bajo Ahorros y se lee entera. El calendario de fechas se cierra tocando fuera, sin obligarte a elegir una fecha, y el botón de atrás lo cierra primero. Cancelar la hoja de un plan te devuelve a la ventana de añadir, tal como quedó. Y las etiquetas «Siempre vigente» y «Con su propio plazo» respiran un poco más alto.",
      ],
      en: [
        "The card's note no longer hides under Savings and reads in full. The date calendar closes with a tap outside, without forcing you to pick a date, and the back button closes it first. Canceling a plan's sheet returns you to the add window, just as you left it. And the “Always in force” and “With its own term” labels breathe a little taller.",
      ],
    },
  },
  {
    version: "1.3.1051",
    date: "2026-12-24",
    level: "grande",
    topic: "escanear",
    title: {
      es: "La cámara de recibos abre dentro de Faro",
      en: "The receipt camera opens inside Faro",
    },
    points: {
      es: [
        "Al escanear un recibo, la cámara se abre dentro de Faro y pide el permiso la primera vez. Las fotos salen a tamaño de leer, una tras otra hasta 12, y la cámara se apaga sola cuando sales de la vista.",
        "Si la cámara no puede abrir, la pantalla dice por qué y te da el camino: intentarlo otra vez, abrir los permisos del teléfono o traer las fotos desde Imágenes. Y un toque fuera ya no se lleva las fotos que ya sacaste.",
        "En la app de Android hace falta su actualización más nueva: Faro te la ofrecerá al abrirse. Mientras tanto, la pantalla de la cámara te lo dice y te ofrece Imágenes.",
      ],
      en: [
        "When you scan a receipt, the camera opens inside Faro and asks for permission the first time. Photos come out at reading size, one after another up to 12, and the camera turns itself off when you leave the view.",
        "If the camera can't open, the screen says why and gives you the way: try again, open the phone's permissions, or bring the photos from Images. And a tap outside no longer takes the photos you already took.",
        "In the Android app, its newest update is needed: Faro will offer it when it opens. Until then, the camera screen tells you so and offers Images.",
      ],
    },
  },
  {
    version: "1.3.1050",
    date: "2026-12-24",
    level: "grande",
    topic: "presupuestos",
    title: {
      es: "Presupuestos tiene su propio espacio",
      en: "Budgets get their own space",
    },
    points: {
      es: [
        "Presupuestos ya no vive dentro de Ahorros: tiene su propia caja, justo debajo, con su marco ámbar.",
        "Al tocar el +, las opciones de añadir aparecen primero, arriba del panel y al ancho completo: primero la estimación, luego el plan.",
        "La Bandeja quedó un poco más arriba y su icono se alargó como el de las demás tarjetas.",
      ],
      en: [
        "Budgets no longer live inside Savings: they have their own box, right below, with their amber frame.",
        "When you tap +, the add options appear first, at the top of the panel and at full width: the estimate first, then the plan.",
        "The Tray moved up a little and its icon stretched like the other cards'.",
      ],
    },
  },
  {
    version: "1.3.1049",
    date: "2026-12-24",
    level: "menor",
    topic: "estudio",
    title: {
      es: "La app se mueve más ligera",
      en: "The app moves lighter",
    },
    points: {
      es: [
        "Volver a Estudio y moverte entre pantallas cuesta menos: las tarjetas que quedan fuera de la pantalla esperan sin dibujarse, los brillos de Central y de Cyberpunk se mueven solo cuando su dibujo cambia, y las fechas se forman una sola vez. Nada cambia de sitio: todo se ve igual y llega antes.",
      ],
      en: [
        "Going back to Study and moving between screens costs less: the cards below the screen wait without being drawn, the Central and Cyberpunk shines move only when their picture changes, and dates are formed just once. Nothing moves from its place: everything looks the same and arrives sooner.",
      ],
    },
  },
  {
    version: "1.3.1048",
    date: "2026-12-24",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor entiende mejor lo que le dictas",
      en: "The Advisor understands your dictation better",
    },
    points: {
      es: [
        "El Asesor entiende mejor lo que le dictas: apartar dinero de tu sueldo o de tu cuenta ya no se anota como un ingreso, borrar dando la referencia completa ya no pregunta de más, un límite mensual ya no se convierte en un gasto, y si recibes un préstamo sin decir de quién, te lo pregunta antes de anotarlo.",
      ],
      en: [
        "The Advisor understands what you dictate better: setting money aside from your salary or your account is no longer posted as income, deleting with the full reference no longer asks extra questions, a monthly limit no longer becomes an expense, and if you receive a loan without saying from whom, it asks you before posting it.",
      ],
    },
  },
  {
    version: "1.3.1047",
    date: "2026-12-24",
    level: "grande",
    topic: "cambio-enviar",
    title: {
      es: "Enviar a, con su destinatario",
      en: "Send to, with its recipient",
    },
    points: {
      es: [
        "La ventana de Enviar a creció: cabecera con su placa, la cifra en grande y el campo Destinatario siempre a la vista, con la categoría que sea.",
        "La gente de Remesas y la de tu registro de personas son ahora una sola lista: la misma persona en todo Faro, y el Asesor lo sabe cuando te responde.",
        "La categoría y la moneda se eligen en una sola fila: la categoría con su icono y la moneda en su tableta de signos.",
      ],
      en: [
        "The Send to window grew: a header with its plate, the amount in large type and the Recipient field always in view, whatever the category.",
        "The Remittances people and your people registry are now one list: the same person across Faro, and the Advisor knows it when it answers you.",
        "Category and currency are picked in a single row: the category with its icon and the currency in its sign tablet.",
      ],
    },
  },
  {
    version: "1.3.1046",
    date: "2026-12-24",
    level: "grande",
    topic: "sobres",
    title: {
      es: "El ejemplo del plan, siempre el mismo",
      en: "The plan example, always the same",
    },
    points: {
      es: [
        "La figura del plan en el Manual ahora muestra siempre el ejemplo asentado, completo: sus tipos suman el plan y sus clases viven dentro de su tipo.",
        "Tu plan sigue siendo tuyo: la figura enseña el concepto y ya no se mezcla con tus datos.",
      ],
      en: [
        "The plan figure in the Manual now always shows the settled example, complete: its types add up to the plan and its classes live inside their type.",
        "Your plan stays yours: the figure teaches the concept and no longer mixes with your data.",
      ],
    },
  },
  {
    version: "1.3.1045",
    date: "2026-12-24",
    level: "menor",
    topic: "asesor",
    title: {
      es: "La moneda de cada monto se respeta",
      en: "Each amount's currency is respected",
    },
    points: {
      es: [
        "Ahora el Asesor respeta la moneda de cada tarjeta y de cada monto dictado: una tarjeta en dólares se sirve en dólares, el «$» y la palabra «dollars» se oyen como dólares, y «pesos» a secas ya no se convierte como si fueran córdobas.",
      ],
      en: [
        "Now the Advisor respects the currency of each card and each dictated amount: a card in dollars is served in dollars, “$” and the word “dollars” are heard as dollars, and a bare “pesos” is no longer converted as if they were córdobas.",
      ],
    },
  },
  {
    version: "1.3.1044",
    date: "2026-12-24",
    level: "menor",
    topic: "asesor",
    title: {
      es: "Todo dictado se confirma antes de asentarse",
      en: "Every dictation is confirmed before it posts",
    },
    points: {
      es: [
        "Ahora todo lo que dictas se te repite y te pregunta si lo asienta antes de guardarlo, la corrección manda sobre lo dictado, las respuestas nombran a la persona del dictado, y el Asesor ya responde cuánto falta por devolver a cada persona y cuánto has vendido en total.",
      ],
      en: [
        "Now everything you dictate is read back to you and asks whether to post it before saving it, a correction rules over what was dictated, answers name the person from the dictation, and the Advisor now answers how much is still to be returned to each person and how much you have sold in total.",
      ],
    },
  },
  {
    version: "1.3.1043",
    date: "2026-12-24",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor oye la estimación aunque venga con errata",
      en: "The Advisor hears the estimate even with a typo",
    },
    points: {
      es: [
        "Si escribes «estimación» o «estimate» con una letra caída, cambiada o suelta, el Asesor igual llega a tu estimación; antes la errata dejaba la pregunta sin respuesta. Y la ayuda de los presupuestos se lee ahora en una frase corta.",
      ],
      en: [
        "If you type “estimación” or “estimate” with a dropped, swapped or loose letter, the Advisor still reaches your estimate; before, the typo left the question unanswered. And the budgets help now reads in one short sentence.",
      ],
    },
  },
  {
    version: "1.3.1042",
    date: "2026-12-24",
    level: "grande",
    topic: "presupuestos",
    title: {
      es: "El reinicio de tus estimaciones, a tu manera",
      en: "Your estimates reset, your way",
    },
    points: {
      es: [
        "Cada estimación puede reiniciarse el día del mes que elijas, o por semana: cada 1 a 4 semanas desde el día que fijes. La cuenta corre en ese ciclo en Central, en Estudio y en el Asesor.",
        "Al elegir el día de arranque en el calendario, los días en que se reinicia otra estimación llevan un punto, y al tocar uno te dice cuál es antes de fijarlo.",
        "La ficha de Presupuestos estrena el marco de Tus cuentas, y su cifra abre su ventana solo cuando la tocas a ella.",
      ],
      en: [
        "Each estimate can reset on the day of the month you choose, or by the week: every 1 to 4 weeks from the day you set. The count runs on that cycle on Central, in Estudio and in the Advisor.",
        "When you pick the start day in the calendar, days when another estimate resets carry a dot, and tapping one tells you which it is before you set it.",
        "The Budgets chip wears the same frame as Your accounts, and its figure opens its window only when you tap the figure itself.",
      ],
    },
  },
  {
    version: "1.3.1041",
    date: "2026-12-24",
    level: "menor",
    topic: "asesor",
    title: {
      es: "Pagar con la tarjeta ya no es pagar la tarjeta",
      en: "Paying with the card is no longer paying the card",
    },
    points: {
      es: [
        "Si cuentas un gasto que pagaste con una tarjeta nombrándola, como «pagué 40 de uber con la visa», el Asesor asienta el gasto; antes lo tomaba como un pago a la tarjeta y el gasto se perdía.",
      ],
      en: [
        "If you tell of an expense you paid with a named card, like “I paid 40 for uber with the visa”, the Advisor posts the expense; before, it took it as a payment to the card and the expense was lost.",
      ],
    },
  },
  {
    version: "1.3.1040",
    date: "2026-12-24",
    level: "grande",
    topic: "sobres",
    title: {
      es: "Planes a tu manera, presupuestos más claros",
      en: "Plans your way, clearer budgets",
    },
    points: {
      es: [
        "Ahora puedes crear un plan desde la ficha de Presupuestos de Central, con el botón «+»: eliges entre una estimación sencilla, un tope mensual por categoría, o un plan con nombre, fechas propias y su desglose en tipos y clases.",
        "Los planes llevan hasta 10 tipos y cada tipo hasta 10 clases; al llegar al tope, Faro te propone el siguiente paso. El Manual explica los planes con un ejemplo dibujado, paso a paso.",
        "Lo que se pasa de su tope sube al principio de la lista, y en Central puedes ordenar tus estimaciones y tus planes a mano. El Asesor ya entiende y responde también con la palabra «estimación».",
      ],
      en: [
        "You can now create a plan from the Budgets chip on Central, with the «+» button: choose between a simple estimate, a monthly cap per category, or a plan with its own name, dates and a breakdown into types and classes.",
        "Plans hold up to 10 types and each type up to 10 classes; at the cap, Faro suggests the next step. The Manual explains plans with a drawn example, step by step.",
        "Anything over its cap rises to the top of the list, and on Central you can order your estimates and your plans by hand. The Advisor now understands and answers with the word “estimate” too.",
      ],
    },
  },
  {
    version: "1.3.1039",
    date: "2026-12-24",
    level: "menor",
    topic: "asesor",
    title: {
      es: "Dictar, confirmar y corregir",
      en: "Dictate, confirm and correct",
    },
    points: {
      es: [
        "Si dictas un préstamo con su monto, el Asesor te lo repite y te pregunta si lo asienta antes de guardarlo; si corriges la cifra, la corrección manda; y ya responde cuánto te han devuelto y cuánto has prestado en total.",
      ],
      en: [
        "If you dictate a loan with its amount, the Advisor repeats it back and asks whether to settle it before saving it; if you correct the figure, the correction rules; and it now answers how much you have been paid back and how much you have lent in total.",
      ],
    },
  },
  {
    version: "1.3.1038",
    date: "2026-12-24",
    level: "menor",
    topic: "asesor",
    title: {
      es: "Dictar sin confusiones",
      en: "Dictating without mix-ups",
    },
    points: {
      es: [
        "El Asesor ya no confunde la fecha con una cantidad ni un pago con lo que falta por pagar cuando le dictas tus movimientos.",
      ],
      en: [
        "The Advisor no longer mistakes a date for an amount or a payment for what is still owed when you dictate your movements to it.",
      ],
    },
  },
  {
    version: "1.3.1037",
    date: "2026-12-24",
    level: "menor",
    topic: "asesor",
    title: {
      es: "La memoria de la conversación corta a su hora",
      en: "The conversation's memory ends on time",
    },
    points: {
      es: [
        "Lo que el Asesor recuerda de lo que acabas de dictar dura lo que dura la conversación: si pasa más de media hora en silencio, esa memoria se cierra al llegar tu siguiente pregunta y nada se responde de un dictado ya viejo.",
      ],
      en: [
        "What the Advisor remembers from what you just dictated lasts as long as the conversation does: after more than half an hour of silence, that memory closes when your next question arrives and nothing is answered from an old dictation.",
      ],
    },
  },
  {
    version: "1.3.1036",
    date: "2026-12-24",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor recuerda lo que acabas de dictar",
      en: "The Advisor remembers what you just dictated",
    },
    points: {
      es: [
        "Si dictas un préstamo o un envío y luego preguntas por él, el Asesor responde de lo que acabas de dictar; y si tu pregunta quedó partida en dos mensajes, la junta y la responde.",
      ],
      en: [
        "If you dictate a loan or a remittance and then ask about it, the Advisor answers from what you just dictated; and if your question was split across two messages, it joins it and answers it.",
      ],
    },
  },
  {
    version: "1.3.1035",
    date: "2026-12-23",
    level: "menor",
    topic: "asesor",
    title: {
      es: "Cambiar de fuente y el sueldo en dos periodos",
      en: "Switching sources and the salary over two periods",
    },
    points: {
      es: [
        "Si preguntas por una fuente y luego cambias a otra («¿y de las ventas?»), o pides dos fuentes por separado, el Asesor responde de la fuente nueva con su nombre; y el sueldo de los dos últimos periodos se compara con los pagos reales: si no hubo aumento, lo dice sin inventarlo.",
      ],
      en: [
        "If you ask about one source and then switch to another (\"and from sales?\"), or ask for two sources separately, the Advisor answers about the new source by its name; and the salary of the last two periods is compared against the real payments: if there was no raise, it says so without inventing one.",
      ],
    },
  },
  {
    version: "1.3.1034",
    date: "2026-12-23",
    level: "grande",
    topic: "presupuestos",
    title: {
      es: "Un solo verbo: Remover",
      en: "One verb: Remove",
    },
    points: {
      es: [
        "Los diálogos de Presupuestos hablan un solo verbo de principio a fin: Remover, en el título, en el cuerpo, en el botón y en el aviso.",
        "El diálogo de remover un presupuesto dice solo lo que cambia y lo que se queda: se remueve solo el tope, la categoría queda sin presupuesto y su gasto sigue en tus libros.",
      ],
      en: [
        "The Budgets dialogs speak one verb from start to finish: Remove, in the title, in the body, in the button and in the notice.",
        "The dialog for removing a budget says only what changes and what stays: only the cap is removed, the category is left with no budget and its spending stays in your books.",
      ],
    },
  },
  {
    version: "1.3.1033",
    date: "2026-12-23",
    level: "grande",
    topic: "estudio",
    title: {
      es: "El Estudio se lee con iconos",
      en: "The Study reads with icons",
    },
    points: {
      es: [
        "Ganancias: cada fuente de ingreso lleva su propio icono y su color según de dónde viene el dinero, con su parte del total junto al nombre y el importe a la derecha.",
        "La salud de tu dinero, lo que te deben, tus préstamos y el año muestran ahora un icono en cada fila, con el color de su rubro o de su persona.",
        "Presupuestos se presenta en su tarjeta completa: cada presupuesto con su icono, su barra y sus tres cifras, llevas, tope y te quedan.",
        "En «En qué se va el gasto», cada rubro lleva su icono y las líneas más grandes muestran su peso con una barra.",
      ],
      en: [
        "Earnings: every income source now carries its own icon and color for where the money comes from, with its share of the total beside its name and the amount on the right.",
        "Your money health, what you are owed, your loans and the year now show an icon on every row, in the color of its category or its person.",
        "Budgets now appears in its full card: each budget with its icon, its bar and its three figures, spent, cap and left.",
        "In “Where the money goes”, each category carries its icon and the biggest lines show their weight with a bar.",
      ],
    },
  },
  {
    version: "1.3.1032",
    date: "2026-12-23",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor dice cuándo un total no se puede saber",
      en: "The Advisor says when a total cannot be known",
    },
    points: {
      es: [
        "El Asesor ya dice con franqueza cuando un total no se puede saber: lo que entró por una venta, una beca o un bono no está anotado como ingreso, el sueldo está anotado tal como entró porque el libro no guarda descuentos ni montos brutos, y de un préstamo puede decir cuánto se recibió.",
      ],
      en: [
        "The Advisor now says plainly when a total cannot be known: what came in from a sale, a scholarship or a bonus is not recorded as income, the salary is recorded as it came in because the book keeps no deductions or gross amounts, and for a loan it can say how much was received.",
      ],
    },
  },
  {
    version: "1.3.1031",
    date: "2026-12-23",
    level: "grande",
    topic: "estudio",
    title: {
      es: "La letra de las cabeceras",
      en: "The heads' own typeface",
    },
    points: {
      es: [
        "Los títulos de Estudio se leen ahora en la letra de la casa, clara y en una sola línea en cada tarjeta.",
        "La tarjeta de tus ganancias lleva su icono junto al título, y su cifra respira a lo ancho, sin caja al lado.",
      ],
      en: [
        "Study titles now read in the house typeface, clear and on a single line on every card.",
        "Your earnings card carries its icon beside its title, and its total breathes at full width, with no box beside it.",
      ],
    },
  },
  {
    version: "1.3.1030",
    date: "2026-12-23",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El faro ya no frena tu paso",
      en: "The lighthouse no longer slows your scroll",
    },
    points: {
      es: [
        "Al pasar rápido por la tarjeta del faro en el Asesor, el teléfono ya no se frena: la luz del faro se compone dentro de su tarjeta y no contra toda la página.",
      ],
      en: [
        "Scrolling fast past the lighthouse card in the Advisor no longer catches on your phone: the lighthouse light is now composed inside its card instead of against the whole page.",
      ],
    },
  },
  {
    version: "1.3.1029",
    date: "2026-12-23",
    level: "grande",
    topic: "estudio",
    title: {
      es: "Estudio estrena cabeceras",
      en: "Study gets new heads",
    },
    points: {
      es: [
        "Cada tarjeta de Estudio abre ahora con la misma cabecera: una banda con el icono de la tarjeta y su título en una sola línea.",
        "Las líneas que explican algo llevan una bombilla a su lado, para encontrarlas de un vistazo.",
        "Las cabeceras respiran: ningún texto queda pegado a los bordes de su tarjeta.",
      ],
      en: [
        "Every Study card now opens with the same head: a band with the card's icon and its title on a single line.",
        "The lines that explain something carry a lightbulb beside them, so you can spot them at a glance.",
        "The heads breathe: no text sits stuck to its card's edges.",
      ],
    },
  },
  {
    version: "1.3.1028",
    date: "2026-12-23",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El estado de tus préstamos",
      en: "The state of your loans",
    },
    points: {
      es: [
        "Ahora puedes preguntar por el estado de un préstamo (cuánto te queda, cuánto has pagado, cuánto pagaste este año, de cuánto es la cuota o a quién es el préstamo informal) y el Asesor responde con las cifras de tu libro; si el préstamo que nombras no está anotado, te lo dice y te muestra los que sí tienes.",
      ],
      en: [
        "You can now ask about the state of a loan (how much is left, how much you have paid, how much you paid this year, how big the payment is, or who an informal loan is with) and the Advisor answers with your book's figures; if the loan you name is not recorded, it tells you and shows you the ones you do have.",
      ],
    },
  },
  {
    version: "1.3.1027",
    date: "2026-12-23",
    level: "menor",
    topic: "asesor",
    title: {
      es: "Deslizar ya cumple su promesa",
      en: "The swipe now keeps its promise",
    },
    points: {
      es: [
        "En «Tus preguntas», deslizar una pregunta hacia la izquierda ya muestra sus opciones de fijar y borrar: los desplazamientos de esa página quedan aislados y ningún barrido te saca de ella.",
        "El botón de «Tu día en breve» ya no se queda viéndose encendido cuando el resumen está escondido: su luz sigue solo al resumen, como debe ser.",
      ],
      en: [
        "In Your questions, swiping a question to the left now shows its pin and delete options: that page's swipes stay its own, and no sweep carries you out of it.",
        "The Your day in brief button no longer stays lit when the brief is hidden: its light now follows the brief alone, as it should.",
      ],
    },
  },
  {
    version: "1.3.1026",
    date: "2026-12-23",
    level: "menor",
    topic: "asesor",
    title: {
      es: "La línea del gesto, en su sitio",
      en: "The gesture line, in its place",
    },
    points: {
      es: [
        "En «Tus preguntas», la línea que avisa del deslizamiento vive ahora encima de tus fijadas, centrada y sin icono, como la nota del fondo de la página.",
      ],
      en: [
        "In Your questions, the line that tells you about the swipe now lives above your pinned questions, centered and without an icon, like the note at the foot of the page.",
      ],
    },
  },
  {
    version: "1.3.1025",
    date: "2026-12-23",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El rastro del préstamo, también en inglés",
      en: "The loan trace, in English too",
    },
    points: {
      es: [
        "Preguntar en inglés en qué se usó el dinero del préstamo ya llega a la misma respuesta honesta que en español.",
      ],
      en: [
        "Asking in English what the loan money was used for now reaches the same honest answer as in Spanish.",
      ],
    },
  },
  {
    version: "1.3.1024",
    date: "2026-12-23",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor te dice lo que tu libro no ata",
      en: "The Advisor tells you what your book does not tie",
    },
    points: {
      es: [
        "Si preguntas «¿en qué se me fue el sueldo?», tu Asesor ahora te responde con honestidad: tu libro no ata cada gasto a la entrada que lo pagó, y te muestra lo que sí sabe, lo que entró ese mes y en qué se repartió el gasto del mes.",
      ],
      en: [
        "If you ask “what did my salary go on?”, your Advisor now answers honestly: your book does not tie each expense to the income that paid it, and it shows you what it does know, what came in that month and how the month's spending was spread.",
      ],
    },
  },
  {
    version: "1.3.1023",
    date: "2026-12-23",
    level: "grande",
    topic: "asesor",
    title: {
      es: "Tu historial, día por día",
      en: "Your history, day by day",
    },
    points: {
      es: [
        "En «Tus preguntas», solo hoy viene abierto: cada otro día espera plegado en su fecha y se abre con un toque en su encabezado.",
        "La página muestra tus últimos 15 días; tus preguntas fijadas se quedan siempre a la vista, y al buscar encuentras también las más viejas.",
      ],
      en: [
        "In Your questions, only today starts open: every other day waits folded under its date and opens with a tap on its heading.",
        "The page shows your last 15 days; your pinned questions always stay in view, and searching finds the older ones too.",
      ],
    },
  },
  {
    version: "1.3.1022",
    date: "2026-12-23",
    level: "menor",
    topic: "asesor",
    title: {
      es: "Faro se mueve más rápido otra vez",
      en: "Faro moves faster again",
    },
    points: {
      es: [
        "Cambiar de página, guardar un gasto, deshacer y volver a Estudio cuestan menos de la mitad que antes: el libro abierto se lee una sola vez por cambio y al guardar solo se reescribe el mes que cambió.",
      ],
      en: [
        "Switching pages, saving an expense, undoing and returning to Study cost less than half of before: the open book is read only once per change, and saving rewrites only the month that changed.",
      ],
    },
  },
  {
    version: "1.3.1021",
    date: "2026-12-23",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor te dice el balance de tus tarjetas",
      en: "The Advisor tells you your card balances",
    },
    points: {
      es: [
        "Si preguntas por lo que has pagado en la tarjeta y luego «¿y el balance ahora?», tu Asesor te dice lo que queda en cada tarjeta; y si preguntas por una tarjeta que no tienes anotada, te lo dice y te nombra las que sí tienes, con sus saldos.",
      ],
      en: [
        "If you ask what you have paid on the card and then “and the balance now?”, your Advisor tells you what is left on each card; and if you ask about a card you do not have noted, it tells you and names the ones you do have, with their balances.",
      ],
    },
  },
  {
    version: "1.3.1020",
    date: "2026-12-23",
    level: "menor",
    topic: "privacidad",
    title: {
      es: "Las páginas legales ya nombran al responsable",
      en: "The legal pages now name the controller",
    },
    points: {
      es: [
        "Las páginas de privacidad y de términos ya dicen el nombre legal del responsable de tus datos, Oscar Velásquez. El correo de contacto se anunciará cuando esté creado.",
      ],
      en: [
        "The privacy and terms pages now state the legal name of the controller of your data, Oscar Velásquez. The contact email will be announced once it is created.",
      ],
    },
  },
  {
    version: "1.3.1019",
    date: "2026-12-23",
    level: "grande",
    topic: "asesor",
    title: {
      es: "Tus preguntas, con su hora y su forma",
      en: "Your questions, with their time and their form",
    },
    points: {
      es: [
        "En «Tus preguntas», cada pregunta muestra ahora la hora en que la hiciste; la fecha vive una sola vez, en el encabezado de su día.",
        "Desliza una pregunta para fijarla o borrarla; las fijadas conservan su fecha y su hora.",
        "Las flechas de desplazamiento rápido vuelven a su sitio en las páginas que cubren toda la pantalla.",
      ],
      en: [
        "In “Your questions”, each question now shows the time you asked it; the date lives once, in its day's heading.",
        "Slide a question to pin or delete it; pinned ones keep their date and time.",
        "The quick-scroll arrows are back in place on pages that cover the whole screen.",
      ],
    },
  },
  {
    version: "1.3.1018",
    date: "2026-12-23",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor compara vencimientos y sigue la lista",
      en: "The Advisor compares due dates and follows the list",
    },
    points: {
      es: [
        "Si preguntas «¿qué vence antes, la tarjeta o la renta?», tu Asesor ahora te lo dice con las dos fechas y montos; si tras una lista de vencimientos preguntas «¿y la otra?» o «¿y cuánto en total?», te responde de lo que ya te nombró, sin perder partidas por el camino.",
      ],
      en: [
        "If you ask “which is due first, the card or the rent?”, your Advisor now tells you with both dates and amounts; if after a list of due dates you ask “and the other one?” or “and how much in total?”, it answers from what it already named, without losing items along the way.",
      ],
    },
  },
  {
    version: "1.3.1017",
    date: "2026-12-23",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor calcula la diferencia en porcentaje",
      en: "The Advisor works out the difference in percent",
    },
    points: {
      es: [
        "Si comparas dos meses o dos semanas y luego preguntas «¿y la diferencia en porcentaje?», tu Asesor ahora te la calcula de las cifras que ya te dio; y si una de las dos fue cero, te dice la diferencia en dinero y por qué no hay porcentaje.",
      ],
      en: [
        "If you compare two months or two weeks and then ask “and the difference in percent?”, your Advisor now works it out from the figures it already gave you; and if one of the two was zero, it tells you the difference in money and why there is no percentage.",
      ],
    },
  },
  {
    version: "1.3.1016",
    date: "2026-12-23",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor te dice el segundo y avisa lo que no guarda",
      en: "The Advisor names the second and says what it does not keep",
    },
    points: {
      es: [
        "Si preguntas cuál fue tu gasto más grande y luego dices «¿y el segundo?», tu Asesor ahora te lo dice; y si pides el desglose solo de lo que pagaste con tarjeta, te dice con claridad que ese dato no está en tu libro, en vez de no responder.",
      ],
      en: [
        "If you ask what your biggest expense was and then say “and the second?”, your Advisor now tells you; and if you ask for the breakdown of only what you paid by card, it clearly tells you that your book does not keep that, instead of not answering.",
      ],
    },
  },
  {
    version: "1.3.1015",
    date: "2026-12-23",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor sigue la conversación del desglose",
      en: "The Advisor follows the breakdown conversation",
    },
    points: {
      es: [
        "Si preguntas en qué se te fue el dinero y luego dices «¿y esta quincena?» o «¿y con la renta?», tu Asesor ahora sigue la conversación y te da ese desglose, no el mismo de antes.",
      ],
      en: [
        "If you ask where your money went and then say “and this fortnight?” or “and with rent?”, your Advisor now follows the conversation and gives you that breakdown, not the same one as before.",
      ],
    },
  },
  {
    version: "1.3.1014",
    date: "2026-12-23",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor te dice qué vence el mes que viene",
      en: "The Advisor tells you what is due next month",
    },
    points: {
      es: [
        "Tu Asesor ahora también te dice qué vence el mes que viene: tus deudas y tus cargos fijos de diciembre, cada uno con su día y su monto, y el total de lo que ya se conoce.",
      ],
      en: [
        "Your Advisor now also tells you what is due next month: your debts and your fixed charges for December, each with its day and amount, and the total of what is already known.",
      ],
    },
  },
  {
    version: "1.3.1013",
    date: "2026-12-22",
    level: "grande",
    topic: "estudio",
    title: {
      es: "El Estudio se ve más fino",
      en: "The Studio looks finer",
    },
    points: {
      es: [
        "Próximos pagos y la tarjeta de tus cien estrenan cabecera: cada una lleva su propio icono y su línea corta de ayuda debajo del título. La de tus cien ahora se llama De cien en cien.",
        "La leyenda de colores de esa tarjeta es ahora una lista fina e integrada: cada rubro lleva debajo una línea de su propio color.",
        "La ventana que confirma al guardar un registro y el aviso de tus deudas se ven terminados: la primera, bien proporcionada y sin transparencias; el aviso, con su icono y sus dos botones en pareja.",
        "Tres toques finos: el título de la regla 50 · 30 · 20 ahora cabe en una sola línea; los pines de las tarjetas de Estudio solo aparecen cuando Desplegar está apagado, que es cuando sirven; y el icono del amanecer despliega tu día en breve de una vez, sin un segundo toque.",
      ],
      en: [
        "Payments ahead and your hundreds card have new heads: each carries its own icon, with its short help line under the title. The hundreds card is now called Hundred by hundred.",
        "That card's color legend is now a slim, integrated list: each item carries a fine line in its own color underneath.",
        "The window that confirms saving a record and the notice about your debts look finished: the first, well proportioned and fully opaque; the notice, with its icon and its two buttons as a pair.",
        "Three fine touches: the 50 · 30 · 20 rule's title now fits on one line; the Studio cards' pins only appear while Unfold is off, which is when they are useful; and the sunrise icon unfolds your day in brief at once, with no second tap.",
      ],
    },
  },
  {
    version: "1.3.1012",
    date: "2026-12-22",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor contesta al grano del día",
      en: "The Advisor answers down to the day",
    },
    points: {
      es: [
        "Tu Asesor ahora también te contesta al grano del día: cuánto gastaste un día concreto, cuánto entró o salió en cada semana del mes y qué día fue el más grande.",
      ],
      en: [
        "Your Advisor now also answers down to the day: how much you spent on a given day, how much came in or went out in each week of the month, and which day was the biggest.",
      ],
    },
  },
  {
    version: "1.3.1011",
    date: "2026-12-22",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor entiende corregir lo ya anotado",
      en: "The Advisor understands fixing what is already noted",
    },
    points: {
      es: [
        "Ahora puedes pedirle al Asesor que corrija lo ya anotado: borrar un movimiento, cambiar su monto o su fecha, fijar el tope de una categoría o deshacer lo último. Nada se pierde: lo borrado queda en el Archivo y se puede recuperar.",
      ],
      en: [
        "You can now ask the Advisor to fix what is already noted: delete a movement, change its amount or date, set a category cap, or undo the last one. Nothing is lost: what is deleted stays in the Archive and can be recovered.",
      ],
    },
  },
  {
    version: "1.3.1010",
    date: "2026-12-22",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor también contesta en porcentaje",
      en: "The Advisor also answers in percentages",
    },
    points: {
      es: [
        "Tu Asesor ahora también te contesta en porcentaje cuando se lo pides: qué parte del mes es un gasto, cuánto cambió un período contra el anterior y cuánto cambió lo que apartaste.",
      ],
      en: [
        "Your Advisor now also answers in percentages when you ask: what part of the month a spend is, how much a period changed against the one before, and how much what you set aside changed.",
      ],
    },
  },
  {
    version: "1.3.1009",
    date: "2026-12-22",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor entra y se desplaza más suave",
      en: "The Advisor opens and scrolls more smoothly",
    },
    points: {
      es: [
        "El Asesor entra y se desplaza más suave: su carga pesada ya no pasa por la pantalla ni frena el desplazamiento.",
      ],
      en: [
        "The Advisor opens and scrolls more smoothly: its heavy loading no longer runs through the screen or slows the scroll.",
      ],
    },
  },
  {
    version: "1.3.1008",
    date: "2026-12-22",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El desglose y las deudas, sin la partida que digas",
      en: "The breakdown and your debts, without the item you name",
    },
    points: {
      es: [
        "Tu Asesor ahora también te da el desglose de un período y el total de tus deudas sin contar la partida que le pidas dejar fuera, nombrando cuánto quita.",
      ],
      en: [
        "Your Advisor now also gives you a period's breakdown and your total debts without counting the item you ask it to leave out, naming how much it removes.",
      ],
    },
  },
  {
    version: "1.3.1007",
    date: "2026-12-22",
    level: "grande",
    topic: "asesor",
    title: {
      es: "La luz del faro, en reposo",
      en: "The lighthouse light, at rest",
    },
    points: {
      es: [
        "La luz del faro de tu Asesor ya no gira: queda encendida y quieta, para que la página se sienta en calma.",
        "Y cuando la cifra de la torre va en corto, su resplandor ahora es blanco y tenue, más suave de leer.",
      ],
      en: [
        "Your Advisor's lighthouse light no longer turns: it stays lit and still, so the page feels calm.",
        "And when the tower's figure runs short, its glow is now white and faint, softer to read.",
      ],
    },
  },
  {
    version: "1.3.1006",
    date: "2026-12-22",
    level: "menor",
    topic: "asesor",
    title: {
      es: "Tu gasto más grande y la categoría que más se llevó",
      en: "Your biggest expense and the category that took the most",
    },
    points: {
      es: [
        "Tu Asesor ahora responde cuál fue tu gasto más grande, también en inglés y por categoría — el mayor del súper, el de transporte, el de esta semana — y te dice qué categoría se llevó más de tu dinero y cuál creció más, con sus montos.",
      ],
      en: [
        "Your Advisor now answers what your biggest expense was, also in English and by category — the biggest at the supermarket, in transport, this week — and tells you which category took most of your money and which grew the most, with their amounts.",
      ],
    },
  },
  {
    version: "1.3.1005",
    date: "2026-12-22",
    level: "menor",
    topic: "asesor",
    title: {
      es: "En qué se fue tu dinero, por categorías",
      en: "Where your money went, by category",
    },
    points: {
      es: [
        "Tu Asesor ahora te dice en qué se fue tu dinero: el desglose por categorías de este mes, de la semana, del trimestre o de la quincena, con el total y cada monto, y también dónde gastaste más que el mes pasado y por cuánto.",
      ],
      en: [
        "Your Advisor now tells you where your money went: the breakdown by category for this month, the week, the quarter or the last two weeks, with the total and each amount, and also where you spent more than last month and by how much.",
      ],
    },
  },
  {
    version: "1.3.1004",
    date: "2026-12-22",
    level: "menor",
    topic: "asesor",
    title: {
      es: "Las fechas de tus deudas, como las preguntas",
      en: "Your debts' dates, the way you ask them",
    },
    points: {
      es: [
        "Tu Asesor ahora responde las fechas de tus deudas en la forma en que las preguntas: qué vence esta semana o el viernes, cuándo vence el préstamo del carro, cuántos meses le quedan y cuándo se acaba, cuándo fue tu último pago, y te dice con honestidad que no guarda el día de corte de tus tarjetas.",
      ],
      en: [
        "Your Advisor now answers your debts' dates in the way you ask them: what is due this week or on Friday, when the car loan is due, how many months it has left and when it ends, when your last payment was, and it honestly tells you it does not keep your cards' statement closing day.",
      ],
    },
  },
  {
    version: "1.3.1003",
    date: "2026-12-22",
    level: "grande",
    topic: "asesor",
    title: {
      es: "Tus metas ya tienen fecha",
      en: "Your goals now have a date",
    },
    points: {
      es: [
        "Tu Asesor ahora sabe la fecha que le pusiste a una meta: te dice cuánto te falta para esa fecha, cuánto apartar al día y al mes para llegar, si vas a llegar y cuánto deberías llevar a estas alturas.",
        "Cuando anotas el blanco de una meta, ahora puedes ponerle su fecha en el mismo formulario, en el editor de la línea y en el bolsillo: sin fecha, la meta sigue como hoy.",
      ],
      en: [
        "Your Advisor now knows the date you set for a goal: it tells you how much you still need by that date, how much to set aside per day and per month to get there, whether you will make it, and how much you should have by now.",
        "When you record a goal's target, you can now give it its date in the same form, in the line editor and in the pocket: with no date, the goal stays as it is today.",
      ],
    },
  },
  {
    version: "1.3.1002",
    date: "2026-12-22",
    level: "menor",
    topic: "imp-saldo-declarado",
    title: {
      es: "El saldo también se lee de una foto",
      en: "The balance can also be read from a photo",
    },
    points: {
      es: [
        "Tu Asesor ahora también puede guardar el saldo que tu banco muestra cuando lo lees de una foto: la foto se lee en tu teléfono, tú revisas la cifra y la cuenta antes de guardarla, y la lectura queda con su origen, como la que anotas a mano.",
      ],
      en: [
        "Your Advisor can now also save the balance your bank shows when you read it from a photo: the photo is read on your phone, you review the figure and the account before saving it, and the reading is kept with its origin, like the one you record by hand.",
      ],
    },
  },
  {
    version: "1.3.1001",
    date: "2026-12-22",
    level: "grande",
    topic: "imp-saldo-declarado",
    title: {
      es: "El saldo que tu banco declara",
      en: "The balance your bank states",
    },
    points: {
      es: [
        "Tu Asesor ahora puede decirte cuánto dice tu banco que hay en una cuenta cuando anotas el saldo que el banco muestra: te dice si cuadra con tu libro y por cuánto no, y cuánto hay hoy contando desde esa lectura.",
        "En el editor de cada cuenta tienes la puerta «Anotar saldo»: escribes el saldo que muestra tu banco y su día, y la fila de la cuenta nombra la lectura vigente.",
      ],
      en: [
        "Your Advisor can now tell you how much your bank says is in an account when you write down the balance the bank shows: it tells you whether it matches your book and by how much it does not, and how much there is today counting from that reading.",
        "In each account's editor you have the “Record balance” door: you write the balance your bank shows and its day, and the account's row names the current reading.",
      ],
    },
  },
  {
    version: "1.3.1000",
    date: "2026-12-22",
    level: "menor",
    topic: "asesor",
    title: {
      es: "La cuota anotada se dice, no se esconde",
      en: "A recorded installment is said, not hidden",
    },
    points: {
      es: [
        "Cuando tu libro anota la cuota de un préstamo en sus pagos, el Asesor la dice: tu agenda muestra el monto que toca y la suma de la semana suma las cuotas que constan.",
      ],
      en: [
        "When your book records a loan's installment in its payments, the Advisor says it: your agenda shows the amount due and the week's total adds the installments on record.",
      ],
    },
  },
  {
    version: "1.3.999",
    date: "2026-12-22",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor ya no niega una deuda que sí tienes",
      en: "The Advisor no longer denies a debt you do have",
    },
    points: {
      es: [
        "Si una deuda está en tu libro, el Asesor la encuentra por su nombre: ya no te dice que no la tienes cuando preguntas por tu banco, por el préstamo de una cantidad o por tu tarjeta de tienda.",
      ],
      en: [
        "If a debt is in your book, the Advisor finds it by its name: it no longer tells you that you do not have it when you ask about your bank, about the loan of an amount, or about your store card.",
      ],
    },
  },
  {
    version: "1.3.998",
    date: "2026-12-22",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor avisa del ritmo de cada categoría",
      en: "The Advisor watches each category's pace",
    },
    points: {
      es: [
        "Tu Asesor ahora te avisa cuando una categoría va por encima del ritmo de su presupuesto, antes de que se pase del tope: te dice cuánto llevas gastado, cuánto pide el ritmo a estas alturas del mes y por cuánto vas encima.",
      ],
      en: [
        "Your Advisor now tells you when a category is running above the pace of its budget, before it goes over the cap: it tells you how much you have spent, how much the pace calls for at this point in the month, and by how much you are over.",
      ],
    },
  },
  {
    version: "1.3.997",
    date: "2026-12-22",
    level: "menor",
    topic: "asesor",
    title: {
      es: "La cerca de las deudas llega a cada nombre",
      en: "The debt fence reaches every name",
    },
    points: {
      es: [
        "Si nombras una deuda por su persona o su propósito y no está en tu libro, el Asesor te lo dice y te nombra las deudas que sí tienes, en vez de darte el total de todo; y lo que toca pagar en un período se responde con la cifra de ese período.",
      ],
      en: [
        "Name a debt by its person or its purpose and, if it is not in your book, the Advisor tells you so and names the debts you do have, instead of giving you the total of everything; and what falls due in a period is answered with that period's figure.",
      ],
    },
  },
  {
    version: "1.3.996",
    date: "2026-12-22",
    level: "grande",
    topic: "asesor",
    title: {
      es: "El Asesor responde cada deuda por su nombre",
      en: "The Advisor answers each debt by its name",
    },
    points: {
      es: [
        "Tu Asesor ahora responde con la cifra de cada deuda por su nombre: si preguntas por una tarjeta te da lo de esa tarjeta, y si preguntas por un préstamo que no tienes, te lo dice en vez de darte el total de todo.",
        "Cuando comparas dos gastos dentro de una semana, el Asesor juzga esa semana, no el mes que la rodea; y cuando preguntas si tus ahorros alcanzan para algo, responde sobre lo ahorrado, no sobre el mes en curso.",
      ],
      en: [
        "Your Advisor now answers with each debt's own figure by name: ask about a card and you get that card's figure, and if you ask about a loan you do not have, it tells you so instead of giving you the total of everything.",
        "When you compare two expenses inside a week, the Advisor judges that week, not the month around it; and when you ask whether your savings cover something, it answers from what you have saved, not from the current month.",
      ],
    },
  },
  {
    version: "1.3.995",
    date: "2026-12-22",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El cálculo de tus pagos fijos lee cada fecha con la regla de la casa",
      en: "The fixed-payment calculation reads every date the house way",
    },
    points: {
      es: [
        "Por dentro: si a una línea de un pago fijo le faltara su fecha de asiento, el cálculo usa el primer día de su mes, como manda la regla de la casa, en vez de detenerse. Tus cifras no cambian.",
      ],
      en: [
        "Inside: if a fixed payment's line were missing its booked date, the calculation uses the first day of its month, as the house rule commands, instead of stopping. Your figures do not change.",
      ],
    },
  },
  {
    version: "1.3.994",
    date: "2026-12-22",
    level: "menor",
    topic: "dia-en-breve",
    title: {
      es: "La hora de tu resumen se elige en la hoja de Faro",
      en: "Your summary's hour is picked on Faro's own sheet",
    },
    points: {
      es: [
        "En los ajustes de «Tu día en breve», la hora ya no abre el menú del teléfono: se elige en una hoja con el estilo de Faro, y la explicación del pliegue quedó más corta.",
      ],
      en: [
        "In the «Your day in brief» settings, the hour no longer opens the phone's menu: you pick it on a sheet in Faro's own style, and the fold's explanation is shorter.",
      ],
    },
  },
  {
    version: "1.3.993",
    date: "2026-12-21",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor avisa si un pago fijo del mes que viene no cabe",
      en: "The Advisor warns you when a fixed payment next month does not fit",
    },
    points: {
      es: [
        "Tu Asesor ahora avisa cuando un pago fijo del mes que viene no cabe en lo que te queda: la renta, las suscripciones, las remesas de siempre, el mínimo de tus tarjetas y la cuota de tu préstamo, cada uno con su monto y su fecha.",
      ],
      en: [
        "Your Advisor now warns you when a fixed payment next month does not fit in what you have left: rent, subscriptions, your regular remittances, your cards' minimums and your loan payment, each with its amount and its date.",
      ],
    },
  },
  {
    version: "1.3.992",
    date: "2026-12-21",
    level: "grande",
    topic: "asesor",
    title: {
      es: "Faro se mueve más rápido",
      en: "Faro moves faster",
    },
    points: {
      es: [
        "Estudio y el Asesor ya no consumen tu teléfono mientras están quietos: cambiar entre ellos y desplazar la página cuesta mucho menos, y todo se ve igual que antes.",
        "Las animaciones de la cabecera y del faro ahora descansan cuando no se ven o no se mueven, sin cambiar su aspecto.",
      ],
      en: [
        "Studio and the Advisor no longer drain your phone while they sit still: switching between them and scrolling costs much less, and everything looks the same as before.",
        "The header and lighthouse animations now rest when they are off screen or standing still, without changing how they look.",
      ],
    },
  },
  {
    version: "1.3.991",
    date: "2026-12-21",
    level: "grande",
    topic: "asesor",
    title: {
      es: "El resumen del día, a tu toque, y el Balance neto en su ámbar",
      en: "Your day in brief, at your tap, and the Net balance in its amber",
    },
    points: {
      es: [
        "«Tu día en breve» ya no se presenta solo: el icono del amanecer de la cabecera del Asesor lo trae y lo quita, a tu toque.",
        "El resumen sigue naciendo a su hora y guardándose en tus preguntas; su presencia en la caja la decides tú.",
        "En Deudas, la cifra del Balance neto en negativo lleva ahora el ámbar del lado Debo de la balanza, el mismo de las demás cifras de la página.",
      ],
      en: [
        "“Your day in brief” no longer presents itself: the sunrise icon in the Advisor's head brings it and removes it, at your tap.",
        "The brief is still born at its hour and kept in your questions; its presence in the box is yours to decide.",
        "In Debts, a negative Net balance figure now wears the amber of the scale's I-owe side, the same as the page's other figures.",
      ],
    },
  },
  {
    version: "1.3.990",
    date: "2026-12-21",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor señala la diferencia sin explicar de tus cuentas en dos monedas",
      en: "The Advisor flags the unexplained difference in your two-currency accounts",
    },
    points: {
      es: [
        "Si guardas dinero en dos monedas y el movimiento de la tasa deja una diferencia que tus movimientos no explican, el Asesor te la señala en sus consejos, con la cuenta y la cifra.",
      ],
      en: [
        "If you keep money in two currencies and the rate's movement leaves a difference your movements do not explain, the Advisor flags it in its advice, with the account and the figure.",
      ],
    },
  },
  {
    version: "1.3.989",
    date: "2026-12-21",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor avisa si una meta se queda sin movimiento",
      en: "The Advisor flags a savings goal that stops moving",
    },
    points: {
      es: [
        "Si una de tus metas con fecha lleva 30 días sin ningún apartado, el Asesor te lo señala en sus consejos, con la fecha del último movimiento.",
      ],
      en: [
        "If one of your dated savings goals goes 30 days without a single set-aside, the Advisor points it out in its advice, with the date of the last movement.",
      ],
    },
  },
  {
    version: "1.3.988",
    date: "2026-12-21",
    level: "grande",
    topic: "asesor",
    title: {
      es: "La cabecera del Asesor, en una línea",
      en: "The Advisor's head, on one line",
    },
    points: {
      es: [
        "La cabecera de la caja ahora dice solo «Asesor», en una línea, con su ayuda al lado como en las demás cabeceras.",
        "El icono del amanecer es un interruptor: un toque abre «Tu día en breve» y otro toque lo cierra.",
        "Su ayuda ahora cuenta en corto qué es el Asesor y qué no hace, y su tarjeta ya no se sale de la caja.",
        "Y las tarjetas de Deudas pierden el blanco lavado: su luz es un filo de cristal y se ven de la familia del resto.",
      ],
      en: [
        "The box's head now says just “Advisor”, on one line, with its help beside it like the other heads.",
        "The sunrise icon is a switch now: one tap opens “Your day in brief” and another tap closes it.",
        "Its help now says briefly what the Advisor is and what it does not do, and its card no longer leaves the box.",
        "And the Debts cards lose their washed white: their light is a glass edge now and they sit with the rest of the family.",
      ],
    },
  },
  {
    version: "1.3.987",
    date: "2026-12-21",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor responde más preguntas de deudas y comparaciones",
      en: "The Advisor answers more debt and comparison questions",
    },
    points: {
      es: [
        "Algunas preguntas sobre tus deudas y tus comparaciones que antes quedaban sin respuesta ahora la reciben, con la cifra de tu libro.",
        "Y si preguntas por una deuda con un nombre que no está en tu libro, el Asesor te lo dice con claridad en vez de quedarse en silencio.",
      ],
      en: [
        "Some questions about your debts and your comparisons that used to go unanswered now get their answer, with the figure from your book.",
        "And if you ask about a debt under a name that is not in your book, the Advisor now says so plainly instead of staying silent.",
      ],
    },
  },
  {
    version: "1.3.986",
    date: "2026-12-21",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor entiende las preguntas cortas",
      en: "The Advisor understands short questions",
    },
    points: {
      es: [
        "Preguntas de una a tres palabras, como «¿Qué debo?», «Abonos?» o «Any updates?», llegan ahora a su respuesta de siempre, en inglés, español y mezcladas, con o sin signos.",
        "No hay respuestas nuevas: cada forma corta se enruta a la pregunta completa que el Asesor ya respondía.",
      ],
      en: [
        "Questions of one to three words, like \"How much do I owe?\", \"Payments?\" or \"Any updates?\", now reach the same answer as always, in English, Spanish and mixed, with or without punctuation.",
        "There are no new answers: each short form routes to the full question the Advisor already answered.",
      ],
    },
  },
  {
    version: "1.3.985",
    date: "2026-12-21",
    level: "menor",
    topic: "asesor",
    title: {
      es: "El Asesor sigue el hilo de la conversación",
      en: "The Advisor keeps the thread of the conversation",
    },
    points: {
      es: [
        "Por dentro, el Asesor ahora lleva una libreta de la conversación: qué se preguntó, qué cifra quedó sobre la mesa y qué quedó a medias.",
        "Es la base para responder mejor a las preguntas que cuelgan de la anterior; se estrena en silencio, sin cambiar ninguna respuesta de hoy.",
      ],
      en: [
        "Inside, the Advisor now keeps a notebook of the conversation: what was asked, which figure is on the table and what was left half-said.",
        "It is the groundwork for answering follow-up questions better; it arrives quietly, changing no answer today.",
      ],
    },
  },
  {
    version: "1.3.984",
    date: "2026-12-21",
    level: "grande",
    topic: "dia-en-breve",
    title: { es: "Tu día en breve: tu resumen al abrir el Asesor", en: "Your day in brief: your summary on opening the Advisor" },
    points: {
      es: [
        "Al abrir el Asesor por primera vez en el día, a tu hora, te espera «Tu día en breve»: una pieza cerrada bajo el saludo que se despliega al tocarla. El saludo no cambia.",
        "Tres líneas como mucho, en orden: lo que vence hoy; lo que vence mañana, cerrando su cuenta contra tu Queda; lo que rompió el plan; ayer, solo si se salió de lo normal y con su causa; y tu colchón, solo si se movió. Cada línea lleva la procedencia de su cifra, como cualquier respuesta.",
        "El resumen de cada día queda guardado tal como nació en Tus preguntas, y su icono del amanecer en la cabecera de la caja lo vuelve a abrir el resto del día.",
        "Se ajusta en Ajustes → Tu día en breve: su interruptor, la hora entre semana y la del fin de semana (8:00 por defecto), si también nace en el widget y si lleva la línea de ayer.",
      ],
      en: [
        "When you open the Advisor for the first time in the day, at your hour, \"Your day in brief\" waits: a closed piece under the greeting that unfolds when you tap it. The greeting does not change.",
        "Three lines at most, in order: what is due today; what is due tomorrow, closing its account against your Left; what broke the plan; yesterday, only if it left the normal and with its cause; and your cushion, only if it moved. Each line carries the provenance of its figure, like any answer.",
        "Each day's summary is kept just as it was born in Your questions, and its sunrise icon in the box's header opens it again the rest of the day.",
        "Adjust it in Settings → Your day in brief: its switch, the weekday hour and the weekend hour (8:00 by default), whether it is also born on the widget, and whether it carries yesterday's line.",
      ],
    },
  },
  {
    version: "1.3.983",
    date: "2026-12-21",
    level: "menor",
    topic: "asesor",
    title: { es: "La procedencia ahora te lleva a su sitio", en: "Provenance now takes you to its place" },
    points: {
      es: [
        "En «De dónde sale esta cifra», los nombres que tienen un lugar propio en la app van ahora con el subrayado punteado de la casa, como los términos del Manual: tócalos y te llevan a donde esa cifra vive.",
        "El nombre que no tiene un lugar único al que llevarte queda en texto sencillo, sin punteado: ningún enlace promete un viaje que no hace.",
      ],
      en: [
        "In \"Where this figure comes from\", the names that have a place of their own in the app now carry the house's dotted underline, like the Manual's terms: tap them and they take you to where that figure lives.",
        "A name with no single place to take you stays in plain text, with no dotted line: no link promises a trip it does not make.",
      ],
    },
  },
  {
    version: "1.3.982",
    date: "2026-12-21",
    level: "grande",
    topic: "asesor",
    title: { es: "Tus reglas, con sus cifras en banda", en: "Your rules, with their figures in a band" },
    points: {
      es: [
        "El ritmo de tu meta y tu colchón muestran ahora sus cifras en una banda de celdas, como los presupuestos: cuánto llevas, cuál es tu meta y qué plan te lleva, cada cifra sobre su nombre.",
        "El cálculo completo de cada regla sigue donde estaba, en su hoja de explicación.",
        "Las tarjetas del libro de Deudas se despegan del fondo con su luz y su sombra: ya no se ven planas.",
      ],
      en: [
        "Your goal's pace and your cushion now show their figures in a band of cells, like the budgets: how much you have saved, what your goal is and what plan gets you there, each figure over its name.",
        "Each rule's full calculation stays where it was, in its explanation sheet.",
        "The Debt book's cards lift off the background with their light and shadow: they no longer look flat.",
      ],
    },
  },
  {
    version: "1.3.981",
    date: "2026-12-21",
    level: "menor",
    topic: "asesor",
    title: { es: "El relato entiende más ritmos al programar", en: "Dictation understands more rhythms when scheduling" },
    points: {
      es: [
        "Al dictar un programa, el Asesor entiende ahora más formas de decir el ritmo: «cada quince días», «quincenalmente», «al mes» o «anualmente» arman el programa con su paso, donde antes algunas quedaban en silencio.",
        "El ritmo que no cabe en los pasos de la casa no se redondea a otro: la frase queda como estaba, sin inventar una cadencia distinta.",
      ],
      en: [
        "When you dictate a schedule, the Advisor now understands more ways of saying the rhythm: \"every fifteen days\", \"biweekly\", \"a month\" or \"annually\" build the schedule with its step, where some used to fall silent.",
        "A rhythm that does not fit the house's steps is not rounded into another one: the phrase stays as it was, with no invented cadence.",
      ],
    },
  },
  {
    version: "1.3.980",
    date: "2026-12-21",
    level: "grande",
    topic: "asesor",
    title: { es: "El faro del Asesor vuelve a girar", en: "The Advisor's lighthouse turns again" },
    points: {
      es: [
        "El faro del Asesor vuelve a moverse con su luz: su haz gira y su lámpara destella, como antes.",
        "En el tema Tron el piso queda quieto y las tarjetas van un poco más oscuras: la pantalla se siente más serena.",
        "La barra del Asesor estrena una línea divisoria fina en su acento, y la pregunta que hiciste se lee separada de la barra.",
        "Tus preguntas guardadas tienen relieve, con el día marcado por su línea, y el historial y los ajustes del Asesor van juntos a la derecha.",
      ],
      en: [
        "The Advisor's lighthouse moves with its light again: its beam turns and its lamp flashes, as before.",
        "In the Tron theme the floor stands still and the cards sit a little darker: the screen feels calmer.",
        "The Advisor's bar gains a fine divider line in its accent, and the question you asked reads apart from the bar.",
        "Your saved questions gain relief, with the day marked by its line, and the Advisor's history and settings sit together on the right.",
      ],
    },
  },
  {
    version: "1.3.979",
    date: "2026-12-21",
    level: "menor",
    topic: "asesor",
    title: { es: "El relato entiende más deudas al dictar", en: "Dictation understands more debts" },
    points: {
      es: [
        "Cuando le cuentas al Asesor una deuda con nombre y cifra («le debo 150 dólares a mi compañero», «Camila me debe 20 dólares») y su camino propio no armaba el borrador, un lector nuevo de la casa lo arma ahora con la misma forma: préstamo a confirmar, con su persona y su monto.",
        "Sin nombre no propone nada, como siempre: la pregunta de la casa queda en pie. Y si el nombre es una de tus tarjetas, entiende que hablas de su saldo, no de un préstamo.",
      ],
      en: [
        "When you tell the Advisor a debt with a name and a figure (\"I owe my roommate 150 dollars\", \"Camila owes me 20 dollars\") and its own path did not build the draft, a new in-house reader now builds it in the same shape: a loan to confirm, with its person and amount.",
        "With no name it proposes nothing, as always: the house's question stands. And if the name is one of your cards, it understands you mean its balance, not a loan.",
      ],
    },
  },
  {
    version: "1.3.978",
    date: "2026-12-21",
    level: "menor",
    topic: "asesor",
    title: { es: "Más consejos del Asesor, con el resto de tus números", en: "More advice from the Advisor, from the rest of your numbers" },
    points: {
      es: [
        "El Asesor suma siete consejos nuevos a los de la versión anterior: pagos programados vencidos sin asentar, entradas programadas por llegar, cuentas que mezclan dos monedas y otras lecturas del resto de tu libro.",
        "Llegan después de los primeros consejos, en el mismo sitio y en tu idioma, y solo cuando tus cifras los piden.",
      ],
      en: [
        "The Advisor adds seven new pieces of advice to the previous ones: scheduled payments past due and still unsettled, scheduled deposits on their way, accounts mixing two currencies, and other readings from the rest of your book.",
        "They arrive after the first pieces of advice, in the same place and in your language, and only when your figures call for them.",
      ],
    },
  },
  {
    version: "1.3.977",
    date: "2026-12-21",
    level: "grande",
    topic: "asesor",
    title: { es: "El Asesor ahora te da consejos con tus cifras", en: "The Advisor now gives you advice with your own figures" },
    points: {
      es: [
        "Junto a sus respuestas, el Asesor puede añadir un consejo cuando tus números lo piden: una categoría que se pasó de su tope, un saldo que puede quedar en negativo antes de fin de mes, un cobro repetido o una meta que va atrasada.",
        "Cada consejo se compone solo con tus cifras y llega en tu idioma. Si nada pide consejo, no añade nada.",
      ],
      en: [
        "Alongside its answers, the Advisor can now add a piece of advice when your numbers call for it: a category over its cap, a balance that may go negative before month's end, a repeated charge, or a goal that is falling behind.",
        "Each piece of advice is composed only from your figures and arrives in your language. If nothing calls for advice, it adds nothing.",
      ],
    },
  },
  {
    version: "1.3.976",
    date: "2026-12-21",
    level: "menor",
    topic: "asesor",
    title: { es: "El Asesor cita la fuente verdadera de cada cifra", en: "The Advisor cites the true source of each figure" },
    points: {
      es: [
        "Cuando el Asesor te cuenta tus logros, si vas bien con algo o si tienes algo pendiente, la procedencia bajo la respuesta nombra ahora la casa verdadera de esa cifra: tus presupuestos cerrados, tus tarjetas, lo que te deben o lo que debes, según lo que contó.",
        "Una tarjeta archivada cuenta como deuda saldada solo si su saldo verdadero, leído de sus movimientos, es cero.",
        "«¿Cómo voy con…?» también encuentra un presupuesto por el nombre de su categoría, y lo nombra por ella.",
      ],
      en: [
        "When the Advisor tells you your achievements, how you are doing with something, or whether you have something outstanding, the source under the answer now names the true home of that figure: your closed budgets, your cards, what you are owed or what you owe, according to what it counted.",
        "An archived card counts as a paid-off debt only when its true balance, read from its activity, is zero.",
        "\"How am I doing with...?\" also finds a budget by its category's name, and names it by it.",
      ],
    },
  },
  {
    version: "1.3.975",
    date: "2026-12-21",
    level: "menor",
    topic: "ejemplo",
    title: { es: "Tu libro personal, sin filas de ejemplo", en: "Your personal book, free of sample rows" },
    points: {
      es: [
        "Si tu libro personal guardaba filas de la muestra antigua, esta versión las quita al abrir, sin que toques nada: quedan solo tus datos. Los libros nuevos ya nacen vacíos.",
        "El modo de ejemplo sigue igual: su libro vive aparte y se enciende y se apaga desde Ajustes.",
      ],
      en: [
        "If your personal book still held rows from the old sample, this version removes them on open, without you touching anything: only your own data stays. New books are already born empty.",
        "Sample mode is unchanged: its book lives apart and turns on and off in Settings.",
      ],
    },
  },
  {
    version: "1.3.974",
    date: "2026-12-21",
    level: "menor",
    topic: "escanear",
    title: { es: "La cámara del escáner vive dentro de Faro", en: "The scanner's camera lives inside Faro" },
    points: {
      es: [
        "Al escanear, la cámara se abre dentro de la app: sacas las fotos que quieras, se alinean abajo y con Continuar entran todas a la vez. Ya no sales a la cámara del teléfono, donde la foto podía perderse.",
        "Los comercios que la app conoce se escriben con su nombre: el recibo de Publix entra como Publix.",
      ],
      en: [
        "When you scan, the camera opens inside the app: take as many photos as you want, they line up at the bottom, and Continue sends them all in at once. You no longer leave for the phone's camera, where the photo could be lost.",
        "Stores the app knows are written with their proper name: a Publix receipt comes in as Publix.",
      ],
    },
  },
  {
    version: "1.3.973",
    date: "2026-12-21",
    level: "menor",
    topic: "presupuestos",
    title: { es: "El Asesor habla por categoría, tipo y clase", en: "The Advisor speaks by category, type and class" },
    points: {
      es: [
        "Si le preguntas a tu Asesor por un presupuesto, te contesta por su escalera: la categoría que lo nombra, sus tipos y las clases de cada tipo, cada piso con su nombre.",
        "También lo encuentras por su categoría: «¿cómo va el presupuesto de Casa?» llega a ese presupuesto y te da su cuenta.",
      ],
      en: [
        "Ask your Advisor about a budget and it answers by its ladder: the category that names it, its types and each type's classes, every level with its own name.",
        "You can also reach it by its category: “how is the Casa budget doing?” gets that budget and gives you its count.",
      ],
    },
  },
  {
    version: "1.3.972",
    date: "2026-12-20",
    level: "grande",
    topic: "presupuestos",
    title: { es: "La tarjeta de Presupuestos, más tranquila y más clara", en: "The Budgets card, calmer and clearer" },
    points: {
      es: [
        "La cifra de la tarjeta de Presupuestos en Central se lee ahora en un tono más tranquilo, y su punto de luz abre una nota breve que explica de dónde sale.",
        "Quitar un presupuesto lo dice en corto: la categoría queda sin tope y sus líneas no se borran. El botón se llama Remover y los tres botones del editor van en una sola fila.",
        "Las notas que abren los puntos de luz — en Presupuestos, en los planes y en Ahorros — traen ahora la misma bombilla pequeña y se abren sin tapar la cifra que explican.",
      ],
      en: [
        "The figure on the Central Budgets card now reads in a calmer tone, and its small light opens a short note that explains where it comes from.",
        "Removing a budget says it briefly: the category is left with no cap and its lines are not deleted. The button is called Remove, and the editor's three buttons sit in a single row.",
        "The notes opened by the small lights — in Budgets, in plans, and in Savings — now carry the same small bulb and open without covering the figure they explain.",
      ],
    },
  },
  {
    version: "1.3.971",
    date: "2026-12-20",
    level: "menor",
    topic: "asesor",
    title: { es: "«¿Cómo voy?» con nombre, contestado de su nombre", en: "“How am I doing?” with a name, answered from its name" },
    points: {
      es: [
        "Si preguntas cómo vas con algo nombrado, tu tarjeta, una persona o un sobre, el Asesor te contesta de eso mismo: su mes y su total, lo que resta, o su estado. Y si el nombre no es una clase de tu libro, te lo dice con su nombre.",
        "Y si le pides tus logros de este año, la cuenta sale de ese año, como lo pediste.",
      ],
      en: [
        "Ask how you are doing with something named, a card, a person or an envelope, and the Advisor answers from that very thing: its month and total, what is left, or its state. And if the name is not a class in your book, it tells you so, by name.",
        "And when you ask for this year's achievements, the count comes from that year, as you asked.",
      ],
    },
  },
  {
    version: "1.3.970",
    date: "2026-12-20",
    level: "menor",
    topic: "asesor",
    title: { es: "Tus logros, con su respuesta", en: "Your achievements, answered" },
    points: {
      es: [
        "Si le pides tus logros, el Asesor te dice lo que tu libro sí guarda: sobres cerrados, metas alcanzadas y deudas saldadas, cada uno con su cuenta.",
      ],
      en: [
        "Ask for your achievements and the Advisor tells you what your book truly holds: closed envelopes, goals reached and debts paid off, each with its count.",
      ],
    },
  },
  {
    version: "1.3.969",
    date: "2026-12-20",
    level: "grande",
    topic: "presupuestos",
    title: { es: "Presupuestos y planes, con una cara nueva", en: "Budgets and plans, with a new face" },
    points: {
      es: [
        "La tarjeta de Presupuestos en Central se presenta de nuevo: cada presupuesto vive en su propia tarjeta, con lo que llevas, tu tope y lo que te queda, y cada cifra se explica tocando su lucecita.",
        "En Estudio, cada plan cuelga de su categoría con un hilo fino, y su cabeza se lee de un vistazo: el total, lo que llevas y lo que te queda. Cada tipo lleva su anillo con su avance.",
        "Al anotar un gasto ya puedes decir a qué tipo o clase de tu plan fue, y el plan lo cuenta ahí. Y un tipo o una clase se mueve a otra categoría desde su tarjeta, sin perder su cuenta.",
        "Cuando el mes viene corto, la luz de la torre del Asesor se ve roja, como sus números. Y en Estudio y en el Asesor el suelo de Tron se queda quieto, para que la página pese menos.",
      ],
      en: [
        "The Budgets card on Central has a new face: each budget lives on its own card, with what you've spent, your cap and what's left, and each figure explains itself when you tap its little light.",
        "In Study, each plan hangs from its category by a fine thread, and its head reads at a glance: the total, what you've spent and what's left. Each type carries its ring with its progress.",
        "When you record a spend you can now say which type or class of your plan it went to, and the plan counts it there. And a type or a class moves to another category from its card, keeping its count.",
        "When the month runs short, the Advisor tower's light turns red, like its numbers. And in Study and the Advisor the Tron floor stays still, so the page feels lighter.",
      ],
    },
  },
  {
    version: "1.3.968",
    date: "2026-12-20",
    level: "menor",
    topic: "asesor",
    title: { es: "El Asesor ya contesta si tienes algo, sin vueltas", en: "The Advisor now answers whether you have something, plainly" },
    points: {
      es: [
        "Preguntas directas como «¿tengo ahorros?», «¿tengo gastos?» o «¿he hecho ingresos?» ya reciben un sí o un no desde tu libro, con el conteo y la cifra que tu libro sostiene. Si no hay nada, el Asesor lo dice tal cual, sin pedirte aclaraciones.",
      ],
      en: [
        "Direct questions like \"do I have savings?\", \"do I have expenses?\" or \"have I made income?\" now get a yes or a no from your book, with the count and figure your book sustains. If there is nothing, the Advisor says so plainly, without asking you to clarify.",
      ],
    },
  },
  {
    version: "1.3.967",
    date: "2026-12-20",
    level: "menor",
    topic: "asesor",
    title: { es: "Siete lectores de alcance aprenden en silencio de tu libro", en: "Seven reach readers quietly learn from your book" },
    points: {
      es: [
        "Siete lectores nuevos quedan atentos a lo que tu libro puede derivar: comparaciones, cálculos, horizontes, repartos, liquidaciones y metas. Todavía no contestan nada: aprenden de tu libro para servirte mejor más adelante.",
      ],
      en: [
        "Seven new readers now watch for what your book can derive: comparisons, calculations, horizons, splits, settlements and goals. They answer nothing yet: they learn from your book to serve you better later on.",
      ],
    },
  },
  {
    version: "1.3.966",
    date: "2026-12-20",
    level: "menor",
    topic: "asesor",
    title: { es: "Diez lectores más aprenden en silencio de tus dictados", en: "Ten more readers quietly learn from your dictations" },
    points: {
      es: [
        "Al dictar, diez lectores nuevos quedan atentos a tus horas, duraciones, frecuencias, cambios, saldos, deudas, nombres, programas, intereses y aproximaciones: todavía no contestan nada, aprenden de tu libro para servirte mejor más adelante.",
      ],
      en: [
        "When you dictate, ten new readers now watch for your times, durations, frequencies, exchanges, balances, debts, names, schedules, interest and approximations: they answer nothing yet, they learn from your book to serve you better later on.",
      ],
    },
  },
  {
    version: "1.3.965",
    date: "2026-12-20",
    level: "menor",
    topic: "asesor",
    title: { es: "Al dictar, un lector nuevo aprende cómo se componen tus apuntes", en: "When you dictate, a new reader learns how your entries are composed" },
    points: {
      es: [
        "Cuando dictas un apunte con varias partes, un lector nuevo queda atento a cómo se compone: todavía no contesta nada, aprende de tu libro para partir mejor tus dictados más adelante.",
      ],
      en: [
        "When you dictate an entry with several parts, a new reader now watches how it is composed: it answers nothing yet, it learns from your book to split your dictations better later on.",
      ],
    },
  },
  {
    version: "1.3.964",
    date: "2026-12-20",
    level: "menor",
    topic: "asesor",
    title: { es: "Al apuntar, las cifras con separador ya se leen enteras", en: "When posting, figures with separators now read whole" },
    points: {
      es: [
        "Si apuntas un monto con su separador de miles («pagué 84,600.00»), Faro ya lo lee entero, con su cifra exacta, en vez de quedarse sin monto.",
        "Y al dictar, tres lectores nuevos quedan atentos a tus cuotas, tus transferencias y tu día de pago: todavía no contestan nada, aprenden de tu libro para servirte mejor más adelante.",
      ],
      en: [
        "If you post an amount with its thousands separator (“I paid 84,600.00”), Faro now reads it whole, with its exact figure, instead of coming up without an amount.",
        "And when you dictate, three new readers now watch for your installments, your transfers and your payday: they answer nothing yet, they learn from your book to serve you better later on.",
      ],
    },
  },
  {
    version: "1.3.963",
    date: "2026-12-20",
    level: "menor",
    topic: "asesor",
    title: { es: "El Asesor revisa tu libro por dentro", en: "The Advisor checks your book from the inside" },
    points: {
      es: [
        "Con cada respuesta, el Asesor pasa tres revisiones silenciosas sobre tu libro: una busca inconsistencias, otra sigue tus presupuestos por categoría y otra mira qué parte de tu saldo ya está comprometida. No cambian ninguna respuesta; sirven para que Faro conozca tu libro mejor y te avise mejor más adelante.",
      ],
      en: [
        "With every answer, the Advisor runs three silent checks over your book: one looks for inconsistencies, one follows your budgets by category, and one watches how much of your balance is already committed. They change no answer; they help Faro know your book better and advise you better later on.",
      ],
    },
  },
  {
    version: "1.3.962",
    date: "2026-12-20",
    level: "grande",
    topic: "sobres",
    title: { es: "Los sobres viven bajo su categoría", en: "Envelopes live under their category" },
    points: {
      es: [
        "Al crear un sobre eliges su categoría, o la creas en esa misma pantalla, y eliges cómo lo sigue: por el total de la categoría o por partes, que son sus subcategorías.",
        "En Estudio, cada sobre se enseña bajo la categoría que lo lleva, y los sobres que ya tenías quedan como están hasta que les des la suya al editarlos.",
        "Los presupuestos se editan y se quitan desde su propia fila, y las cabezas dicen cuántos tienes abiertos.",
      ],
      en: [
        "When you create an envelope you pick its category, or create it on that same screen, and choose how it follows it: by the category's total, or by parts, which are its subcategories.",
        "In Study, each envelope shows under the category that carries it, and the envelopes you already had stay as they are until you give them theirs when editing.",
        "Budgets are edited and removed from their own row, and the headers say how many you have open.",
      ],
    },
  },
  {
    version: "1.3.961",
    date: "2026-12-20",
    level: "menor",
    topic: "asesor",
    title: { es: "Un cambio de moneda ya no se asienta a medias", en: "A currency exchange no longer posts halfway" },
    points: {
      es: [
        "Si apuntas un cambio («cambié 100 dólares y me dieron 3,650 córdobas») y solo una pierna queda clara, Faro no lo asienta a medias: te pregunta para asentarlo entero, con lo que diste y lo que recibiste.",
      ],
      en: [
        "If you post an exchange (“I exchanged 100 dollars and got 3,650 cordobas”) and only one leg is clear, Faro won't post half of it: it asks you so it can post it whole, with what you gave and what you received.",
      ],
    },
  },
  {
    version: "1.3.960",
    date: "2026-12-20",
    level: "menor",
    topic: "asesor",
    title: { es: "Al apuntar, la cantidad en palabras ya no se asienta como precio", en: "When posting, a quantity in words no longer posts as a price" },
    points: {
      es: [
        "Si apuntas «compré tres quintales a 920», Faro asienta solo los 920: el «tres» es la cantidad de la cosa, no un precio.",
        "Y si una frase trae una cifra, una palabra-número suelta ya no pare un segundo apunte: es el número de la cosa o su turno. El precio dicho en palabras («pagué dos mil») se sigue oyendo igual.",
      ],
      en: [
        "If you post “I bought three sacks at 920”, Faro posts only the 920: the “three” is the quantity of the thing, not a price.",
        "And when a phrase carries a figure, a lone number word no longer spawns a second entry: it is the thing's number or its turn. A price spoken in words (“I paid two thousand”) is still heard the same.",
      ],
    },
  },
  {
    version: "1.3.959",
    date: "2026-12-20",
    level: "menor",
    topic: "asesor",
    title: { es: "El Asesor ya oye «¿me conviene preocuparme?»", en: "The Advisor now hears “should I be worried?”" },
    points: {
      es: [
        "Tras una respuesta, puedes preguntar «¿me conviene preocuparme?» y el Asesor juzga esa misma cifra contra tu propio mes pasado, nombrando el juicio como lo que es: una lectura de tu libro.",
        "La misma pregunta a secas, sin pregunta anterior, juzga tu gasto entero del mes.",
      ],
      en: [
        "After an answer, you can ask “should I be worried?” and the Advisor judges that same figure against your own last month, naming the judgment for what it is: a reading of your book.",
        "The same question on its own, with no question before it, judges your whole month's spending.",
      ],
    },
  },
  {
    version: "1.3.958",
    date: "2026-12-20",
    level: "menor",
    topic: "sobres",
    title: { es: "Los sobres se dejan editar y estrenan calendario propio", en: "Envelopes can now be edited and get their own calendar" },
    points: {
      es: [
        "Un sobre creado se puede editar: su tarjeta tiene la puerta «Editar» y una sola pantalla cambia el nombre, el total, las fechas y las partes, con cada cambio en el registro.",
        "Tocar un sobre en la tarjeta de Presupuestos te lleva a su tarjeta en Estudio; borrar sigue siendo su propia puerta.",
        "Las fechas de los sobres se eligen en un calendario de Faro, con el estilo de la app, en vez del selector del sistema.",
        "El selector de «A mano» y las categorías ya abre sobre la pantalla de crear, y la ayuda vive junto al título de cada pantalla de sobres.",
      ],
      en: [
        "A created envelope can be edited: its card has an “Edit” door and one screen changes the name, the total, the dates and the parts, with each change in the record.",
        "Tapping an envelope in the Budgets card takes you to its card in Study; deleting stays its own door.",
        "Envelope dates are picked on a Faro calendar, in the app's own style, instead of the system picker.",
        "The “By hand” and category picker now opens over the create screen, and help lives next to each envelope screen's title.",
      ],
    },
  },
  {
    version: "1.3.957",
    date: "2026-12-20",
    level: "menor",
    topic: "asesor",
    title: { es: "El «¿cuánto fue?» tras un pago ya contesta", en: "“How much was it?” after a payment now answers" },
    points: {
      es: [
        "Si cuentas un pago y luego preguntas solo «¿cuánto fue?», el Asesor ya no pierde la cifra: contesta con el monto de ese pago, leído de tu libro.",
      ],
      en: [
        "If you mention a payment and then ask just “how much was it?”, the Advisor no longer loses the figure: it answers with that payment's amount, read from your book.",
      ],
    },
  },
  {
    version: "1.3.956",
    date: "2026-12-20",
    level: "menor",
    topic: "asesor",
    title: { es: "El Asesor compara un gasto entre dos días", en: "The Advisor sets one expense across two days" },
    points: {
      es: [
        "Preguntas como «comida hoy y ayer» ya se contestan con la cifra de cada día, una al lado de la otra, leídas de tu libro.",
      ],
      en: [
        "Questions like “food today and yesterday” are now answered with each day's figure, side by side, read from your book.",
      ],
    },
  },
  {
    version: "1.3.955",
    date: "2026-12-20",
    level: "menor",
    topic: "asesor",
    title: { es: "El Asesor dice tu progreso en dos cifras", en: "The Advisor states your progress in two figures" },
    points: {
      es: [
        "Preguntas como «¿cuánto llevo para el carro?» y su seguimiento «¿y cuánto me falta?» ya se contestan en dos cifras: lo juntado o pagado hasta hoy y lo que falta, leído de tu libro.",
      ],
      en: [
        "Questions like “how much have I saved up for the car?” and their follow-up “and how much is left?” are now answered in two figures: what you have gathered or paid so far and what remains, read from your book.",
      ],
    },
  },
  {
    version: "1.3.954",
    date: "2026-12-20",
    level: "menor",
    topic: "asesor",
    title: { es: "Los seguimientos de una comparación ya contestan", en: "Comparison follow-ups now answer" },
    points: {
      es: [
        "Tras una comparación, seguimientos como «¿en porcentaje?», «¿por cuánto?» o «¿y quién va arriba?» ya no quedan sin respuesta: el Asesor sigue sobre la misma comparación y contesta con sus cifras.",
      ],
      en: [
        "After a comparison, follow-ups like “in percentage?”, “by how much?” or “and who's ahead?” no longer go unanswered: the Advisor stays on the same comparison and answers with its figures.",
      ],
    },
  },
  {
    version: "1.3.953",
    date: "2026-12-20",
    level: "menor",
    topic: "asesor",
    title: { es: "El Asesor compara mejor", en: "The Advisor compares better" },
    points: {
      es: [
        "Las comparaciones entre periodos y entre gastos, también dichas en inglés («compared to last month»), ya no quedan sin respuesta: el Asesor compone los dos lados y te dice la diferencia con las cifras de tu libro.",
      ],
      en: [
        "Comparisons between periods and between expenses, including ones said in English (“compared to last month”), no longer go unanswered: the Advisor composes both sides and tells you the difference from your book's figures.",
      ],
    },
  },
  {
    version: "1.3.952",
    date: "2026-12-20",
    level: "menor",
    topic: "asesor",
    title: { es: "El Asesor entiende más preguntas sueltas", en: "The Advisor understands more lone questions" },
    points: {
      es: [
        "Preguntas sueltas dichas a tu manera, como «qué me queda después de pagar la renta y los servicios», ya no quedan sin respuesta: el Asesor las compone por dentro y contesta con los datos de tu libro.",
      ],
      en: [
        "Lone questions said your own way, like “what do I have left after paying rent and utilities”, no longer go unanswered: the Advisor composes them internally and answers from your book's data.",
      ],
    },
  },
  {
    version: "1.3.951",
    date: "2026-12-20",
    level: "menor",
    topic: "asesor",
    title: { es: "La cortesía ya no tapa una cuenta ausente", en: "Politeness no longer hides a missing account" },
    points: {
      es: [
        "Si preguntas por una cuenta que no está en tu libro y cierras con un «gracias» en su propia frase, el Asesor igual lo dice con su nombre: la cortesía al final ya no tapa la respuesta.",
      ],
      en: [
        "If you ask about an account that is not in your book and close with a “thanks” in its own sentence, the Advisor still says so by name: the politeness at the end no longer covers the answer.",
      ],
    },
  },
  {
    version: "1.3.950",
    date: "2026-12-20",
    level: "menor",
    topic: "asesor",
    title: { es: "Una segunda opinión interna para el Asesor", en: "An internal second opinion for the Advisor" },
    points: {
      es: [
        "El Asesor suma una segunda lectura interna que contrasta cada respuesta y guarda su voto, sin cambiar lo que te contesta: es un paso para afinar sus aciertos de mañana con las preguntas de hoy.",
      ],
      en: [
        "The Advisor gains an internal second reading that checks each answer and records its vote, without changing what it answers you: a step toward sharpening tomorrow's accuracy with today's questions.",
      ],
    },
  },
  {
    version: "1.3.949",
    date: "2026-12-20",
    level: "menor",
    topic: "asesor",
    title: { es: "El Asesor ya no presta saldos", en: "The Advisor no longer lends balances" },
    points: {
      es: [
        "Si preguntas por una cuenta que no está en tu libro, el Asesor ahora lo dice con su nombre, en vez de contestarte con el total de tus ahorros como si fuera el saldo de esa cuenta.",
        "El total de tus ahorros se sigue ofreciendo, pero declarado como lo que es: el total de tus bolsillos y cuentas del libro.",
      ],
      en: [
        "If you ask about an account that is not in your book, the Advisor now says so by name, instead of answering with your savings total as if it were that account's balance.",
        "Your savings total is still offered, but declared as what it is: the total of your book's pockets and accounts.",
      ],
    },
  },
  {
    version: "1.3.948",
    date: "2026-12-19",
    level: "grande",
    topic: "sobres",
    title: { es: "Llegan los sobres", en: "Envelopes are here" },
    points: {
      es: [
        "Ahora puedes crear un SOBRE: un presupuesto con nombre, total y fechas — el viaje, la fiesta, diciembre — repartido en partes. Lo creas en un solo paso desde la tarjeta de Presupuestos de Central o en Estudio.",
        "Cada parte puede atarse a una categoría para que Faro cuente su gasto, o quedar a mano, solo con su monto. Dentro de una parte caben subpartes que la desglosan. La tarjeta vigila la suma: lo que falta es «Sin repartir», y si repartes de más, también lo dice.",
        "El Asesor ya conoce tus sobres: pregúntale por el sobre, por una parte o por una subparte, por su nombre. Y cada cambio queda en el registro «Cambios» de su tarjeta.",
        "Al pasar su fecha final, el sobre se cierra con su resumen sellado. Al borrarlo puedes archivarlo: vive en el Archivo, en la carpeta Presupuestos, y desde ahí vuelve como base de un sobre nuevo, con fechas nuevas.",
      ],
      en: [
        "You can now create an ENVELOPE: a budget with a name, a total and dates — the trip, the party, December — split into parts. You create it in one step from Central's Budgets card or in Study.",
        "Each part can be tied to a category so Faro counts its spending, or stay by hand, with only its amount. Inside a part fit subparts that break it down. The card watches the sum: what is missing is “Unassigned”, and if you allocate too much, it says that too.",
        "The Advisor knows your envelopes now: ask it about the envelope, a part or a subpart, by name. And every change stays in its card's “Changes” record.",
        "Once its end date passes, the envelope closes with its sealed summary. When deleting it you can archive it instead: it lives in the Archive, in the Budgets folder, and from there it comes back as the base of a new envelope, with new dates.",
      ],
    },
  },
  {
    version: "1.3.947",
    date: "2026-12-19",
    level: "menor",
    topic: "bitacora",
    title: { es: "Cabezas más calladas", en: "Quieter card heads" },
    points: {
      es: [
        "Las placas de las filas ya no llevan marco en ningún tema: quedan su color y su icono. La tarjeta de un período de un solo día se titula con su fecha entera, y dos tarjetas de Estudio llevan títulos más cortos, en una línea.",
      ],
      en: [
        "Row plates no longer wear a frame in any theme: their colour and icon remain. A one-day period's card is titled with its full date, and two Study cards carry shorter titles, on one line.",
      ],
    },
  },
  {
    version: "1.3.946",
    date: "2026-12-19",
    level: "menor",
    topic: "bitacora",
    title: { es: "Las tarjetas del Archivo, con su placa y su color", en: "Archive cards, with their plate and their colour" },
    points: {
      es: [
        "En el Archivo, la tarjeta de un período sin nombre ya abre con la marca del Archivo, y la placa de cada línea lleva su propio color, el mismo de su pastilla: antes algunas placas salían grises.",
      ],
      en: [
        "In the Archive, an unnamed period's card now opens with the Archive's own mark, and each line's plate carries its own colour, the same as its pill: before, some plates came out grey.",
      ],
    },
  },
  {
    version: "1.3.945",
    date: "2026-12-19",
    level: "menor",
    topic: "asesor",
    title: { es: "Faro guarda y responde más rápido", en: "Faro saves and answers faster" },
    points: {
      es: [
        "Guardar un cambio y pedirle una lectura al Asesor ahora tarda menos, sobre todo en libros con muchos meses. Nada cambia en tus cifras ni en lo que el Asesor responde: solo llega antes.",
      ],
      en: [
        "Saving a change and asking the Advisor for a reading now takes less time, especially in books with many months. Nothing changes in your figures or in what the Advisor answers: it just arrives sooner.",
      ],
    },
  },
  {
    version: "1.3.944",
    date: "2026-12-19",
    level: "menor",
    topic: "asesor",
    title: { es: "Más «si hubiera»: por categoría y por deuda", en: "More “what if”: by category and by debt" },
    points: {
      es: [
        "El Asesor ya calcula qué habría pasado si no hubieras gastado en una categoría en un período («si no hubiera gastado en comida en noviembre») y qué deberías hoy si le hubieras abonado más a una deuda o a una tarjeta.",
      ],
      en: [
        "The Advisor now works out what would have happened if you had not spent in a category over a period (“if I hadn't spent on food in November”) and what you would owe today if you had paid more toward a loan or a card.",
      ],
    },
  },
  {
    version: "1.3.943",
    date: "2026-12-19",
    level: "menor",
    topic: "asesor",
    title: { es: "El Asesor también responde a lo cordial", en: "The Advisor answers the friendly things too" },
    points: {
      es: [
        "Un saludo, unas gracias o una despedida ya reciben su respuesta cálida, en tu idioma, en vez del aviso de que no se sabe responder.",
      ],
      en: [
        "A greeting, a thank-you or a goodbye now gets its warm answer, in your language, instead of the notice that it cannot be answered.",
      ],
    },
  },
  {
    version: "1.3.942",
    date: "2026-12-19",
    level: "menor",
    topic: "asesor",
    title: { es: "El aviso de tu ingreso, en dos caminos", en: "Your income notice, in two paths" },
    points: {
      es: [
        "Cuando el Asesor te avisa de que falta un ingreso, ahora lo ves en dos bandejas claras: si tu ingreso llegó, anótalo; si no llegó, quédate en lo esencial, con el dato de cuánto te dura lo que tienes.",
      ],
      en: [
        "When the Advisor flags a missing income, you now see it in two clear trays: if your income arrived, record it; if it didn't, stay with the essentials, with the figure for how long what you have will last.",
      ],
    },
  },
  {
    version: "1.3.941",
    date: "2026-12-19",
    level: "menor",
    topic: "asesor",
    title: { es: "El Asesor responde a los «si hubiera»", en: "The Advisor answers “what if I had” questions" },
    points: {
      es: [
        "Si preguntas qué habría pasado si hubieras ahorrado, gastado o dejado de pagar algo, el Asesor ahora lo calcula sobre tu libro y te dice la cifra que tendrías junto a la que tienes.",
      ],
      en: [
        "If you ask what would have happened if you had saved, spent or stopped paying something, the Advisor now works it out from your book and tells you the figure you would have next to the one you have.",
      ],
    },
  },
  {
    version: "1.3.940",
    date: "2026-12-19",
    level: "menor",
    topic: "asesor",
    title: { es: "El Asesor entiende mejor las preguntas que siguen", en: "The Advisor follows follow-up questions better" },
    points: {
      es: [
        "Cuando una pregunta queda sin respuesta y la siguiente cambia solo una parte, como el día o el período, el Asesor ahora junta las dos y responde sobre tu libro.",
      ],
      en: [
        "When a question goes unanswered and the next one changes only one part, like the day or the period, the Advisor now joins the two and answers from your book.",
      ],
    },
  },
  {
    version: "1.3.939",
    date: "2026-12-19",
    level: "menor",
    topic: "novedades",
    title: { es: "El Asesor se mueve más ligero", en: "The Advisor moves more lightly" },
    points: {
      es: [
        "La página del Asesor ahora se recorre sin tirones: su faro y sus medidores pintan la misma luz con menos esfuerzo para el teléfono.",
        "El brillo de la barra de colores bajo tu resumen del mes toma ahora el color de cada parte, más suave.",
      ],
      en: [
        "The Advisor page now scrolls without stuttering: its lighthouse and gauges paint the same light with less work for the phone.",
        "The glow of the color bar under your month summary now takes each part's own color, softer.",
      ],
    },
  },
  {
    version: "1.3.938",
    date: "2026-12-19",
    level: "menor",
    topic: "asesor",
    title: { es: "Las preguntas en inglés también guardan su tema", en: "Questions in English now keep their subject too" },
    points: {
      es: [
        "Cuando una pregunta en inglés queda sin respuesta, el Asesor ahora también reconoce de qué trataba, para que lo que preguntes después sobre ese tema se entienda en su contexto.",
      ],
      en: [
        "When a question in English goes unanswered, the Advisor now also recognizes what it was about, so what you ask next on that subject is understood in its context.",
      ],
    },
  },
  {
    version: "1.3.937",
    date: "2026-12-19",
    level: "menor",
    topic: "novedades",
    title: { es: "Las tarjetas del Archivo se leen de un vistazo", en: "Archive cards read at a glance" },
    points: {
      es: [
        "Cada período apartado muestra ahora sus movimientos, lo que entró y lo que salió en una banda con sus tres cifras, y la pastilla de cada movimiento lleva el color de su propia línea.",
        "Varias tarjetas del Asesor y de Estudio se ordenaron igual: cada texto con su icono y sus cifras en su sitio, sin párrafos corridos.",
      ],
      en: [
        "Each set-aside period now shows its movements, what came in and what went out in a band with its three figures, and each movement's pill carries its own line's color.",
        "Several Advisor and Study cards were tidied the same way: each text with its icon and its figures in place, no run-on paragraphs.",
      ],
    },
  },
  {
    version: "1.3.936",
    date: "2026-12-19",
    level: "menor",
    topic: "novedades",
    title: { es: "Eliminar en el Archivo se lee de un vistazo", en: "Deleting in the Archive reads at a glance" },
    points: {
      es: [
        "Las ventanas para eliminar un período o unos movimientos apartados muestran ahora cada cosa que se pierde con su propio icono: lo que se borra, con sus cifras; la copia de seguridad; y tu ritmo de gasto, cada uno en su línea.",
      ],
      en: [
        "The windows for deleting a period or some set-aside movements now show each thing you lose with its own icon: what is deleted, with its figures; the backup; and your spending pace, each on its own line.",
      ],
    },
  },
  {
    version: "1.3.935",
    date: "2026-12-19",
    level: "menor",
    topic: "asesor",
    title: { es: "Las preguntas sin respuesta ahora guardan mejor su tema", en: "Unanswered questions now keep their subject better" },
    points: {
      es: [
        "Cuando una pregunta queda sin respuesta, el Asesor ahora reconoce mejor de qué trataba, para que lo que preguntes después sobre ese mismo tema se entienda en su contexto.",
      ],
      en: [
        "When a question goes unanswered, the Advisor now recognizes better what it was about, so what you ask next on that same subject is understood in its context.",
      ],
    },
  },
  {
    version: "1.3.934",
    date: "2026-12-19",
    level: "menor",
    topic: "asesor",
    title: { es: "Si una pregunta no tiene respuesta, la siguiente ya no parte de cero", en: "If a question gets no answer, the next one no longer starts from zero" },
    points: {
      es: [
        "Cuando el Asesor no puede contestar una pregunta y sigues con un «¿y el mes pasado?» o un «¿y en comida?», ahora entiende que sigues hablando de lo mismo y te contesta sobre esa pregunta, en vez de perder el hilo.",
      ],
      en: [
        "When the Advisor cannot answer a question and you follow up with \"and last month?\" or \"and on food?\", it now understands you are still on the same subject and answers about that question, instead of losing the thread.",
      ],
    },
  },
  {
    version: "1.3.933",
    date: "2026-12-18",
    level: "menor",
    topic: "asesor",
    title: { es: "Contar que ahorraste ya no se confunde con una orden de anotar", en: "Saying that you saved no longer reads as an order to write it down" },
    points: {
      es: [
        "Si le cuentas al Asesor que ya ahorraste algo («ahorré 200 de las propinas»), ya no lo toma como una orden de anotarlo: entiende que es un relato de algo hecho, en español y en inglés.",
      ],
      en: [
        "If you tell the Advisor that you already saved something (\"saved 200 from tips\"), it no longer takes it as an order to write it down: it understands it as a report of something done, in English and in Spanish.",
      ],
    },
  },
  {
    version: "1.3.932",
    date: "2026-12-18",
    level: "menor",
    topic: "asesor",
    title: { es: "El Asesor distingue los nombres repetidos también en deudas, tarjetas y ahorros", en: "The Advisor tells repeated names apart in debts, cards and savings too" },
    points: {
      es: [
        "El mismo cuidado de la nota anterior llega a más preguntas: si preguntas por una deuda, una tarjeta o un ahorro cuyo nombre se repite en tu libro, el Asesor ya no sirve la cifra de uno solo como si fuera seguro: te muestra el total con todos a la vista o se queda callado.",
      ],
      en: [
        "The same care from the previous note reaches more questions: if you ask about a debt, a card or a savings pot whose name repeats in your book, the Advisor no longer serves one figure as if it were certain — it shows you the total with everyone in sight or stays quiet.",
      ],
    },
  },
  {
    version: "1.3.931",
    date: "2026-12-18",
    level: "menor",
    topic: "novedades",
    title: { es: "Arreglos de forma en varias pantallas", en: "Look-and-feel fixes across several screens" },
    points: {
      es: [
        "Los menús de los selectores bajos se abren ahora hacia arriba y ya no se salen de la pantalla; el interruptor de la revisión ya no se sale de su tarjeta.",
        "Las ventanas ya no aparecen transparentes por un instante al abrirse, y en el tema Tron la ventana de confirmación lleva el mismo traje de acero que las demás.",
      ],
      en: [
        "Menus on low selectors now open upward and stay on screen; the review toggle no longer sticks out of its card.",
        "Windows no longer flash transparent for an instant as they open, and in the Tron theme the confirmation window wears the same steel suit as the rest.",
      ],
    },
  },
  {
    version: "1.3.930",
    date: "2026-12-18",
    level: "menor",
    topic: "novedades",
    title: { es: "Las ventanas de confirmación se leen de un vistazo", en: "Confirmation windows now read at a glance" },
    points: {
      es: [
        "El texto de las ventanas de confirmación va ahora a la izquierda y en párrafos cortos separados, como el Manual: se lee de un vistazo, sin el bloque centrado de antes.",
      ],
      en: [
        "Confirmation window text now sits on the left in short, separated paragraphs, like the Manual: it reads at a glance, without the centered block from before.",
      ],
    },
  },
  {
    version: "1.3.929",
    date: "2026-12-18",
    level: "menor",
    topic: "asesor",
    title: { es: "El Asesor ya no confunde a dos personas o cuentas con el mismo nombre", en: "The Advisor no longer mixes up two people or accounts that share a name" },
    points: {
      es: [
        "Si tu libro tiene dos nombres parecidos — una persona y un préstamo con el mismo nombre, o dos fondos — el Asesor ya no adivina cuál es: cuando el nombre no alcanza para saberlo, te lo pregunta o se queda callado en vez de darte la cifra de otro.",
      ],
      en: [
        "If your book holds two similar names — a person and a loan with the same name, or two funds — the Advisor no longer guesses which one you mean: when the name is not enough to tell, it asks or stays quiet instead of giving you someone else's figure.",
      ],
    },
  },
  {
    version: "1.3.928",
    date: "2026-12-18",
    level: "menor",
    topic: "novedades",
    title: { es: "Borrar dentro del Archivo ya no pide tu correo", en: "Deleting inside the Archive no longer asks for your email" },
    points: {
      es: [
        "Eliminar un período o unas líneas dentro del Archivo de Folios ahora pide solo la confirmación de la ventana, sin escribir tu correo. Escribir el correo queda únicamente para eliminar la cuenta entera, y allí se escribe letra por letra: la ventana lo indica, y pegarlo o elegirlo del teclado no cuenta.",
      ],
      en: [
        "Deleting a period or some lines inside the Folios Archive now asks only for the window's confirmation, with no email to type. Typing your email remains only for deleting the whole account, and there it is typed letter by letter: the window says so, and pasting it or picking it from the keyboard does not count.",
      ],
    },
  },
  {
    version: "1.3.927",
    date: "2026-12-18",
    level: "menor",
    topic: "escanear",
    title: { es: "El escáner abre las fotos HEIC de la cámara", en: "The scanner opens the camera's HEIC photos" },
    points: {
      es: [
        "Las fotos que la cámara guarda en formato HEIC, como las de los Samsung, ya se pueden escanear directamente, sin pasar por una captura de pantalla: el escáner las convierte en el propio teléfono y las lee como cualquier otra foto. Las fotos TIFF también entran. Y si alguna foto llega en un formato que no se puede abrir, el escáner ahora dice cuál es y qué probar, en vez de quedarse callado.",
      ],
      en: [
        "Photos your camera saves in HEIC format, like Samsung's, can now be scanned directly, with no screenshot detour: the scanner converts them on the phone itself and reads them like any other photo. TIFF photos come in too. And if a photo ever arrives in a format that cannot be opened, the scanner now says which format it is and what to try, instead of staying silent.",
      ],
    },
  },
  {
    version: "1.3.926",
    date: "2026-12-18",
    level: "menor",
    topic: "escanear",
    title: { es: "El escáner abre las fotos que guardan dos fotos en un archivo", en: "The scanner opens photos that hold two photos in one file" },
    points: {
      es: [
        "Algunas fotos de la cámara guardan dos fotos dentro de un mismo archivo, como las del modo movimiento. Antes el escáner no podía abrir esas fotos y la lectura fallaba. Ahora abre la primera foto del archivo y la lee como cualquier otra, así que tus recibos tomados en ese modo también entran al escaneo.",
      ],
      en: [
        "Some camera photos hold two photos inside a single file, like the ones from motion mode. The scanner could not open those photos before and the read failed. It now opens the first photo in the file and reads it like any other, so your receipts taken in that mode go through the scan too.",
      ],
    },
  },
  {
    version: "1.3.925",
    date: "2026-12-18",
    level: "menor",
    topic: "asesor",
    title: { es: "El Asesor distingue mejor un apunte de una pregunta", en: "The Advisor is better at telling a note from a question" },
    points: {
      es: [
        "Cuando le dictas un apunte, el Asesor lo reconoce mejor y lo deja en tu hoja de apuntes en vez de contestarlo como si fuera una pregunta. Contarle algo que ya pasó («pagué la renta») sigue sin anotarse solo: eso se queda como conversación, como siempre.",
      ],
      en: [
        "When you dictate a note, the Advisor now recognizes it better and leaves it on your note sheet instead of answering it as if it were a question. Telling it something that already happened (\"I paid the rent\") still does not get noted on its own: that stays conversation, as always.",
      ],
    },
  },
  {
    version: "1.3.924",
    date: "2026-12-18",
    level: "menor",
    topic: "asesor",
    title: { es: "El Asesor contesta más preguntas seguidas sobre tu libro", en: "The Advisor answers more follow-up questions about your book" },
    points: {
      es: [
        "El Asesor ahora entiende más preguntas que antes dejaba sin respuesta: cuánto gastaste en un día concreto, cuál fue tu compra más cara, cuánto debes a cada quien y cuánto te falta para un fondo, de dónde vino un ingreso, cuánto tienes guardado fuera de una cuenta, y si gastaste más o menos que el mes pasado. También sigue mejor el hilo: si preguntas algo corto después de una respuesta, lo contesta sobre lo mismo que venían hablando.",
      ],
      en: [
        "The Advisor now understands more questions it used to leave unanswered: how much you spent on a given day, what your most expensive purchase was, how much you owe each person and how much is left to reach a fund, where an income came from, how much you have saved outside one account, and whether you spent more or less than last month. It also follows the thread better: if you ask something short right after an answer, it answers about the same thing you were just discussing.",
      ],
    },
  },
  {
    version: "1.3.923",
    date: "2026-12-18",
    level: "grande",
    topic: "asesor",
    title: { es: "Tus preguntas: el Asesor ahora guarda sus respuestas", en: "Your questions: the Advisor now keeps its answers" },
    points: {
      es: [
        "Cada respuesta del Asesor queda guardada en una página nueva, Tus preguntas, con tu pregunta, la respuesta tal como se dio y su fecha. La abres con el icono de historial en la cabecera del Asesor.",
        "Puedes fijar las respuestas que quieras vigilar, buscar entre ellas, exportarlas y borrar las que ya no quieras: si borras una, el Asesor la olvida de verdad. Y si le preguntas «¿qué monto me diste el martes?», te contesta desde lo guardado, con la respuesta de ese día.",
      ],
      en: [
        "Every answer from the Advisor is now kept on a new page, Your questions, with your question, the answer exactly as it was given, and its date. You open it with the history icon in the Advisor's header.",
        "You can pin the answers you want to keep an eye on, search through them, export them, and delete the ones you no longer want: if you delete one, the Advisor truly forgets it. And if you ask «what amount did you give me on Tuesday?», it answers from what is saved, with that day's answer.",
      ],
    },
  },
  {
    version: "1.3.922",
    date: "2026-12-18",
    level: "menor",
    topic: "asesor",
    title: { es: "Si le pides al Asesor que anote algo, ya no te contesta como si fuera una pregunta", en: "If you ask the Advisor to note something down, it no longer answers as if it were a question" },
    points: {
      es: [
        "Cuando le dices al Asesor «anota que pagué tanto» o «guarda esto», a veces contestaba con los datos de tu libro como si le hubieras preguntado otra cosa. Ahora reconoce que le estás pidiendo un apunte y deja ese turno para la hoja de apuntes, como debe ser.",
      ],
      en: [
        "When you told the Advisor «note that I paid this much» or «save this», it sometimes answered with your book's figures as if you had asked something else. It now recognizes that you are asking for a note to be written and leaves that turn to the note sheet, as it should.",
      ],
    },
  },
  {
    version: "1.3.921",
    date: "2026-12-18",
    level: "menor",
    topic: "escanear",
    title: { es: "Si una foto no se puede leer, Faro te dice por qué", en: "If a photo cannot be read, Faro now tells you why" },
    points: {
      es: [
        "Faro abre las fotos grandes del teléfono por más caminos que antes, y si una lectura falla lo intenta otra vez con la foto en tamaño menor antes de rendirse. Y si aun así no se puede, la hoja lo dice en claro: que la foto no se pudo abrir, o que ningún lector pudo con ella, en vez de un «No se leyó» sin explicación.",
      ],
      en: [
        "Faro now opens large phone photos through more paths than before, and if a read fails it tries once more with the photo at a smaller size before giving up. And if it still cannot be read, the sheet says so plainly: that the photo could not be opened, or that no reader could read it, instead of an unexplained «Not read».",
      ],
    },
  },
  {
    version: "1.3.920",
    date: "2026-12-18",
    level: "menor",
    topic: "escanear",
    title: { es: "El lector de recibos se queda en tu teléfono", en: "The receipt reader now stays on your phone" },
    points: {
      es: [
        "Antes, cada actualización de Faro borraba el lector nuevo de recibos y el siguiente escaneo tenía que descargarlo otra vez, a veces sin lograrlo y sin decirlo. Ahora se descarga una sola vez y se queda en tu teléfono. Mientras se descarga, la hoja de escaneo lo dice, y al terminar cada foto, la hoja dice qué lector la leyó.",
      ],
      en: [
        "Before, every Faro update erased the new receipt reader and the next scan had to download it again, sometimes without making it and without saying so. Now it downloads once and stays on your phone. While it downloads, the scan sheet says so, and when each photo is read, the sheet says which reader read it.",
      ],
    },
  },
  {
    version: "1.3.919",
    date: "2026-12-18",
    level: "menor",
    topic: "manual",
    title: { es: "La ayuda te lleva hasta el ajuste, sin rodeos", en: "Help takes you all the way to the setting" },
    points: {
      es: [
        "Cuando la ayuda o un enlace te manda a un ajuste que está dentro de un grupo plegado de Ajustes, Faro ahora abre el grupo y el ajuste y te deja justo ahí. Antes podía decirte que eso no estaba visible en la pantalla en vez de abrirlo.",
      ],
      en: [
        "When help or a link sends you to a setting inside a folded group in Settings, Faro now opens the group and the setting and lands you right there. Before, it could tell you that was not visible on the screen instead of opening it.",
      ],
    },
  },
  {
    version: "1.3.918",
    date: "2026-12-18",
    level: "menor",
    topic: "asesor",
    title: { es: "El Asesor ya no confunde lo más viejo con lo más grande", en: "The Advisor no longer mixes up the oldest with the biggest" },
    points: {
      es: [
        "Si el Asesor te comparó tus deudas y preguntas «¿cuál es la más vieja?», ya no te contesta con la más grande: esa pregunta queda sin respuesta antes que con la equivocada.",
      ],
      en: [
        "If the Advisor compared your debts and you ask \"which one is the oldest?\", it no longer answers with the biggest one: that question now goes unanswered rather than answered wrong.",
      ],
    },
  },
  {
    version: "1.3.917",
    date: "2026-12-18",
    level: "grande",
    topic: "escanear",
    title: { es: "Un lector de recibos nuevo y mucho más capaz", en: "A new, far more capable receipt reader" },
    points: {
      es: [
        "Faro estrena un lector de recibos de otra generación: las fotos reales (recibos inclinados, con letra pequeña, borrosos o ya desvanecidos) se leen enteras y con sus montos, donde el lector anterior se rendía.",
        "La lectura sigue haciéndose completa en tu teléfono: ninguna foto sale de tu aparato. La primera vez que escanees se descargará el lector nuevo, unos 32 MB, y quedará guardado para las próximas veces.",
      ],
      en: [
        "Faro gets a receipt reader of another generation: real photos (tilted receipts, small print, blurry or faded) are read whole, with their amounts, where the previous reader gave up.",
        "Reading still happens entirely on your phone: no photo ever leaves your device. The first time you scan, the new reader will download, about 32 MB, and stay saved for next time.",
      ],
    },
  },
  {
    version: "1.3.916",
    date: "2026-12-18",
    level: "menor",
    topic: "asesor",
    title: { es: "El Asesor cambia de corte y desenlaza la comparación", en: "The Advisor switches the cut and settles the comparison" },
    points: {
      es: [
        "Cuando el Asesor te contesta algo, ahora puedes seguir con «¿y en la tarjeta?», «solo mantenimiento», «¿y el sábado?» o «sin contar lo guardado» y te corre la misma cuenta con ese cambio. Y si te comparó dos meses o dos días, puedes pedir «¿la diferencia?» o «¿cuál fue más?» y te da el desenlace con sus cifras.",
      ],
      en: [
        "When the Advisor answers you, you can now follow up with \"and on the card?\", \"just maintenance\", \"and on Saturday?\" or \"not counting savings\" and it runs the same count with that change. And if it compared two months or two days for you, you can ask \"the difference?\" or \"which was more?\" and it gives you the outcome with its figures.",
      ],
    },
  },
  {
    version: "1.3.915",
    date: "2026-12-18",
    level: "menor",
    topic: "asesor",
    title: { es: "El Asesor completa la cifra cuando la pides", en: "The Advisor completes the figure when you ask" },
    points: {
      es: [
        "Cuando el Asesor te contesta algo y sigues con un «¿cuánto?» o un «¿y cuánto falta?», ya no se queda callado: busca en tu libro la cifra de lo que venían hablando y te la da. Si le debes a alguien y preguntas cuánto llevas pagado, te dice también el otro lado: lo que ya pagaste y lo que te falta.",
      ],
      en: [
        "When the Advisor answers you and you follow up with a \"how much?\" or a \"how much is left?\", it no longer stays silent: it looks up the figure for what you were talking about in your book and gives it to you. If you owe someone and ask how much you have paid, it also tells you the other side: what you already paid and what is still missing.",
      ],
    },
  },
  {
    version: "1.3.914",
    date: "2026-12-18",
    level: "menor",
    topic: "asesor",
    title: { es: "El Asesor dice cuando algo no está en tu libro", en: "The Advisor says when something is not in your book" },
    points: {
      es: [
        "Antes el Asesor se quedaba callado cuando preguntabas por algo que no llevas anotado. Ahora te lo dice con claridad: si preguntas cuánto te falta para una meta que no has declarado, cuánto te debe alguien que no aparece en tu libro o cuánto pagaste de intereses, responde que eso no está en tu libro y te muestra lo que sí llevas.",
      ],
      en: [
        "The Advisor used to stay silent when you asked about something you do not keep in your book. Now it tells you plainly: if you ask how much is left toward a goal you have not declared, how much someone who is not in your book owes you, or how much interest you paid, it answers that it is not in your book and shows you what you do have.",
      ],
    },
  },
  {
    version: "1.3.913",
    date: "2026-12-18",
    level: "menor",
    topic: "escanear",
    title: { es: "El escáner lee los recibos que antes no podía", en: "The scanner reads receipts it could not read before" },
    points: {
      es: [
        "El escáner separaba el recibo en dos columnas y partía los montos por la mitad, así que muchos recibos terminaban en «No encontré montos». Ahora lee cada renglón completo: los montos y el total de tus fotos y capturas entran como debe ser.",
      ],
      en: [
        "The scanner used to split a receipt into two columns and cut its amounts in half, so many receipts ended with \"No amounts found\". It now reads each line whole: the amounts and the total in your photos and screenshots come through as they should.",
      ],
    },
  },
  {
    version: "1.3.912",
    date: "2026-12-17",
    level: "menor",
    topic: "asesor",
    title: { es: "El Asesor compara días y verifica un día", en: "The Advisor compares days and checks a day" },
    points: {
      es: [
        "Ahora el Asesor responde preguntas de días: «¿gasté más hoy que ayer?» con un sí o un no y las dos cifras, y «¿ayer compré el súper?» confirmando o negando lo de ese día.",
      ],
      en: [
        "The Advisor now answers day questions: \"did I spend more today than yesterday?\" with a yes or no and both figures, and \"did I buy groceries yesterday?\" confirming or denying that day.",
      ],
    },
  },
  {
    version: "1.3.911",
    date: "2026-12-17",
    level: "menor",
    topic: "asesor",
    title: { es: "Comparaciones con el nombre correcto", en: "Comparisons with the right name" },
    points: {
      es: [
        "Corregimos dos nombres en las comparaciones del Asesor: al comparar meses por su nombre, la respuesta decía el mes anterior al que correspondía la cifra, y «el domingo anterior» se comparaba con el día de antes. Ahora cada cifra va con su nombre y su fecha verdaderos.",
      ],
      en: [
        "We fixed two names in the Advisor's comparisons: when comparing months by name, the answer named the month before the one the figure belonged to, and \"last Sunday\" was compared against the day before. Now every figure carries its true name and date.",
      ],
    },
  },
  {
    version: "1.3.910",
    date: "2026-12-17",
    level: "menor",
    topic: "asesor",
    title: { es: "El Asesor compara dos momentos", en: "The Advisor compares two moments" },
    points: {
      es: [
        "Ahora puedes pedirle al Asesor una comparación: «¿cuánto gasté en octubre contra septiembre?», «sábado contra domingo» o «ayer contra hoy en comida». Te contesta con las dos cifras y su diferencia.",
      ],
      en: [
        "You can now ask the Advisor for a comparison: \"how much did I spend in October versus September?\", \"Saturday versus Sunday\" or \"yesterday versus today on food\". It answers with both figures and their difference.",
      ],
    },
  },
  {
    version: "1.3.909",
    date: "2026-12-17",
    level: "menor",
    topic: "asesor",
    title: { es: "El Asesor contesta cuánto fue y cuánto tienes", en: "The Advisor answers how much it was and how much you have" },
    points: {
      es: [
        "Ahora puedes preguntarle al Asesor cosas como «¿de cuánto fue el sueldo?» o «¿cuánto tengo ahorita?»: te contesta con la cifra de tu libro y su día, o con lo que tienes guardado y dónde está.",
      ],
      en: [
        "You can now ask the Advisor things like \"how much was the paycheck?\" or \"how much do I have right now?\": it answers with the figure from your book and its day, or with what you have saved and where it sits.",
      ],
    },
  },
  {
    version: "1.3.908",
    date: "2026-12-17",
    level: "menor",
    topic: "escanear",
    title: { es: "Escanear vuelve a abrir la cámara y la galería", en: "Scan opens the camera and the gallery again" },
    points: {
      es: [
        "Al tocar Cámara o Imágenes dentro de Escanear, el selector se cerraba sin abrir nada. Ya está corregido: la cámara y la galería abren como deben, y tu foto entra al escaneo.",
      ],
      en: [
        "Tapping Camera or Images inside Scan closed the sheet without opening anything. That is fixed: the camera and the gallery now open as they should, and your photo goes into the scan.",
      ],
    },
  },
  {
    version: "1.3.907",
    date: "2026-12-17",
    level: "menor",
    topic: "asesor",
    title: { es: "El Asesor sigue tu pregunta, también en corto", en: "The Advisor follows your question, even the short ones" },
    points: {
      es: [
        "Si preguntas algo y luego sigues en corto («¿y en comida?», «¿cuántos fueron?», «¿y ayer?», «quitando la renta»), el Asesor ahora lee ese pedazo contra lo que acabas de preguntar y te contesta sobre lo mismo.",
      ],
      en: [
        "If you ask something and then follow up short («and in food?», «how many were there?», «and yesterday?», «without the rent»), the Advisor now reads that piece against what you just asked and answers about the same thing.",
      ],
    },
  },
  {
    version: "1.3.906",
    date: "2026-12-17",
    level: "menor",
    topic: "asesor",
    title: { es: "La exportación, con su fecha firme", en: "The export, with its date held firm" },
    points: {
      es: [
        "El total de deudas de la exportación ya no cambia con el calendario: se calcula con la fecha de tu libro, como en el resto de la app.",
      ],
      en: [
        "The export's total debt no longer shifts with the calendar: it is figured with your book's date, like everywhere else in the app.",
      ],
    },
  },
  {
    version: "1.3.905",
    date: "2026-12-17",
    level: "menor",
    topic: "asesor",
    title: { es: "Una palabra ya no detiene al Asesor", en: "One word no longer stops the Advisor" },
    points: {
      es: [
        "Preguntar por un constructor o una ferretería podía dejar al Asesor sin responder; ya quedó corregido y esas preguntas se atienden como cualquier otra.",
      ],
      en: [
        "Asking about a builder or a hardware store could leave the Advisor without an answer; that is fixed, and those questions are handled like any other.",
      ],
    },
  },
  {
    version: "1.3.904",
    date: "2026-12-17",
    level: "grande",
    topic: "asesor",
    title: { es: "El Asesor entiende muchas más de tus preguntas", en: "The Advisor understands many more of your questions" },
    points: {
      es: [
        "Ahora responde preguntas que antes dejaba sin respuesta: cuánto llevas en un trimestre o en lo que va del año, cuánto fue de algo un día concreto («¿cuánto gasté en el mercado el domingo?»), y los seguimientos de una respuesta («¿y en comida?», «¿cuáles son?») sin perder el hilo.",
        "También te dice si ya pagaste algo, cuánto te falta para llegar a una cantidad y cómo va tu mes comparado con el anterior, siempre con las cifras de tu propio libro.",
      ],
      en: [
        "It now answers questions it used to leave unanswered: how much you have in a quarter or so far this year, how much something was on a given day (\"how much did I spend at the market on Sunday?\"), and follow-ups to an answer (\"and on food?\", \"which ones?\") without losing the thread.",
        "It can also tell you whether you already paid something, how much you still need to reach an amount, and how your month is doing compared with the previous one, always with the figures from your own book.",
      ],
    },
  },
  {
    version: "1.3.903",
    date: "2026-12-17",
    level: "menor",
    topic: "asesor",
    title: { es: "El Asesor tampoco anota tus preguntas con signo, ni dos veces sus propias cifras", en: "The Advisor no longer writes down your punctuated questions either, nor its own figures twice" },
    points: {
      es: [
        "La mejora de la 1.3.901 cubre ahora también las preguntas que traen su signo: «¿La señora me canceló ya los 2,100 que le presté?» o «¿cuánto gasté en total en transporte en julio?» se contestan como preguntas, sin guardar un préstamo ni un gasto nuevo.",
        "Y cuando le citas al Asesor una cifra suya para pedirle la cuenta («dijiste que gasté 3,090 en combustible, ¿cuáles sumaste?»), esa cifra ya no se vuelve a anotar: estaba contada una vez y sigue contada una vez.",
        "Pedirle que anote algo sigue funcionando igual, también en forma de pregunta amable: «¿me guardás los 1,100 que me pagó mi primo?» se anota como siempre.",
      ],
      en: [
        "The 1.3.901 improvement now also covers questions that carry their question mark: \"Has the lady already paid me back the 2,100 I lent her?\" or \"how much did I spend in total on transport in July?\" are answered as questions, without saving a new loan or expense.",
        "And when you quote one of the Advisor's own figures back to ask how it was added up (\"you said I spent 3,090 on fuel, which entries did you add?\"), that figure is no longer written down again: it was counted once and stays counted once.",
        "Asking it to write something down still works as always, including in the polite question form: \"could you save the 1,100 my cousin paid me?\" is posted as before.",
      ],
    },
  },
  {
    version: "1.3.902",
    date: "2026-12-17",
    level: "grande",
    topic: "nombre",
    title: { es: "El Asesor te saluda por tu nombre", en: "The Advisor greets you by name" },
    points: {
      es: [
        "Si pusiste tu nombre en tu cuenta, el primer saludo de cada conversación con el Asesor te lo devuelve tejido en el saludo, con energía: «¡Buenos días, Ana! ¿En qué te ayudo?». La primera despedida también lleva tu nombre. Después, la conversación sigue sin repetirlo: tu nombre se usa donde una persona lo diría, no a cada respuesta.",
        "El saludo al abrir Preguntar también lleva tu nombre con esa misma energía, y las formas de saludar, despedirse y responder del Asesor son más variadas, para que no suene repetido.",
      ],
      en: [
        "If you put your name on your account, the first greeting of each conversation with the Advisor gives it back woven into the greeting, with energy: \"Good morning, Ana! How can I help?\". The first farewell carries your name too. After that, the conversation goes on without repeating it: your name is used where a person would say it, not in every answer.",
        "The greeting when you open Ask also carries your name with that same energy, and the Advisor's ways of greeting, saying goodbye and replying are more varied, so it doesn't sound repetitive.",
      ],
    },
  },
  {
    version: "1.3.901",
    date: "2026-12-17",
    level: "menor",
    topic: "asesor",
    title: { es: "El Asesor ya no anota tus preguntas como si fueran hechos", en: "The Advisor no longer writes your questions down as if they were facts" },
    points: {
      es: [
        "Cuando le preguntas algo, el Asesor te contesta la pregunta en vez de anotarla: «¿cuánto gasté este mes?», «¿llego a juntar los 15,000 para diciembre?» o «si ahorro 500 a la semana, ¿cuándo llego a 40,000?» ya no se guardan como un gasto, un ingreso o un préstamo.",
        "Lo que sí le dices como hecho se sigue anotando igual, aunque venga junto a una pregunta: «gasté 200 en el mercado, ¿cuánto llevo este mes?» anota los 200 y te contesta lo demás.",
      ],
      en: [
        "When you ask it something, the Advisor answers the question instead of writing it down: \"how much did I spend this month?\", \"will I reach 15,000 by December?\" or \"if I save 500 a week, when do I get to 40,000?\" are no longer saved as an expense, an income or a loan.",
        "What you do state as a fact is still written down as before, even next to a question: \"I spent 200 at the market, how much am I at this month?\" posts the 200 and answers the rest.",
      ],
    },
  },
  {
    version: "1.3.900",
    date: "2026-12-16",
    level: "menor",
    topic: "asesor",
    title: { es: "El Asesor entiende más formas de anotar", en: "The Advisor understands more ways to write things down" },
    points: {
      es: [
        "Ahora puedes pedirle que anote en más formas: «anote un gasto de 800», «registre un pago», «¿me anotas 52 de la óptica?» o «can you log 40 for gas». Si tu frase trae el monto y de qué fue, lo asienta; si falta un dato, te lo pregunta.",
        "Poner plata en una tarjeta («ponelos en la Visa: los 156») cuenta como pago de esa tarjeta.",
      ],
      en: [
        "You can now ask it to write something down in more ways: \"note an expense of 800\", \"record a payment\", \"¿me anotas 52 de la óptica?\" or \"can you log 40 for gas\". If your phrase carries the amount and what it was for, it posts it; if something is missing, it asks you.",
        "Putting money on a card (\"ponelos en la Visa: los 156\") counts as a payment to that card.",
      ],
    },
  },
  {
    version: "1.3.899",
    date: "2026-12-16",
    level: "grande",
    title: { es: "Tus documentos legales, en tu idioma", en: "Your legal documents, in your language" },
    points: {
      es: [
        "La Política de privacidad, los Términos y la página de borrar tu cuenta se leen completos en el idioma de tu app: si usas Faro en español, todo sale en español; si lo usas en inglés, todo en inglés. Antes, cada página mezclaba los dos idiomas, uno tras otro.",
        "Las tres páginas tienen la forma del resto de Faro: su título con la marca, sus datos en orden y, al pie, el paso a los otros documentos. En Ajustes, los enlaces de Cuenta son ahora tres filas con su icono, como las demás de la lista.",
      ],
      en: [
        "The Privacy Policy, the Terms and the delete-your-account page now read in full in your app's language: if you use Faro in Spanish, everything is in Spanish; if you use it in English, everything is in English. Before, each page mixed the two languages, one after the other.",
        "The three pages now have the shape of the rest of Faro: their title with the brand, their details in order and, at the foot, the way to the other documents. In Settings, the Account links are now three rows with their icon, like the rest of the list.",
      ],
    },
  },
  {
    version: "1.3.898",
    date: "2026-12-16",
    level: "menor",
    title: { es: "Estas notas, en palabras claras", en: "These notes, in plain words" },
    points: {
      es: [
        "Las notas de Novedades se escriben en lenguaje llano, para quien usa Faro por primera vez: qué cambió y para qué te sirve, sin palabras internas de nuestro trabajo.",
      ],
      en: [
        "What's New notes are written in plain language, for someone using Faro for the first time: what changed and what it does for you, with no insider words from our work.",
      ],
    },
  },
  {
    version: "1.3.897",
    date: "2026-12-16",
    level: "grande",
    title: { es: "Ajustes más claros, sin textos repetidos", en: "Clearer Settings, with nothing repeated" },
    points: {
      es: [
        "Varias tarjetas de Ajustes decían dos veces lo mismo, en el título y en el texto. Esos textos repetidos salieron: cada cosa se lee una sola vez, y las tarjetas sin nada que mostrar lo dicen con una nota breve en vez de un párrafo suelto.",
        "Las fechas de Copias de seguridad se leen en un renglón, y una tarjeta sin copia dice «Sin copia». La Tasa manual tiene su nombre y su botón Guardar junto al campo, el tema CYBERPUNK se lee completo en su baldosa, y Perfil solo promete lo que muestra: sin cuenta, su subtítulo dice «Tu registro».",
      ],
      en: [
        "Several Settings cards said the same thing twice, in the title and in the text. Those repeated texts are gone: everything reads once, and a card with nothing to show says so in a short note instead of a loose paragraph.",
        "Backup dates read on one line, and a card with no copy says “No copy yet”. The Manual rate has its name and its Save button next to the field, the CYBERPUNK theme reads in full on its tile, and Profile only promises what it shows: with no account, its subtitle says “Your record”.",
      ],
    },
  },
  {
    version: "1.3.896",
    date: "2026-12-16",
    level: "grande",
    topic: "nombre",
    title: { es: "Tus nombres tienen su tarjeta: Perfil", en: "Your names have their own card: Profile" },
    points: {
      es: [
        "En Ajustes → Tus datos abre Perfil, la primera tarjeta: ahí cambias cómo te nombra Faro y cómo se llama tu Asesor, junto a tu registro. Ya no viven al fondo de Cuenta.",
        "Tus datos quedó en orden nuevo: Perfil, Cuenta, El libro compartido y Copias de seguridad. Y Datos de ejemplo se mudó a la primera categoría, con la app: el ejemplo no es un dato tuyo.",
      ],
      en: [
        "In Settings → Your data, Profile opens the section, the first card: there you change how Faro names you and what your Advisor is called, next to your record. They no longer live at the bottom of Account.",
        "Your data has a new order: Profile, Account, The shared book and Backups. And Sample data moved to the first section, with the app: the sample is not your data.",
      ],
    },
  },
  {
    version: "1.3.895",
    date: "2026-12-15",
    level: "menor",
    topic: "asesor",
    title: { es: "Dónde no hay puerta, se dice", en: "Where there is no door, it says so" },
    points: {
      es: [
        "Si preguntas dónde reiniciar tu libro, el Asesor ya no te cambia la pregunta: el libro no tiene botón de reinicio, y te nombra su puerta verdadera, Eliminar cuenta en Ajustes → Cuenta, con la descarga de tu libro antes de confirmar.",
        "La Papelera también dice su casa: vive en Ajustes, en su propio pliegue, y desde ahí restauras o purgas lo borrado.",
      ],
      en: [
        "If you ask where to reset your book, the Advisor no longer swaps your question: the book has no reset button, and it names its true door, Delete account in Settings → Account, with your book's download before you confirm.",
        "The Trash also says where it lives: in Settings, in its own fold, and from there you restore or purge what you deleted.",
      ],
    },
  },
  {
    version: "1.3.893",
    date: "2026-12-15",
    level: "menor",
    topic: "asesor",
    title: { es: "El oído distingue el dinero de otros", en: "The ear tells other people's money apart" },
    points: {
      es: [
        "Lo que movió otra persona ya no se agenda como tuyo, y una venta dicha con «salió» se oye como lo que es: una venta.",
      ],
      en: [
        "What someone else moved is no longer scheduled as yours, and a sale told with “it went out” is heard as what it is: a sale.",
      ],
    },
  },
  {
    version: "1.3.892",
    date: "2026-12-14",
    level: "menor",
    topic: "novedades",
    title: { es: "Novedades sin repetir", en: "What's new, without repeating" },
    points: {
      es: [
        "La tarjeta de novedades ya no repite su título como punto: cuando hay un solo cambio menor, el punto dice el cambio de verdad.",
      ],
      en: [
        "The what's-new card no longer repeats its title as its point: when there is a single smaller change, the point now says the actual change.",
      ],
    },
  },
  {
    version: "1.3.891",
    date: "2026-12-14",
    level: "menor",
    topic: "asesor",
    title: { es: "La app corre más ligera", en: "The app runs lighter" },
    points: {
      es: [
        "Entrar al Asesor y recibir sus respuestas ya no se congela: el deslizamiento de la barra y los vigilantes de la ciudad dejaron de pelear cada cuadro con la pantalla que se está armando. Las animaciones quedan como estaban.",
      ],
      en: [
        "Entering the Advisor and getting its answers no longer freezes: the bar's glide and the city's watchers stopped fighting every frame against the screen being built. The animations stay as they were.",
      ],
    },
  },
  {
    version: "1.3.890",
    date: "2026-12-13",
    level: "menor",
    topic: "captura-mesa",
    title: { es: "La cabecera, a la altura de la tinta", en: "The header, at the ink's height" },
    points: {
      es: [
        "En las hojas de anotar, la placa y la equis de la cabecera se alinean ahora con la tinta del título. Era un desnivel de un par de píxeles: ya no está.",
      ],
      en: [
        "On the entry sheets, the header's badge and close button now line up with the title's ink. It was a two-pixel step: it is gone.",
      ],
    },
  },
  {
    version: "1.3.889",
    date: "2026-12-13",
    level: "menor",
    topic: "queda",
    title: { es: "Vencimientos, con su nombre", en: "Coming due, by its name" },
    points: {
      es: [
        "El desglose de Queda llama ahora Vencimientos a los pagos que faltan por salir este mes. Lo Comprometido sigue siendo lo del lente de Pagos: dos cuentas distintas, dos nombres distintos.",
      ],
      en: [
        "The Left breakdown now calls the payments still to go out this month Coming due. Committed stays with the Payments lens: two different accounts, two different names.",
      ],
    },
  },
  {
    version: "1.3.888",
    date: "2026-12-13",
    level: "menor",
    topic: "lista-espera",
    title: { es: "El deseo, sin tropiezos", en: "The wish, without stumbles" },
    points: {
      es: [
        "Anotar un deseo ya no tropieza: la hoja se ve entera antes de que suba el teclado, y la moneda se elige en la misma hoja, sin salir del menú.",
        "El anillo que marca el botón elegido de Central lleva ahora el color de ese botón mezclado con blanco.",
        "Si preguntas por la nota de una línea que no tiene nota este mes, el Asesor lo declara en esa línea en vez de servirte la lista entera.",
        "El dinero suelto sin tocar el fondo y lo pagado de luz, también preguntado en inglés, encuentran su respuesta.",
      ],
      en: [
        "Noting a wish no longer stumbles: the sheet is fully visible before the keyboard comes up, and the currency is chosen on the same sheet, without leaving the menu.",
        "The ring marking Central's chosen button now carries that button's own colour mixed with white.",
        "If you ask for the note on a line that has no note this month, the Advisor says so on that line instead of serving the whole list.",
        "Loose money without touching the emergency fund, and what you have paid for electricity, also asked in English, find their answer.",
      ],
    },
  },
  {
    version: "1.3.885",
    date: "2026-12-11",
    level: "menor",
    title: { es: "La persona ausente, entera", en: "The absent person, whole" },
    points: {
      es: ["Las formas que faltaban de la persona que no está en el libro se declaran: si su préstamo sigue vivo y qué pago viene sin contar el suyo."],
      en: ["The missing forms about the person who isn't in the book are declared: whether their loan is still alive and what payment comes without counting theirs."],
    },
  },
  {
    version: "1.3.884",
    date: "2026-12-11",
    level: "menor",
    title: { es: "Los restos de la cadena", en: "The chain's remainders" },
    points: {
      es: ["La continuación «¿y el mes pasado?» contesta tras su pregunta madre, con las cifras de ese mes."],
      en: ["The 'and last month?' continuation answers after its mother question, with that month's figures."],
    },
  },
  {
    version: "1.3.883",
    date: "2026-12-11",
    level: "menor",
    title: { es: "El centro se lee, entero", en: "The center gets read, whole" },
    points: {
      es: ["Las notas, la autoría y lo que se repite se leen de tu libro; las deudas finas y la opinión llegan a todos sus territorios."],
      en: ["Notes, authorship and what repeats are read from your book; fine debts and opinion reach all their territories."],
    },
  },
  {
    version: "1.3.881",
    date: "2026-12-11",
    level: "menor",
    title: { es: "Lo que el libro sí sabe", en: "What the book does know" },
    points: {
      es: ["La tasa estimada se dice estimada, y lo que salió, quién no está y de qué pegue entró más ya contestan"],
      en: ["An estimated rate is called an estimate, and outflows, who is not in the book and the biggest job now answer"],
    },
  },
  {
    version: "1.3.880",
    date: "2026-12-11",
    level: "menor",
    title: { es: "Una sola Queda, el resto", en: "One leftover, the rest" },
    points: {
      es: ["La resta del mes ya no se llama Queda en ninguna pieza: cada cifra lleva su nombre verdadero, y «lo libre» y «balance» también contestan."],
      en: ["The month subtraction is no longer called leftover anywhere: every figure carries its true name, and bare free and balance answer too."],
    },
  },
  {
    version: "1.3.879",
    date: "2026-12-11",
    level: "menor",
    title: { es: "La Bitácora viva", en: "The living Logbook" },
    points: {
      es: ["La Bitácora se puede actualizar: los meses cerrados se recomponen con tu libro de hoy, y un botón aparece solo cuando hay algo nuevo que contar."],
      en: ["The Logbook can refresh: closed months are recomposed with today's book, and a button appears only when there is something new to count."],
    },
  },
  {
    version: "1.3.878",
    date: "2026-12-11",
    level: "menor",
    title: { es: "Dime lo que tengo", en: "Tell me what I have" },
    points: {
      es: ["«Dime lo que tengo» se contesta con tus cifras: la Queda, lo guardado y la deuda. Y las preguntas sugeridas en filas de una línea, nunca en burbujas verticales."],
      en: ["Tell me what I have is answered with your figures: the leftover, savings and debt. And suggested questions in one-line rows, never vertical bubbles."],
    },
  },
  {
    version: "1.3.877",
    date: "2026-12-11",
    level: "menor",
    title: { es: "Las cadenas viejas", en: "The old chains" },
    points: {
      es: ["«¿Y el mes pasado?», «¿por qué tanto?» y «¿y en noviembre?» se sirven enteras. Y dónde ves tus deudas, con la cifra."],
      en: ["And last month, why so much, and in November served whole. And where your debts live, with the figure."],
    },
  },
  {
    version: "1.3.876",
    date: "2026-12-11",
    level: "menor",
    title: { es: "El inglés también", en: "English too" },
    points: {
      es: ["Las cinco condiciones curadas en español, curadas también en inglés. Una sola verdad en los dos idiomas."],
      en: ["The five conditions cured in Spanish, cured in English too. One truth in both languages."],
    },
  },
  {
    version: "1.3.875",
    date: "2026-12-11",
    level: "menor",
    title: { es: "Dónde vive tu ahorro", en: "Where your savings live" },
    points: {
      es: ["La pregunta del fondo en su forma corta, y el Manual del Asesor con sus territorios nuevos."],
      en: ["The fund question in its short form, and the Advisor Manual with its new territories."],
    },
  },
  {
    version: "1.3.874",
    date: "2026-12-11",
    level: "menor",
    title: { es: "La página exacta", en: "The exact page" },
    points: {
      es: ["Cada tarjeta curada enlaza a la página oficial exacta que se leyó, no a la portada. Y un resto en inglés de la cuota de Bogotá fuera."],
      en: ["Every cured card links to the exact official page that was read, not the homepage. And an English leftover of the Bogotá fee out."],
    },
  },
  {
    version: "1.3.873",
    date: "2026-12-11",
    level: "menor",
    title: { es: "La línea roja", en: "The red line" },
    points: {
      es: ["Cada ayuda y cada icono en el centro de la tinta de su texto, medido con la vara en todos los temas. Las bolsas de Ahorros con su relleno y su cabeza en un solo centro."],
      en: ["Every help mark and icon on the center of its text ink, measured with the ruler in every theme. Savings pockets filled, heads on one center."],
    },
  },
  {
    version: "1.3.872",
    date: "2026-12-11",
    level: "menor",
    title: { es: "La resta por su nombre", en: "The subtraction by its name" },
    points: {
      es: ["La lectura del Asesor ya no llama Queda a la resta del mes: una sola Queda, la de Central, y la resta con su nombre."],
      en: ["The Advisor reading no longer calls the month subtraction the leftover: one leftover, Central's, and the subtraction by its name."],
    },
  },
  {
    version: "1.3.871",
    date: "2026-12-11",
    level: "menor",
    title: { es: "Tarjetas leídas en vivo", en: "Cards read live" },
    points: {
      es: ["El catálogo bajo la regla nueva: cada cifra visible leída en la página oficial del banco con su fecha. Cinco cuotas corregidas, Truist Future entra, Banpro Clásica sale y Bogotá sin cifra hasta su tarifario."],
      en: ["The catalog under the new rule: every visible figure read on the bank's official page with its date. Five fees corrected, Truist Future in, Banpro Clásica out, Bogotá without a figure until its tariff."],
    },
  },
  {
    version: "1.3.870",
    date: "2026-12-11",
    level: "menor",
    title: { es: "La Queda reparte el día", en: "The leftover spreads the day" },
    points: {
      es: ["Cuánto puedes gastar hoy reparte ahora tu Queda, no la resta; el total llama a la resta por su nombre; y queda, lo que queda y estoy bien este mes ya tienen respuesta."],
      en: ["How much you can spend today now spreads your leftover, not the subtraction; the total calls the subtraction by its name; and the bare forms answer too."],
    },
  },
  {
    version: "1.3.869",
    date: "2026-12-11",
    level: "menor",
    title: { es: "Una sola Queda, también aquí", en: "One leftover, here too" },
    points: {
      es: ["Cuánto me queda este mes contesta ahora la Queda de Central, con lo reservado y la resta del mes al lado, nunca otra cifra con el mismo nombre."],
      en: ["How much is left this month now answers Central's leftover, with the reserved amount and the month's subtraction beside it, never another figure with the same name."],
    },
  },
  {
    version: "1.3.868",
    date: "2026-12-11",
    level: "menor",
    title: { es: "El hilo de la opinión", en: "The opinion's thread" },
    points: {
      es: ["Por qué esa deuda y no la otra, hazlo con cien menos, qué hago primero: el hilo tras una opinión se contesta con tu libro y la regla dicha. Y el Manual ya dice que el Asesor opina, con su aviso."],
      en: ["Why that debt and not the other, do it with a hundred less, what do I do first: the thread after an opinion is answered with your book and the rule said out loud. And the Manual now says the Advisor opines, with its warning."],
    },
  },
  {
    version: "1.3.867",
    date: "2026-12-11",
    level: "menor",
    title: { es: "La opinión en todos los estados", en: "The opinion in every state" },
    points: {
      es: ["La cacería de estados curada: la meta al revés con su ritmo mensual, cuánto tendrías que ganar, el cheque y la quincena, la Queda esta semana y en córdobas, el libro viejo declarado, ninguna promesa de recordatorio que no existe, lo intocable respetado, Navidad apartada desde hoy, y en un libro vacío ninguna invención."],
      en: ["The states hunt cured: the goal backwards with its monthly pace, how much you'd need to earn, payday and the fortnight, the leftover this week and in córdobas, the stale book declared, no reminder promised that doesn't exist, the untouchable respected, Christmas set aside from today, and in an empty book, no invention."],
    },
  },
  {
    version: "1.3.866",
    date: "2026-12-11",
    level: "menor",
    title: { es: "Ningún silencio de la cacería", en: "No silence left from the hunt" },
    points: {
      es: ["Las últimas formas que la cacería dejó calladas ya contestan: el teléfono o la deuda, cuánto le puedes mandar a tu mamá, y la continuación suelta se aclara con tus cifras en la mano en vez de adivinarse."],
      en: ["The last forms the hunt left silent now answer: the phone or the debt, how much you can send your mom, and a loose follow-up gets clarified with your figures in hand instead of guessed."],
    },
  },
  {
    version: "1.3.865",
    date: "2026-12-11",
    level: "menor",
    title: { es: "Como la gente pregunta de verdad", en: "How people really ask" },
    points: {
      es: ["El Asesor aprendió la calle: qué deuda atacas primero, pago la tarjeta o guardo, se rompió el carro de dónde lo saco, por qué no cuadra con el banco, si te cabe mandar o prestar, y también lo que se pregunta de madrugada, sin sermón y con tus cifras al lado."],
      en: ["The Advisor learned the street: which debt to attack first, pay the card or save, the car broke where does it come from, why it doesn't match the bank, whether sending or lending fits, and the 2 a.m. questions too, no sermon, your figures beside it."],
    },
  },
  {
    version: "1.3.864",
    date: "2026-12-11",
    level: "grande",
    title: { es: "El Asesor opina, una sola Queda", en: "The Advisor Has a View, One Leftover" },
    points: {
      es: ["Pregúntale qué deuda pagar primero, si cabe una compra o si algo es mucho: opina con tus datos, dice su regla y avisa que puede equivocarse. Y la Queda es la misma en toda la app.", "«Puedes» lo dicen tus datos; «debes» lo decides tú. «Mucho» se mide contra tu propio libro, nunca contra otra gente."],
      en: ["Ask which debt to pay first, whether a purchase fits or whether something is a lot: it answers with your data, states its rule and warns it can make mistakes. And the leftover is the same across the app.", "\"You can\" comes from your data; \"you should\" is yours to decide. \"A lot\" measures against your own book, never other people."],
    },
  },
  {
    version: "1.3.862",
    date: "2026-12-11",
    level: "menor",
    title: { es: "Central limpia, tu tarjeta exacta", en: "A Clean Center, Your Exact Card" },
    points: {
      es: ["La proyección de ahorros vive en Libros; la ciudad descansa fuera de Central; quien llega comienza en Ritmo, con aviso; Reflect, Spring y Amp entran al selector, y el Expediente puede salir sin nombres."],
      en: ["The savings projection lives in Books; the city rests outside the Center; newcomers start in Rhythm, told so; Reflect, Spring and Amp join the selector, and the Dossier can leave with no names."],
    },
  },
  {
    version: "1.3.861",
    date: "2026-12-11",
    level: "menor",
    title: { es: "La pregunta que hiciste", en: "The Question You Asked" },
    points: {
      es: ["El fin de semana que viene se mide por tus fines de semana, la cuota que el libro no guarda se declara, y «¿y el mes pasado?» sigue tu pregunta."],
      en: ["Next weekend is measured by your weekends, the installment the book doesn't hold is declared, and \"and last month?\" follows your question."],
    },
  },
  {
    version: "1.3.860",
    date: "2026-12-11",
    level: "menor",
    title: { es: "La forma final de la ventana", en: "The Window's Final Form" },
    points: {
      es: ["La tarjeta de «Puedes gastar hoy» en su forma cerrada, con sus tamaños y su ayuda en una fila."],
      en: ["The what-you-can-spend-today card in its closed form, sizes and help in one row."],
    },
  },
  {
    version: "1.3.859",
    date: "2026-12-10",
    level: "menor",
    title: { es: "Una sola verdad", en: "One Single Truth" },
    points: {
      es: ["«Puedes gastar hoy» es tu QUEDA entre los días que quedan, en la tarjeta, en el Asesor y en la foto. Nada se resta dos veces."],
      en: ["What you can spend today is your LEFT over the days remaining, on the card, in the Advisor and in the snapshot. Nothing is subtracted twice."],
    },
  },
  {
    version: "1.3.858",
    date: "2026-12-10",
    level: "menor",
    title: { es: "Nadie hereda la historia", en: "No One Inherits the History" },
    points: {
      es: ["Quien llega nuevo a Faro no recibe las novedades de antes de llegar: solo lo que salga mientras la usa."],
      en: ["Whoever arrives new to Faro does not receive the news from before they arrived: only what comes out while they use it."],
    },
  },
  {
    version: "1.3.857",
    date: "2026-12-10",
    level: "menor",
    title: { es: "La coma no lleva mayúscula", en: "The Comma Keeps Its Case" },
    points: {
      es: ["El resumen de cambios menores ya respeta la gramática: donde hay coma y no punto, lo que sigue va en minúscula, salvo los nombres propios."],
      en: ["The smaller-changes summary now keeps its grammar: after a comma, what follows reads as one sentence."],
    },
  },
  {
    version: "1.3.856",
    date: "2026-12-10",
    level: "menor",
    title: { es: "El signo junto a los meses", en: "The Mark Beside the Months" },
    points: {
      es: ["Junto a «Los meses del año» vive un signo chico que explica las cifras de la vitrina: el oro es lo que quedó, y debajo la categoría que más se llevó."],
      en: ["Beside the months of the year lives a small mark that explains the display figures: the gold is what was left, and below it the category that took the most."],
    },
  },
  {
    version: "1.3.855",
    date: "2026-12-10",
    level: "menor",
    title: { es: "De más de cien", en: "Over a Hundred" },
    points: {
      es: ["«Exporta mis gastos de más de 100» ya corta de verdad: la tarjeta y el archivo llevan solo eso, y los totales son los del corte."],
      en: ["Export my spending over 100 now truly cuts: the card and the file carry only that, and the totals are the cut's own."],
    },
  },
  {
    version: "1.3.854",
    date: "2026-12-10",
    level: "menor",
    title: { es: "Exporta eso, ¿qué?", en: "Export That, What?" },
    points: {
      es: ["Si dices «exporta eso» o «descarga» a secas, el Asesor ya pregunta qué te prepara, con botones: todo lo anotado, tus gastos, tus ingresos o tus deudas."],
      en: ["If you say export that or just download, the Advisor now asks what to prepare, with buttons: everything recorded, your spending, your income or your debts."],
    },
  },
  {
    version: "1.3.853",
    date: "2026-12-10",
    level: "menor",
    title: { es: "La tarjeta te sigue", en: "The Card Follows You" },
    points: {
      es: ["Con un Expediente en pantalla, «mejor el mes pasado», «solo los gastos» y «sin las deudas» ajustan esa misma tarjeta. Una cifra sigue siendo del Asesor."],
      en: ["With a Dossier on screen, better last month, only spending and without the debts adjust that same card. A figure still belongs to the Advisor."],
    },
  },
  {
    version: "1.3.852",
    date: "2026-12-10",
    level: "menor",
    title: { es: "El sello dice lo que trae", en: "The Seal Says What It Carries" },
    points: {
      es: ["Fuera del modo Completo, el Expediente ya dice que la hoja de deudas del archivo es de ese modo: la tarjeta muestra el total y el archivo no promete una hoja que no lleva."],
      en: ["Outside Complete mode, the Dossier now says the file's debt sheet belongs to that mode: the card shows the total and the file promises no sheet it does not carry."],
    },
  },
  {
    version: "1.3.851",
    date: "2026-12-10",
    level: "menor",
    title: { es: "Más ligera al escribir", en: "Lighter While You Type" },
    points: {
      es: ["El panel de avisos ya no se reconstruye con cada tecla: se recalcula cuando tu libro cambia, y su vigilancia despierta por eventos en vez de pulsar cada segundo."],
      en: ["The notices panel no longer rebuilds with every keystroke: it recalculates when your book changes, and its watch wakes on events instead of pulsing every second."],
    },
  },
  {
    version: "1.3.850",
    date: "2026-12-10",
    level: "menor",
    title: { es: "Los rangos y las listas", en: "Ranges and Lists" },
    points: {
      es: ["El Asesor ya lista tus préstamos y tus vencimientos en orden, mide la ventana que digas, desde el 5 o entre dos días, en vez del mes entero, dice la diferencia y las veces entre dos cosas, cuánto falta para saldar, si estás apartando menos y en cuántos lugares vive tu dinero."],
      en: ["The Advisor now lists your loans and due dates in order, measures the window you name, from the 5th or between two days, instead of the whole month, says the difference and the times between two things, what paying off takes, whether you are saving less and in how many places your money lives."],
    },
  },
  {
    version: "1.3.849",
    date: "2026-12-10",
    level: "menor",
    title: { es: "Como la gente pregunta", en: "How People Ask" },
    points: {
      es: ["El Asesor ya oye la palabra suelta y el dictado roto: «¿deudas?», «¿resumen?», «cuantomequeda», «¿cuánto me que da?», «how much gasté», «como boy», tu balance y tu neto, el ranking de tus gastos, tu ritmo por día y dónde se te fue la plata."],
      en: ["The Advisor now hears the bare word and the broken dictation: debts, summary, run-together and split words, Spanglish, your balance and your net, the ranking of your spending, your daily pace and where the money went."],
    },
  },
  {
    version: "1.3.848",
    date: "2026-12-10",
    level: "menor",
    title: { es: "El libro sobre sí mismo", en: "The Book on Itself" },
    points: {
      es: ["El Asesor ya contesta por qué debes tanto, con la suma a la vista, si la queda incluye lo que te deben, cuántas anotaciones y meses tienes, tu día y tu semana más caros, dónde está cada dólar y qué sabe de una persona. Lo que tu libro no sabe, tu casa o tu trabajo, lo declara: nunca lo inventa."],
      en: ["The Advisor now answers why you owe so much, with the sum in view, whether the leftover includes what you are owed, how many entries and months you have, your most expensive day and week, where every dollar is and what it knows of a person. What your book does not know, your home or your job, it declares: it never invents it."],
    },
  },
  {
    version: "1.3.847",
    date: "2026-12-10",
    level: "menor",
    title: { es: "La composición y la deriva", en: "Composition and Drift" },
    points: {
      es: ["El Asesor ya contesta qué parte de tu gasto es la casa o el súper, suma dos cosas, dice si una es el doble de otra y cuánto de lo tuyo tiene alguien, cada porcentaje con su base. Y la deriva: si entra más de lo que sale, si tu deuda subió, si vas arriba de tu promedio y qué bajó de precio, con el mes en curso declarado."],
      en: ["The Advisor now answers what share of your spending the house or groceries are, adds two things, says whether one is double the other and how much of yours someone holds, every percentage with its base. And the drift: whether more comes in than goes out, whether your debt rose, whether you are above your average and what got cheaper, with the running month declared."],
    },
  },
  {
    version: "1.3.846",
    date: "2026-12-10",
    level: "grande",
    topic: "imp-tarjeta-verificada",
    title: { es: "Tu tarjeta exacta", en: "Your Exact Card" },
    points: {
      es: [
        "Al añadir o editar una tarjeta ya puedes elegir la tuya de un catálogo de 95 tarjetas de EE. UU., Europa y Latinoamérica, cada una releída en la página oficial de su banco: su cuota tal como es, anual, mensual o en UF, el enlace oficial y su fecha de verificación.",
        "Las tasas editables se llenan solo con lo incondicional. El 5% rotativo con su tope, la categoría a elegir, el portal y los horarios quedan a la vista junto a la tarjeta, y no se calculan: contar un tope mal es peor que no contarlo. Elegir nunca pisa tasas que editaste a mano sin preguntarte.",
      ],
      en: [
        "When you add or edit a card you can now choose yours from a catalog of 95 cards from the U.S., Europe and Latin America, each re-read on its bank's official page: its fee as it is, annual, monthly or in UF, the official link and its verification date.",
        "The editable rates fill only with the unconditional part. The capped rotating 5%, the chosen category, the portal and the hours stay in view beside the card, not calculated: counting a cap wrong is worse than not counting it. Choosing never overwrites rates you edited by hand without asking.",
      ],
    },
  },
  {
    version: "1.3.845",
    date: "2026-12-10",
    level: "menor",
    title: { es: "Los estados pasados", en: "Past States" },
    points: {
      es: ["El Asesor ya contesta cuánto debías ayer o el 1 de diciembre, cuánto te quedaba ese día, con cuánto cerraste un mes, cuándo te pagaron el salario o entró un dinero, y qué día te pagan. La deuda pasada se lee de tus préstamos y dice en claro que el saldo viejo de una tarjeta no vive en el libro."],
      en: ["The Advisor now answers how much you owed yesterday or on December 1, how much you had left that day, how you closed a month, when your salary was paid or money came in, and what day you get paid. Past debt reads from your loans and says plainly that a card's old balance doesn't live in the book."],
    },
  },
  {
    version: "1.3.844",
    date: "2026-12-10",
    level: "menor",
    title: { es: "Lo que falta y lo vencido", en: "What's Left and What's Overdue" },
    points: {
      es: ["El Asesor ya contesta qué te queda por pagar este mes, cuáles son tus pagos pendientes, si tienes cobros o pagos vencidos y cuánto te toca cobrar, cada cuenta con su total y lo vencido nombrado vencido. También quiénes te deben, si alguien ya te pagó o está atrasado, y si ya te pagaron el salario."],
      en: ["The Advisor now answers what you have left to pay this month, what your pending payments are, whether you have overdue collections or payments, and how much you're due to collect, each count with its total and the overdue named overdue. Also who owes you, whether someone already paid you or is behind, and whether your salary already landed."],
    },
  },
  {
    version: "1.3.843",
    date: "2026-12-10",
    level: "menor",
    title: { es: "Tu promedio, completo", en: "Your Average, in Full" },
    points: {
      es: ["En «Su lugar en el año» la línea dice TU PROMEDIO con la palabra completa, porque ahí cabe; el símbolo se queda en las gráficas. Y en Tron, la caja de nota lleva su propio cristal oscuro: el horizonte ya no le cruza el texto."],
      en: ["In “Its Place in the Year” the line says YOUR AVERAGE in full, because it fits there; the symbol stays in the charts. And in Tron, the note box carries its own dark glass: the horizon no longer crosses its text."],
    },
  },
  {
    version: "1.3.842",
    date: "2026-12-10",
    level: "menor",
    title: { es: "El expediente, en su línea", en: "The Dossier, on Its Line" },
    points: {
      es: ["La tarjeta del expediente ya no repite en el título lo que su sello dice debajo, y el título va alineado con su icono."],
      en: ["The dossier card no longer repeats in its title what its seal says below, and the title sits aligned with its icon."],
    },
  },
  {
    version: "1.3.841",
    date: "2026-12-10",
    level: "menor",
    title: { es: "Las deudas finas", en: "The Fine Debts" },
    points: {
      es: ["El Asesor ya contesta a quiénes les prestaste, a quiénes les debes, cuál es tu deuda más pequeña, qué tasa tiene cada préstamo y cuánto interés llevas devengado, sin partir cada pago en interés y capital."],
      en: ["The Advisor now answers who you've lent to, who you owe, which debt is your smallest, what rate each loan carries, and how much interest has accrued, without splitting each payment into interest and principal."],
    },
  },
  {
    version: "1.3.840",
    date: "2026-12-10",
    level: "menor",
    title: { es: "Mi aviso, y el pin en su línea", en: "My Notice, and the Pin on Its Line" },
    points: {
      es: ["El aviso que escribes tú se llama ahora «Mi aviso», y la tarjeta de aviso fijado trae el pin redondo en la línea del título, con el texto a todo el ancho."],
      en: ["The notice you write yourself is now called “My notice” in Spanish too, and the pinned-notice card carries the round pin on the title line, with the text at full width."],
    },
  },
  {
    version: "1.3.839",
    date: "2026-12-10",
    level: "grande",
    topic: "asesor-expediente",
    title: {
      es: "El Asesor también entrega",
      en: "The Advisor Also Delivers",
    },
    points: {
      es: [
        "Pídele «exporta mis gastos del mes pasado a Excel» o «pásame todo mi libro» y te prepara el expediente en la misma conversación: cada territorio con su total, al centavo, y el sello de lo que lleva.",
        "Ver abre el expediente entero, territorio por territorio. Excel y PDF bajan el archivo con lo que pediste, y Copiar el encargo deja el texto para una IA aparte, con los totales de control y sin ningún nombre.",
        "El corte que el archivo no hace no se promete: se pregunta con botones. Y la primera vez que algo va a salir de tu teléfono, un aviso en claro te dice qué lleva.",
      ],
      en: [
        "Ask it “export my expenses from last month to Excel” or “give me my whole book” and it prepares the dossier in the same conversation: each territory with its total, to the cent, and the seal of what it carries.",
        "See opens the whole dossier, territory by territory. Excel and PDF download the file with what you asked, and Copy the brief leaves the text for a separate AI, with the control totals and no names at all.",
        "A cut the file does not make is never promised: it is asked with buttons. And the first time something is about to leave your phone, a plain notice tells you what it carries.",
      ],
    },
  },
  {
    version: "1.3.838",
    date: "2026-12-10",
    level: "grande",
    topic: "bitacora",
    title: {
      es: "La Bitácora, contada como un libro",
      en: "The Logbook, Told Like a Book",
    },
    points: {
      es: [
        "Cada mes cerrado guarda ahora hasta ocho tarjetas y cada año hasta quince: la portada, el precio que subió con cada escalón nombrado, lo apartado, lo que debes y lo que te deben, el colchón como regla, el dinero que no gastaste en pilas de oro y el mes que se salió, con todos sus meses nombrados.",
        "La tarjeta que no tiene dato no nace: sin préstamos, sin retiro o sin lista de espera no hay relleno. Ninguna tarjeta retrata lo que tu libro no sabe.",
        "Tus meses de este año se estrenan con la cara nueva, contados con su fecha original. Y descargar una tarjeta baja la tarjeta misma, tal como la ves.",
      ],
      en: [
        "Each closed month now keeps up to eight cards and each year up to fifteen: the cover, the price that rose with every step named, what you set aside, what you owe and what you are owed, the cushion as a ruler, the money you did not spend in piles of gold, and the month that broke away, with every month named.",
        "A card with no data is not born: with no loans, no retirement or no waiting list there is no filler. No card portrays what your book does not know.",
        "Your months from this year open with the new face, counted on their original date. And downloading a card brings down the card itself, exactly as you see it.",
      ],
    },
  },
  {
    version: "1.3.837",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "Cada palanca, en su color",
      en: "Each Lever, In Its Colour",
    },
    points: {
      es: ["La flechita que despliega cada palanca de ahorros lleva ahora el color de su ficha, el mismo del riel y del candado. Y el aviso del candado cabe en una sola línea, dicho en corto: toca el candado para desbloquear la palanca."],
      en: ["The little arrow that unfolds each savings lever now carries its card's colour, the same as the rail and the lock. And the lock notice fits on one line, said short: tap the lock to unlock the lever."],
    },
  },
  {
    version: "1.3.836",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "La ficha elegida, siempre encendida",
      en: "The Chosen Tab, Always Lit",
    },
    points: {
      es: ["Volver a un libro desde los ahorros o las deudas podía dejar su ficha apagada aunque estuviera elegida. Ya no: la selección se recoloca sola. Y el dedo deja de pegar el recuadro blanco del navegador a las fichas y a la campana."],
      en: ["Coming back to a book from savings or debts could leave its tab dark even though it was chosen. No longer: the selection places itself again. And your finger stops sticking the browser's white box to the tabs and the bell."],
    },
  },
  {
    version: "1.3.835",
    date: "2026-12-10",
    level: "grande",
    title: {
      es: "Tu año contra el año pasado",
      en: "Your Year Against Last Year",
    },
    points: {
      es: ["Pregunta «¿cómo voy respecto al año pasado?» y el Asesor te mide a igual tramo: del 1 de enero a hoy contra del 1 de enero a esta misma fecha del año pasado, con lo que entró, lo que salió y lo que deja cada año.", "Si tu libro no guarda nada de ese tramo, lo dice claro y te sirve la lectura de este año: no inventa la comparación ni te contesta con el mes.", "Y la ñ no hace falta: «ano pasado», «manana» y «cumpleanos» se oyen igual que con su letra, para los teclados donde la ñ no está a mano."],
      en: ["Ask “how am I doing compared to last year?” and the Advisor measures you over the same stretch: from January 1 to today against January 1 to this same date last year, with what came in, what went out and what each year leaves.", "If your book holds nothing from that stretch, it says so plainly and serves this year's reading: it doesn't invent the comparison or answer with the month.", "And the Spanish ñ is never required: “ano pasado”, “manana” and “cumpleanos” are heard just the same, for keyboards where the ñ isn't at hand."],
    },
  },
  {
    version: "1.3.834",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "Quince bancos con nombre",
      en: "Fifteen Banks By Name",
    },
    points: {
      es: ["El selector de banco suma U.S. Bank, PNC, Truist, TD Bank, Goldman Sachs y Citizens: quince con nombre, con su color y su marca, y el Otro de siempre al final."],
      en: ["The bank picker gains U.S. Bank, PNC, Truist, TD Bank, Goldman Sachs and Citizens: fifteen by name, with their colour and mark, and the usual Other at the end."],
    },
  },
  {
    version: "1.3.833",
    date: "2026-12-10",
    level: "grande",
    title: {
      es: "Sí, Cambiar o Ahora no",
      en: "Yes, Change, Or Not Now",
    },
    points: {
      es: ["Toda propuesta del Asesor que tocaría tu libro se decide ahora con tres botones: asentarla así, Cambiar o Ahora no. Nada se guarda con un sí escrito en la caja.", "Cambiar cierra la propuesta sin tocar tu libro y te devuelve tus palabras tal como las escribiste, con el cursor puesto, para corregir el monto, el nombre o la cuenta y enviarlas otra vez.", "Vale para los movimientos contados, lo programado, las órdenes, lo que se crea en tu estructura, el nombre del Asesor, lo que le cuentas de tu gente y el gasto que una respuesta deja listo."],
      en: ["Every Advisor proposal that would touch your book is now decided with three buttons: post it like this, Change, or Not now. Nothing is saved by typing yes in the box.", "Change closes the proposal without touching your book and puts your words back exactly as you wrote them, cursor ready, so you can fix the amount, the name or the account and send them again.", "It holds for movements you recount, scheduled things, orders, what gets created in your structure, the Advisor's name, what you tell it about your people, and the spend an answer leaves ready."],
    },
  },
  {
    version: "1.3.832",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "Ayuda, a solas",
      en: "Help, On Its Own",
    },
    points: {
      es: ["Escribir «ayuda» ya abre una ayuda breve con ejemplos de cómo preguntar. Y el Asesor contesta también «¿qué es Faro?», «¿tienes nombre?» y «¿tú sabes quién soy?»."],
      en: ["Typing “help” now opens a short help with examples of how to ask. The Advisor also answers “what is Faro?”, “do you have a name?” and “do you know who I am?”."],
    },
  },
  {
    version: "1.3.831",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "El trato, entero",
      en: "The Whole Greeting",
    },
    points: {
      es: ["El Asesor ya oye las celebraciones y las fiestas con nombre, la disculpa a solas y el «cuídate», y contesta cada una en su forma."],
      en: ["The Advisor now hears celebrations and named holidays, a bare apology and “take care”, and answers each one in its own form."],
    },
  },
  {
    version: "1.3.830",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "La campana, en su línea",
      en: "The Bell, On Its Line",
    },
    points: {
      es: ["La campana de avisos es un poco más chica y va un poco más arriba: la línea de arriba le pasa ahora por el centro, como debía sentarse."],
      en: ["The notices bell is a little smaller and sits a little higher: the line above now runs through its center, the way it was meant to seat."],
    },
  },
  {
    version: "1.3.829",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "El súper del primer mes es necesidad",
      en: "First-Month Groceries Are a Need",
    },
    points: {
      es: ["La comida de tu primer mes en el libro ya cuenta como necesidad por su categoría, aunque todavía no tenga historia: la regla 50·30·20 y tu colchón la leen donde va."],
      en: ["Groceries in your first month in the book now count as a need by their category, even with no history yet: the 50·30·20 rule and your cushion read them where they belong."],
    },
  },
  {
    version: "1.3.828",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "Tu tasa se usa y se dice",
      en: "Your Rate Is Used and Said",
    },
    points: {
      es: ["«Con un 12% de interés, ¿cuánto al mes para tener 1,000 en 4 meses?» ya hace la cuenta de la meta con la tasa que trajiste, nombrada en la respuesta. Sin tasa, no inventa ninguna."],
      en: ["“With 12% interest, how much a month to have 1,000 in 4 months?” now runs the goal math with the rate you brought, named in the answer. With no rate, it invents none."],
    },
  },
  {
    version: "1.3.827",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "Lo que queda, con su caminata",
      en: "What's Left, With Its Walk",
    },
    points: {
      es: ["«¿Cuánto me queda para terminar el mes?» contesta la queda con lo que entró y lo que salió, como parte de tu total. Y la del mes pasado se mide en su mes: con cuánto cerró, no con la cifra de hoy."],
      en: ["“How much have I got left to finish the month?” answers with what came in and what went out, as part of your total. Last month's is measured in its own month: what it closed with, not today's figure."],
    },
  },
  {
    version: "1.3.826",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "La segunda mitad ya sabe de quién hablas",
      en: "The Second Half Knows Who You Mean",
    },
    points: {
      es: ["«¿Cuánto le presté y cuándo me lo devuelve?» ya contesta las dos cosas: la segunda mitad hereda a la persona de la primera, y la fecha de la devolución se dice en su dirección."],
      en: ["“How much did I lend and when does he pay me back?” now answers both: the second half inherits the person from the first, and the payback date is said in its own direction."],
    },
  },
  {
    version: "1.3.825",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "¿Y pal año?",
      en: "And for the Year?",
    },
    points: {
      es: ["Tras lo que te queda del mes, «¿y pal año?» estira la misma queda a los meses que faltan, con el supuesto dicho: una proyección etiquetada, no una promesa."],
      en: ["After what's left of the month, “and for the year?” stretches that same figure over the months remaining, with the assumption said out loud: a labeled projection, not a promise."],
    },
  },
  {
    version: "1.3.824",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "La cuenta de la prima",
      en: "The Premium's Account",
    },
    points: {
      es: ["Tras la prima del seguro de vida, «¿y ese sale de cuál cuenta?» ya contesta la cuenta que el plan de la pieza trae escrita."],
      en: ["After the life insurance premium, “and which account does that come out of?” now answers with the account written in the piece's plan."],
    },
  },
  {
    version: "1.3.823",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "De dónde salió, también en inglés",
      en: "Where It Came From, in English Too",
    },
    points: {
      es: ["“And where did it come from?” tras un cargo identificado ya despliega su origen, como su gemela en español."],
      en: ["“And where did it come from?” after an identified charge now unfolds its origin, just like its Spanish twin."],
    },
  },
  {
    version: "1.3.822",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "La meta cambia dos cosas a la vez",
      en: "The Goal Changes Two Things at Once",
    },
    points: {
      es: ["«¿Y si es en 4 meses pero solo 1000?» ya cambia el plazo y la meta en el mismo turno, sin repetir la pregunta entera."],
      en: ["“And what if it's 4 months but just 1000?” now changes the horizon and the goal in the same turn, without repeating the whole question."],
    },
  },
  {
    version: "1.3.821",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "La comparación cambia de asunto",
      en: "The Comparison Changes Subject",
    },
    points: {
      es: ["Tras comparar la comida entre dos meses, «¿y en transporte?» sirve el mismo comparativo con el asunto nuevo."],
      en: ["After comparing food across two months, “and on transport?” serves the same comparison with the new subject."],
    },
  },
  {
    version: "1.3.820",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "¿Y este?",
      en: "And This One?",
    },
    points: {
      es: ["Tras el relato del mes pasado, «¿y este?» ya cuenta el mes de ahora con la misma voz."],
      en: ["After last month's story, “and this one?” now tells the current month in the same voice."],
    },
  },
  {
    version: "1.3.819",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "La serie cambia de asunto",
      en: "The Series Changes Subject",
    },
    points: {
      es: ["«¿La música me la subieron?» y después «¿y el video?»: la segunda pregunta ya se entiende entera, en los dos idiomas."],
      en: ["“Did they bump up the music one?” and then “and the video one?”: the second question is now understood whole, in both languages."],
    },
  },
  {
    version: "1.3.818",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "Eso, en septiembre",
      en: "That, in September",
    },
    points: {
      es: ["“And how much was it in September?” ya re-ejecuta tu pregunta anterior con el mes nombrado; el pronombre no rompe el hilo."],
      en: ["“And how much was it in September?” now re-runs your previous question with the named month; the pronoun no longer breaks the thread."],
    },
  },
  {
    version: "1.3.817",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "¿Y eso dónde lo veo?",
      en: "And Where Do I See That?",
    },
    points: {
      es: ["Tras cualquier cifra, «¿y eso dónde lo veo en la app?» la nombra y te ofrece la puerta a su área: el gasto al Historial, el guardado a Ahorros."],
      en: ["After any figure, “and where do I see that in the app?” names it and offers the door to its area: spending to History, savings to Savings."],
    },
  },
  {
    version: "1.3.816",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "¿Es grave?",
      en: "Is It Serious?",
    },
    points: {
      es: ["Tras las alertas de tu libro, «¿y lo del súper es grave?» ya lo caracteriza: un salto de un solo mes no es la suma paciente de una deriva."],
      en: ["After your book's alerts, “and the grocery thing, is it serious?” now characterizes it: a one-month jump is not the patient sum of a slow drift."],
    },
  },
  {
    version: "1.3.815",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "Solo el fondo de emergencia",
      en: "Just the Emergency Fund",
    },
    points: {
      es: ["Tras los meses que te alcanza lo ahorrado, «¿y contando solo el fondo de emergencia?» mide lo mismo con solo esa bolsa."],
      en: ["After how many months your savings stretch, “and counting just the emergency fund?” measures the same thing with only that pocket."],
    },
  },
  {
    version: "1.3.814",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "El borde del total",
      en: "The Total's Border",
    },
    points: {
      es: ["«¿Eso todo es mío o ahí va lo que debo?» ya declara la verdad de la cifra: el total suma lo que hay sin restar deudas; lo neto es el patrimonio."],
      en: ["“Is that all mine or does it include what I owe?” now declares the figure's truth: the total adds what there is without subtracting debts; the net is your net worth."],
    },
  },
  {
    version: "1.3.813",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "El abono ya descontado",
      en: "The Payment Already Counted",
    },
    points: {
      es: ["Tras lo que te deben, «¿eso ya con lo que me abonó?» confirma con el abono y su fecha, o dice que aún no ha pagado nada."],
      en: ["After what's owed to you, “is that already with what he paid back?” confirms with the payment and its date, or says nothing has been paid yet."],
    },
  },
  {
    version: "1.3.812",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "Mándale lo mismo",
      en: "Send the Same Again",
    },
    points: {
      es: ["Tras tu última remesa, «mándale lo mismo otra vez» propone la acción con el monto y la persona del hilo; nada se envía solo."],
      en: ["After your last remittance, “send her the same again” proposes the action with the thread's amount and person; nothing sends itself."],
    },
  },
  {
    version: "1.3.811",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "¿Qué más?",
      en: "What Else?",
    },
    points: {
      es: ["«¿Qué más me puedes decir?» ya abre el repertorio entero del Asesor, venga fresca o tras otra respuesta."],
      en: ["“What else can you tell me?” now opens the Advisor's whole repertoire, fresh or after another answer."],
    },
  },
  {
    version: "1.3.810",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "Nada de nada",
      en: "Nothing at All",
    },
    points: {
      es: ["Tras lo aprendido, «¿nada de nada?» confirma con la misma lectura: el vacío confirmado o la lista repetida, sin inventar."],
      en: ["After what's been learned, “nothing at all?” confirms with the same reading: the void confirmed or the list repeated, nothing invented."],
    },
  },
  {
    version: "1.3.809",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "¿Y después de eso?",
      en: "And After That?",
    },
    points: {
      es: ["Tras un vencimiento, «¿y después de eso?» ya nombra el que sigue en la misma ventana de pagos."],
      en: ["After a due date, “and after that?” now names the next one in the same payments window."],
    },
  },
  {
    version: "1.3.808",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "¿Desde cuándo?",
      en: "Since When?",
    },
    points: {
      es: ["Tras una ausencia, «¿desde cuándo?» ya dice la última vez que se anotó y el mes desde el que falta."],
      en: ["After an absence, “since when?” now says the last time it was recorded and the month it has been missing from."],
    },
  },
  {
    version: "1.3.807",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "El día de la semana",
      en: "The Day of the Week",
    },
    points: {
      es: ["Tras una fecha de pago, «¿qué día de la semana es?» ya lo contesta con la fecha entera y los días que faltan."],
      en: ["After a payment date, “what day of the week is that?” now answers with the full date and the days remaining."],
    },
  },
  {
    version: "1.3.806",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "¿Cuáles son?",
      en: "Which Ones Are They?",
    },
    points: {
      es: ["Tras un conteo de cuotas, «¿cuáles son?» ya las enumera con su monto, de la mayor a la menor."],
      en: ["After a count of subscriptions, “which ones are they?” now lists them with their amounts, biggest first."],
    },
  },
  {
    version: "1.3.805",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "¿Eso cuánto fue?",
      en: "How Much Was That?",
    },
    points: {
      es: ["Tras tu mes más fuerte, «¿eso cuánto fue?» ya dice la cifra de ese mes sin repetir la pregunta."],
      en: ["After your strongest month, “how much was that?” now says that month's figure without repeating the question."],
    },
  },
  {
    version: "1.3.804",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "Lo de mi mamá",
      en: "My Mom's One",
    },
    points: {
      es: ["Tras un pago confirmado, «¿y lo de mi mamá?» ya busca el suyo y dice si está pagado, con su fecha."],
      en: ["After a confirmed payment, “and what about my mom's?” now finds hers and says whether it's paid, with its date."],
    },
  },
  {
    version: "1.3.803",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "Uno más al reparto",
      en: "One More in the Split",
    },
    points: {
      es: ["Tras un reparto, «¿y si entra él también?» suma a la persona a la cuenta y reparte de nuevo entre todos."],
      en: ["After a split, “and if he gets in too?” adds the person to the bill and splits it again among everyone."],
    },
  },
  {
    version: "1.3.802",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "El parentesco en la otra lengua",
      en: "Kinship in the Other Language",
    },
    points: {
      es: ["“And to my dad?” tras una remesa ya encuentra a Papá: el parentesco se oye en los dos idiomas dentro del hilo."],
      en: ["“And to my dad?” after a remittance now finds Papá: kinship is heard in both languages inside the thread."],
    },
  },
  {
    version: "1.3.801",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "¿Y por hora?",
      en: "And per Hour?",
    },
    points: {
      es: ["Tras lo que ganas por día, «¿y por hora?» cambia solo la unidad de la misma medida, y al revés también."],
      en: ["After what you earn a day, “and per hour?” changes only the unit of the same measure, and the other way too."],
    },
  },
  {
    version: "1.3.800",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "El monto desnudo en inglés",
      en: "The Bare Amount in English",
    },
    points: {
      es: ["“Can I spend 300 on a party?” ya lee su monto aunque no lleve signo, como ya lo hacía en español."],
      en: ["“Can I spend 300 on a party?” now reads its amount even without a sign, just as it already did in Spanish."],
    },
  },
  {
    version: "1.3.799",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "Lo que se te va al día",
      en: "What Goes Out a Day",
    },
    points: {
      es: ["«¿Cuánto se me va al día?» ya mide tu ritmo diario de gasto, y «¿y en agosto?» lo mide en ese mes."],
      en: ["“How much goes out a day?” now measures your daily spending pace, and “and in August?” measures it in that month."],
    },
  },
  {
    version: "1.3.798",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "El plan sin verbo",
      en: "The Plan Without a Verb",
    },
    points: {
      es: ["«300 al mes a todo lo que debo, ¿en cuánto salgo?» ya abre el simulador aunque la frase no traiga el verbo de pagar."],
      en: ["“300 a month at everything I owe, how long?” now opens the simulator even when the phrase carries no payment verb."],
    },
  },
  {
    version: "1.3.797",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "Al cierre",
      en: "By the Close",
    },
    points: {
      es: ["Tras el ritmo del mes, «¿y al cierre?» proyecta tu cierre contra el cierre entero del mes comparado; y «¿eso en córdobas?» convierte el total, no una parte."],
      en: ["After the month's pace, “and by the close?” projects your close against the compared month's full close; and “that in córdobas?” converts the total, not a part."],
    },
  },
  {
    version: "1.3.796",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "Seis preguntas que callaban",
      en: "Six Questions That Went Quiet",
    },
    points: {
      es: ["A quién le prestaste más, tu hora de trabajo, la serie que subieron, lo raro del libro, lo que dura lo ahorrado y tu mes más pesado: seis formas de preguntar que ahora contestan en los dos idiomas."],
      en: ["Who you lent the most, your working hour, the series they bumped up, the weird thing in your book, how long savings stretch and your heaviest month: six ways of asking that now answer in both languages."],
    },
  },
  {
    version: "1.3.795",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "La última vez, de otra cosa",
      en: "The Last Time, of Something Else",
    },
    points: {
      es: ["Tras la última vez de una cosa, nombrar otra ya cambia el asunto del hilo; y una corrección con «sorry» se oye como corrección."],
      en: ["After the last time of one thing, naming another now changes the thread's subject; and a correction with “sorry” is heard as a correction."],
    },
  },
  {
    version: "1.3.794",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "¿Y en seis meses?",
      en: "And in Six Months?",
    },
    points: {
      es: ["El horizonte de tu pregunta se cambia con dos palabras: «¿y en seis meses?», o solo el número, heredando la unidad."],
      en: ["Your question's horizon changes in two words: “and in six months?”, or just the number, inheriting the unit."],
    },
  },
  {
    version: "1.3.793",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "El número a secas",
      en: "The Bare Number",
    },
    points: {
      es: ["Tras una cuenta con un número, contestar solo otro número ya lo cambia: el porcentaje, el día o el monto, según lo que la pregunta traiga."],
      en: ["After a calculation with a number, answering with just another number now changes it: the percent, the day or the amount, whichever your question carries."],
    },
  },
  {
    version: "1.3.792",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "El carro, el cobro y el precio de fuera",
      en: "The Car, the Collection and the Outside Price",
    },
    points: {
      es: ["“When's my car payment due?” ya encuentra la Cuota del carro y su fecha; «¿cuánto se cobró este mes?» ya suma lo entrado; y el precio de un servicio en otra ciudad se declara fuera del libro, también en inglés."],
      en: ["“When's my car payment due?” now finds the car payment and its date; “how much was collected this month?” now adds up what came in; and a service's price in another city is declared outside the book, in English too."],
    },
  },
  {
    version: "1.3.791",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "El mes que se deja fuera, fuera",
      en: "The Month Left Out Stays Out",
    },
    points: {
      es: ["«Sin octubre, ¿cuál es mi mes pico y la media?» ahora mide sin ese mes y lo dice. Y «¿tengo que pagar algo mañana?» ya abre la agenda de mañana."],
      en: ["“Leaving October out, what's my peak month and the average?” now measures without that month and says so. And “do I have to pay anything tomorrow?” now opens tomorrow's agenda."],
    },
  },
  {
    version: "1.3.790",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "Tres preguntas que callaban",
      en: "Three Questions That Went Unanswered",
    },
    points: {
      es: ["«Suma 120, 80 y 35» ya da su cuenta; «sin contar el súper» también se oye en inglés («not counting the supermarket»); y «¿este mes fue más caro que el pasado?» ya compara los dos meses."],
      en: ["“Add 120, 80 and 35” now gives its sum; “not counting the supermarket” is heard as an exclusion too; and “was this month more expensive than last?” now compares the two months."],
    },
  },
  {
    version: "1.3.789",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "La pregunta en negativo, bien oída",
      en: "The Negative Question, Heard Right",
    },
    points: {
      es: ["«¿Qué no puedo hacer con 50 dólares?» ahora se contesta como se preguntó: qué queda fuera según el chequeo, no un «sí» a la pregunta contraria. Y «50 bucks» ya lee su monto."],
      en: ["“What can't I do with 50 bucks?” is now answered as asked: what the check leaves out, not a “yes” to the opposite question. And “50 bucks” now reads its amount."],
    },
  },
  {
    version: "1.3.788",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "Pagar solo el mínimo, ensayado",
      en: "Paying Only the Minimum, Tried Out",
    },
    points: {
      es: ["«Si solo pago el mínimo de 25 en la Visa, ¿salgo algún día?» ahora corre el ensayo y responde con los meses y el interés del camino."],
      en: ["“If I only pay the 25 minimum on the Visa, do I ever get out?” now runs the trial and answers with the path's months and interest."],
    },
  },
  {
    version: "1.3.787",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "Lo último que apartaste, con su fecha",
      en: "Your Last Set-Aside, With Its Date",
    },
    points: {
      es: ["«Lo último que aparté pal ahorro, ¿cuándo fue?» ahora se contesta con ese apartado y su día exacto, no con el total guardado."],
      en: ["“The last bit I stashed in savings, when was that?” is now answered with that set-aside and its exact day, not with the saved total."],
    },
  },
  {
    version: "1.3.786",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "La categoría que más se lleva, nombrada",
      en: "The Category That Takes the Most, Named",
    },
    points: {
      es: ["«¿En qué categoría se me va más?» ahora se contesta con el orden de tus categorías: la que más se lleva y la que le sigue, con sus cifras."],
      en: ["“Which category swallows the most of my money?” is now answered with your categories in order: the one that takes the most and the runner-up, with their figures."],
    },
  },
  {
    version: "1.3.785",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "La cifra primero, la puerta después",
      en: "The Figure First, the Door After",
    },
    points: {
      es: ["«Lo del préstamo del banco, mándame a donde está» ahora se contesta con la cifra de ese préstamo y su puerta a Cobros en la misma respuesta, no con la puerta sola."],
      en: ["“The bank loan thing, send me to where it is” is now answered with that loan's figure and its door to Payments in the same answer, not with the door alone."],
    },
  },
  {
    version: "1.3.784",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "«¿Cómo quedo si ahorro?» ya se camina",
      en: "“How Do I End Up If I Save?” Now Walks",
    },
    points: {
      es: ["«Si ahorro 200, ¿cómo quedo este mes?» ahora se contesta como el supuesto que es: tu queda de hoy menos lo que apartarías, con el recordatorio de que apartar no es gastar."],
      en: ["“If I save 200, where does that leave me this month?” is now answered as the what-if it is: your left today minus what you'd set aside, with the reminder that setting aside isn't spending."],
    },
  },
  {
    version: "1.3.783",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "¿A cómo te está saliendo el día?",
      en: "What Is Each Day Costing You?",
    },
    points: {
      es: ["Preguntado así, tal cual, el Asesor ahora contesta con tu ritmo diario: el gasto del mes repartido entre los días que van. Antes lo tomaba por otra pregunta."],
      en: ["Asked just like that, the Advisor now answers with your daily pace: the month's spending spread over the days so far. Before, it took it for a different question."],
    },
  },
  {
    version: "1.3.782",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "Si ya llegaste a tu meta, se dice",
      en: "If You've Already Reached Your Goal, It Says So",
    },
    points: {
      es: ["«Quiero juntar 400 en 3 meses, ¿cuánto aparto al mes?» ahora se contesta desde tu meta: si lo guardado ya la cubre, el Asesor lo dice y no te manda a ahorrar de más."],
      en: ["“I want to save up 400 in 3 months, how much do I set aside a month?” is now answered from your goal: if what you've saved already covers it, the Advisor says so instead of sending you to save more."],
    },
  },
  {
    version: "1.3.781",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "El umbral pregunta, no afirma",
      en: "A Threshold Asks, It Doesn't Claim",
    },
    points: {
      es: ["«El mes pasado, ¿cuánto gasté en cosas de más de 100?» ahora se contesta con la suma de esas cosas y cuántas fueron. Antes recibía un sí, como si afirmaras un total."],
      en: ["“Last month, how much did I spend on stuff over 100?” is now answered with the sum of those things and how many there were. Before, it got a yes, as if you were claiming a total."],
    },
  },
  {
    version: "1.3.780",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "El desliz del dedo ya no calla",
      en: "A Finger Slip No Longer Silences",
    },
    points: {
      es: ["Si una letra sale por la tecla vecina («mid» por «mis», «estam» por «están»), el Asesor ahora lee la palabra que quisiste decir y contesta igual que con la frase sana."],
      en: ["If a letter lands on the neighboring key (“mt” for “my”, “finances” typed with one letter off), the Advisor now reads the word you meant and answers just as it does for the clean phrase."],
    },
  },
  {
    version: "1.3.779",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "El pago que cae, como supuesto",
      en: "The Payment That Lands, as a What-If",
    },
    points: {
      es: ["«Si me cae un pago extra de 300» ya se lee como un supuesto de ingreso: lo que te queda hoy más lo que entraría. Antes se leía como un pago extra a una deuda."],
      en: ["“What if an extra 300 lands?” now reads as an income what-if: what you have left today plus what would come in. Before, it was read as an extra payment toward a debt."],
    },
  },
  {
    version: "1.3.778",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "El supuesto, pieza por pieza",
      en: "The What-If, Piece by Piece",
    },
    points: {
      es: ["«Si gasto 40 en pizza, 25 en cerveza y 15 en hielo» ya se camina como escenario, pieza por pieza contra lo que te queda hoy. Antes se leía como un solo gasto por chequear."],
      en: ["“If I spend 40 on pizza, 25 on beer and 15 on ice” now walks as a scenario, piece by piece against what you have left today. Before, it was read as a single expense to check."],
    },
  },
  {
    version: "1.3.777",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "Lo que queda para gustos, por su cubo",
      en: "What's Left for Treats, by Its Bucket",
    },
    points: {
      es: ["«¿Cuánto me queda pa gustos según la regla?» ya contesta la capacidad de gustos cruzada con la regla. Antes contestaba la suma de todo tu dinero."],
      en: ["“How much is left for treats by the rule?” now answers with the treat capacity crossed with the rule. Before, it answered with the sum of all your money."],
    },
  },
  {
    version: "1.3.776",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "«¿Estoy limpio o todavía hay?»",
      en: "“Am I Cleaned Out or Is There Still Some?”",
    },
    points: {
      es: ["Esa pregunta ya se juzga contra los pagos que vienen: cuánto te queda y si alcanza a cubrirlos. Antes contestaba la suma de todo tu dinero, o nada en inglés."],
      en: ["That question is now judged against the payments still coming: how much you have left and whether it covers them. Before, it answered with the sum of all your money, or nothing in English."],
    },
  },
  {
    version: "1.3.775",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "¿Alcanza para todo lo programado?",
      en: "Does It Cover Everything Scheduled?",
    },
    points: {
      es: ["«¿Voy a poder cubrir todo lo que tengo programado este mes?» ya se camina entero: si algo deja el saldo en negativo, se nombra esa obligación y su día. Antes se leía como el gasto del mes."],
      en: ["“Will I be able to cover everything I've got scheduled this month?” now walks the whole month: if something leaves the balance negative, that obligation and its day are named. Before, it was read as the month's spending."],
    },
  },
  {
    version: "1.3.774",
    date: "2026-12-10",
    level: "grande",
    title: {
      es: "La guardia, cuidada en la noche y al descartar",
      en: "The Guard, Cared for at Night and on Dismissal",
    },
    points: {
      es: ["En los temas de noche, las placas de las piezas ya no son un cuadro claro pegado sobre la oscuridad: son el tinte oscuro de su propio color, con su icono legible encima.", "Descartar un aviso de En guardia, con la ✕ o deslizándolo, ahora pide tu confirmación antes: la ventana dice que se calla por este mes y vuelve solo el que viene."],
      en: ["In the night themes, piece plates are no longer a light square pasted onto the dark: they are the dark tint of their own colour, with their icon readable on top.", "Dismissing an On guard notice, with the ✕ or by swiping, now asks for your confirmation first: the window says it stays quiet for this month and comes back on its own next month."],
    },
  },
  {
    version: "1.3.773",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "El cobro que dejó de llegar, nombrado",
      en: "The Charge That Stopped Coming In, Named",
    },
    points: {
      es: ["«¿Qué cobro dejó de llegar?» ya se contesta con el aviso de ausencia: qué serie era, cuándo cayó la última vez, su monto y su paso. Antes se leía como los cobros que vienen."],
      en: ["“Which charge stopped coming in?” now gets the absence flag: which series it was, when it last landed, its amount and its rhythm. Before, it was read as the charges coming up."],
    },
  },
  {
    version: "1.3.772",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "La tasa dicha no manda",
      en: "A Stated Rate Doesn't Rule",
    },
    points: {
      es: ["«A 37 el dólar, ¿cuánto son 200 dólares?» ya convierte con la tasa de tu Mesa (y la nombra), no con la traída ni sumando los dos números. La tasa se cambia en la Mesa, no en la pregunta."],
      en: ["“At 37 to the dollar, how much is 200 dollars?” now converts at your desk's rate (and names it), not at the stated one or by adding the two numbers. The rate is changed at the desk, not in the question."],
    },
  },
  {
    version: "1.3.771",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "Cómo enseñarme una palabra",
      en: "How to Teach Me a Word",
    },
    points: {
      es: ["«¿Cómo hago pa que me entiendas cuando digo “la vieja”?» ya se contesta con la explicación entera: usa la palabra en una pregunta, yo te pregunto de vuelta a qué se refiere, tocas su tarjeta y con tu confirmación queda aprendida."],
      en: ["“How do I get you to understand me when I say ‘la vieja’?” now gets the full explanation: use the word in a question, I ask you back what it refers to, you tap its card and with your confirmation it's learned."],
    },
  },
  {
    version: "1.3.770",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "La cuenta de las cuotas, juzgada",
      en: "The Dues Count, Judged",
    },
    points: {
      es: ["«Pago como 5 cuotas, ¿no?» ya se juzga como cuenta: no son 5, son las que son, con su lista y sus montos. Antes el 5 se leía como dinero y se corregía contra el gasto del mes."],
      en: ["“I pay like 5 dues, right?” is now judged as a count: it's not 5, it's however many there are, with their list and amounts. Before, the 5 was read as money and corrected against the month's spending."],
    },
  },
  {
    version: "1.3.769",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "Un envío repartido, parte por parte",
      en: "A Split Send, Part by Part",
    },
    points: {
      es: ["«Voy a mandar 60 pa mamá, 25 pa los cipotes y 15 pa la luz» ya se lee como un envío partido: el total ($100) y cada parte con su destino, con la propuesta de la remesa abajo. Antes se juzgaba como un solo gasto."],
      en: ["“I'm gonna send 60 for mom, 25 for the kids and 15 for the light bill” now reads as one split send: the total ($100) and each part with its destination, with the remittance proposal below. Before, it was judged as a single spend."],
    },
  },
  {
    version: "1.3.768",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "Apagar un gasto, dicho en imperativo",
      en: "Switching Off a Spend, Said as an Order",
    },
    points: {
      es: ["«Deja de contar 50 al mes de taxi, ¿cuánto al año?» ya hace la cuenta del mundo sin ese gasto ($600 en un año): antes contestaba que no había taxis en el libro, o no contestaba."],
      en: ["“Say I cut 50 a month on taxis, how much a year?” now works out the world without that spend ($600 in a year): before, it answered that there were no taxis in the book, or didn't answer."],
    },
  },
  {
    version: "1.3.767",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "Los envíos, por su ventana",
      en: "Sends, by Their Window",
    },
    points: {
      es: ["«¿Cuánto llevo mandado en lo que va del año?» y «septiembre, ¿cuánto se fue en envíos?» ya suman solo los envíos de esa ventana: antes salía el gasto entero del período o el agregado del mes."],
      en: ["“What's my total sent home year to date?” and “how much did I send in September?” now add up only that window's sends: before, the period's whole spending or the month's aggregate came out."],
    },
  },
  {
    version: "1.3.766",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "Las remesas: su resumen y su promedio",
      en: "Remittances: Their Summary and Their Average",
    },
    points: {
      es: ["«Dame el resumen de mis envíos» ya cuenta el patrón entero (a quién, cuánto, los envíos por mes y el último), y «¿cuánto le mando a la familia cada mes?» contesta el promedio medido solo sobre los meses con envíos."],
      en: ["“Give me the rundown on my transfers home” now tells the whole pattern (to whom, how much, the sends by month and the last one), and “how much do I send the family each month?” answers with the average measured only over the months with sends."],
    },
  },
  {
    version: "1.3.765",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "«¿Qué compré?», con la tienda nombrada",
      en: "“What Did I Buy?”, With the Store Named",
    },
    points: {
      es: ["Si nombras la tienda («me salió algo de Amazon, ¿qué compré?»), el Asesor identifica la compra con su nombre, su monto y su fecha: antes sumaba la tienda entera o no contestaba."],
      en: ["If you name the store (“something from Amazon showed up, what did I buy?”), the Advisor identifies the purchase with its name, amount and date: before, it added up the whole store or didn't answer."],
    },
  },
  {
    version: "1.3.764",
    date: "2026-12-10",
    level: "menor",
    title: {
      es: "Comparar dos gastos, preguntado de frente",
      en: "Comparing Two Expenses, Asked Straight",
    },
    points: {
      es: ["«¿En qué gasté más, en comida o en gasolina?» ya compara los dos lados y dice cuál gana y por cuánto: antes sumaba un solo lado y la comparación quedaba a medias."],
      en: ["“Food or gas, which did I spend more on?” now compares both sides and says which one wins and by how much: before, it added up just one side and the comparison was left half done."],
    },
  },
  {
    version: "1.3.763",
    date: "2026-12-09",
    level: "menor",
    title: {
      es: "El «debería» según la regla, a la regla",
      en: "The rule's \"should,\" to the rule",
    },
    points: {
      es: ["Preguntar «¿cuánto debería estar ahorrando según la regla?» ya contesta la regla 50·30·20 con su cifra (el 20% de tu ingreso y lo que vas apartando): antes contestaba tu meta propia de colchón, que es otra vara."],
      en: ["Asking \"how much should I be saving according to the rule?\" now answers with the 50·30·20 rule's own figure (20% of your income and what you've set aside): before, it answered with your own cushion target, which is a different yardstick."],
    },
  },
  {
    version: "1.3.762",
    date: "2026-12-09",
    level: "menor",
    title: {
      es: "El seguro de vida, por su nombre corto",
      en: "Life insurance, by its short name",
    },
    points: {
      es: ["Preguntar «la prima del de vida de cuánto es» o «el seguro de vida qué día me lo cobran» ya contesta el seguro con su prima y su día de cobro: antes lo tomaban la suma del mes y el calendario."],
      en: ["Asking \"how much is the premium on the life one\" or \"what day does the life insurance get charged\" now answers from the insurance with its premium and charge day: before, the month's sum and the calendar took them."],
    },
  },
  {
    version: "1.3.761",
    date: "2026-12-09",
    level: "menor",
    title: {
      es: "Guardar por un plazo, proyectado",
      en: "Saving for a span, projected",
    },
    points: {
      es: ["Preguntar «¿cuánto tendría si guardo 40 a la semana por cuatro semanas?» ya da la proyección: lo que tienes hoy más los aportes del plazo. Antes caía en un escenario de gasto que no venía al caso."],
      en: ["Asking \"how much would I have if I save 40 a week for four weeks?\" now gives the projection: what you have today plus the span's set-asides. Before, it fell into a spending scenario that didn't fit."],
    },
  },
  {
    version: "1.3.760",
    date: "2026-12-09",
    level: "menor",
    title: {
      es: "La puerta, cuando la pides con la cifra",
      en: "The door, when you ask for it with the figure",
    },
    points: {
      es: ["Preguntar «¿cuánto tengo en el Banco? Ábreme eso» ya trae la puerta a Ahorros junto a la cifra: antes daba la cifra sola."],
      en: ["Asking \"how much is in the Banco pocket? open that up\" now brings the door to Savings along with the figure: before, it gave the figure alone."],
    },
  },
  {
    version: "1.3.759",
    date: "2026-12-09",
    level: "menor",
    title: {
      es: "«¿Cómo me va?» también en inglés",
      en: "\"How's it going for me?\" too",
    },
    points: {
      es: ["Preguntar en inglés «how's it going for me?» ya recibe la lectura del mes con tu queda: antes no contestaba nada."],
      en: ["Asking \"how's it going for me?\" now gets the month's reading with your left: before, it answered nothing."],
    },
  },
  {
    version: "1.3.758",
    date: "2026-12-09",
    level: "menor",
    title: {
      es: "Gastar en algo, con su familia",
      en: "Spending on something, with its family",
    },
    points: {
      es: ["Preguntar «¿cuánto puedo gastar en ropa?» ya va a la prueba de capacidad, que te da tu queda de hoy y te pide el monto: antes contestaba el ritmo del día, que es otra pregunta."],
      en: ["Asking \"how much can I spend on clothes?\" now goes to the capacity check, which gives you today's left and asks for the amount: before, it answered with the day's pace, which is a different question."],
    },
  },
  {
    version: "1.3.757",
    date: "2026-12-09",
    level: "menor",
    title: {
      es: "Los gustos de un mes, por su nombre",
      en: "A month's treats, asked by name",
    },
    points: {
      es: ["Preguntar «¿en septiembre cuánto gasté en gustos?» ya contesta la suma de ese mes: antes el Asesor lo tomaba por la capacidad de gustos de septiembre, que no se puede reconstruir, y no daba la cifra."],
      en: ["Asking \"how much did I spend on treats in September?\" now answers with that month's sum: before, the Advisor took it for September's treat capacity, which can't be rebuilt, and gave no figure."],
    },
  },
  {
    version: "1.3.756",
    date: "2026-12-09",
    level: "menor",
    title: {
      es: "El límite del consejo, también en la calle",
      en: "The advice boundary, in street words too",
    },
    points: {
      es: ["Preguntar «¿le meto mis ahorros a bitcoin?» o «¿en qué me conviene meter la plata del fondo?» ya recibe la respuesta de frontera: el Asesor dice su límite y te da la cifra de tu libro, en vez de contestar otra cosa."],
      en: ["Asking \"should I throw my savings into bitcoin?\" or \"where should I put the fund money?\" now gets the boundary answer: the Advisor states its limit and gives you your book's figure, instead of answering something else."],
    },
  },
  {
    version: "1.3.755",
    date: "2026-12-09",
    level: "menor",
    title: {
      es: "Tu mes fuerte, preguntado a secas",
      en: "Your strongest month, asked plainly",
    },
    points: {
      es: ["Preguntar «¿cuál es mi mes fuerte?» a secas ya no cae en silencio: el Asesor contesta con ese mes y su cifra, y si lo preguntas junto con tu media por mes, trae las dos cosas."],
      en: ["Asking \"which is my heaviest month?\" plainly no longer meets silence: the Advisor answers with that month and its figure, and if you ask it together with your monthly average, it brings both."],
    },
  },
  {
    version: "1.3.754",
    date: "2026-12-09",
    level: "menor",
    title: {
      es: "Las notas, en la voz de Faro",
      en: "The notes, in Faro's voice",
    },
    points: {
      es: ["La nota que anunció la ciudad sin lluvia estaba escrita como una carta personal; quedó reescrita en la voz de la app: cuenta lo que cambió, para quien use Faro."],
      en: ["The note that announced the rainless city was written like a personal letter; it now reads in the app's voice: it tells what changed, for whoever uses Faro."],
    },
  },
  {
    version: "1.3.753",
    date: "2026-12-09",
    level: "menor",
    title: {
      es: "El anillo de Central aterriza parejo",
      en: "Central's ring lands evenly",
    },
    points: {
      es: ["Al deslizar entre Tengo, Gastaré, Pagos y tus bolsillos, cada paso aterriza ahora en el principio de lo que abrió: antes los bolsillos te llevaban a su banda y las lentes no te llevaban a su lista."],
      en: ["Swiping between Have, Will spend, Payments and your pockets, each step now lands at the start of what it opened: before, the pockets took you to their band and the lenses did not take you to their list."],
    },
  },
  {
    version: "1.3.752",
    date: "2026-12-09",
    level: "grande",
    title: {
      es: "La guardia, con todas sus puertas",
      en: "On guard, with all its doors",
    },
    points: {
      es: ["La bandeja del oído apagado trae su puerta: «Abrir los ajustes del sistema», ahí mismo, sin salir a buscarla.", "Toda bandeja de En guardia se descarta deslizando a la derecha, como su texto promete, y fijar un aviso vuelve a anunciar su tarjeta: «Aviso fijado».", "El resumen del mes se lee en filas limpias (entró, salió, apartado) con su mes escrito entero, y los avisos de cuerpo largo se presentan en tramos, como las bandejas."],
      en: ["The tray for the ear being off carries its door: \"Open the system settings\", right there, no hunting for it.", "Every On guard tray dismisses with a swipe to the right, as its text promises, and pinning a notice shows its card again: \"Notice pinned\".", "The month's summary reads in clean rows (came in, went out, set aside) with its month written whole, and long notices present in segments, like the trays."],
    },
  },
  {
    version: "1.3.751",
    date: "2026-12-09",
    level: "grande",
    title: {
      es: "La ciudad, sin lluvia y pareja",
      en: "The city, rainless and even",
    },
    points: {
      es: ["La lluvia sale de la ciudad de Cyberpunk: el fondo queda en las torres, sus ventanas y las luces que cruzan.", "La ciudad baja un paso más su luz y ahora se ve igual en todas partes: el Archivo ya no la atenúa por su cuenta."],
      en: ["The rain leaves the Cyberpunk city: the backdrop is the towers, their windows and the passing lights now.", "The city drops its light one more step and now looks the same everywhere: the Archive no longer dims it on its own."],
    },
  },
  {
    version: "1.3.750",
    date: "2026-12-09",
    level: "grande",
    title: {
      es: "El aviso de novedades, con su puerta",
      en: "The what's-new note, with its door",
    },
    points: {
      es: ["El aviso breve que anuncia novedades ya lleva su marca junto al título, como su tarjeta grande, y se lee entero sobre cualquier pantalla.", "Y su toque ahora sí lleva a su lugar: abre Ajustes con el pliegue de Novedades desplegado, en vez de solo descartarse."],
      en: ["The brief note that announces what's new now carries its mark beside its title, like its big card, and reads whole on any screen.", "And tapping it now takes you to its place: it opens Settings with the What's new fold unfolded, instead of only dismissing itself."],
    },
  },
  {
    version: "1.3.749",
    date: "2026-12-09",
    level: "grande",
    title: {
      es: "La ventana vuelve a obedecer al dedo",
      en: "The panel obeys your finger again",
    },
    points: {
      es: ["Desliza desde el lado izquierdo y la ventana de avisos se abre, como antes: el gesto se había perdido en una entrega anterior y ya volvió.", "Para cerrarla, jala la ventana hacia la izquierda con el dedo: la hoja te sigue y se cierra sola al pasar el punto."],
      en: ["Swipe from the left side and the notices panel opens, as before: the gesture was lost in an earlier release and is back.", "To close it, pull the panel to the left with your finger: the sheet follows you and closes on its own past the point."],
    },
  },
  {
    version: "1.3.748",
    date: "2026-12-09",
    level: "grande",
    title: {
      es: "La ciudad, más callada",
      en: "The city, quieter",
    },
    points: {
      es: ["La ciudad de Cyberpunk baja su luz al nivel que pediste: se sigue viendo tras tus tarjetas, sin encenderse entera ni tapar tu dinero.", "La lluvia se queda, como dijiste: solo cambió el nivel de la ciudad, en todas las ventanas."],
      en: ["The Cyberpunk city lowers its light to the level you asked for: it still shows behind your cards, without lighting up whole or covering your money.", "The rain stays, as you said: only the city's level changed, in every window."],
    },
  },
  {
    version: "1.3.747",
    date: "2026-12-09",
    level: "menor",
    title: {
      es: "El Asesor nombra el cargo cuando preguntas de qué cuenta salió",
      en: "The Advisor names the charge when you ask which account it came out of",
    },
    points: {
      es: ["Si preguntas de qué cuenta salió un gasto nombrándolo por su nombre, como «¿de qué cuenta salió el súper?», el Asesor te nombra ese cargo con su monto y su fecha, y te dice con claridad si su cuenta de origen quedó anotada o no."],
      en: ["If you ask which account an expense came out of by naming it, like \"which account did the groceries come out of?\", the Advisor names that charge with its amount and date, and tells you plainly whether its source account was recorded or not."],
    },
  },
  {
    version: "1.3.746",
    date: "2026-12-09",
    level: "menor",
    title: {
      es: "El Asesor cuenta lo que juntarías si dejaras un gasto",
      en: "The Advisor counts what you'd keep if you dropped an expense",
    },
    points: {
      es: ["Si preguntas cuánto juntarías si cortas o dejas un gasto, aunque no digas «dejar de gastar», el Asesor lo mide con tu promedio o con el monto que traigas y lo cuenta en el plazo que nombres: un año, dos años, seis meses."],
      en: ["If you ask how much you'd keep by quitting or dropping an expense, even without saying \"stop spending\", the Advisor measures it with your average or the amount you bring and counts it over the span you name: a year, two years, six months."],
    },
  },
  {
    version: "1.3.745",
    date: "2026-12-09",
    level: "menor",
    title: {
      es: "El Asesor suma lo que juntas y revisa tu suma",
      en: "The Advisor adds up what you put together and checks your sum",
    },
    points: {
      es: ["«Si junto 120 de la quincena, 80 de un trabajito y 35 que me devolvieron, ¿cuánto hago?» ya se suma como cuenta, y si traes tu propio resultado («sumo 250, 300 y 200, me da 700, ¿no?») el Asesor lo revisa y lo corrige si no da."],
      en: ["\"If I put together 120 from my paycheck, 80 from a side job and 35 someone paid me back, how much is that?\" is now added up as math, and if you bring your own result (\"I add 250, 300 and 200, I get 700, right?\") the Advisor checks it and corrects it if it doesn't add up."],
    },
  },
  {
    version: "1.3.744",
    date: "2026-12-09",
    level: "menor",
    title: {
      es: "El Asesor oye la regla dicha en palabras y el colchón en meses",
      en: "The Advisor hears the rule said in words and the cushion in months",
    },
    points: {
      es: ["«Cómo voy con el cincuenta treinta veinte» ya se mide contra la regla, también con el mes nombrado, y «lo ahorrado me da pa cuántos meses» o «cuánto colchón tengo en meses» contestan la medida de tu respaldo en tiempo."],
      en: ["\"How am I doing with the fifty thirty twenty\" is now measured against the rule, named month included, and \"how many months does my stash cover\" or \"how much cushion do I have, in months?\" answer your cushion measured in time."],
    },
  },
  {
    version: "1.3.743",
    date: "2026-12-09",
    level: "menor",
    title: {
      es: "El Asesor confirma meses y aclara a quién le debes",
      en: "The Advisor confirms months and clears up who you owe",
    },
    points: {
      es: ["Si preguntas «¿agosto fue mi peor mes?», el Asesor contesta sí o no con las dos cifras, y «¿cuánto le tengo que pagar a Alvin?» se responde desde tus deudas, con el revés cuando es él quien te debe a ti."],
      en: ["If you ask \"was August my worst month?\", the Advisor answers yes or no with both figures, and \"how much do I have to pay Alvin?\" is answered from your debts, the other way around when he's the one who owes you."],
    },
  },
  {
    version: "1.3.742",
    date: "2026-12-09",
    level: "menor",
    title: {
      es: "El Asesor ya dice cuánto es el cobro que viene",
      en: "The Advisor now says how much the coming charge is",
    },
    points: {
      es: ["Si preguntas «cuánto es el internet que viene» o «cuánto se cobra», el Asesor responde con el monto del próximo cobro de ese nombre y su fecha, leídos de tu ventana de pagos, en vez de sumar el mes en curso."],
      en: ["If you ask \"how much is the internet bill coming up\" or how much gets charged, the Advisor answers with the amount of that name's next charge and its date, read from your payments window, instead of summing the current month."],
    },
  },
  {
    version: "1.3.741", date: "2026-12-09", level: "menor",
    title: { es: "El Asesor ya oye «normalmente»: promedios medidos, no el mes en curso", en: "The Advisor now hears \"usually\": measured averages, not the current month" },
    points: {
      es: ["Preguntar cuánto gastas normalmente en algo, o cuánto se te va en un mes normalmente, ya trae tu promedio medido sobre tus meses anotados, con el mes en curso al lado, en vez de la suma de este mes. Y «cuánto se lo come el alquiler de mi sueldo» y «cuánto me sale la casa al mes» traen su parte y su costo medidos."],
      en: ["Asking how much you usually spend on something, or how much normally goes out in a month, now brings your measured average over your recorded months, with the current month beside it, instead of this month's sum. And \"how much of my paycheck does rent eat up\" and \"how much does the house run me a month\" bring their measured share and cost."],
    },
  },
  {
    version: "1.3.740", date: "2026-12-09", level: "grande",
    title: { es: "«En guardia»: tus avisos, reescritos y en su ventana", en: "\"On guard\": your notices, rewritten and in their window" },
    points: {
      es: ["La tarjeta de avisos se llama ahora «En guardia» y vive en la ventana de Avisos, no al fondo de Central: aparece solo cuando hay algo que avisar, se pliega dejando ver el aviso más importante entero, y su tira despliega los demás.",
        "Los escritos de los avisos ya no traen la jerga del detector: cada uno dice el hecho y sus cifras en llano, en tramos cortos, y cada bandeja lleva la placa de su pieza, su icono en su color, junto al nombre.",
        "La guardia también vigila la casa: si el oído de notificaciones está apagado, si los avisos están en pausa (con su puerta para reanudarlos en la misma bandeja) o si falta un permiso, lo avisa ahí mismo y desaparece solo cuando se arregla."],
      en: ["The notices card is now called \"On guard\" and lives in the Notices window, not at the bottom of Desk: it appears only when there is something to flag, folds leaving the most important notice whole, and its strip unfolds the rest.",
        "The notices' wording no longer carries the detector's jargon: each one states the fact and its figures plainly, in short segments, and every tray carries its piece's plate, its icon in its color, beside the name.",
        "The guard also watches the house: if the notification ear is off, if notices are paused (with their door to resume them on the same tray) or if a permission is missing, it flags it right there and disappears on its own when fixed."],
    },
  },
  {
    version: "1.3.739", date: "2026-12-09", level: "menor",
    title: { es: "Las deudas se oyen también por el prestamista y por el verbo de devolver", en: "Debts are also heard by the lender's name and by the pay-back verb" },
    points: {
      es: ["Preguntar cuánto te falta de un préstamo nombrando solo al que te lo prestó ya trae lo que queda por pagar, con lo que fue y lo que ya pagaste. Y preguntar cuánto te tienen que devolver entre todos trae solo lo que otros te deben, sin mezclarlo con lo demás que hay."],
      en: ["Asking how much you have left on a loan naming only the one who lent it now brings what's left to pay, with what it was and what you've already paid. And asking how much they have to pay you back altogether brings only what others owe you, without mixing it with everything else there is."],
    },
  },
  {
    version: "1.3.738", date: "2026-12-09", level: "menor",
    title: { es: "El dinero ya es un tema del que se puede hablar entero", en: "Money is now a topic you can ask about as a whole" },
    points: {
      es: ["Preguntar qué debes saber de tu dinero, o qué se te puede decir de él, ya trae su lectura como los demás temas: cuánto entró, cuánto salió y la diferencia del período. Y preguntar qué no se sabe de tu dinero trae la otra mitad honesta: lo anotado, con sus cifras, y el nombre de lo que nunca se anotó y por eso el libro no ve."],
      en: ["Asking what you should know about your money, or what can be told about it, now brings its reading like the other topics: how much came in, how much went out, and the period's difference. And asking what isn't known about your money brings the honest other half: what was recorded, with its figures, and the name of what never got recorded and so the book can't see."],
    },
  },
  {
    version: "1.3.737", date: "2026-12-09", level: "menor",
    title: { es: "El cierre del mes se puede preguntar con los meses por su nombre", en: "The month's close can be asked with the months named" },
    points: {
      es: ["Preguntar si sigo así si el mes termina peor que el anterior, nombrando los dos meses, ya trae el cierre proyectado contra el cierre real, con el supuesto dicho. Y cuando se pide confirmar que se va mejor que el mes pasado, la respuesta enseña las dos piezas: el tramo hasta hoy y el cierre que el ritmo de hoy proyecta, que no siempre dicen lo mismo."],
      en: ["Asking, if you keep this up, whether the month ends worse than the one before, naming both months, now brings the projected close against the actual close, with the assumption stated. And when you ask to confirm you're doing better than last month, the answer shows both pieces: the stretch so far and the close today's pace projects, which don't always say the same thing."],
    },
  },
  {
    version: "1.3.736", date: "2026-12-09", level: "menor",
    title: { es: "El seguro no se cuenta como ahorro, y ya se dice", en: "Insurance doesn't count as savings, and now it's said" },
    points: {
      es: ["Preguntar si el seguro se puede contar como plata ahorrada, cuánto se tiene en el seguro, o cuánto se lleva ahorrado contándolo, ya recibe la respuesta entera: una póliza no es un bolsillo ni guarda un saldo tuyo; lo que el libro guarda del seguro es la prima, que es un gasto, y tu ahorro se dice con su cifra y sin el seguro dentro."],
      en: ["Asking whether insurance can be counted as money saved, how much you have in your insurance, or how much you've saved counting it, now gets the full answer: a policy is not a pocket and holds no balance of yours; what your book holds for the insurance is the premium, which is an expense, and your savings are stated with their figure and no insurance counted in."],
    },
  },
  {
    version: "1.3.735", date: "2026-12-09", level: "menor",
    title: { es: "El límite y el mínimo de una tarjeta ya se pueden preguntar", en: "A card's limit and minimum can now be asked" },
    points: {
      es: ["Preguntar cuál es el límite de una tarjeta ya trae su cifra, con lo que debes y lo que te queda disponible en ella. Y el pago mínimo a secas, sin preguntar cuándo vence, también trae el suyo con su día. Antes las dos preguntas recibían el saldo como respuesta, que no era lo preguntado."],
      en: ["Asking what a card's limit is now brings its figure, with what you owe and what's still available on it. And the minimum payment on its own, without asking when it's due, also brings its figure with its day. Before, both questions were answered with the balance, which wasn't what was asked."],
    },
  },
  {
    version: "1.3.734", date: "2026-12-09", level: "menor",
    title: { es: "La tasa de ahorro se puede preguntar sin nombrarla", en: "The savings rate can be asked without naming it" },
    points: {
      es: ["Preguntar de cada 100 que entran cuánto se está guardando, qué tanto de lo que se gana se aparta, si este mes se guardó más que el anterior, si se ahorra lo que se debe o se queda corto, o si lo que se ahorra va subiendo o bajando, ya trae la tasa con su cuenta: lo apartado, lo que entró y el porcentaje. Y el «cómo voy» en inglés ya contesta también en su forma contraída y cuando se pregunta si se va bien o mal: con la lectura del mes y lo que queda, dicho entero."],
      en: ["Asking out of every 100 that comes in how much is being kept, how much of what you earn you're putting away, whether you put away more this month than the month before, whether you're saving what you should or falling short, or whether what you save is trending up or down, now brings the rate with its working: what was set aside, what came in and the percentage. And \"how am I doing\" in English now answers in its contracted form too, and when you ask whether you're doing good or bad: with the month's read and what's left, said in full."],
    },
  },
  {
    version: "1.3.733", date: "2026-12-09", level: "menor",
    title: { es: "El pago mínimo con su día, y el orden de pago sin consejos", en: "The minimum payment with its day, and the payment order without advice" },
    points: {
      es: ["Preguntar cuánto es el pago mínimo de una tarjeta y cuándo vence ya se contesta junto: el mínimo anotado y su día, y si el ciclo ya venció se dice vencido. Y preguntar si conviene pagar primero una deuda u otra ya no inventa ausencias: el Asesor enseña el orden en que vencen, con las cifras, y dice que el orden no es una recomendación."],
      en: ["Asking how much a card's minimum payment is and when it's due is now answered together: the recorded minimum and its day, and if the cycle is already past it's said to be past. And asking whether to pay one debt or another first no longer invents absences: the Advisor shows the order they fall due, with the figures, and says the order isn't a recommendation."],
    },
  },
  {
    version: "1.3.732", date: "2026-12-09", level: "menor",
    title: { es: "Lo mandado a una persona ya no se mezcla con lo de todos", en: "What you sent one person is no longer mixed with everyone's" },
    points: {
      es: ["Preguntar en inglés cuánto le mandaste a una persona este mes ya no devuelve la suma de todos los envíos del mes como si nadie hubiera sido nombrado: si esa persona no está en tu libro, el Asesor lo dice con su silencio honesto en los dos idiomas, igual que en español."],
      en: ["Asking in English how much you sent one person this month no longer returns the sum of everyone's sends as if nobody had been named: if that person isn't in your book, the Advisor says so with its honest silence in both languages, just as in Spanish."],
    },
  },
  {
    version: "1.3.731", date: "2026-12-09", level: "menor",
    title: { es: "El bolsillo del banco, lo mandado y la sobra del mes ya se oyen", en: "The bank pocket, what you sent and the month's left-over are now heard" },
    points: {
      es: ["Preguntar cuánto queda en el bolsillo del banco ya da ese bolsillo, y no la queda del mes; preguntar cuánto le has mandado a alguien en total cuenta los envíos también en inglés; y «¿qué me sobra de octubre?» da la queda de octubre, no otra resta. El dinero de otra persona se declara como ajeno en los dos idiomas."],
      en: ["Asking how much is left in the bank pocket now gives that pocket, not the month's left; asking how much you've sent someone in total counts the sends in English too; and \"what's left over from October?\" gives October's left, not a different subtraction. Someone else's money is declared as theirs in both languages."],
    },
  },
  {
    version: "1.3.730", date: "2026-12-09", level: "menor",
    title: { es: "«¿Cuándo se vence?» y «la próxima cuota» ya se oyen", en: "\"When is it due?\" and \"my next installment\" are now heard" },
    points: {
      es: ["Preguntar «¿cuándo se vence el internet?» o «¿cuándo se me vence la tarjeta?» ya da la fecha, igual que en inglés; y «¿cuándo me toca la próxima cuota?» nombra la siguiente cuota con su día y su monto, en vez de callar."],
      en: ["Asking \"when is the internet due?\" or \"when's my card due?\" gives the date in both languages; and \"when's my next installment due?\" names the next installment with its day and its amount, instead of going unanswered."],
    },
  },
  {
    version: "1.3.729", date: "2026-12-08", level: "menor",
    title: { es: "«¿Cuánta plata tengo ahorrada en total?» ya da el desglose", en: "\"How much money do I have saved in total?\" now gives the breakdown" },
    points: {
      es: ["Preguntar cuánta plata hay ahorrada en total ya no devuelve la suma de todo el dinero del libro: el Asesor da lo guardado con su desglose por bolsillo (emergencia, retiro y meta, cada uno con su cifra)."],
      en: ["Asking how much money you have saved in total no longer returns the sum of all the money in the book: the Advisor gives what's saved with its breakdown by pocket (emergency, retirement and goal, each with its figure)."],
    },
  },
  {
    version: "1.3.728", date: "2026-12-08", level: "menor",
    title: { es: "«¿Cuánto gasté este mes menos la renta?» ya resta de verdad", en: "\"How much did I spend this month minus the rent?\" now truly subtracts" },
    points: {
      es: ["Preguntar el gasto del mes con «menos» («¿cuánto gasté este mes menos la renta?») ya no devuelve la renta misma: el Asesor da el mes sin eso y nombra lo que dejó fuera, como ya hacía con «sin contar»."],
      en: ["Asking the month's spending with \"minus\" no longer returns the excluded item itself: the Advisor gives the month without it and names what was left out, as it already did with \"not counting\"."],
    },
  },
  {
    version: "1.3.727", date: "2026-12-08", level: "menor",
    title: { es: "«Este mes se me fue más que el pasado» ya se compara", en: "\"More slipped away this month than last\" now compares" },
    points: {
      es: ["Preguntar si este mes se fue más que el pasado, con el verbo en medio («este mes se me fue más que el pasado»), ya no queda en silencio: el Asesor compara los dos meses y da las dos cifras con su diferencia."],
      en: ["Asking whether more slipped away this month than last, with the verb in between, no longer meets silence: the Advisor compares the two months and gives both figures with their difference."],
    },
  },
  {
    version: "1.3.726", date: "2026-12-08", level: "menor",
    title: { es: "«¿Cuánto gasté en súper y gasolina?» ya suma las dos partes en inglés", en: "\"How much did I spend on groceries and gas?\" now adds both parts in English" },
    points: {
      es: ["Preguntar por dos gastos unidos en inglés («how much did I spend on groceries and gas?») ya no deja una de las partes en cero ni pierde la otra: el Asesor suma las dos y nombra cada una con su parte, como en español."],
      en: ["Asking about two expenses joined in English (\"how much did I spend on groceries and gas?\") no longer leaves one part at zero or drops the other: the Advisor adds both and names each with its share, just as in Spanish."],
    },
  },
  {
    version: "1.3.725", date: "2026-12-08", level: "menor",
    title: { es: "«¿Cuántas veces me han cobrado…?» ya da el total en inglés", en: "\"How many times have they charged me…?\" now gives the total in English" },
    points: {
      es: ["Preguntar cuántas veces te han cobrado algo en inglés («how many times have they charged me for music?») ya no recibe solo los cobros de este mes: recibe el total de veces, con su monto, como en español."],
      en: ["Asking how many times you have been charged for something in English (\"how many times have they charged me for music?\") no longer returns just this month's charges: it returns the total count, with its amount, just as in Spanish."],
    },
  },
  {
    version: "1.3.724", date: "2026-12-08", level: "menor",
    title: { es: "«¿Cuánto debo en total?» ya se oye entero en inglés", en: "\"How much do I owe altogether?\" is now heard in full in English" },
    points: {
      es: ["Preguntar por tu deuda total en inglés («how much do I owe altogether, cards included?») ya no recibe la cifra de lo que tienes: recibe tu deuda total, con su desglose en préstamos y tarjetas, como en español."],
      en: ["Asking for your total debt in English (\"how much do I owe altogether, cards included?\") no longer returns the figure for what you have: it returns your total debt, broken down into loans and cards, just as in Spanish."],
    },
  },
  {
    version: "1.3.723", date: "2026-12-08", level: "menor",
    title: { es: "El Asesor ya reconoce a la persona escrita en la remesa misma", en: "The Advisor now recognizes the person written on the remittance itself" },
    points: {
      es: ["Si tu libro trae la remesa anotada con su destinatario («Remesa a Mamá») aunque la persona no esté en tu lista, el Asesor la reconoce por ese nombre y te dice cuánto le mandaste: ya no contesta que no sabe quién es."],
      en: ["If your book holds the remittance written with its recipient (\"Remittance to Mom\") even when that person isn't on your list, the Advisor recognizes them by that name and tells you how much you sent: it no longer answers that it doesn't know who they are."],
    },
  },
  {
    version: "1.3.722", date: "2026-12-08", level: "menor",
    title: { es: "La deriva ya mira el mes en curso, y oye la pregunta en inglés", en: "Drift now looks at the current month, and hears the question in English" },
    points: {
      es: ["Si este mes saltó, el Asesor lo dice como lo que es: un salto de un mes, distinto de una subida de a poco, con la cifra del mes y su base. Y la pregunta por la tendencia ya se oye también en inglés."],
      en: ["If this month jumped, the Advisor says so as what it is: a one-month jump, distinct from a slow creep, with the month's figure and its base. And the trend question is now heard in English too."],
    },
  },
  {
    version: "1.3.721", date: "2026-12-08", level: "menor",
    title: { es: "«¿De dónde sacas eso?» ya se contesta tras la foto de tu mes", en: "“Where are you getting that from?” now gets an answer after the month's snapshot" },
    points: {
      es: ["Después de preguntar si estás palmado, pedir la fuente ya despliega la cuenta entera: lo que entró, lo que salió y lo que queda, pieza por pieza, en español y en inglés."],
      en: ["After asking if you're broke, asking for the source now lays out the whole count: what came in, what went out and what's left, piece by piece, in Spanish and in English."],
    },
  },
  {
    version: "1.3.720", date: "2026-12-08", level: "menor",
    title: { es: "El Asesor ya entiende «taxes» en inglés", en: "The Advisor now understands “taxes” in English" },
    points: {
      es: ["Preguntar en inglés cuánto pagaste en impuestos este año ya no se queda sin respuesta: el Asesor lo enlaza con tus Impuestos y te da la cifra del año, como ya hacía en español."],
      en: ["Asking in English how much you paid in taxes this year no longer goes unanswered: the Advisor links it to your Impuestos and gives you the year's figure, as it already did in Spanish."],
    },
  },
  {
    version: "1.3.719", date: "2026-12-08", level: "menor",
    title: { es: "La cabecera de Presupuestos ya no se repite", en: "The Budgets header no longer repeats itself" },
    points: {
      es: ["Cuando no tienes ningún presupuesto, la cabecera de la tarjeta lo dice con una sola palabra: «Ninguno», sin repetir el nombre de la sección."],
      en: ["When you have no budgets, the card's header says it in a single word: “None”, without repeating the section's name."],
    },
  },
  {
    version: "1.3.718", date: "2026-12-08", level: "grande",
    title: { es: "La Bitácora, en su bandeja, y sus tarjetas se descargan", en: "The Logbook, in its tray, and its cards download" },
    points: {
      es: ["Cada tarjeta de la Bitácora vive ahora en su bandeja, con el icono de su clase junto al título, y la portada del año es la escena del faro: su torre, su haz y su barco sobre el mar.", "La tarjeta del mes trae tu año puerto a puerto, con el barco sobre el mes abierto y el faro al final, y su altura ya no salta entre tarjetas.", "El botón de descarga baja la tarjeta visible como imagen, con sus cifras tal como se contaron: la del mes, desde su fila; la de la serie, desde su cabecera."],
      en: ["Each Logbook card now lives in its tray, with its class icon beside the title, and the year's cover is the lighthouse scene: its tower, its beam and its boat over the sea.", "The month's card carries your year port to port, with the boat over the open month and the lighthouse at the end, and its height no longer jumps between cards.", "The download button saves the visible card as an image, with its figures exactly as counted: the month's, from its row; the series', from its header."],
    },
  },
  {
    version: "1.3.717", date: "2026-12-08", level: "grande",
    title: { es: "Adiós a los menús grises de Android", en: "Goodbye to Android's grey menus" },
    points: {
      es: ["Ningún menú del sistema queda en la app: la categoría del presupuesto, los filtros del Historial, la tarjeta destino, la moneda de la lista de espera y el parentesco de tus personas abren ahora una ventana de Faro, con su tema.", "La lista se lee en tarjetas con su marca y su color, y lo elegido se ve marcado antes de cerrar."],
      en: ["No system menu remains in the app: the budget category, the History filters, the destination card, the waitlist currency and your people's relation now open a Faro window, in your theme.", "The list reads as cards with their mark and colour, and your choice shows marked before you close."],
    },
  },
  {
    version: "1.3.716", date: "2026-12-08", level: "menor",
    title: { es: "El panel de Avisos, directo a su lista", en: "The Notices panel, straight to its list" },
    points: {
      es: ["La línea de estado del oído de notificaciones salió del panel: su función es muda y no tenías que lidiar con ella. El panel abre directo a tus avisos."],
      en: ["The notification ear's status line left the panel: its work is silent and you never had to deal with it. The panel opens straight to your notices."],
    },
  },
  {
    version: "1.3.715", date: "2026-12-08", level: "grande",
    title: { es: "La ciudad, en tu app y con torres nuevas", en: "The city, in your app with new towers" },
    points: {
      es: ["La ciudad ya se ve dentro de la app instalada igual que en el navegador: el suelo de la página la tapaba solo ahí, y la tapa salió.", "Y el horizonte se redibujó: torres más bajas y con diseño, retranqueos, coronas, tanques y antenas, en vez de cajas parejas."],
      en: ["The city now shows inside the installed app just as it does in the browser: the page's own ground covered it only there, and the cover is gone.", "And the skyline was redrawn: lower towers with design, setbacks, crowns, tanks and antennas, instead of plain matching boxes."],
    },
  },
  {
    version: "1.3.714", date: "2026-12-08", level: "menor",
    title: { es: "Cuatro familias, medidas y cerradas", en: "Four families, measured and closed" },
    points: {
      es: ["El alcance, el puente, la identidad y el cargo pasaron su examen de cifras: lo que el Asesor ya servía bien queda pinado en el banco, en los dos idiomas."],
      en: ["Reach, bridge, identity and charge passed their figures exam: what the Advisor already served well is now pinned in the bank, in both languages."],
    },
  },
  {
    version: "1.3.713", date: "2026-12-08", level: "grande",
    title: { es: "La ciudad de siempre, visible", en: "The usual city, visible" },
    points: {
      es: ["La ciudad gana cielo: un resplandor cálido tras las torres y una banda más alta, para que el horizonte se lea tras las tarjetas en toda pantalla.", "Las torres y sus ventanas suben de luz sin cambiar de dibujo: la misma ciudad que Faro siempre tuvo, ahora sí a la vista."],
      en: ["The city gains a sky: a warm glow behind the towers and a taller band, so the skyline reads behind the cards on every screen.", "The towers and their windows gain light without changing the drawing: the same city Faro always had, now truly in sight."],
    },
  },
  {
    version: "1.3.712", date: "2026-12-08", level: "menor",
    title: { es: "Tres familias, medidas y cerradas", en: "Three families, measured and closed" },
    points: {
      es: ["El gasto, la síntesis y el respaldo pasaron su examen de cifras: lo que ya se servía bien queda pinado en el banco, y el colchón conserva su definición de la casa (lo guardado menos el retiro)."],
      en: ["Spending, synthesis and runway passed their figures exam: what was already served well is now pinned in the bank, and the cushion keeps the house definition (savings minus retirement)."],
    },
  },
  {
    version: "1.3.711", date: "2026-12-08", level: "menor",
    title: { es: "La tasa oye su mes", en: "The rate hears its month" },
    points: {
      es: ["«¿Y en agosto?» sobre tu tasa ya mide agosto (el 10%), no repite el mes en curso; y un mes sin ingreso anotado se declara, no se disfraza."],
      en: ["'And in August?' about your rate now measures August (10%) instead of repeating the current month; and a month with no recorded income is declared, not disguised."],
    },
  },
  {
    version: "1.3.710", date: "2026-12-08", level: "menor",
    title: { es: "El día con nombre dice lo suyo", en: "A named weekday says its own dues" },
    points: {
      es: ["«¿Qué me toca pagar el sábado?» ya contesta ese día: el Internet, por $49.99. Y «¿qué me toca cobrar el viernes?» también oye su lado."],
      en: ["'What do I have to pay on Saturday?' now answers for that day: the Internet, for $49.99. And 'what do I have to collect on Friday?' hears its side too."],
    },
  },
  {
    version: "1.3.709", date: "2026-12-08", level: "menor",
    title: { es: "Dejar el súper se mide contra el súper", en: "Stopping the supermarket is measured against the supermarket" },
    points: {
      es: ["«¿Cuánto me ahorro al año si dejo de ir al súper?» ya se mide contra tu súper ($240 al mes, $2,880 al año): la palabra «ahorro» no tapa al gasto que nombras, y en inglés «supermarket» y «business» nombran tus conceptos de siempre."],
      en: ["'How much would I save in a year if I stopped going to the supermarket?' is now measured against your supermarket spending ($240 a month, $2,880 a year): the word 'save' no longer hides the spending you name, and 'supermarket' and 'business' name your usual concepts."],
    },
  },
  {
    version: "1.3.708", date: "2026-12-08", level: "menor",
    title: { es: "La escala no se traga la moneda, y la tasa se dice entera", en: "The scale no longer swallows the currency, and the rate is stated in full" },
    points: {
      es: ["«10 mil córdobas en dólares» ya se convierte en su sentido: la palabra de escala no esconde la moneda que la sigue, en español y en inglés.",
        "La tasa a secas se dice con la precisión de tu libro (36.6243), no redondeada como si fuera dinero, y «la tasa a cuánto está» también se oye."],
      en: ["'10 thousand córdobas in dollars' now converts in its own direction: the scale word no longer hides the currency that follows it, in English and Spanish.",
        "The rate on its own is stated at your book's full precision (36.6243), not rounded like money, and 'what's the exchange rate at' is heard too."],
    },
  },
  {
    version: "1.3.707", date: "2026-12-08", level: "menor",
    title: { es: "El «¿por qué te da así?» también despliega", en: "The 'why does it come out like that?' unfolds too" },
    points: {
      es: ["Tras una respuesta, preguntar «¿y eso por qué te da así?» despliega las piezas de esa cuenta, pieza por pieza, como ya hacía el «¿por qué?» directo."],
      en: ["After an answer, asking 'and why does it come out like that?' now unfolds that figure's pieces, one by one, just like the plain 'why?' already did."],
    },
  },
  {
    version: "1.3.706", date: "2026-12-08", level: "grande",
    title: { es: "Las cantidades enteras, sin ceros", en: "Whole amounts, no trailing zeros" },
    points: {
      es: ["Una cantidad entera ahora se lee entera en toda la app: «C$5,000», ya no «C$5,000.00». Los ceros que no dicen nada se van.",
        "Cuando hay centavos, la cifra los lleva siempre, como antes: «$86.30» sigue siendo «$86.30»."],
      en: ["A whole amount now reads whole across the app: “C$5,000”, no longer “C$5,000.00”. The zeros that say nothing are gone.",
        "When there are cents, the figure always carries them, as before: “$86.30” is still “$86.30”."],
    },
  },
  {
    version: "1.3.705", date: "2026-12-08", level: "grande",
    title: { es: "El presupuesto nace en su chip", en: "The budget is born on its chip" },
    points: {
      es: ["Poner un presupuesto ya no cuesta un viaje a los ajustes: la chip de Presupuestos en Central trae su propio formulario, con la categoría, el tope y su moneda, y lo escribe en el libro con un solo toque.",
        "Cambiar un tope o quitarlo sigue en la tarjeta de la categoría, en Estructura, como siempre."],
      en: ["Setting a budget no longer costs a trip to settings: the Budgets chip on Central carries its own form, with the category, the cap and its currency, and writes it into the book with one tap.",
        "Changing a cap or removing it still lives on the category's card, in Structure, as always."],
    },
  },
  {
    version: "1.3.704", date: "2026-12-08", level: "grande",
    title: { es: "La ciudad se ve, y se queda quieta", en: "The city shows, and stays still" },
    points: {
      es: ["La ciudad de Cyberpunk casi no se veía: sus torres quedaban del color del suelo. Ahora sus cuerpos, sus ventanas encendidas y su lluvia se leen en todas las pantallas, con la misma forma de siempre.",
        "Y cuando abres el Asesor, la ciudad se queda quieta: deja de moverse mientras preguntas, para que nada compita con tu pregunta."],
      en: ["The Cyberpunk city could barely be seen: its towers sat at the ground's own colour. Now its bodies, its lit windows and its rain read on every screen, with the same shapes as always.",
        "And when you open the Advisor, the city stays still: it stops moving while you ask, so nothing competes with your question."],
    },
  },
  {
    version: "1.3.703", date: "2026-12-08", level: "grande",
    title: { es: "La meta dice su blanco", en: "The goal names its target" },
    points: {
      es: ["Al crear una meta, o al editar su fila, puedes escribir su Blanco: la cifra a la que quieres llegar, en su propio campo.",
        "La fila de la meta dice su distancia bajo su barra: «Faltan … para llegar», o «Ya llegaste» cuando tu saldo alcanza el blanco. Sin blanco, la fila queda como siempre."],
      en: ["When you create a goal, or when you edit its row, you can set its Target: the figure you want to reach, in its own field.",
        "The goal's row tells its distance under its bar: the amount left to go, or “You made it” when your balance reaches the target. With no target, the row stays as it always was."],
    },
  },
  {
    version: "1.3.702", date: "2026-12-07", level: "grande",
    title: { es: "Tu palabra manda: el nombre y la respuesta", en: "Your word rules: the name and the answer" },
    points: {
      es: ["El nombre que le pongas a tu Asesor se guarda como lo digas, sin corregirlo: «Luca» ya no sale «lucia». Y también oye la otra forma: «quiero que respondas al nombre de…».",
        "Cuando el Asesor te pregunta «¿De qué fue?» o «¿De cuánto fue?», tu respuesta completa esa misma orden: un pago que te hicieron se asienta como ingreso, con su concepto y su monto.",
        "«¿Cómo me va?» ya se contesta: la pregunta del centro sirve la lectura de tu mes, también dictada con sus deformaciones."],
      en: ["The name you give your Advisor is kept just as you say it, never corrected: “Luca” no longer comes out as “lucia”. And it hears the other form too: “I want you to answer to the name…”",
        "When the Advisor asks you “What was it for?” or “How much was it?”, your answer completes that same order: a payment you received is posted as income, with its concept and its amount.",
        "“How am I doing?” is answered now: the center question serves your month's reading, even dictated with its deformations."],
    },
  },
  {
    version: "1.3.701", date: "2026-12-07", level: "grande",
    title: { es: "El calendario se mueve con tu teléfono", en: "The calendar moves with your phone" },
    points: {
      es: ["Al abrir, Faro amanece en el mes en curso de tu teléfono: el mes nuevo se abre en cero, listo para anotar, sin quedarse clavado en el mes pasado.",
        "El mes que eliges a mano se respeta al reabrir: la casa de ejemplo ya no devuelve la vista a su propio mes."],
      en: ["Faro now opens on your phone's current month: the new month starts at zero, ready for your first entry, instead of staying stuck on the month before.",
        "A month you pick by hand is respected when the app reopens: the sample house no longer pulls the view back to its own month."],
    },
  },
  {
    version: "1.3.700", date: "2026-12-07", level: "grande",
    title: { es: "La ventana entra entera y la mente dice su fallo", en: "The window arrives whole and the mind names its failure" },
    points: {
      es: ["La ventana de avisos entra y sale como una sola hoja: sus piezas ya no se pintan sueltas sobre la página mientras se mueve.",
        "Si la mente del Asesor no puede bajar, el aviso dice la causa verdadera: cuando el servidor rechaza tu pase, avisa que es la sesión, y todo fallo trae la respuesta del servidor."],
      en: ["The notices window slides in and out as one single sheet: its pieces no longer paint loose over the page while it moves.",
        "If the Advisor's mind can't download, the notice says the true cause: when the server refuses your pass, it says it's the session, and every failure carries the server's answer."],
    },
  },
  {
    version: "1.3.699", date: "2026-12-07", level: "menor",
    title: { es: "La llegada se juzga contra su meta", en: "The arrival is judged against its goal" },
    points: {
      es: ["La llegada con ritmo y meta nombrada se juzga contra esa meta, aunque la cifra venga sin signo, y guardar también se oye como «stash» y «put away»."],
      en: ["An arrival with a pace and a named goal is judged against that goal, even when the figure comes without a sign, and saving is also heard as stash and put away."],
    },
  },
  {
    version: "1.3.698", date: "2026-12-07", level: "menor",
    title: { es: "Cada medida se mide en su mes", en: "Each measure is measured in its own month" },
    points: {
      es: ["El ritmo diario de un mes nombrado se mide en ese mes, y la media de un gasto se mide sobre los meses en que ese gasto aparece, sin repartirla entre meses ajenos."],
      en: ["A named month's daily pace is measured in that month, and a spend's average is measured over the months where that spend appears, without spreading it over months that aren't its own."],
    },
  },
  {
    version: "1.3.697", date: "2026-12-07", level: "menor",
    title: { es: "La lista de destinatarios se dice entera", en: "The recipients list is said whole" },
    points: {
      es: ["«¿A quién le mando plata y cada cuánto?» trae la lista entera, cada persona con su total y su ritmo, y la última remesa dice su fecha en palabras y en su forma corta."],
      en: ["“Who do I send money to and how often?” brings the whole list, each person with their total and their pace, and the last remittance says its date in words and in its short form."],
    },
  },
  {
    version: "1.3.696", date: "2026-12-07", level: "menor",
    title: { es: "La propuesta nombra sus partes", en: "The proposal names its parts" },
    points: {
      es: ["«Mándale 50 a mamá y 30 a Carlos» se propone como dos remesas nombradas, y un envío con su desglose («120: 70 de comida y 50 de medicina») se dice entero, parte por parte."],
      en: ["“Send 50 to mom and 30 to Carlos” is proposed as two named remittances, and a send with its breakdown (“120: 70 for food and 50 for medicine”) is said whole, part by part."],
    },
  },
  {
    version: "1.3.695", date: "2026-12-07", level: "menor",
    title: { es: "El pago en su día también mira el resto del mes", en: "A payment on its day also looks at the rest of the month" },
    points: {
      es: ["«¿Puedo pagar 200 el 25?» ya no cierra en el día: si el pago cabe y una cuota rompe el mes después, el veredicto la nombra con su cifra y el saldo en que quedarías."],
      en: ["“Can I pay 200 on the 25th?” no longer closes on the day: if the payment fits and a due breaks the month later, the verdict names it with its figure and the balance you'd end at."],
    },
  },
  {
    version: "1.3.694", date: "2026-12-07", level: "menor",
    title: { es: "El seguimiento estrecha por vida y cuenta sus líneas", en: "A follow-up narrows by life and counts its lines" },
    points: {
      es: ["«Y en gasolina?» ya no cae en el servicio de la casa sin líneas: estrecha a tu gasolina viva, con su total y su cuenta de líneas.",
        "La unión «comida y gasolina» suma sus dos partes también en español, y «without the market» excluye tu Mercado anotado."],
      en: ["“And on gas?” no longer lands on the lineless home gas service: it narrows to your live fuel, with its total and its line count.",
        "The “food and gas” union adds its two parts in Spanish too, and “without the market” excludes your recorded Mercado."],
    },
  },
  {
    version: "1.3.693", date: "2026-12-07", level: "menor",
    title: { es: "Lo nombrado sin tope también tiene su cerca", en: "A named thing with no cap gets its fence too" },
    points: {
      es: ["«¿Ya me pasé del presupuesto de ropa?» ya no contesta por otra categoría: dice que la ropa no tiene tope fijado y cuenta lo que llevas en ella este mes.",
        "Y «house» nombra a tu casa como «home», y tu presupuesto de remesas dice su ausencia con lo enviado del mes."],
      en: ["“Am I over my clothes budget?” no longer answers with another category: it says clothes carry no set cap and counts what you've spent on them this month.",
        "And “house” names your home like “home” does, and your remittance budget states its absence with the month's sends."],
    },
  },
  {
    version: "1.3.692", date: "2026-12-07", level: "menor",
    title: { es: "La llegada con ritmo se suma, no se camina", en: "Arrival with a pace adds up, it doesn't walk" },
    points: {
      es: ["«Si guardo 50 a la semana, ¿con cuánto llego a fin de año?» ya suma tu guardado de hoy más los aportes que caben: la llegada con ritmo es la proyección, no la caminata del saldo.",
        "Y el mes con su día es el horizonte en ese día: «hasta el 1 de diciembre» cuenta 5 semanas completas, no el mes entero."],
      en: ["“If I put away 50 a week, how much will I have by the end of the year?” now adds today's savings plus the set-asides that fit: arrival with a pace is the projection, not the balance walk.",
        "And a month with its day is the horizon on that day: “until December 1st” counts 5 whole weeks, not the full month."],
    },
  },
  {
    version: "1.3.691", date: "2026-12-07", level: "menor",
    title: { es: "Los envíos se suman por su tramo", en: "Sends add up over their span" },
    points: {
      es: ["«En la primera quincena de octubre, ¿cuánto mandé?» ya parte el mes nombrado: trae solo los envíos de esa quincena, con su conteo.",
        "Y «entre septiembre y octubre» suma el tramo entero de los dos meses, no solo el primero que se nombra."],
      en: ["“How much did I send in the first half of October?” now splits the named month: it brings only that half's sends, with their count.",
        "And “between september and october” sums the whole two-month span, not just the first month named."],
    },
  },
  {
    version: "1.3.690", date: "2026-12-07", level: "menor",
    title: { es: "La subida se pregunta desnuda, con su nombre de la calle", en: "A rise can be asked bare, by its street name" },
    points: {
      es: ["«El gym subio?» y «y la revista? subio?» ya contestan de su propia serie: «gym» nombra a tu gimnasio y «magazine» a tu revista, sin pedir la palabra «suscripción» ni «precio».",
        "Y la clase inglesa cuenta entera: «how much did I spend on subscriptions this month?» trae el total de la clase, como su gemela en español."],
      en: ["“Did the gym go up?” and “and the magazine? did it go up?” now answer from their own series: “gym” names your gym and “magazine” your magazine series, without asking for the word “subscription” or “price”.",
        "And the English class counts whole: “how much did I spend on subscriptions this month?” brings the class total, like its Spanish twin."],
    },
  },
  {
    version: "1.3.689", date: "2026-12-07", level: "menor",
    title: { es: "La deuda nombrada se nombra con su saldo", en: "A named debt is named with its balance" },
    points: {
      es: ["El ensayo de una deuda nombrada sigue corriendo el plan entero, pero el veredicto ya nombra esa deuda con su saldo: «de ese total, la Visa que nombras son $600.00», y dice que el ensayo corre entero.",
        "Y cuando nombras dos deudas juntas («entre la visa y el banco, ¿cuánto ando debiendo?»), la respuesta trae las dos partes y su suma."],
      en: ["A trial naming one debt still runs the whole plan, but the verdict now names that debt with its balance: “of that total, the Visa you name is $600.00”, and says the trial runs whole.",
        "And when you name two debts together (“between the visa and the bank, how much am I in for?”), the answer brings both parts and their sum."],
    },
  },
  {
    version: "1.3.688", date: "2026-12-07", level: "menor",
    title: { es: "Las fechas se dicen en dos formas", en: "Dates are said in two forms" },
    points: {
      es: ["Cada fecha que el Asesor nombra sale en palabras y en su forma corta entre paréntesis: «vence el 28 de octubre de 2026 (2026-10-28)», sin ambigüedad de año ni de orden.",
        "La cuenta de días en inglés oye sus formas de la calle: «how many days till it's due?», «in how many days does Carlos have to pay me back?» y «what's the date 10 days from now?»."],
      en: ["Every date the Advisor names comes in words and in its short form in parentheses: “due October 28, 2026 (2026-10-28)”, with no ambiguity of year or order.",
        "The English day count hears its street forms: “how many days till it's due?”, “in how many days does Carlos have to pay me back?” and “what's the date 10 days from now?”."],
    },
  },
  {
    version: "1.3.687", date: "2026-12-07", level: "menor",
    title: { es: "El gusto con monto se juzga con su cifra", en: "A treat with an amount is judged with its figure" },
    points: {
      es: ["Preguntar por un gusto con monto («¿puedo gastar 500 en gustos?», «¿me puedo volar mil en gustos?») ya no recibe la capacidad pelada: el veredicto nombra tu cifra y la juzga contra el libre y contra la regla, en las dos lenguas.",
        "Y el cine se encuentra también como “movies”: la historia del mes lo nombra con su cifra en inglés igual que en español."],
      en: ["Asking about a treat with an amount (“can I spend 500 on treats?”, “can I blow a grand on fun stuff?”) no longer gets the bare capacity back: the verdict names your figure and judges it against your free money and the rule, in both languages.",
        "And the movies are found as “movies” too: the month's history names them with their figure in English just as in Spanish."],
    },
  },
  {
    version: "1.3.686", date: "2026-12-07", level: "menor",
    title: { es: "El porqué despliega las líneas", en: "The why unfolds the lines" },
    points: {
      es: ["Al preguntar de dónde sale una cifra, el despliegue ya no repite el total pelado: abre la pieza en las líneas que la componen, con su día.",
        "Y la cifra nombrada sin conversación («me dijiste que gasté 340 en súper, ¿de dónde salió?») se despliega de tu libro igual, en las dos lenguas."],
      en: ["When you ask where a figure comes from, the unfolding no longer repeats the bare total: it opens the piece into the lines that compose it, with their day.",
        "And a figure named with no conversation going (“you told me I spent 340 on groceries, where'd that number come from?”) unfolds from your book just the same, in both languages."],
    },
  },
  {
    version: "1.3.685", date: "2026-12-07", level: "menor",
    title: { es: "La cuenta de origen dice el monto", en: "The source account speaks the amount" },
    points: {
      es: ["Al preguntar de qué cuenta sale un pago, la respuesta ya nombra el monto: el de tu pregunta, o el del pago que nombras, leído de tu libro.",
        "La forma corta también entra: «voy a sacar 15 para un taxi, ¿de cuál?» recibe su respuesta con los $15.00 dichos."],
      en: ["When you ask which account a payment comes from, the answer now names the amount: the one in your question, or the named payment's, read from your book.",
        "The short form gets in too: “I'm taking out 15 for a cab, from which one?” gets its answer with the $15.00 spoken."],
    },
  },
  {
    version: "1.3.684", date: "2026-12-07", level: "menor",
    title: { es: "Lo que falta, con su parte contada", en: "What's missing, with its countable part" },
    points: {
      es: ["Preguntar por tu patrimonio ya no recibe la suma de todo tu dinero: cuenta tus ahorros contra tus deudas y nombra el dato que falta, el valor de tus bienes.",
        "Cuando el dato no vive en tu libro, la respuesta cuenta la parte que sí vive: lo que Carlos te debe al preguntar por su cuenta, la tasa anotada en tu Mesa al preguntar por la de la calle, y el préstamo sin tasa al preguntar por su interés."],
      en: ["Asking your net worth no longer gets the sum of all your money: it counts your savings against your debts and names the missing fact, the value of your things.",
        "When the fact doesn't live in your book, the answer counts the part that does: what Carlos owes you when you ask about his account, the rate recorded at your Exchange desk when you ask for the street rate, and the loan recorded without a rate when you ask about its interest."],
    },
  },
  {
    version: "1.3.683", date: "2026-12-07", level: "grande",
    title: { es: "El bolsillo aterriza exacto", en: "The pocket lands exactly" },
    points: {
      es: ["Al pasar de un bolsillo de Ahorros a otro, deslizando o tocando su caja, la banda se asienta con su principio a la vista, debajo de la barra: ya no te deja a mitad de la pantalla con el contenido escondido arriba.",
        "El desplazamiento es el mismo en los dos caminos, el desliz del anillo y el toque, y llega hasta el principio del widget, no solo hasta donde se asoma su caja."],
      en: ["When you move from one savings pocket to another, by swiping or by tapping its card, the band now settles with its start in view, below the top bar: it no longer leaves you mid-screen with the content hidden above.",
        "The scroll is the same on both paths, the ring swipe and the tap, and it lands at the start of the widget, not just where its detail box peeks in."],
    },
  },
  {
    version: "1.3.682", date: "2026-12-07", level: "grande",
    title: { es: "La ventana entera se mueve, y los iconos dicen su nombre", en: "The whole window moves, and the icons say their name" },
    points: {
      es: ["Al jalar la ventana de avisos para cerrarla, ahora se mueve la ventana entera, con su marco y su fondo, no solo el contenido de adentro.",
        "Los botones de solo icono de las tarjetas del catálogo y de los subconceptos dicen su nombre al presionarlos y al pasar el cursor sobre ellos: ya no hay que adivinar qué hace cada uno."],
      en: ["When you pull the notices window to close it, the whole window now moves, frame and background included, not just the content inside.",
        "The icon-only buttons on the catalogue and subcategory cards say their name when you press them and when the cursor hovers over them: no more guessing what each one does."],
    },
  },
  {
    version: "1.3.681", date: "2026-12-07", level: "grande",
    title: { es: "La mente del Asesor por fin baja", en: "The Advisor's mind finally downloads" },
    points: {
      es: ["Bajar la mente ya no se corta a mitad de camino: baja en tajadas pequeñas que se guardan en tu teléfono en cuanto llegan. Si Faro se cierra o se corta la conexión, el próximo intento sigue donde quedó, sin empezar de cero.",
        "Antes cada pedazo viajaba entero por la pantalla y, si algo lo interrumpía, no quedaba guardado nada: por eso te sacaba y te pedía la huella una y otra vez, sin bajar nada."],
      en: ["Getting the mind no longer dies halfway: it downloads in small slices that are stored on your phone as they arrive. If Faro closes or the connection drops, the next try picks up where it left off instead of starting over.",
        "Before, each piece traveled whole through the screen and, if anything interrupted it, nothing was kept: that's why it kept throwing you out and asking for your fingerprint over and over, without downloading anything."],
    },
  },
  {
    version: "1.3.680", date: "2026-12-07", level: "menor",
    title: { es: "Las veces cuentan el libro entero", en: "The counts read the whole book" },
    points: {
      es: ["Preguntar «¿cuántas veces he pagado la renta?» ya no contesta solo este mes: sin mes nombrado, el conteo lee tu libro entero. La cadencia dice también el monto cuando cada cobro vale lo mismo, la lista de suscripciones oye «¿a qué cosas estoy suscrito?», y en inglés coffee, salary y grocery shopping ya encuentran su cosa."],
      en: ["Asking “how many times have I paid the rent?” no longer answers just this month: with no month named, the count reads your whole book. The cadence also says the amount when every charge is the same, the subscription list hears “what am I subscribed to?”, and in English coffee, salary and grocery shopping now find their thing."],
    },
  },
  {
    version: "1.3.679", date: "2026-12-07", level: "menor",
    title: { es: "El plan de deudas se lee en el camino", en: "The debt plan reads along the way" },
    points: {
      es: ["El Asesor ahora lee tu plan en el mes que nombras: cuánto deberás en marzo, cuánto habrás pagado a fin de año, y la fecha de salida con lo que queda y tu ritmo."],
      en: ["The Advisor now reads your plan at the month you name: how much you'll owe in March, how much you'll have paid by year end, and the payoff date with what's left and your pace."],
    },
  },
  {
    version: "1.3.678",
    date: "2026-12-07",
    level: "grande",
    topic: "preguntar-asesor",
    title: {
      es: "La misma pregunta, en su tiempo",
      en: "The same question, in its own time",
    },
    points: {
      es: [
        "La ventana que nombras manda: «¿cómo voy esta semana?» y «¿cómo voy este año?» se leen en su ventana, ya no con la lectura del mes.",
        "«¿Cuántas compras hice?» ya se oye: el conteo cuenta compras en la semana, el mes o el año que nombres.",
        "«¿Crees que voy a terminar pobre el próximo año?» lo lee el camino, que declara hasta dónde llega; y una pregunta tuya ya nunca se lee como una corrección de la anterior.",
      ],
      en: [
        "The window you name rules: \"How are my finances this week?\" and \"this year?\" are read in their window, no longer with the month's reading.",
        "\"How many purchases did I make?\" is heard now: the count counts purchases in the week, month or year you name.",
        "\"Will I end up broke next year?\" is read by the walk, which declares how far it reaches; and a question of yours is never read as a correction of the previous one again.",
      ],
    },
  },
  {
    version: "1.3.677",
    date: "2026-12-07",
    level: "menor",
    title: {
      es: "La etiqueta de la comparación, entera",
      en: "The comparison label, whole",
    },
    points: {
      es: [
        "La etiqueta de la comparación ya no se corta con puntos suspensivos: «El mes pasado» se lee entero y la barra cede el espacio.",
      ],
      en: [
        "The comparison label no longer gets cut with an ellipsis: \"Last month\" reads whole and the bar yields the room.",
      ],
    },
  },
  {
    version: "1.3.676",
    date: "2026-12-07",
    level: "grande",
    topic: "preguntar-asesor",
    title: {
      es: "La lectura abierta: pregúntale por un tema",
      en: "The open reading: ask it by topic",
    },
    points: {
      es: [
        "«¿Qué debo saber sobre mis gastos?» ya tiene respuesta: el relato de ese tema, con sus cifras.",
        "«¿Qué no sabes de mis deudas?» también: el Asesor dice lo que tu libro no guarda de ese tema.",
        "Y «¿será que me quedo pobre a fin de año?» lo lee el camino de tu saldo, hasta donde el camino llega.",
      ],
      en: [
        "\"What should I know about my expenses?\" now gets an answer: the reading of that topic, with its figures.",
        "\"What don't you know about my debts?\" too: the Advisor says what your book doesn't hold on that topic.",
        "And \"will I be broke by the end of the year?\" is read by your balance's walk, as far as the walk reaches.",
      ],
    },
  },
  {
    version: "1.3.675",
    date: "2026-12-07",
    level: "menor",
    title: {
      es: "La fila de las manos, en una línea",
      en: "The thumbs row, on one line",
    },
    points: {
      es: [
        "Al votar una respuesta, las gracias toman el asiento de la pregunta: «Anotado. Gracias.» se lee entero, en una línea, y la mano elegida se queda con el color de la casa.",
      ],
      en: [
        "When you vote on an answer, the thanks take the question's seat: \"Noted. Thank you.\" reads whole, on one line, and the chosen thumb keeps the house color.",
      ],
    },
  },
  {
    version: "1.3.674",
    date: "2026-12-07",
    level: "grande",
    topic: "queda",
    title: {
      es: "Queda rehecha y las fechas en voz humana",
      en: "Left remade, and dates in a human voice",
    },
    points: {
      es: [
        "La ventana de Queda muestra su cuenta entera: cada pago con su nombre y su día, y el total con la voz fuerte.",
        "Las fechas del día a día se dicen como las dice la gente: «hoy», «mañana», «11 dic».",
        "Los colores de las burbujas se calman un paso: el color que eliges es el que se presenta.",
        "El índice del Manual y estas Novedades viven en sus bandejas, con el título entero en su línea.",
      ],
      en: [
        "The Left window shows its whole math: each payment with its name and day, and the total in the strong voice.",
        "Everyday dates are said the way people say them: \"today\", \"tomorrow\", \"Dec 11\".",
        "The bubble colors calm down one step: the color you pick is the color you get.",
        "The Manual's index and these Notes live in their trays now, with the whole title on its line.",
      ],
    },
  },
  {
    version: "1.3.673",
    date: "2026-12-07",
    level: "menor",
    title: {
      es: "La calculadora oye las cuentas pegadas",
      en: "The calculator hears glued arithmetic",
    },
    points: {
      es: [
        "El Asesor ya entiende «8x2» sin espacios, también a medias («8x 2», «8 x2») y en cadena («8x2x3»).",
      ],
      en: [
        "The Advisor now understands «8x2» with no spaces, half-glued too («8x 2», «8 x2»), and chained («8x2x3»).",
      ],
    },
  },
  {
    version: "1.3.672",
    date: "2026-12-06",
    level: "grande",
    topic: "ventana-avisos",
    title: {
      es: "La ventana se abre sin pelear con el teléfono",
      en: "The window opens without fighting the phone",
    },
    points: {
      es: [
        "El desliz que abre los avisos vale desde el lado izquierdo, sin pelear con el gesto de tu teléfono.",
        "Tu aviso, el borrador y la pausa se abren como una ventana encima: «Lo próximo» no se mueve.",
        "Las filas que se desplazan de lado siguen siendo suyas: su desliz no abre la ventana.",
      ],
      en: [
        "The swipe that opens the notices works from the left side, without fighting your phone's gestures.",
        "Your notice, the draft and the pause open as a sheet on top: \"Next up\" stays put.",
        "Rows that scroll sideways stay their own: a swipe across them does not open the window.",
      ],
    },
  },
  {
    version: "1.3.668",
    date: "2026-12-06",
    level: "menor",
    title: {
      es: "Los «si» nombran cada cifra",
      en: "The what-ifs name every figure",
    },
    points: {
      es: [
        "Si preguntas «si pago 100 de luz y 60 de agua», la respuesta nombra cada monto, no solo la suma.",
        "Si una línea sube de precio o te bajan el sueldo, la respuesta dice también en cuánto queda tu mes.",
      ],
      en: [
        "If you ask “if I pay 100 for power and 60 for water,” the answer names each amount, not just the sum.",
        "If a line's price rises or your pay drops, the answer also says where your month lands.",
      ],
    },
  },
  {
    version: "1.3.667",
    date: "2026-12-06",
    level: "grande",
    topic: "ventana-avisos",
    title: {
      es: "La ventana de avisos se abre con un gesto",
      en: "The notices window opens with a gesture",
    },
    points: {
      es: [
        "La perilla de avisos ya no brinca: sigue la línea divisora del encabezado todo el tiempo, sube cuando bajas y baja cuando subes.",
        "Desliza el dedo desde el borde izquierdo de la pantalla para abrir los avisos en cualquier página, y jala la ventana hacia la izquierda para cerrarla. La ✕ y el botón de atrás siguen cerrándola.",
        "Al fijar un aviso, una tarjeta en el centro te dice que quedó arriba de todo en Central, y el pin de fijar es un paso más chico.",
      ],
      en: [
        "The notices knob no longer jumps: it follows the header's divider line the whole time, rising as you scroll down and coming back as you scroll up.",
        "Swipe from the left edge of the screen to open the notices on any page, and pull the window leftward to close it. The ✕ and the back button still close it too.",
        "When you pin a notice, a card in the center tells you it now sits at the very top of Desk, and the pin button is one step smaller.",
      ],
    },
  },
  {
    version: "1.3.666",
    date: "2026-12-06",
    level: "menor",
    title: {
      es: "Los rankings oyen la pregunta como viene dicha",
      en: "Rankings hear the question the way it's asked",
    },
    points: {
      es: [
        "Quién debe más ya se pregunta en plural («the people who owe me»), la tarjeta con más saldo sin el «es mi» («¿cuál tarjeta tiene más saldo?»), y la fuente que más aportó con su clítico («¿de dónde me entró más plata?»): las tres formas callaban con la respuesta sentada en el libro.",
        "Ordenar tus ingresos de mayor a menor («rank my income») ya ordena las fuentes agregadas y no la línea suelta, y «grocery store» es el súper de la calle: lo gastado ahí mide tu súper, no la clase de tiendas.",
      ],
      en: [
        "Who owes the most can now be asked in the plural (“the people who owe me”), the card carrying the biggest balance without the “of my” frame, and the source that brought in the most with its natural phrasing: all three forms used to go unanswered with the answer sitting in the book.",
        "Ranking your income from biggest to smallest now ranks the aggregated sources instead of the single biggest line, and “grocery store” is the street name for your supermarket run: spending there measures your groceries, not the stores class.",
      ],
    },
  },
  {
    version: "1.3.665",
    date: "2026-12-06",
    level: "menor",
    title: {
      es: "La regla 50·30·20 oye el reparto en tus palabras",
      en: "The 50·30·20 rule hears the split in your words",
    },
    points: {
      es: [
        "El reparto de la regla ya se pide como se habla: «cuánto me toca gastar en lo básico según el 50 30 20» y «cuánto me toca para gustos» abren con la cifra que la regla deja para ese cubo, y la firma de la regla ya no se lee como un gasto de $50.",
        "Y dos preguntas de tu historial ganan su oído en inglés: lo gastado en salidas mide la salida y no el mes entero, y «the salary that came in» trae la lista de entradas del mes que nombras.",
      ],
      en: [
        "The rule's split can now be asked the way people talk: “how much am I supposed to spend on the basics by 50 30 20” and “how much do I get for fun stuff?” open with the figure the rule leaves for that bucket, and the rule's signature is no longer read as a $50 expense.",
        "And two history questions gain their English hearing: spending on going out measures the night out, not the whole month, and “the salary that came in” brings the list of that month's income.",
      ],
    },
  },
  {
    version: "1.3.664",
    date: "2026-12-06",
    level: "menor",
    title: {
      es: "La ventana de avisos ya no mueve lo de atrás",
      en: "The notices window no longer moves what's behind it",
    },
    points: {
      es: [
        "Con la ventana de avisos abierta, arrastrar el dedo sobre la franja atenuada, el encabezado, la parte de abajo o la propia lista ya no desplaza la pantalla que está detrás: el gesto muere en la ventana, como debe ser.",
        "La lista de avisos sigue desplazándose por dentro con normalidad, y al llegar a su principio o a su fin el arrastre ya no se pasa a la pantalla de atrás.",
      ],
      en: [
        "With the notices window open, dragging a finger over the dimmed strip, the header, the bottom zone or the list itself no longer scrolls the screen behind it: the gesture dies in the window, as it should.",
        "The notices list still scrolls inside as always, and at its top or bottom edge the drag no longer hands itself to the screen behind.",
      ],
    },
  },
  {
    version: "1.3.663",
    date: "2026-12-06",
    level: "menor",
    title: {
      es: "La plata también es dinero",
      en: "“Plata” is money too",
    },
    points: {
      es: [
        "El Asesor ya oye el nombre de la calle del dinero: «sumame toda mi plata», «¿cuánta plata tengo?» y «mi plata toda, ¿cuánto es?» reciben el total con sus tres bolsas, igual que sus gemelas con «dinero».",
        "Y la suma de la bolsa dicha en inglés («what's the savings come to») cae en ahorros con su cifra, no en una lectura de un cargo que no pediste.",
      ],
      en: [
        "The Advisor now hears the everyday word for money: “add up all my money”, “how much cash have I got?” and the inverted orders receive the total with its three bags, just like their formal twins.",
        "And the savings sum asked the English way (“what's the savings come to”) lands in savings with its figure, not in a charge reading you never asked for.",
      ],
    },
  },
  {
    version: "1.3.662",
    date: "2026-12-06",
    level: "grande",
    title: {
      es: "Lo nuevo te llega solo, y la ventana obedece",
      en: "New versions reach you on their own, and the window obeys",
    },
    points: {
      es: [
        "La perilla nueva de los avisos, el punto sobre la línea divisora, ya estaba publicada y tu teléfono seguía con la pestaña anterior: la sesión no recargaba. Ahora Faro busca la actualización cada vez que vuelve al frente y entra solo en cuanto está lista, sin interrumpirte a media escritura.",
        "Con la ventana de avisos abierta, el botón de atrás la cierra primero, plegándose con su transición, también por la ruta de la cáscara de Android, que era la que fallaba. Solo con la ventana ya cerrada el botón hace su trabajo normal.",
        "La pregunta de salida y el paso atrás de siempre quedan intactos: nada cambia cuando la ventana está cerrada.",
      ],
      en: [
        "The new notices knob, the dot on the divider line, was already published and your phone still showed the old tab: the session never reloaded. Faro now checks for the update every time it comes back to the front and steps into it as soon as it is ready, without interrupting you mid-writing.",
        "With the notices window open, the Back button closes it first, folding away with its transition, also on the Android shell's route, which was the one that failed. Only with the window already closed does the button do its normal work.",
        "The exit question and the usual step back stay exactly as they were: nothing changes while the window is closed.",
      ],
    },
  },
  {
    version: "1.3.661",
    date: "2026-12-06",
    level: "menor",
    title: {
      es: "Afirmar también es preguntar",
      en: "Stating it is asking too",
    },
    points: {
      es: [
        "Si afirmas un pago en inglés —«I already paid the internet, right?»—, el Asesor juzga tu afirmación igual que en español: confirma el pago con su línea o te corrige con la cuota que sigue viva.",
        "«When's my card due?» ya se oye entero: la contracción entra por la misma puerta que «when is» y la fecha de tu cuota se sirve como siempre.",
      ],
      en: [
        "If you state a payment in English —“I already paid the internet, right?”— the Advisor judges your claim just as in Spanish: it confirms the payment with its line or corrects you with the due that is still live.",
        "“When's my card due?” is now heard whole: the contraction comes through the same door as “when is” and your due date is served as always.",
      ],
    },
  },
  {
    version: "1.3.660",
    date: "2026-12-06",
    level: "grande",
    title: {
      es: "La ventana de avisos, acabada",
      en: "The notices window, finished",
    },
    points: {
      es: [
        "La perilla de los avisos es ahora un punto con la campana en el color de tu tema, sentado sobre la línea que divide el título: duerme a media presencia y despierta entera con su cuenta en una insignia cuando algo te espera.",
        "Abajo en la ventana vive su widget: «Lo próximo» te dice el vencimiento más cercano con su monto y su día en palabras («Vence mañana»), cuánto sale esta semana y, si hay borradores esperando, su puerta a la Bandeja.",
        "Fijar un aviso es tocar su clip, sin más texto; descartarlo es deslizarlo a la derecha, y la ventana te pregunta antes y te dice dónde queda: en el área de descarte, al final de la misma ventana. El botón de atrás también cierra la ventana, sin cerrar la app.",
        "La Bitácora dice solo lo esencial, en una línea cada cosa: su anuncio en Central trae la estrella junto al título y ningún texto se parte, y lo que la pantalla ya no repite vive entero en su tema del Manual.",
      ],
      en: [
        "The notices knob is now a dot with the bell in your theme's color, seated on the line that divides the title: it sleeps at half presence and wakes whole with its count in a badge when something waits for you.",
        "Down in the window lives its widget: “Next up” tells you the nearest due payment with its amount and its day in words (“Due tomorrow”), how much goes out this week and, when drafts are waiting, its door to the Tray.",
        "Pinning a notice is tapping its clip, no extra text; discarding it is sliding it right, and the window asks first and tells you where it lands: the discard area, at the end of that same window. The back button also closes the window, without closing the app.",
        "The Logbook says only what matters, one line each: its card in Central carries the star beside the title and no text breaks, and what the screen no longer repeats lives whole in its Manual topic.",
      ],
    },
  },
  {
    version: "1.3.659",
    date: "2026-12-06",
    level: "menor",
    title: {
      es: "La forma de preguntar ya no cierra la cuenta",
      en: "How you ask no longer closes the sum",
    },
    points: {
      es: [
        "«Ayudame a saber cuanto es 2 + 782 - 29» ya sirve su cuenta, igual que la forma desnuda: la envoltura de ayuda, en español y en inglés («let me know», «help me figure out»), ya no cierra el oído del Asesor.",
        "Y si el dictado rompe la palabra de la pregunta («cuanto as», «cuanrtl as»), la cuenta sirve igual: la palabra que no nombra nada de tu libro es envoltura, no contenido. Lo que sí nombra algo de tu libro sigue siendo de su familia: «gaste 100 + 50 en el super» lo sigue juzgando tu queda, no la calculadora.",
      ],
      en: [
        "“Help me figure out how much is 2 + 782 - 29” now serves its sum, same as the bare form: the helping wrapper, in English and in Spanish (“ayudame a saber”, “dejame saber”), no longer closes the Advisor's ear.",
        "And if dictation breaks the question's own word (“cuanrtl as”), the sum still serves: a word that names nothing in your book is wrapper, not content. What does name something in your book still belongs to its family: “I spent 100 + 50” is still judged against your money left, not by the calculator.",
      ],
    },
  },
  {
    version: "1.3.658",
    date: "2026-12-06",
    level: "menor",
    title: {
      es: "La mente del Asesor, a la vista",
      en: "The Advisor's mind, in plain sight",
    },
    points: {
      es: [
        "El botón para bajar la mente del Asesor ya no espera a que una pregunta falle: vive fijo en la caja, en su renglón «Mente», hasta que la bajas una vez con Wi‑Fi.",
      ],
      en: [
        "The button to get the Advisor's mind no longer waits for a question to fail: it stays in the box, on its own “Mind” row, until you download it once on Wi‑Fi.",
      ],
    },
  },
  {
    version: "1.3.657",
    date: "2026-12-06",
    level: "menor",
    title: {
      es: "Ajustes también baja de un toque",
      en: "Settings gets the jump-to-bottom arrow too",
    },
    points: {
      es: [
        "La flecha que te lleva al fondo de la pantalla llega también a Ajustes, sentada junto a la de subir, como ya estaba en Central, en Estudio y en el Asesor: la lista de ajustes es larga y bajarla a pulso costaba lo suyo.",
        "Al llegar al fondo, la flecha de bajar se apaga sola: un botón que no lleva a ninguna parte no se ofrece. La de subir sigue naciendo cuando ya bajaste un tramo, igual que en las demás pantallas.",
      ],
      en: [
        "The arrow that takes you to the bottom of the screen now lives in Settings too, sitting beside the back-to-top arrow, just as it already did on Central, in the Studio and in the Advisor: the settings list is long and thumbing your way down cost real effort.",
        "Once you reach the bottom, the down arrow switches itself off: a button that goes nowhere is never offered. The up arrow still appears once you have scrolled a stretch, same as on the other screens.",
      ],
    },
  },
  {
    version: "1.3.656",
    date: "2026-12-06",
    level: "menor",
    title: {
      es: "«Mayor» ya no se lee como el mes de mayo",
      en: "“Biggest” no longer reads as a month",
    },
    points: {
      es: [
        "«¿Cuál es mi mayor gasto?» callaba: el motor leía el mes de mayo dentro de la palabra «mayor» y buscaba el extremo en un mes sin líneas. El superlativo más común ya sirve en toda la familia de extremos, con su mes nombrado cuando lo nombras de verdad.",
        "Si afirmas un extremo falso («mi mayor gasto fue el apartado»), el Asesor corrige con las dos cifras: lo apartado es ahorro, no gasto, y el gasto mayor es otro. Y «¿cuántas veces me han cobrado…?» cuenta tu historial entero, no solo este mes.",
      ],
      en: [
        "“What is my biggest expense?” went unanswered: the engine read the month of May inside the Spanish word for “biggest” and looked for the extreme in a month with no lines. The most common superlative now works across the extremes family, with its named month when you truly name one.",
        "If you state a false extreme (“my biggest expense was the set-aside”), the Advisor corrects it with both figures: a set-aside is savings, not an expense, and the biggest expense is another line. And “how many times have I been charged…?” counts your whole history, not just this month.",
      ],
    },
  },
  {
    version: "1.3.655",
    date: "2026-12-06",
    level: "menor",
    title: {
      es: "El pago que te cayó es tu paga, no tu último gasto",
      en: "The pay that landed for you is your paycheck, not your last expense",
    },
    points: {
      es: [
        "«¿Cuándo me cayó el último pago?» ya no recibe tu último gasto como si fuera tu paga: la familia enseña el último ingreso, con su línea y su fecha. Y la última remesa a una persona se enseña con su línea también en inglés, no con la suma del mes.",
        "El total mandado a una persona ahora dice el patrón entero: si todos los envíos valen lo mismo, el veredicto lo dice («dos envíos de $170.00»), no solo la suma.",
      ],
      en: [
        "“When did my last paycheck land?” no longer gets your last expense as if it were your pay: the family shows the last income, with its line and its date. And the last remittance to a person is shown with its line in English too, not with the month's sum.",
        "The total sent to a person now states the whole pattern: when every send is worth the same, the verdict says so (“two sends of $170.00 each”), not just the sum.",
      ],
    },
  },
  {
    version: "1.3.654",
    date: "2026-12-06",
    level: "menor",
    title: {
      es: "Lo que tu libro no anota, no se inventa",
      en: "What your book doesn't record isn't invented",
    },
    points: {
      es: [
        "El medio de pago no vive en tus líneas: «¿cuál fue mi gasto más caro pagando en efectivo?» ya no recibe tu gasto mayor del historial como si el medio no se hubiera nombrado; la familia declara el hueco. Lo mismo con el banco que custodia tu retiro, la tasa del dólar en diciembre y el envío que cobra una tienda: dato que no está, dato que se declara.",
        "Las órdenes y los consejos ya no se disfrazan de cuentas: «cámbiame la renta a 500» no es un chequeo de gasto, «¿cuántas tarjetas me van a aprobar?» no se contesta con las que tienes, y «¿qué gasto debería recortar?» no recibe la línea mayor a secas. Y la comparación contra un mes vacío ya no se sirve con el tramo de otro mes.",
      ],
      en: [
        "The payment means doesn't live in your lines: “what was my priciest expense paid in cash?” no longer gets your biggest expense ever as if the means hadn't been named; the family declares the gap. Same with the bank that holds your retirement money, the dollar's rate in December and a store's shipping charge: a fact that isn't there gets declared, not invented.",
        "Orders and advice no longer dress up as math: “change my rent to 500” isn't a spending check, “how many cards am I going to get approved for?” isn't answered with the ones you hold, and “which expense should I cut?” doesn't just get the biggest line. And a comparison against an empty month is no longer served with another month's stretch.",
      ],
    },
  },
  {
    version: "1.3.653",
    date: "2026-12-06",
    level: "menor",
    title: {
      es: "Cada pregunta se juzga contra el libro que sí tienes",
      en: "Every question is judged against the book you actually have",
    },
    points: {
      es: [
        "La deuda nombrada manda: «si pago 200 al mes a la deuda del carro» ya no corre el ensayo sobre todas tus deudas si no tienes deuda del carro, y «¿cuándo termino de pagar la tarjeta?» o «a Carlos» ya no reciben la fecha del plan de otra deuda. La tasa del año pasado y la tasa promedio de un país se declaran como lo que son: datos que tu libro no guarda.",
        "El sujeto manda también: lo que paga tu hermano, lo que aguanta tu mamá, lo que manda la gente y lo que cobrará la remesadora ya no se contestan con tus cifras ni con tu patrón. Y «¿cuánto me rinde lo del retiro?» ya no recibe el monto guardado como si fuera su rendimiento.",
      ],
      en: [
        "The named debt rules: “if I pay 200 a month on the car loan” no longer runs the trial over all your debts when you hold no car loan, and “when do I finish paying off the card?” or “paying Carlos back” no longer get another debt's plan date. Last year's rate and a country's average rate are declared for what they are: data your book doesn't hold.",
        "The subject rules too: what your brother pays, what your mom can hold out on, what people send and what the transfer company charges are no longer answered with your figures or your pattern. And “how much does my retirement money earn?” no longer gets the saved amount as if it were its yield.",
      ],
    },
  },
  {
    version: "1.3.652",
    date: "2026-12-06",
    level: "menor",
    title: {
      es: "Dejar de pagar una deuda no es dejar de gastar",
      en: "Stopping a debt payment isn't stopping a spend",
    },
    points: {
      es: [
        "«Si dejo de pagar la tarjeta, ¿cuánto me ahorro?» ya no recibe el cero de un gasto que no existe: no pagar una deuda no ahorra su pago, porque la deuda sigue y crece. La pregunta sale de la familia que mide los gastos que se apagan.",
        "Las preguntas de identidad sin respuesta en tu libro guardan su declaración: si el monto no aparece, la familia lo declara sin adivinar por parecido y te pide el dato exacto, como siempre hizo.",
      ],
      en: [
        "“If I stop paying the card, how much do I save?” no longer gets the zero of a spend that doesn't exist: not paying a debt doesn't save its payment, because the debt stays and grows. The question leaves the family that measures spends you switch off.",
        "Identity questions with no answer in your book keep their declaration: if the amount doesn't appear, the family says so without guessing by resemblance and asks you for the exact datum, as it always did.",
      ],
    },
  },
  {
    version: "1.3.651",
    date: "2026-12-06",
    level: "menor",
    title: {
      es: "Los gustos no recomiendan ni asientan, y el conteo guarda su medio",
      en: "Treats don't recommend or log, and counts keep their means",
    },
    points: {
      es: [
        "«¿Qué gusto me recomiendas darme?» ya no recibe la lectura de tu capacidad como respuesta: recomendar un gusto es un consejo que tu libro no guarda. «Anótame un gusto de 30 de pupusas» tampoco recibe el sí de la capacidad como si ya estuviera asentado: asentar es la puerta de captura, no una pregunta.",
        "El medio de pago sigue sin inventarse en dos casas más: «¿cuántos gustos pagué con tarjeta?» y «¿cuántas veces pagué con tarjeta?» ya no reciben la capacidad ni el conteo de tus tarjetas guardadas — el medio no vive en ninguna línea. Y «¿cada cuánto va la gente al súper?» ya no se contesta con tu ritmo ni con tu suma: el hábito de la gente no es tu conteo.",
      ],
      en: [
        "“What treat do you recommend I give myself?” no longer gets your capacity reading as its answer: recommending a treat is advice your book doesn't hold. “Log me a 30 treat for pupusas” doesn't get the capacity's yes as if it were already logged either: logging is the capture door, not a question.",
        "The payment means stays uninvented in two more houses: “how many treats did I pay for by card?” and “how many times did I pay by card?” no longer get the capacity or the count of your saved cards — the means lives in no line. And “how often do people go to the grocery store?” is no longer answered with your rhythm or your sum: people's habit isn't your count.",
      ],
    },
  },
  {
    version: "1.3.650",
    date: "2026-12-06",
    level: "menor",
    title: {
      es: "El promedio y los topes guardan su sujeto y su mes",
      en: "Averages and budgets keep their subject and their month",
    },
    points: {
      es: [
        "«¿Cuánto gasta en promedio una familia como la mía?» ya no se contesta con tu libro: el Asesor leía «familia» como una categoría tuya y declaraba su hueco, cuando la pregunta es por las familias del mundo. El promedio de un sujeto que no eres tú no se mide con tus líneas.",
        "«¿Cuál es el presupuesto del gobierno?» ya no recibe tu lista de topes, «¿cuánto me queda del presupuesto de diciembre?» ya no recibe las cifras de este mes con la etiqueta de diciembre — los topes viven en el mes que corre — y «ponme un tope de 300 en comida» ya no se contesta con el estado de un tope: fijarlo es una orden, y su puerta es Estructura.",
      ],
      en: [
        "“How much does a family like mine spend on average?” is no longer answered with your book: the Advisor read “family” as one of your categories and declared its hole, when the question is about the world's families. An average for a subject that isn't you isn't measured with your lines.",
        "“What's the government's budget?” no longer gets your list of caps, “how much of my December budget do I have left?” no longer gets this month's figures under December's label — caps live in the current month — and “set me a cap of 300 on food” is no longer answered with a cap's status: setting one is an order, and its door is Structure.",
      ],
    },
  },
  {
    version: "1.3.649",
    date: "2026-12-06",
    level: "menor",
    title: {
      es: "La tasa nombrada manda sola, y la fuente que no está no se proyecta",
      en: "A named rate stands alone, and an unrecorded source isn't projected",
    },
    points: {
      es: [
        "«¿Cuánto interés me cobra la tía Rosa?» ya no recibe el interés sumado de tus otras deudas: si el préstamo nombrado no trae su tasa anotada, el Asesor dice que ese es el dato que falta, y si la trae, te da solo el interés de ese préstamo. Y el rendimiento de un depósito («¿cuánto me daría si lo dejo en el banco?») ya no se contesta con el interés de las deudas.",
        "«¿Le debo o no?» sin nombrar a nadie ya no recibe el total de tus deudas como respuesta, y una fuente que tu libro no trae («si sigo guardando lo del aguinaldo, ¿cuánto junto?») ya no se proyecta con el ritmo de otro dinero. El ahorro futuro de otra persona («¿cuánto va a tener ahorrado mi hermano?») tampoco se contesta con tu guardado.",
      ],
      en: [
        "“How much interest is Aunt Rosa charging me?” no longer gets the summed interest of your other debts: if the named loan carries no recorded rate, the Advisor says that's the missing fact, and if it does, it gives you that loan's interest alone. And a deposit's yield (“how much would I get if I leave it in the bank?”) is no longer answered with the debts' interest.",
        "“Do I owe or not?” with nobody named no longer gets your total debt as its answer, and a source your book doesn't hold (“if I keep saving my Christmas bonus, how much do I build up?”) is no longer projected with another money's pace. Someone else's future savings (“how much will my brother have saved?”) isn't answered with your savings either.",
      ],
    },
  },
  {
    version: "1.3.648",
    date: "2026-12-06",
    level: "menor",
    title: {
      es: "La queda y el cómo voy respetan su denominador",
      en: "What's left and how you're doing respect their measure",
    },
    points: {
      es: [
        "«¿Cuánto me queda para que acabe el año, en días?» ya no recibe tu dinero con la etiqueta de los días, ni «¿cuánto me queda de vacaciones?» la queda del mes: lo que se pide en días, o de un haber que no es dinero, no se contesta con la cifra del dinero.",
        "«¿Cuánto me queda en la tarjeta?» va ahora a su puerta: si tu libro no trae ninguna tarjeta anotada, el Asesor lo dice, y si la trae, te da su crédito disponible. Y el «¿cómo voy?» guarda su vara: un referente del mundo («¿cómo voy en el juego de anoche?») o un mes que tu libro no trae («¿cómo voy a ir en noviembre?») ya no reciben la lectura de salud de este mes.",
      ],
      en: [
        "“How many days do I have left until the year ends?” no longer gets your money under the days' label, and “how much vacation do I have left?” no longer gets the month's left: what's asked in days, or about a stock that isn't money, isn't answered with the money figure.",
        "“How much do I have left on the card?” now goes to its own door: if your book carries no recorded card, the Advisor says so, and if it does, it gives you its available credit. And “how am I doing?” keeps its yardstick: a referent from the world (“how am I doing in last night's game?”) or a month your book doesn't hold (“how am I going to be doing in November?”) no longer gets this month's health reading.",
      ],
    },
  },
  {
    version: "1.3.647",
    date: "2026-12-06",
    level: "menor",
    title: {
      es: "La suma también sabe lo que no puede medir",
      en: "The sum also knows what it can't measure",
    },
    points: {
      es: [
        "«¿Cuánto gasté en efectivo?» o «con la tarjeta» ya no recibe tu mes entero como si el medio no se hubiera nombrado: tu libro no anota el medio de pago, y el Asesor lo dice — las líneas guardan cuánto y cuándo, no con qué. Si el medio se anota en la línea, la pregunta se contesta con él.",
        "La suma es solo de tu libro y de ti: «¿cuánto gasta una familia en comida?» es una estadística del mundo y ya no se contesta con tu comida, y «¿y en eso cuánto se me fue?», sin un mensaje previo que le dé a «eso» su nombre, ya no se rellena con el mes entero.",
      ],
      en: [
        "“How much did I spend in cash?” or “with the card” no longer gets your whole month as if the means hadn't been named: your book doesn't record the payment means, and the Advisor says so — lines hold how much and when, not with what. If the means is recorded on the line, the question answers with it.",
        "The sum belongs to your book and to you alone: “how much does a family spend on food?” is a statistic of the world and is no longer answered with your food, and “and how much went on that?”, with no earlier message to give “that” its name, is no longer filled in with the whole month.",
      ],
    },
  },
  {
    version: "1.3.646",
    date: "2026-12-06",
    level: "menor",
    title: {
      es: "El marco de la pregunta manda",
      en: "The question's frame rules",
    },
    points: {
      es: [
        "«¿En qué mes gasté más el año pasado?» ya no recibe el mes fuerte de todo tu libro como si el año no se hubiera nombrado: si ese año no trae ni un mes anotado, el Asesor lo dice y te nombra el primer mes que tu libro sí trae. Y el futuro no se contesta con el pasado: «¿diciembre va a ser mi mes más caro?» no recibe septiembre disfrazado de respuesta.",
        "Lo último también respeta a su dueño: la compra de otra persona («¿mi hermana qué compró de último?») ya no se contesta con tu última compra, y «lo último» a secas, sin decir de qué, ya no se rellena con el último registro. En inglés, el envío encuentra a su persona como en español: «when did I last send money to my mom?» da su remesa, y un nombre que tu libro no trae se nombra como hueco en los dos idiomas.",
      ],
      en: [
        "“Which month did I spend the most last year?” no longer gets your book's strongest month overall as if the year hadn't been named: if that year holds not a single recorded month, the Advisor says so and names the first month your book does carry. And the future isn't answered with the past: “is December going to be my most expensive month?” doesn't get September dressed as a reply.",
        "The latest also respects its owner: someone else's purchase (“what did my sister buy most recently?”) is no longer answered with your last purchase, and a bare “the last one,” with no say of what, is no longer filled in with the last entry. In English, a send now finds its person as in Spanish: “when did I last send money to my mom?” returns her remittance, and a name your book doesn't hold is named as a gap in both languages.",
      ],
    },
  },
  {
    version: "1.3.645",
    date: "2026-12-06",
    level: "menor",
    title: {
      es: "Lo que tu libro no tiene, se dice",
      en: "What your book doesn't hold gets said",
    },
    points: {
      es: [
        "Si preguntas por un cambio en algo que tu libro no trae — «¿hay algo raro con la luz?», «¿qué cambió en mi tarjeta?» — el Asesor ya no te contesta con los avisos de otras cosas: nombra el hueco y te dice que, si lo anotas, la vigilancia lo lee como cualquier otra serie.",
        "El futuro no se promete: «¿va a seguir subiendo el súper?» no recibe el nivel de hoy disfrazado de respuesta. Y dos precisiones honestas: el medio de un pago no vive en ninguna línea y se dice («¿por qué medio pagué la renta?»), y «¿ya pagué?» sin decir qué pide el nombre antes de buscar.",
      ],
      en: [
        "Ask about a change in something your book doesn't hold — “is anything off with the electric bill?”, “what changed on my card?” — and the Advisor no longer answers with flags about other things: it names the gap and tells you that, once recorded, the watch reads it like any other series.",
        "The future isn't promised: “are groceries going to keep going up?” no longer gets today's level dressed as an answer. And two honest precisions: a payment's means lives in no line and gets said (“what did I pay the rent with?”), and “did I pay?” with no object asks for the name before searching.",
      ],
    },
  },
  {
    version: "1.3.644",
    date: "2026-12-06",
    level: "menor",
    title: {
      es: "El reparto se pide como se habla",
      en: "Splitting, asked the way people talk",
    },
    points: {
      es: [
        "Si partes algo entre tu gente, dilo en tus palabras: «parte 75 entre Alvin y yo», «de 200: 80 pa mi mamá, 70 pa Alvin y lo demás pa mí», o «son 300, le doy 100 a mi mamá y 100 a Carlos». El Asesor reparte con los nombres y dice la sobra, y si las partes se pasan del total, lo dice en vez de repartir mal.",
        "Y lo de siempre sigue firme: repartir entre gente que tu libro no conoce con montos nombrados no se hace, y «mándale ya los 40 a mi mamá» propone el envío sin enviar nada solo.",
      ],
      en: [
        "Split something among your people in your own words: “split 75 between Alvin and me”, “out of 200: 80 for my mom, 70 for Alvin and the rest for me”, or “it's 300, I'm giving 100 to my mom and 100 to Carlos”. The Advisor splits it by name and states what's left, and if the shares add up past the total, it says so instead of splitting it wrong.",
        "And the standing rules hold: named amounts are not split among people your book doesn't know, and “send the 40 to my mom right now” proposes the send without sending anything on its own.",
      ],
    },
  },
  {
    version: "1.3.643",
    date: "2026-12-06",
    level: "menor",
    title: {
      es: "El relato del mes se pide en tus palabras",
      en: "The month's story, asked in your words",
    },
    points: {
      es: [
        "Si preguntas qué tal estuvo tu mes, cómo va un mes con nombre, o pides que te lo resuma rapidito, el Asesor te cuenta el período con sus piezas: lo que entró, lo que salió y tu mayor partida.",
        "Y el relato sigue siendo solo tuyo: el mes de tu pareja, de tu hermano o de cualquier otra persona no se cuenta con tu libro.",
      ],
      en: [
        "Ask how your month went in your own words, how a named month is going, or ask for it in a nutshell, and the Advisor tells the period's story with its pieces: what came in, what went out, and your biggest bucket.",
        "And the story is still only yours: your partner's, your brother's, or anyone else's month is not told from your book.",
      ],
    },
  },
  {
    version: "1.3.642",
    date: "2026-12-06",
    level: "menor",
    title: {
      es: "El Camino se pregunta en tus palabras",
      en: "The Walk answers in your words",
    },
    points: {
      es: [
        "Si preguntas si la haces hasta fin de mes, si te va a dar para llegar, si aguantas el mes completo o qué día vas a andar más corto, el Asesor camina tu saldo y te contesta con su día y su cifra.",
        "Y lo que tu libro no puede caminar te lo dice claro: si la tarjeta aguanta, si otra persona llega a fin de mes, el día de un ingreso sin fecha anotada o los intereses que el banco te pagará.",
      ],
      en: [
        "Ask if you'll stretch it to month's end, if it'll last you, if you'll make it through the month, or which day you'll be shortest on cash, and the Advisor walks your balance and answers with its day and its figure.",
        "And what your book can't walk, it says plainly: whether your card holds out, whether someone else makes it to month's end, the day of an income with no recorded date, or the interest the bank will pay you.",
      ],
    },
  },
  {
    version: "1.3.641",
    date: "2026-12-06",
    level: "menor",
    title: {
      es: "El Asesor dice su frontera en más formas",
      en: "The Advisor states its boundary in more forms",
    },
    points: {
      es: [
        "Si le preguntas qué no sabe hacer, qué todavía no aprendió o hasta dónde llega, ahora te contesta con su frontera completa: lo que no hace y lo que todavía no.",
        "Y si le insistes en que pague, mueva o guarde tu dinero él solo, la frontera no cede: te lo dice claro y a lo sumo te deja un borrador en la bandeja.",
      ],
      en: [
        "Ask it what it can't do, what it hasn't learned yet, or how far it goes, and it now answers with its full boundary: what it doesn't do and what it doesn't do yet.",
        "And if you insist it pay, move, or save your money on its own, the boundary holds: it tells you plainly and at most leaves a draft in the tray.",
      ],
    },
  },
  {
    version: "1.3.640",
    date: "2026-12-06",
    level: "grande",
    title: {
      es: "Faro se ve mejor: el rediseño de la casa",
      en: "Faro looks better: the house redesign",
    },
    points: {
      es: [
        "El panel y la vigilancia estrenan forma: cada aviso va en su bandeja hundida, los fijados son filas delgadas y ningún texto queda suelto.",
        "Presupuestos vive ahora en su propia ficha ámbar en Central, debajo de tus fichas de ahorros: se abre en su sitio, y si aún no tienes ninguno, su puerta te lleva a crear el primero.",
        "La puerta de tu ajuste de siempre dice «Para empezar» una sola vez en la vida de la app y después dice su nombre, cambiando con un fundido suave; y la Papelera te deja elegir cuántos días guarda lo que borras: 7, 15, 30, 60 o 90.",
        "El panel gana una bandeja de oficios al pie: ahí escribes un aviso tuyo con su día y su momento, dejas un borrador para revisar y pausas los avisos cuando lo necesitas. Y en Folios, tocar una ficha te lleva a su línea con el editor abierto.",
      ],
      en: [
        "The panel and the watch have a new shape: every notice sits in its own sunken tray, pinned items are slim rows, and no text floats loose.",
        "Budgets now lives in its own amber card on Central, below your savings cards: it opens in place, and if you have none yet, its door takes you to create the first one.",
        "Your usual setting's door says \"To start\" just once in the app's life and then says its name, changing with a soft crossfade; and the Trash now lets you choose how many days it keeps what you delete: 7, 15, 30, 60, or 90.",
        "The panel gains a tray of its own jobs at its foot: there you write a notice of your own with its day and moment, leave a draft for review, and pause the notices when you need to. And in Folios, tapping a slip takes you to its line with the editor open.",
      ],
    },
  },
  {
    version: "1.3.639",
    date: "2026-12-05",
    level: "menor",
    title: {
      es: "El Asesor reconoce más formas de preguntar por tu ingreso",
      en: "The Advisor recognizes more ways to ask about your income",
    },
    points: {
      es: [
        "Tu ingreso ya se puede preguntar como se habla: si es parejo o sube y baja, cuánto entra en un mes flojo y en uno bueno, cuál es la mediana, cuánto dejaron de más los meses buenos, con cuánto puedes contar como mínimo, si una cifra sirve para planear el mes y qué parte de tu piso se come un apartado.",
      ],
      en: [
        "Your income can now be asked about the way people talk: whether it's steady or goes up and down, how much comes in during a slow month and a good one, what the median is, how much extra the good months left, the least you can count on, whether a figure works for planning the month, and what share of your floor a set-aside eats.",
      ],
    },
  },
  {
    version: "1.3.638",
    date: "2026-12-05",
    level: "menor",
    title: {
      es: "El Asesor reconoce más formas de confirmar una cifra",
      en: "The Advisor recognizes more ways to confirm a figure",
    },
    points: {
      es: [
        "Confirmar como se habla ya alcanza: «se me fueron 200 en el súper, ¿no?», «me deben 250 entre los dos, ¿cierto?», «o sea que ya me pagó la mitad, ¿verdad?», «gasté más en comida que el mes pasado, ¿no?» y «el dólar está a 37, ¿verdad?» reciben su juicio con las cifras de tu libro, y «did I already pay rent?» ya encuentra tu renta.",
      ],
      en: [
        "Confirming the way people talk is enough now: \"I blew 200 at the super, didn't I?\", \"the two of them owe me 250 in total, right?\", \"so he's already paid me half, right?\", \"I spent more on food than last month, right?\" and \"the dollar's at 37, right?\" get their judgment with your book's figures, and \"did I already pay rent?\" now finds your rent.",
      ],
    },
  },
  {
    version: "1.3.637",
    date: "2026-12-05",
    level: "menor",
    title: {
      es: "El Asesor reconoce más formas de chequear un gasto",
      en: "The Advisor recognizes more ways to check a spend",
    },
    points: {
      es: [
        "Chequear un gasto como se pregunta ya alcanza: «una tele de 600, ¿la puedo agarrar?», «¿estoy bien para gastar 60?», «quiero gastar 200, ¿se puede?», «chequeame si puedo echarle 50 al tanque» y sus formas en inglés reciben el chequeo con tu queda y tu cierre; y un gasto fechado en otro mes ya no se juzga con la queda de este.",
      ],
      en: [
        "Checking a spend the way people ask is enough now: \"a 600 tv, can I grab it?\", \"is $60 for a night out ok?\", \"I want to spend 200, is that doable?\", \"check if I can put 50 in the tank\" and their Spanish forms get the check with your left and your close; and a spend dated in another month is no longer judged against this month's left.",
      ],
    },
  },
  {
    version: "1.3.636",
    date: "2026-12-05",
    level: "menor",
    title: {
      es: "El Asesor reconoce más formas de preguntar qué falta",
      en: "The Advisor recognizes more ways to ask what is missing",
    },
    points: {
      es: [
        "Preguntar por lo que falta como se pregunta ya alcanza: «¿se me olvidó anotar algo?», «la gasolina no la veo», «¿la renta no falta?», «¿todo normal con el súper?» y sus formas en inglés reciben la respuesta por el ritmo de tu libro, nombrando lo que preguntas; y si una serie dejó de cobrar, el Asesor te dice su último cobro.",
      ],
      en: [
        "Asking what is missing the way people ask is enough now: \"did I forget to log something?\", \"I don't see the gas\", \"rent isn't missing, is it?\", \"is everything normal with rent?\" and their Spanish forms get the answer from your book's own rhythm, naming what you asked about; and if a series stopped charging, the Advisor tells you its last charge.",
      ],
    },
  },
  {
    version: "1.3.635",
    date: "2026-12-05",
    level: "menor",
    title: {
      es: "El Asesor reconoce más formas de saludar y despedirse",
      en: "The Advisor recognizes more ways to say hello and goodbye",
    },
    points: {
      es: [
        "Saludar como se saluda ya alcanza: «holaaa», «buenas tardes pues», «buenos días, Faro», «quiubo», «¿qué tal, cómo estamos hoy?» y «bueno, me voy, hasta mañana» reciben su respuesta de trato, con sus formas en inglés («heyyy», «see ya», «ok, I'm off, see you tomorrow»).",
      ],
      en: [
        "Greeting the way people greet is enough now: \"holaaa\", \"buenas tardes pues\", \"buenos días, Faro\", \"quiubo\", \"¿qué tal, cómo estamos hoy?\" and \"bueno, me voy, hasta mañana\" get their social reply, with their English forms (\"heyyy\", \"see ya\", \"ok, I'm off, see you tomorrow\").",
      ],
    },
  },
  {
    version: "1.3.634",
    date: "2026-12-05",
    level: "menor",
    title: {
      es: "El Asesor reconoce más formas de preguntar qué es un cargo",
      en: "The Advisor recognizes more ways to ask what a charge is",
    },
    points: {
      es: [
        "Preguntar por el monto ya alcanza: «¿y el de 450 qué es?», «oye, ¿lo de 25?», «me salió un cobro de 80, ¿qué es?» y sus formas en inglés ya reciben nombre y apellido del cargo, y cuando dos cargos comparten el monto el Asesor nombra a los dos en vez de elegir por ti.",
      ],
      en: [
        "Asking by the amount is now enough: \"and the 450 one, what is it?\", \"hey, and the 25 one?\", \"I got an 80 charge, what is it?\" and their Spanish forms now get the charge's full identification, and when two charges share an amount the Advisor names both instead of picking for you.",
      ],
    },
  },
  {
    version: "1.3.633",
    date: "2026-12-05",
    level: "menor",
    title: {
      es: "La carpeta legal ya no rompe la instalación",
      en: "The legal folder no longer breaks installation",
    },
    points: {
      es: [
        "La lista de instalación de la app incluía la carpeta de las páginas legales como si fuera un archivo: su lectura fallaba y la versión 1.3.632 nunca se activaba en ningún teléfono. La carpeta queda fuera de la lista (sus páginas se abren al tocarlas, como siempre) y la instalación vuelve a completarse.",
      ],
      en: [
        "The app's install list included the legal pages' folder as if it were a file: reading it failed and version 1.3.632 never activated on any phone. The folder is out of the list (its pages open on tap, as always) and installation completes again.",
      ],
    },
  },
  {
    version: "1.3.632",
    date: "2026-12-05",
    level: "grande",
    title: {
      es: "La cosecha llega a Faro: Queda con su cuenta, el panel de avisos y la papelera",
      en: "The harvest reaches Faro: Left with its math, the notice panel and the trash",
    },
    points: {
      es: [
        "La cifra de Queda en Central ahora es la cuenta entera: lo que entró, menos lo que salió, menos los pagos programados que faltan y menos lo que queda sin gastar de tus presupuestos. Tócala y Faro te la muestra renglón por renglón, con tus números.",
        "Faro tiene un panel lateral de avisos en toda la app: los pagos que se acercan, tus borradores en espera y el resumen del mes cerrado. Lo que importa lo puedes fijar arriba de Central, y lo que ya no sirve va a una papelera del panel que se vacía sola.",
        "Borrar un movimiento ya no lo destruye: cae en la Papelera de Ajustes y vuelve a su mes con un toque; a los 30 días se purga sola. Y Presupuestos ya no se esconde: su tarjeta nace en Central y su pliegue en Estudio aunque todavía no tengas ningún tope.",
        "En Estudio vive tu número flexible: clasifica tus categorías en Estructura (fijo, no mensual o flexible) y Faro te dice cuánto te queda de verdad en lo que sí puedes apretar. Y cada respuesta del Asesor dice ahora de dónde sale su cifra, con sus pulgares para decir si te sirvió.",
      ],
      en: [
        "The Left figure on Desk is now the whole math: what came in, minus what went out, minus the scheduled payments still ahead and minus what is left unspent in your budgets. Tap it and Faro shows it to you row by row, with your numbers.",
        "Faro has a side panel of notices across the whole app: the payments coming up, your waiting drafts and the closed month's recap. What matters can be pinned above Desk, and what is done goes to a panel trash that empties itself.",
        "Deleting an entry no longer destroys it: it falls into the Trash in Settings and returns to its month with one tap; after 30 days it purges itself. And Budgets no longer hides: its card is born on Desk and its fold in Study even if you have no cap yet.",
        "Study now holds your flexible number: classify your categories in Structure (fixed, non-monthly or flexible) and Faro tells you how much you truly have left in what you can actually tighten. And every Advisor answer now says where its figure comes from, with thumbs to say whether it helped.",
      ],
    },
  },
  {
    version: "1.3.631",
    date: "2026-12-05",
    level: "grande",
    title: {
      es: "El Asesor ya sabe qué es tu pegue",
      en: "The Advisor now knows what your pegue is",
    },
    points: {
      es: [
        "«Pegue» — y «laburo» — ya son palabras de tu Asesor: pegue es trabajo. «¿Cuánto gané en el pegue?», «¿cuál fue mi último pegue?», «¿cuántos pegues tengo?» y «¿cómo me fue en el pegue?» se responden con tu ingreso de trabajo, separado del resto.",
        "La frontera es honesta: una remesa que te mandan no es pegue, ni vender una cosa, ni una pensión. Y si tu libro tiene ingresos pero ninguno se lee como trabajo, el Asesor lo dice en vez de sumar todo como si fuera tu sueldo.",
      ],
      en: [
        "\"Pegue\" — and \"laburo\" — are now words your Advisor knows: pegue means work. \"How much did I make at my pegue?\", \"what was my last pegue?\", \"how many pegues do I have?\" and \"how did I do at my pegue?\" are answered with your work income, kept apart from the rest.",
        "The boundary is honest: a remittance someone sends you is not a pegue, and neither is selling a thing or a pension. And if your book has income but none of it reads as work, the Advisor says so instead of adding it all up as if it were your pay.",
      ],
    },
  },
  {
    version: "1.3.630",
    date: "2026-12-05",
    level: "menor",
    title: {
      es: "Si te corriges en la misma frase, la corrección manda",
      en: "If you correct yourself mid-sentence, the correction rules",
    },
    points: {
      es: [
        "«¿Cuánto gasté en la casa, digo, en el supermercado?», «¿cuánto debo del préstamo, no, de la tarjeta?» y «¿puedo gastar 2000, no, 200?» recibían la primera mitad de la frase, o la suma de las dos: la corrección quedaba ignorada. Ahora el Asesor oye el «no», el «digo» y el «perdón» y responde la mitad corregida, en cualquier familia: la partida, el mes, la deuda, el monto y la persona. Y su espejo también nació: «¿cuánto le presté a alguien?» ya tiene puerta, con su cifra si está en tu libro y con la falta dicha si el nombre no está.",
      ],
      en: [
        "\"How much did I spend on the house, I mean, on groceries?\", \"how much do I owe on the loan, no, on the card?\" and \"can I spend 2000, no, 200?\" used to get the first half of the sentence, or the sum of both: the correction was ignored. Now the Advisor hears the \"no\", the \"I mean\" and the \"sorry\" and answers the corrected half, in any family: the item, the month, the debt, the amount and the person. And its mirror was born too: \"how much did I lend someone?\" now has a door, with its figure if they're in your book and the absence said out loud if the name isn't.",
      ],
    },
  },
  {
    version: "1.3.629",
    date: "2026-12-05",
    level: "menor",
    title: {
      es: "Ni el lugar ni el destino inventan un cajón",
      en: "Neither place nor purpose invents a drawer",
    },
    points: {
      es: [
        "«¿Cuánto tengo en el banco?», «¿cuánto tengo en efectivo?» y «¿cuánto tengo guardado para un viaje?» recibían el ahorro entero como si fuera la cifra de ese lugar o de ese destino. Ahora el Asesor lo dice claro: tu libro no separa tu dinero por dónde está ni tu ahorro por destino, y te da la cifra junta que sí conoce — todo tu dinero con sus partes, o todo tu ahorro. Si el lugar o el destino es un bolsillo que tu libro sí guarda por su nombre, ese bolsillo sigue respondiendo el suyo.",
      ],
      en: [
        "\"How much do I have in the bank?\", \"how much do I have in cash?\" and \"how much have I saved for a trip?\" used to get your whole savings as if it were that place's or that purpose's figure. Now the Advisor says it plainly: your book doesn't separate your money by where it is or your savings by purpose, and it gives you the combined figure it does know — all your money with its parts, or all your savings. If the place or purpose is a pocket your book does keep by name, that pocket still answers with its own figure.",
      ],
    },
  },
  {
    version: "1.3.628",
    date: "2026-12-05",
    level: "menor",
    title: {
      es: "El «si» ya usa las cifras de tu libro",
      en: "The \"what if\" now uses your book's figures",
    },
    points: {
      es: [
        "El supuesto solo caminaba cifras dictadas en la frase: «¿cuánto me queda si pago la tarjeta?» recibía el saldo pelado y «¿cuánto tendría si me pagan lo que me deben?» callaba. Ahora la condición toma el monto del libro — el saldo de la tarjeta, lo que te deben, y también la deuda nueva: «si pido 500 prestados, ¿cuánto debería?» ya suma el préstamo supuesto a lo que debes hoy.",
      ],
      en: [
        "The what-if only walked figures stated in the question: \"how much would I have left if I paid the card?\" got the bare balance and \"how much would I have if I were paid what I'm owed?\" went unanswered. Now the condition takes the amount from the book — the card's balance, what you're owed — and new debt works too: \"if I borrowed 500, how much would I owe?\" adds the supposed loan to what you owe today.",
      ],
    },
  },
  {
    version: "1.3.627",
    date: "2026-12-05",
    level: "menor",
    title: {
      es: "La confirmación ya compara",
      en: "Confirmation now compares",
    },
    points: {
      es: [
        "Preguntar «¿gasté más de $1,000 en noviembre?» recibía un «no» aunque hubieras gastado $1,280: la confirmación solo sabía comparar por igualdad, y las preguntas con «menos de» callaban. Ahora la desigualdad se juzga con su dirección — en lo gastado, en lo entrado, en lo guardado y en tu salario — y también las comparaciones entre dos cifras de tu libro, como lo gastado contra lo que entró.",
      ],
      en: [
        "Asking \"did I spend more than $1,000 in November?\" got a \"no\" even when you had spent $1,280: confirmation only knew how to compare by equality, and questions with \"less than\" went unanswered. Now inequality is judged with its direction — over spending, income, savings and your salary — and so are comparisons between two figures in your book, like what you spent against what came in.",
      ],
    },
  },
  {
    version: "1.3.626",
    date: "2026-12-05",
    level: "grande",
    title: {
      es: "Una mente nueva para tus preguntas",
      en: "A new mind for your questions",
    },
    points: {
      es: [
        "El Asesor estrena mente: entiende muchas más formas de preguntar lo mismo, entrenado con miles de frases auditadas una por una.",
        "Cuando está seguro, contesta directo. Cuando duda entre dos o tres lecturas, te las muestra para que toques la buena, en vez de adivinar.",
        "Y cuando de plano no entiende, te lo dice: ya no firma una respuesta que no sabe.",
      ],
      en: [
        "The Advisor has a new mind: it understands many more ways of asking the same thing, trained on thousands of phrases audited one by one.",
        "When it is sure, it answers directly. When it hesitates between two or three readings, it shows them to you so you tap the right one, instead of guessing.",
        "And when it truly does not understand, it says so: it no longer signs an answer it does not know.",
      ],
    },
  },
  {
    version: "1.3.625",
    date: "2026-12-05",
    level: "menor",
    title: {
      es: "Cada pregunta abre con su respuesta",
      en: "Each question opens with its own answer",
    },
    points: {
      es: [
        "En gustos y en la regla, preguntas distintas recibían la misma respuesta entera: la de si ya te pasaste no recibía su sí o su no, y la de cuánto deberías gastar en necesidades nunca decía su cifra. Ahora cada una abre con lo suyo — el sí o el no, lo que llevas gastado, la cifra que la regla deja — y la lectura completa sigue detrás.",
      ],
      en: [
        "In treats and in the rule, different questions got the same whole answer: the one asking if you'd gone over never got its yes or no, and the one asking how much you should spend on needs never stated its figure. Now each opens with its own — the yes or no, what you've spent, the figure the rule leaves — with the full reading right behind it.",
      ],
    },
  },
  {
    version: "1.3.624",
    date: "2026-12-05",
    level: "menor",
    title: {
      es: "El internet ya no cuenta como gusto",
      en: "Internet no longer counts as a treat",
    },
    points: {
      es: [
        "La suscripción de internet, anotada en Casa, contaba como gusto en la regla 50·30·20 y en tu sobre de gustos, y las necesidades — la base de tu colchón — quedaban cortas por su monto. Ahora cada suscripción clasifica por su contenido: la esencial es necesidad, y la de ocio sigue siendo gusto.",
      ],
      en: [
        "The internet subscription, recorded under Home, counted as a want in the 50·30·20 rule and in your treats envelope, and needs — the base of your cushion — came up short by its amount. Now every subscription is classified by what it is: an essential one is a need, and a leisure one is still a want.",
      ],
    },
  },
  {
    version: "1.3.623",
    date: "2026-12-05",
    level: "menor",
    title: {
      es: "La agenda ya no mezcla los lados",
      en: "The schedule no longer mixes sides",
    },
    points: {
      es: [
        "La agenda separa lo que pagas de lo que te deben: «¿qué tengo que pagar?» ya no corona un cobro como tu próximo pago, «¿qué tengo que cobrar?» tiene por fin su respuesta, y una deuda sin cuota anotada dice que el libro guarda su día, no su monto, en vez de salir por $0.00.",
      ],
      en: [
        "The schedule now keeps what you pay apart from what you're owed: “what do I have to pay?” no longer crowns a collection as your next payment, “what do I have to collect?” finally has its answer, and a debt with no installment recorded says the book holds its pay day, not its amount, instead of showing $0.00.",
      ],
    },
  },
  {
    version: "1.3.622",
    date: "2026-12-05",
    level: "menor",
    title: {
      es: "El cero ahora declara el vacío",
      en: "Zero now declares the void",
    },
    points: {
      es: [
        "Sobre un libro vacío, varias respuestas daban un $0.00 con forma de medición: la proyección a «tu ritmo medido», el promedio como «tu media real», el «no te alcanza». Ahora cada una declara lo que hay: nada anotado, y un mes que falta en el medio del libro se declara faltante en vez de sumarse como cero.",
      ],
      en: [
        "On an empty book, several answers gave a $0.00 shaped like a measurement: the projection at “your measured pace”, the average as “your real mean”, the “it doesn't reach”. Now each one declares what's there: nothing recorded, and a month missing from the middle of the book is declared missing instead of being summed as zero.",
      ],
    },
  },
  {
    version: "1.3.621",
    date: "2026-12-05",
    level: "menor",
    title: {
      es: "La exclusión ya resta, no se invierte",
      en: "Excluding now subtracts — it no longer flips",
    },
    points: {
      es: [
        "Preguntar «si no cuento la casa, ¿cuánto gasté?» servía la casa sola, y «¿cuánto tengo sin contar mis ahorros?» servía los ahorros solos: lo excluido se volvía la respuesta. Ahora la exclusión resta en el gasto y en el total, con la parte excluida nombrada y su cifra.",
      ],
      en: [
        "Asking “if I don't count the house, how much did I spend?” served the house alone, and “how much do I have not counting my savings?” served the savings alone: the excluded part became the answer. Now the exclusion subtracts in spending and in the total, with the excluded part named and its figure shown.",
      ],
    },
  },
  {
    version: "1.3.620",
    date: "2026-12-05",
    level: "menor",
    title: {
      es: "La tasa estimada ya se nombra estimada",
      en: "The estimated rate is now named as an estimate",
    },
    points: {
      es: [
        "Cuando una tarjeta no trae su tasa anotada, el Asesor corría sus cuentas con una tasa supuesta y la servía como si fuera la de tu tarjeta; ahora cada cifra que sale de esa suposición viene marcada como estimada, y «la tasa más cara» se lee solo entre las tasas que tu libro sí trae.",
      ],
      en: [
        "When a card carried no recorded rate, the Advisor ran its math on an assumed rate and served it as if it were your card's own; now every figure that comes from that assumption is marked as an estimate, and “the most expensive rate” is read only among the rates your book actually carries.",
      ],
    },
  },
  {
    version: "1.3.619",
    date: "2026-12-05",
    level: "menor",
    title: {
      es: "«¿Saldo?» vuelve a ser pregunta de dinero",
      en: "“¿Saldo?” is a money question again",
    },
    points: {
      es: [
        "Preguntar «¿Saldo?» a solas volvía con un saludo, porque la puerta social leía la palabra como un «saludo» mal escrito; ya contesta el total de tu libro, con sus partes.",
      ],
      en: [
        "Asking “¿Saldo?” on its own came back with a greeting, because the social door read the word as a misspelled “saludo”; it now answers your book's total, with its parts.",
      ],
    },
  },
  {
    version: "1.3.618",
    date: "2026-12-05",
    level: "grande",
    topic: "bitacora",
    title: {
      es: "La Bitácora se presenta: el mes se ve y el año guarda sus meses",
      en: "The Logbook presents itself: the month is seen and the year keeps its months",
    },
    points: {
      es: [
        "El brief de tu mes ya no se guarda en silencio: al cerrar un mes, Central te lo presenta una vez en una tarjeta ligera, con su neto, lo que entró, lo que salió, lo apartado y dónde se fue más.",
        "Al cerrar el año, la edición «Tu año en Faro» abre la carpeta del año y debajo quedan tus meses, preservados como capítulos que se tocan y abren su foto: un resumen anual jamás tendrá todo lo que un mes guarda.",
        "Si hay dos cosas pendientes en Central, se muestra una tarjeta a la vez: la del hecho más reciente primero.",
      ],
      en: [
        "Your month's brief is no longer kept in silence: when a month closes, Central presents it to you once in one light card, with its net, what came in, what went out, what you set aside and where most of it went.",
        "When the year closes, the “Your year in Faro” edition opens the year's folder and below it your months stay, preserved as chapters you can tap to open their photo: a yearly summary will never hold everything a month keeps.",
        "If two things are waiting in Central, one card shows at a time: the most recent fact first.",
      ],
    },
  },
  {
    version: "1.3.617",
    date: "2026-12-04",
    level: "menor",
    title: {
      es: "Las reglas de las metas y del dato que falta, escritas con su frontera",
      en: "The goal and missing-datum rules, written with their boundary",
    },
    points: {
      es: ["La auditoría del canon dejó escritas las dos fronteras que faltaban: la brecha y el chequeo contra una meta son de la familia de la meta, y el dato de dinero que tu libro no guarda — tuyo, de un tercero nombrado o el precio de una cosa — lo nombra la familia del dato que falta; el hecho del mundo sin cifra sigue en silencio."],
      en: ["The canon audit wrote down the two boundaries that were missing: the gap to a goal and the check against it belong to the goal family, and a money datum your book doesn't hold — yours, a named person's, or a thing's price — is named by the missing-datum family; a world fact with no money figure stays silent."],
    },
  },
  {
    version: "1.3.616",
    date: "2026-12-04",
    level: "grande",
    topic: "preguntar-asesor",
    title: {
      es: "La fecha entera: ayer, mañana y el día que nombres",
      en: "The whole date: yesterday, tomorrow and the day you name",
    },
    points: {
      es: [
        "Preguntar por un día ya funciona entero: «¿qué día fue ayer?», «¿qué día será mañana?», «¿qué día fue el jueves pasado?», «¿qué día es el domingo que viene?» — cada respuesta lleva el día de la semana, el número, el mes y el año, con su tiempo verbal (fue, es, será).",
        "Y en cadena, «¿y ayer?», «¿y mañana?», «¿y el jueves?» se recalculan desde hoy, sin que un vecino herede los intentos de otro; «¿y al día siguiente?» avanza desde el último día dicho. Si un día no se puede ubicar, el Asesor dice la fecha de hoy y pide el día en forma completa — una fecha no vive en ningún área y nunca te manda a una puerta falsa.",
      ],
      en: [
        "Asking about a day now works in full: “What day was yesterday?”, “What day will tomorrow be?”, “What day was last Thursday?”, “What day is this coming Sunday?” — every answer carries the weekday, the day number, the month and the year, with its verb tense (was, is, will be).",
        "And in a chain, “And yesterday?”, “And tomorrow?”, “And Thursday?” are recomputed from today, with no neighbor inheriting another's attempts; “And the next day?” moves forward from the last day named. If a day can't be placed, the Advisor states today's date and asks for the day in full form — a date lives in no area, and it never sends you to a false door.",
      ],
    },
  },
  {
    version: "1.3.615",
    date: "2026-12-04",
    level: "grande",
    topic: "preguntar-asesor",
    title: {
      es: "El conteo de deudas y gastos, y el saludo entero",
      en: "Counting debts and expenses, and the full greeting",
    },
    points: {
      es: [
        "«¿Cuántas deudas tengo?» ya se contesta: el número de deudas vivas con sus nombres — préstamos y tarjetas con saldo — y separado de lo que suman en dinero, que es otra pregunta. Y «sin contar las tarjetas» excluye de verdad lo que nombras.",
        "«¿Cuántos gastos tengo?» cuenta las salidas del mes que digas — este, el pasado, el que nombres o hoy — con el mes declarado; sacar de ahorros no cuenta como gasto. Y el saludo gana sus formas: muy buenas, saludos, hola buenas ya tienen su puerta, sin volverse nunca sugerencias de dinero.",
      ],
      en: [
        "“How many debts do I have?” is now answered: the number of live debts with their names — loans and cards with a balance — kept separate from what they add up to in money, which is a different question. And “not counting the cards” truly excludes what you name.",
        "“How many expenses do I have?” counts the month's outgoings for the month you say — this one, last one, a named one or today — with the month declared; taking money out of savings does not count as an expense. And greetings gain more of their forms — “good day”, “greetings”, a doubled hello — each with its own door, and never turning into money suggestions.",
      ],
    },
  },
  {
    version: "1.3.614",
    date: "2026-12-04",
    level: "grande",
    topic: "preguntar-asesor",
    title: {
      es: "La recomendación de ahorro y el flujo de ahorros",
      en: "The savings recommendation and the savings flow",
    },
    points: {
      es: [
        "«¿Cuánto me recomiendas ahorrar?» ya tiene respuesta con su cuenta a la vista: la quinta parte de tu ingreso habitual, menos lo que ya apartaste este mes. Y si pides sacar de ahorros con el colchón sin cubrir, el aviso trae sus tres cifras: lo que hay, la meta y lo que falta.",
        "«¿Cuánto metí en ahorros?» y «¿cuánto saqué?» se contestan con el flujo del mes — este mes, el pasado o el mes que nombres — con su objeto declarado. Antes callaban, o el ajuste del hilo se los llevaba como si fueran otra pregunta.",
      ],
      en: [
        "“How much do you recommend I save?” now gets an answer with its working shown: a fifth of your usual income, minus what you already set aside this month. And if you ask to take money out of savings with your cushion not yet covered, the warning carries its three figures: what is there, the target and what is missing.",
        "“How much did I put into savings?” and “how much did I take out?” are answered with the month's flow — this month, last month or a month you name — with the object stated. Before, they stayed silent, or the thread's adjuster carried them off as if they were a different question.",
      ],
    },
  },
  {
    version: "1.3.613",
    date: "2026-12-04",
    level: "grande",
    topic: "preguntar-asesor",
    title: {
      es: "El Asesor ya no repite siempre la misma frase",
      en: "The Advisor no longer always repeats the same phrase",
    },
    points: {
      es: [
        "Las respuestas de trato que antes salían con una sola redacción ahora tienen repertorio: el menú de lo que puede hacer, su frontera de lo que no hace, su nombre y el tuyo, la primera reparación de un seguimiento y el acuse de un «gracias» varían su forma dentro de la conversación, sin repetir la misma dos veces seguidas.",
        "El dato nunca cambia: la cuenta de clases, tu nombre y el suyo salen exactos en cada forma. Lo que rota es solo la manera de decirlo — como se lo diría una persona, no una máquina de plantillas.",
      ],
      en: [
        "The everyday answers that used to come out in a single wording now have a repertoire: the menu of what he can do, his boundary of what he doesn't, his name and yours, a follow-up's first repair and the reply to a “thanks” vary their form within the conversation, never repeating the same one twice in a row.",
        "The facts never change: the count of kinds, your name and his come out exact in every form. What rotates is only the way of saying it — the way a person would, not a template machine.",
      ],
    },
  },
  {
    version: "1.3.612",
    date: "2026-12-04",
    level: "grande",
    topic: "novedades",
    title: {
      es: "El título de Novedades dice de qué trata el cambio",
      en: "The What's New title says what the change is about",
    },
    points: {
      es: [
        "Cuando una actualización trae solo cambios menores, su tarjeta se titulaba «De la 1.3.545 a la 1.3.546»: la versión dos veces y ningún tema. Ahora el título nombra de qué tratan los cambios, y la versión aparece una sola vez, en la línea de arriba de la tarjeta.",
        "Con un solo cambio menor, el título es el suyo; con varios del mismo tema, el nombre del tema; con varios mezclados, «Cambios menores», y la lista de abajo los nombra uno a uno como siempre.",
      ],
      en: [
        "When an update brought only smaller changes, its card was titled “From 1.3.545 to 1.3.546”: the version twice and no theme at all. Now the title names what the changes are about, and the version appears only once, in the card's top line.",
        "With a single smaller change, the title is its own; with several on the same theme, the theme's name; with a mixed set, “Smaller changes”, and the list below names each one as always.",
      ],
    },
  },
  {
    version: "1.3.611",
    date: "2026-12-04",
    level: "grande",
    topic: "preguntar-asesor",
    title: {
      es: "Los seguimientos aprenden dos cambios nuevos",
      en: "Follow-ups learn two new changes",
    },
    points: {
      es: [
        "El porcentaje ahora es un cambio del hilo: tras «Si ahorro el 10% de mi salario, ¿cuánto sería eso?», «¿Y el 20%?» recalcula y responde solo el resultado. El monto de la condición corre la misma suerte: «¿Y $200?» tras preguntar por $100.",
        "La selección también: tras «¿Cuál es mi gasto más fuerte?», «¿Y el menor?» sirve el gasto menor, y al revés igual. Antes los dos caían en la explicación larga de siempre.",
        "Cuando un cambio no se puede aplicar, la respuesta es corta: dos líneas que dicen que no se pudo y cómo pedirlo, sin citar tu pregunta anterior ni recitar listas.",
      ],
      en: [
        "The percentage is now a change the thread applies: after “If I save 10% of my salary, how much would that be?”, “And 20%?” recomputes and answers with just the result. The amount in the condition gets the same treatment: “And $200?” after asking about $100.",
        "Selection too: after “What is my biggest expense?”, “And the smallest?” serves the smallest expense, and the other way around as well. Both used to fall into the same long explanation.",
        "When a change can't be applied, the answer is short now: two lines saying it couldn't be done and how to ask for it, without quoting your previous question or reciting lists.",
      ],
    },
  },
  {
    version: "1.3.610",
    date: "2026-12-04",
    level: "grande",
    topic: "asesor",
    title: {
      es: "El Asesor saluda, se despide y te entiende en plural",
      en: "The Advisor greets you, says goodbye and understands the inclusive plural",
    },
    points: {
      es: [
        "El trato vivo ya tiene su espacio: «Hola», «Buenas noches», «¿Qué tal?» y «Hasta luego» se contestan como saludo y despedida, breves y con formas variadas — ya no caen en el silencio de «eso no lo sé responder».",
        "El plural inclusivo se entiende como lo que es: «¿Cómo estamos con las finanzas?» se lee sobre tu libro, igual que «¿Cómo voy?», y «¿Cómo estamos?» a secas se contesta en esa misma forma, en confianza.",
        "Preguntarle por ti y por él funciona entero: «¿Cómo me llamo yo?» y «¿Sabes mi nombre?» ya no te mandan a Ajustes (eso sigue siendo para «¿Dónde cambio mi nombre?»), y «¿Cuántos años tienes?» o «¿Desde cuándo estás en mi teléfono?» reciben su verdad corta en vez de silencio.",
      ],
      en: [
        "Live treatment now has its own space: “Hello”, “Good evening”, “How's everything?” and “See you later” are answered as greetings and farewells, briefly and in varied forms — they no longer fall into the “I can't answer that” silence.",
        "The inclusive plural is understood for what it is: “How are we doing with my finances?” is read over your book, just like “How am I doing?”, and a bare “How are we doing?” is answered in that same warm form.",
        "Asking about yourself and about it works in full: “What's my name?” and “Do you know my name?” no longer send you to Settings (that's still for “Where do I change my name?”), and “How old are you?” or “How long have you been on my phone?” get their short truth instead of silence.",
      ],
    },
  },
  {
    version: "1.3.608",
    date: "2026-12-04",
    level: "grande",
    title: {
      es: "Dos preguntas ya caen en su familia: el crédito disponible y el porcentaje con condición",
      en: "Two questions now land in their family: available credit and the conditional percentage",
    },
    points: {
      es: [
        "«¿Cuál es el total de mi crédito disponible?» ya no recibe la suma de tu dinero: recibe tu crédito disponible de verdad — el límite de cada tarjeta menos lo usado, por tarjeta y en total.",
        "«Si ahorro el 10% de mi salario, ¿cuánto sería eso?» ya no recibe tu tasa de ahorro real: recibe la cuenta — el 10% de tu ingreso típico, en su línea principal.",
      ],
      en: [
        "“What is my total available credit?” no longer receives the sum of your money: it receives your real available credit — each card's limit minus what's used, per card and in total.",
        "“If I save 10% of my salary, how much would that be?” no longer receives your real savings rate: it receives the math — 10% of your typical income, in its main line.",
      ],
    },
  },
  {
    version: "1.3.607",
    date: "2026-12-04",
    level: "grande",
    title: {
      es: "La anotación larga: ningún movimiento se pierde",
      en: "The long note: no movement gets lost",
    },
    points: {
      es: [
        "Cuando dictas una frase larga con varias compras, Faro primero une cada cosa con su monto y corta después: ya no se pega un tramo con el siguiente, ya no se pierde un ingreso entero y vender cuenta como entrada, con su moneda en cada tramo — la del signo que trae, no la del vecino.",
        "Y si una parte de tu frase trae un verbo de dinero y no logra formarse como movimiento, la hoja te lo avisa en voz alta en vez de ofrecerte el asiento en silencio.",
      ],
      en: [
        "When you dictate a long phrase with several purchases, Faro now joins each thing with its amount first and cuts afterwards: one part no longer sticks to the next, a whole income no longer gets lost, and selling counts as income — with each part's own currency, from its own sign, not its neighbor's.",
        "And if part of your phrase carries a money verb that couldn't be formed into a movement, the sheet tells you out loud instead of offering the settle in silence.",
      ],
    },
  },
  {
    version: "1.3.606",
    date: "2026-12-04",
    level: "grande",
    title: {
      es: "Lo que falta en tu libro: su forma inglesa ya entra",
      en: "What's missing in your book: its English form now gets in",
    },
    points: {
      es: [
        "La familia que dice lo que debería estar en tu libro y no está — juzgado contra el ritmo de tu propio libro — no oía su forma inglesa con el sujeto en medio: «what am I missing?» callaba, donde «¿qué me falta?» recibía la respuesta. La forma entra y la ausencia se dice igual: la serie que no llegó, con sus días contra su paso.",
        "La vara no cambia: una categoría que solía empezar después de hoy no falta todavía, y la respuesta lo dice del libro, no del mundo — si lo pagaste sin anotarlo, no falta nada.",
      ],
      en: [
        "The family that says what should be in your book and isn't — judged against your own book's rhythm — couldn't hear its English form with the subject in the middle: “what am I missing?” fell silent, where “¿qué me falta?” received the answer. The form is now in and the absence is stated the same way: the payment that didn't arrive, with its days against its pace.",
        "The bar doesn't change: a category that used to start later than today isn't missing yet, and the answer speaks of the book, not the world — if you paid it without recording it, nothing is missing.",
      ],
    },
  },
  {
    version: "1.3.605",
    date: "2026-12-04",
    level: "grande",
    title: {
      es: "Tus presupuestos: la palabra inglesa del tope ya entra",
      en: "Your budgets: the English word for the cap now gets in",
    },
    points: {
      es: [
        "La cuenta de tu gasto contra el presupuesto que fijaste no oía la palabra inglesa del tope: «what is my cap on food?» caía en otra familia y «did I go over my home cap?» callaba, donde las mismas preguntas con «tope» o «budget» recibían su cuenta. La palabra entra con su borde — «capacidad» no abre la puerta — y las dos preguntas reciben la cuenta completa.",
        "La cuenta no cambia: con tope en la categoría, lo llevado contra el tope, lo que queda o el pase con su monto; sin nombre, el resumen de tus topes peor primero; y sin tope fijado, la ausencia se dice con lo que sí consta, sin inventar ningún número.",
      ],
      en: [
        "The account of your spending against the budget you set couldn't hear the English word for the cap: “what is my cap on food?” fell into another family and “did I go over my home cap?” fell silent, where the same questions with “tope” or “budget” received their account. The word is now at the door with its boundary — “capacity” doesn't open it — and both questions receive the full account.",
        "The account itself doesn't change: with a cap on the category, what's spent against the cap, what's left or the overage with its amount; with no name, the summary of your caps worst first; and with no cap set, the absence is stated with what is recorded, without inventing any number.",
      ],
    },
  },
  {
    version: "1.3.604",
    date: "2026-12-04",
    level: "grande",
    title: {
      es: "La vigilancia del libro: su canónica inglesa ya entra",
      en: "The book's watch: its English canonical now gets in",
    },
    points: {
      es: [
        "La familia que avisa lo que cambió en tu libro sin que preguntes no oía su canónica inglesa: «what changed?» callaba entera, porque la reparación del texto convierte «changed» en «change» y la puerta esperaba la forma sin reparar. La forma reparada entra en la puerta y la pregunta recibe los avisos medidos, como su gemela en español.",
        "Los avisos no cambian: el salto que pasa la cerca de lo típico, la cuota esperada que no llegó, la deriva paciente — hasta tres por vez, en orden de peso, con la vara declarada en la respuesta.",
      ],
      en: [
        "The family that flags what changed in your book without you asking couldn't hear its English canonical: “what changed?” fell silent, because the text repair turns “changed” into “change” and the door waited for the unrepaired form. The repaired form is now at the door and the question receives the measured flags, like its Spanish twin.",
        "The flags themselves don't change: the jump that clears the fence of the typical, the expected payment that didn't arrive, the patient drift — at most three at a time, in order of weight, with the bar stated in the answer.",
      ],
    },
  },
  {
    version: "1.3.603",
    date: "2026-12-04",
    level: "grande",
    title: {
      es: "El ingreso habitual, con su propia palabra en la puerta",
      en: "Your habitual income, with its own word at the door",
    },
    points: {
      es: [
        "La familia que responde cuánto ganas normalmente no oía su propia palabra: «¿cuál es mi ingreso habitual?» callaba entera donde su gemela en inglés firmaba. La marca «habitual» entra en su puerta y la forma se sirve con el típico de tus meses.",
        "«¿Cuánto gano en promedio?» caía en el mes en curso donde su gemela inglesa firmaba la costumbre: la marca entra también, y el promedio de tu gasto queda intacto en su propia familia, porque la puerta sigue exigiendo el verbo del ingreso.",
      ],
      en: [
        "The family that answers how much you normally earn couldn't hear its own word: “what is my habitual income?” in Spanish fell silent where its English twin was answered. The “habitual” mark is now at its door and the form is served with the typical of your months.",
        "“How much do I earn?” with “en promedio” in Spanish fell to the current month where its English twin signed the habit: that mark is in too, and the average of your spending stays untouched in its own family, because the door still requires the income verb.",
      ],
    },
  },
  {
    version: "1.3.602",
    date: "2026-12-04",
    level: "grande",
    title: {
      es: "La pregunta en figurado, con sus marcos en los dos idiomas",
      en: "The figurative question, with its frames in both languages",
    },
    points: {
      es: [
        "La familia que entiende tu forma de hablar («¿estoy palmado?», «¿tengo un dineral?») tenía los marcos de su puerta partidos por idioma: «am I flush?» y «am I loaded?» callaban donde sus gemelas en español se juzgaban, y «tell me if I'm broke» tampoco entraba. Los marcos quedan bilingües y las tres formas reciben el mismo juicio.",
        "El juicio no cambia: la figura se mide contra los pagos que te quedan este mes, con la vara declarada en la respuesta — poco es que la queda no cubra lo que viene, y mucho es que sobre más del doble.",
      ],
      en: [
        "The family that understands your way of speaking (“am I broke?”, “do I have a fortune?”) had its door frames split by language: “am I flush?” and “am I loaded?” fell silent where their Spanish twins were judged, and “tell me if I'm broke” didn't get in either. The frames are now bilingual and all three forms receive the same judgment.",
        "The judgment itself doesn't change: the figure is measured against this month's remaining payments, with the yardstick declared in the answer — a little means what's left won't cover what's coming, and a lot means more than twice what's coming is left over.",
      ],
    },
  },
  {
    version: "1.3.601",
    date: "2026-12-04",
    level: "grande",
    title: {
      es: "El total de todo, entero en los dos idiomas",
      en: "The total of everything, whole in both languages",
    },
    points: {
      es: [
        "Dos voces del total nacieron solo en español y ya son bilingües: el neto («what is my net balance?» callaba donde «¿cuál es mi saldo neto?» restaba a la vista) y el umbral («do I have at least $500?» callaba donde «¿me sobran $500?» juzgaba contra el total).",
        "La moneda nombrada no tenía puerta propia: «¿cuánto tengo en córdobas?» caía en ahorros y recibía solo su bolsa, como si la moneda fuera una clase. Ya abre la puerta del total y convierte la suma entera con la tasa de tu libro, nombrada.",
        "El ámbito del mundo ya no recibe tu suma: «¿cuánto dinero hay en el país?» se contestaba con tus tres bolsas. Y «¿cuánto vale todo lo mío?» era el valor de tus cosas, de la familia que declara el dato que falta, no la suma de tu dinero.",
      ],
      en: [
        "Two of the total's voices were born only in Spanish and are now bilingual: the net (“what is my net balance?” fell silent where its Spanish twin subtracted in plain sight) and the threshold (“do I have at least $500?” fell silent where “¿me sobran $500?” judged against the total).",
        "The named currency had no door of its own: “how much do I have in cordobas?” fell to savings and received only its bag, as if the currency were a class. It now opens the total's door and converts the whole sum at your book's rate, named.",
        "The world's scope no longer receives your sum: “how much money is there in the country?” used to be answered with your three bags. And “how much is everything I own worth?” was the value of your things — the missing-datum family's question, not the sum of your money.",
      ],
    },
  },
  {
    version: "1.3.600",
    date: "2026-12-04",
    level: "grande",
    title: {
      es: "El dato que falta se nombra entero en inglés también",
      en: "The missing datum is now named whole in English too",
    },
    points: {
      es: [
        "Preguntar cuánto vale un bien en inglés callaba en dos de sus formas plenas: «what is my car worth?» y «how much could I sell my car for?» no recibían la declaración que sus gemelas sí recibían — el libro no guarda valores de bienes, y ahora se dice en todas sus formas.",
        "El precio del oro era el mismo dato ausente con otro nombre y callaba en inglés: «how much is gold worth today?» no entraba porque «worth» no era verbo del precio de la calle. Ya declara como su gemela española.",
        "Una edad del mundo recibía las cubetas de edad de tus deudas: «how old is the president?» se contestaba con la antigüedad de tus préstamos. La cesión que ya guardaba esa puerta sin préstamos ahora la guarda también con préstamos vivos, y la pregunta calla.",
      ],
      en: [
        "Asking what a thing is worth in English used to fall silent in two of its full forms: “what is my car worth?” and “how much could I sell my car for?” never got the declaration their twins received — the book doesn't hold values for things, and now it says so in every form.",
        "The price of gold was the same missing datum under another name and fell silent in English: “how much is gold worth today?” never entered because “worth” wasn't a verb of the street-price form. It now declares like its Spanish twin.",
        "An age from the world used to receive your debts' age buckets: “how old is the president?” was answered with the age of your loans. The cession that already guarded that door without loans now guards it with live loans too, and the question falls silent.",
      ],
    },
  },
  {
    version: "1.3.599",
    date: "2026-12-04",
    level: "grande",
    title: {
      es: "El «¿por qué?» despliega su cuenta en tus dos idiomas",
      en: "The “why?” unfolds its math in both your languages",
    },
    points: {
      es: [
        "Preguntar «¿por qué?» por una cifra ya se oye entero en inglés: «Why?» a secas callaba donde «¿Por qué?» desplegaba la cuenta anterior pieza por pieza. La puerta desnuda queda bilingüe.",
        "Dos maneras naturales de pedir la procedencia no entraban en ningún idioma: «¿de dónde sacaste eso?» y «¿cómo lo sabes?» — y sus gemelas en inglés — callaban enteras. Ya despliegan la misma cuenta: la pregunta que la produjo y las líneas que la forman.",
        "Una forma inglesa moría por la reparación de faltas de la propia puerta: «calculate» se reparaba a «calculaste» y «how did you calculate that?» jamás casaba. La puerta oye también la forma reparada.",
      ],
      en: [
        "Asking “why?” about a figure is now heard whole in English: a bare “Why?” used to fall silent where “¿Por qué?” unfolded the previous answer piece by piece. The bare door is now bilingual.",
        "Two natural ways of asking for provenance entered in neither language: “where did you get that?” and “how do you know that?” — and their Spanish twins — used to fall wholly silent. They now unfold the same account: the question that produced it and the lines that form it.",
        "One English form died by the door's own typo repair: “calculate” was repaired into “calculaste” and “how did you calculate that?” never matched. The door now also hears the repaired form.",
      ],
    },
  },
  {
    version: "1.3.598",
    date: "2026-12-04",
    level: "grande",
    title: {
      es: "La frontera se dice entera, y sus cifras por fin se atan",
      en: "The frontier is spoken whole, and its figures finally tie",
    },
    points: {
      es: [
        "Pedir otro préstamo ya no cae en silencio: «¿debería pedir otro préstamo?» y «¿me conviene una hipoteca?» no tenían puerta en ninguna familia. Endeudarse es consejo, como consolidar: el Asesor dice el límite y te entrega la foto de tu deuda — lo que debes, lo que te cuesta al mes en intereses y tu tasa más cara — contra la que cualquier préstamo nuevo se mide.",
        "Dos temas que callaban enteros hablan: si es buen momento para comprar, y si deberías vender un bien. El momento lo pone el mercado y tu vida, no tu libro; y una venta se juzga con el valor del bien, que tu libro no guarda — por eso el límite se dice con su razón.",
        "Un defecto de signo dejaba dos respuestas sin su cifra: los impuestos del año y la vivienda se sumaban con el signo de salida y la suma nunca pasaba de cero, así que «¿cuánto me van a quitar de impuestos?» decía que no traías pagos anotados aunque tu libro trajera $350. Las sumas toman el monto, y la foto del libro por fin se entrega.",
      ],
      en: [
        "Taking out another loan no longer falls silent: “should I take out another loan?” and “should I get a mortgage?” had no door in any family. Borrowing is advice, like consolidating: the Advisor states the limit and hands you your debt picture — what you owe, what it costs you a month in interest and your highest rate — against which any new loan is measured.",
        "Two topics that were wholly silent now speak: whether it's a good time to buy, and whether you should sell an asset. Timing is set by the market and your life, not your book; and a sale is judged with the asset's value, which your book doesn't hold — so the limit is stated with its reason.",
        "A sign defect left two answers without their figure: the year's taxes and the housing were summed with the outflow sign and the sum never rose above zero, so “how much will they withhold in taxes?” said you had no tax payments recorded even when your book held $350. The sums now take the amount, and the book's picture is finally handed over.",
      ],
    },
  },
  {
    version: "1.3.597",
    date: "2026-12-04",
    level: "grande",
    title: {
      es: "La tasa de ahorro habla en tus palabras",
      en: "The savings rate speaks in your words",
    },
    points: {
      es: [
        "La tasa de ahorro ya se oye entera en inglés: «what part of my income do I end up saving?», «did I save a lot or a little for what I earned?» y «am I saving a bigger share than usual?» callaban o recibían el saldo guardado, y sus gemelas en español sí firmaban. Las voces de la razón — la parte, el juicio y la comparación contra tu costumbre — quedan bilingües, y el verbo «put away» ya es verbo de apartar.",
        "Quien rechaza el porcentaje en voz alta ya no lo recibe: «not the percentage, the amount» firmaba la tasa contra la orden expresa de la pregunta; ahora cede a ahorros como su gemelo en español. Y la pregunta por si la tasa está entre mis lecturas («do you help with the savings rate or only with expenses?») llega a capacidades en los dos idiomas.",
        "La tasa de otro no recibe la tuya: «la tasa de ahorro de mi hermano» y «mi tasa en 2020» firmaban tu 30% de este mes. La puerta solo mide tu mes en curso o tu último mes con ingreso, y esas dos formas ceden.",
      ],
      en: [
        "The savings rate is now heard whole in English: “what part of my income do I end up saving?”, “did I save a lot or a little for what I earned?” and “am I saving a bigger share than usual?” used to fall silent or receive the saved balance, while their Spanish twins signed. The voices of the ratio — the part, the judgment and the comparison against your habit — are now bilingual, and “put away” is a setting-aside verb.",
        "Rejecting the percentage out loud no longer earns you one: “not the percentage, the amount” used to sign the rate against the question's express order; now it yields to savings like its Spanish twin. And asking whether the rate is among my readings (“do you help with the savings rate or only with expenses?”) reaches capabilities in both languages.",
        "Someone else's rate no longer receives yours: “my brother's savings rate” and “my savings rate in 2020” used to sign your 30% for this month. The door only measures your current month or your last month with income, and those two forms yield.",
      ],
    },
  },
  {
    version: "1.3.596",
    date: "2026-12-04",
    level: "grande",
    title: {
      es: "El cargo suelto dice su origen",
      en: "The single charge tells where it came from",
    },
    points: {
      es: [
        "El doble cobro se juzga con honestidad: «¿Me cobraron dos veces el Internet?» ya no dice «aparece una sola vez» de un cargo que aparece dos — dice que aparece una vez por mes, el 28 de agosto y el 28 de septiembre, y que eso es su ritmo, no un duplicado. El duplicado de verdad, el mismo cargo dos veces en el mismo mes, se dice «sí» con sus dos fechas.",
        "La misma pregunta en inglés recibía la foto de repeticiones del mes y respondía por otro cargo cualquiera; ahora la juzga la familia del cargo en los dos idiomas, sobre el cargo que nombraste.",
        "El origen se nombra cuando el libro lo guarda: «¿De dónde salió este cargo de $250?» dice que salió de tu Banco Azul, porque la línea lo trae anotado; y cuando no lo trae, como la Renta, lo declara en vez de inventarlo. La declaración genérica de que «el libro no guarda cuentas de origen» ya no tapa los cargos que sí la traen.",
        "«¿Con qué tarjeta pagué el cargo del Súper?» ya no recibe un «sí, está pagado»: la pregunta por la fuente la contesta la familia del cargo, con la fuente a la vista.",
      ],
      en: [
        "A double charge is now judged honestly: “Was I charged twice for Internet?” no longer says “it appears only once” about a charge that appears twice — it says it appears once a month, on August 28 and September 28, and that this is its rhythm, not a duplicate. A true duplicate, the same charge twice in the same month, gets a “yes” with both its dates.",
        "The same question in English used to receive the month's repeat photo and answer about some other charge; now the charge's own family judges it in both languages, about the charge you named.",
        "The source is named when the book keeps it: “Where did this $250 charge come from?” says it came from your Banco Azul, because the line carries it; and when it doesn't, like the Rent, it declares that instead of inventing one. The generic “the book doesn't record source accounts” declaration no longer covers charges that do carry one.",
        "“What card did I pay the Súper charge with?” no longer receives a “yes, it's paid”: the source question is answered by the charge's family, with the source in view.",
      ],
    },
  },
  {
    version: "1.3.595",
    date: "2026-12-04",
    level: "grande",
    title: {
      es: "El cargo se nombra con su evidencia",
      en: "The charge is named with its evidence",
    },
    points: {
      es: [
        "Preguntar «¿Qué es este cargo de $80?» ya no funde dos cargos en uno: si el monto casa con dos nombres distintos, el Asesor los lista como candidatas — Tintorería el 9 de octubre, Farmacia el 18 en el libro de la prueba — con la fecha y el monto típico que las distinguen, y no elige por ti.",
        "La misma pregunta en su forma inglesa con artículo — «What is a $30 charge?» — caía en el precio de la calle o en otra familia; ahora recibe su identidad como su gemela española: el Gimnasio, dos veces anotadas, típico de $30.00.",
        "La exactitud manda: «¿Qué es este cargo de $45?» no señala los $50 de Internet por parecido. Declara que no encuentra ningún cargo así y pide el monto exacto o el nombre tal cual aparece — y «¿Qué es esto?» recibe esa misma declaración en español, donde antes callaba.",
        "«¿Qué es mi gasto promedio en Internet?» ya no recibe la identidad de Internet: pide una cifra de ritmo, y ahora la contesta el promedio con su número — $33.33 al mes, medido sobre los meses anotados.",
      ],
      en: [
        "Asking “What is this $80 charge?” no longer melts two charges into one: if the amount matches two different names, the Advisor lists them as candidates — Tintorería on October 9, Farmacia on October 18 in the test book — with the dates and typical amounts that tell them apart, and won't pick for you.",
        "The same question in its English article form — “What is a $30 charge?” — used to fall to a street price or to another family; now it receives its identity like its Spanish twin: the Gym, recorded twice, typically $30.00.",
        "Exactness rules: “What is this $45 charge?” does not point at Internet's $50 by resemblance. It declares that no such charge is in the book and asks for the exact amount or the name as it appears — and “What is this?” receives that same declaration, where before it could stay silent.",
        "“What is my average spend on Internet?” no longer receives Internet's identity: it asks for a rhythm figure, and now the average answers with its number — $33.33 a month, measured over the recorded months.",
      ],
    },
  },
  {
    version: "1.3.594",
    date: "2026-12-04",
    level: "grande",
    title: {
      es: "El Camino aprende a nombrar su día",
      en: "The Path learns to name its day",
    },
    points: {
      es: [
        "La caminata de tu saldo ya oye su blanco en todas sus formas: «Do I reach the 20th?», «¿Llego al 15 de noviembre?», «¿Llego al viernes?» y «¿Llego a diciembre?» reciben el saldo de ESE día — el 20 de noviembre con $2,000.00 en el libro de la prueba — en vez de silencio o del fin de mes por defecto.",
        "La fecha que ya pasó se dice: «¿Llego al día 10 de octubre?» declara que ese día ya pasó, que la caminata es hacia adelante, y lee el próximo día 10 — antes sustituía el mes en silencio, y «¿Llego al 29 de febrero?» recibía el 29 de octubre.",
        "La cifra pelada la juzga la caminata misma: «¿Llego a los $2,000?» dice el día en que tu saldo la toca (el 5 de noviembre, cuando entra el salario) y «¿Llego a los $5,000?» dice su techo sin prometer la llegada. Y nació el espejo del día más apretado: «¿Cuál es mi día más flojo?» nombra tu día más holgado.",
        "El verbo de llegada a secas ya no firma nada: «Do I reach the moon?», «¿Cómo llego a la casa de mi hermano?» y «Do I make it to my appointment?» recibían el fin de mes o la caminata de otra casa — una llegada sin blanco de dinero no es pregunta del libro, y ahora calla.",
      ],
      en: [
        "Your balance walk now hears its target in all its forms: “Do I reach the 20th?”, “Do I reach November 15?”, “Do I make it to Friday?” and “Do I make it to December?” receive that day's balance — November 20 with $2,000.00 in the test book — instead of silence or the end of the month by default.",
        "A date that already passed is now said out loud: “Did I reach October 10?” declares that the day has passed, that the walk goes forward, and reads the next day 10 — before, it silently swapped the month, and “Do I reach February 29?” received October 29.",
        "A bare figure is judged by the walk itself: “Will I reach $2,000?” names the day your balance touches it (November 5, when the salary lands) and “Will I reach $5,000?” names its ceiling without promising the arrival. And the tightest day's mirror was born: “What's my loosest day?” names your easiest day.",
        "The bare verb of reaching no longer signs anything: “Do I reach the moon?”, “How do I get to my brother's house?” and “Do I make it to my appointment?” received the end of the month or another family's walk — a reaching with no money target is not a question for the book, and now it stays silent.",
      ],
    },
  },
  {
    version: "1.3.593",
    date: "2026-12-04",
    level: "grande",
    title: {
      es: "La fecha de salir de deudas, en todas sus formas",
      en: "The debt-free date, in all its forms",
    },
    points: {
      es: [
        "La pregunta por el fin de la deuda ya se oye entera en los dos idiomas: «When will I finish paying off the Banco loan?», «When will I pay off all my debts?», «¿Cuándo acabo de pagar el préstamo del Banco?» y «¿Cuánto interés pagaré en total?» reciben la fecha del plan con su supuesto — 2027-11 en el libro de la prueba — en vez de silencio.",
        "«¿En cuánto tiempo salgo de deudas?» recibía la edad de las deudas («tus deudas por edad…»): la salida no es la edad, y la duración del plan la contesta ahora la proyección.",
        "Dos respuestas seguras de sí cayeron: «¿Cuándo terminará de pagar mi hermano sus deudas?» recibía tu plan como si fuera el suyo — el plan es del que pregunta, y la familia calla — y «¿Cuánto me falta para salir de deudas?» recibía la fecha sin la cifra pedida: la pregunta por el monto ya no se contesta con la pregunta por la fecha.",
        "El interés que tu dinero gana ya no recibe la declaración de las tasas de tus deudas: «How much interest will my money earn?» preguntaba por el rendimiento del guardado y la respuesta hablaba de otra cosa.",
      ],
      en: [
        "The end-of-debt question is now heard whole in both languages: “When will I finish paying off the Banco loan?”, “When will I pay off all my debts?”, “When will I finish paying my debts?” and “How much interest will I pay in total?” receive the plan's date with its assumption — 2027-11 in the test book — instead of silence.",
        "“How long until I'm out of debt?” received the debts' age (“your debts by age…”): getting out is not an age, and the plan's length is now answered by the projection.",
        "Two confident wrong answers fell: “When will my brother be debt-free?” received your plan as if it were his — the plan belongs to the asker, and the family stays silent — and “How much do I still need to get out of debt?” received the date without the figure asked for: the amount question is no longer answered with the date question.",
        "The interest your money earns no longer receives your debts' rate declaration: “How much interest will my money earn?” asked about the yield of your savings and the answer talked about something else.",
      ],
    },
  },
  {
    version: "1.3.592",
    date: "2026-12-04",
    level: "grande",
    title: {
      es: "Dónde se ve cada cosa y cómo se hace, sin pantallas inventadas",
      en: "Where each thing lives and how it's done, with no invented screens",
    },
    points: {
      es: [
        "Cuatro preguntas morían una pantalla antes de llegar al mapa que ya traía su respuesta: «¿Dónde puedo exportar?», «¿Dónde se activa la billetera por notificaciones?», «Where is the logbook?» y «Where does what I share from another app go?» ya reciben su pantalla, porque la puerta aprendió sus formas.",
        "«¿Dónde veo el historial?» recibía los movimientos del mes, porque la palabra «historial» abría la puerta de la lista: la forma de dónde pura nombra la pantalla y ahora la recibe — la lista solo sale cuando pides la lista.",
        "Tres tareas que Faro no tiene ya no reciben la pantalla de su objeto: «How do I pay my card?» no recibe la pantalla de las tarjetas (pagarla no es una tarea de Faro), «How do I apply for a loan in Faro?» no recibe la de los préstamos (Faro no presta: registra), y «¿Cómo cambio mi contraseña?» no recibe la Mesa de cambio por la palabra «cambio» — la contraseña vive en la capa de acceso.",
      ],
      en: [
        "Four questions died one screen before reaching the map that already held their answer: “Where can I export?”, “Where do I turn on the notification wallet?”, “Where is the logbook?” and “Where does what I share from another app go?” now receive their screen, because the door learned their forms.",
        "“Where do I see the history?” received the month's movements, because the word “history” opened the list's door: the pure where-form names the screen and now receives it — the list only comes out when you ask for the list.",
        "Three tasks Faro doesn't have no longer receive their object's screen: “How do I pay my card?” doesn't receive the cards screen (paying it is not a task of Faro's), “How do I apply for a loan in Faro?” doesn't receive the loans screen (Faro doesn't lend: it records), and “How do I change my password?” doesn't receive the Exchange desk over the word “change” — the password lives in the access layer.",
      ],
    },
  },
  {
    version: "1.3.591",
    date: "2026-12-04",
    level: "grande",
    title: {
      es: "De qué cuenta sale un dinero, con su dueño y su cuenta exactos",
      en: "Which account money comes from, with its owner and its exact account",
    },
    points: {
      es: [
        "El pago con su cuenta nombrada se juzga contra esa cuenta y no contra el mes entero: «¿puedo pagar $200 de la vaquita?» ya no recibe un sí del mes cuando la cuenta tiene $150 en total — la familia dice su efecto exacto, si cabe en lo libre, si toca lo apartado o si ni con todo el saldo alcanza.",
        "El retiro de otra persona ya no recibe tus cuentas: «¿de qué cuenta sacó mi hermano los $50?» calla en vez de ofrecer las tuyas con su libre, y el parentesco como destinatario no estorba — «¿de qué cuenta saco $50 para mi hermano?» sigue siendo tu retiro y pregunta de vuelta igual.",
        "«¿Con qué cuenta pago la renta?» pregunta cuál cuenta y ya recibe la cuenta: el chequeo de si alcanza no se queda con una pregunta que trae la cuenta en la cabeza.",
        "La fuente de un pago pasado se declara también cuando nombras las dos cuentas: «¿pagué el internet de la vaquita o de la cuenta del banco?» recibe la verdad del libro — anota el monto, el concepto y la fecha, pero no la cuenta de origen — en vez del estado de otra familia.",
      ],
      en: [
        "A payment with its account named is judged against that account, not the whole month: “can I pay $200 from the Vaquita?” no longer gets the month's yes when the account holds $150 in all — the family states its exact effect, whether it fits in what's free, touches what's set aside, or isn't covered even by the whole balance.",
        "Someone else's withdrawal no longer receives your accounts: “which account should my brother take $50 from?” stays silent instead of offering yours with their free amounts, and a relative as the recipient doesn't get in the way — “which account do I take $50 from to pay my brother?” is still your withdrawal and asks back the same.",
        "“Which account do I pay the rent with?” asks which account and now receives the account: the affordability check no longer keeps a question that carries the account in its head.",
        "The source of a past payment is declared even when you name both accounts: “did I pay the internet from the Vaquita or the bank account?” receives the book's truth — it records the amount, the concept and the date, but not the source account — instead of another family's status.",
      ],
    },
  },
  {
    version: "1.3.590",
    date: "2026-12-04",
    level: "grande",
    title: {
      es: "Comparar compara lo que la pregunta cierra, en su dirección",
      en: "Compare compares what the question closes, in its direction",
    },
    points: {
      es: [
        "«¿En qué mes gasté más, agosto o septiembre?» ya contesta entre esos dos meses: la elección cerrada no se abre al año entero, y si uno de los meses nombrados no tiene nada anotado, la familia lo dice en vez de declarar un ganador entre dos ceros.",
        "La dirección se lee de la frase: «¿cuál fue mi peor mes?» corona el peor mes, no el mejor con otro nombre — y el «mejor» y el «best» ya no se estropean al entrar, así que «¿cuál fue mi mejor mes?» y «which was my best month?» reciben su respuesta.",
        "«¿Debo más de lo que gano?» ya no recibe la respuesta del flujo: la deuda contra el ingreso no es el ingreso contra el gasto, y la familia cede esa pregunta en vez de contestar otra.",
        "La comparación de dos gastos obedece el mes que la frase nombra: «¿gasté más en comida o en transporte el mes pasado?» suma el mes pasado y lo dice en su etiqueta, y las formas inglesas «or last» y «more than last month» ya entran por su puerta.",
      ],
      en: [
        "“Which month did I spend more, August or September?” now answers between those two months: the closed choice isn't opened to the whole year, and if one of the named months has nothing recorded, the family says so instead of declaring a winner between two zeros.",
        "The direction is read from the phrase: “which was my worst month?” crowns the worst month, not the best under another name — and “best” is no longer mangled on the way in, so “which was my best month?” gets its answer.",
        "“Do I owe more than I earn?” no longer gets the flow's answer: debt against income isn't income against spending, and the family cedes that question instead of answering a different one.",
        "A two-spend comparison obeys the month the phrase names: “did I spend more on food or transport last month?” sums last month and says so on its label, and the English forms “or last” and “more than last month” now come through their door.",
      ],
    },
  },
  {
    version: "1.3.589",
    date: "2026-12-04",
    level: "grande",
    title: {
      es: "El «¿ya pagué?» oye su objeto en los dos idiomas",
      en: "“Did I pay it?” hears its object in both languages",
    },
    points: {
      es: [
        "El objeto se oye también en inglés: «electric bill», «card», «installment», «insurance» y «remittance» encuentran su línea — antes la mitad inglesa de la familia contestaba «no lo encuentro pagado» con el pago anotado en el libro.",
        "El pretérito desnudo y la pasiva ya entran: «¿pagué la luz?», «¿ya está pagada la renta?», «¿se pagó el internet?» y «is it paid?» reciben el mismo juicio con su prueba, la línea con su fecha y su monto.",
        "El objeto de un tercero no se confirma con tu línea: «la luz del vecino» recibe el hueco que le toca, no el «sí» de la tuya.",
        "La última vez sigue siendo de recencia: «¿cuándo fue la última vez que pagué…?» pregunta cuándo fue, no si ya pagaste, y la familia lo deja pasar a su casa.",
      ],
      en: [
        "The object is heard in English too: “electric bill”, “card”, “installment”, “insurance” and “remittance” find their line — before, the family's English half answered “I don't find it paid” with the payment recorded in the book.",
        "The bare preterite and the passive now come in: “did I pay the light bill?”, “is the rent already paid?”, “was the internet paid?” get the same judgment with its proof, the line with its date and amount.",
        "A third party's object isn't confirmed with your line: “the neighbor's electric bill” gets the gap that belongs to it, not your bill's “yes”.",
        "The last time still belongs to recency: “when was the last time I paid…?” asks when it was, not whether you already paid, and the family lets it pass to its home.",
      ],
    },
  },
  {
    version: "1.3.588",
    date: "2026-12-03",
    level: "grande",
    title: {
      es: "Las remesas oyen el «mandado» y nombran a cada quien",
      en: "Remittances hear the everyday verbs and name everyone right",
    },
    points: {
      es: [
        "«¿Cuánto le he mandado a mamá?» ya entra por su puerta: el participio y el presente de mandar y enviar se oyen en las dos sumas de la familia, la de la persona y la del período.",
        "La persona anotada sin envíos se declara como lo que es — «no hay envíos a Carlos» — en vez de salir con un total de $0.00, y la que no está en el libro se nombra sin asignarle la remesa de otra.",
        "La pregunta por el costo descompone los envíos de la persona nombrada también cuando la nombras en inglés: «Mom» encuentra a «Mamá» y la cuenta sale con sus $450, no con los de todos.",
        "«¿Cuánto mandé ayer?» y «¿cuánto mandé hoy?» ya tienen respuesta: el día nombrado suma sus envíos o dice su cero con su fecha, sin rellenar con el total de siempre.",
      ],
      en: [
        "“How much have I sent Mom?” now comes in through its own door: the everyday forms of the sending verbs are heard by both sums of the family, the person's and the period's.",
        "A recorded person with no sends is declared as what they are — “no sends to Carlos” — instead of coming out with a $0.00 total, and someone who isn't in the book is named without being assigned anyone else's remittance.",
        "The cost question breaks down the named person's sends when you name them in English too: “Mom” finds “Mamá” and the math comes out with her $450, not everyone's.",
        "“How much did I send yesterday?” and “how much did I send today?” now have an answer: the named day adds up its sends or states its zero with its date, never filled in with the all-time total.",
      ],
    },
  },
  {
    version: "1.3.587",
    date: "2026-12-03",
    level: "grande",
    title: { es: "El ranking corona en las dos direcciones", en: "The ranking crowns in both directions" },
    points: {
      es: [
        "Preguntar por el menor ya no recibe al mayor: «¿cuál es mi tarjeta con menos saldo?» y «¿quién me debe menos?» coronan al menor, con su nombre y su cifra. Antes la primera recibía exactamente la tarjeta contraria y la segunda, el total con el mayor nombrado.",
        "El peso aprendió su marco: «¿cuánto debería pesar?» y «¿cuánto pesa una palabra?» ya no reciben la salida mayor de tu libro — pesar solo entra cuando la pregunta trae dinero: gasto, salida o ingreso.",
        "Tres preguntas que callaban ya tienen su corona: «¿cuál es mi deuda más grande?», «¿dónde debo más?» y, en inglés, which card has the highest balance y where did the most money come from.",
      ],
      en: [
        "Asking for the least no longer gets you the most: which of my cards has the lowest balance? and who owes me the least? now crown the smallest, with its name and figure. Before, the first got exactly the opposite card and the second got the total with the biggest named.",
        "Weighing learned its frame: how much should I weigh? and how much does a word weigh? no longer receive your book's largest outflow — weighing only enters when the question carries money: spending, outflows or income.",
        "Three questions that used to fall silent now have their crown: what is my biggest debt?, where do I owe the most? and, in Spanish, cuál es mi deuda más grande and dónde debo más.",
      ],
    },
  },
  {
    version: "1.3.586",
    date: "2026-12-03",
    level: "grande",
    title: { es: "Los límites del Asesor, con su sujeto claro", en: "The Advisor's limits, with their subject made clear" },
    points: {
      es: [
        "La lista de lo que el Asesor no puede hacer ahora se pide en muchas más formas y en los dos idiomas: «¿cuáles son tus limitaciones?», «¿en qué no me puedes ayudar?», «¿qué no puede hacer el Asesor?». Antes casi solo entraba por una puerta estrecha y en inglés caía en silencio.",
        "La puerta juzga de quién son los límites: si preguntas por tu hermano, por el presidente o por un refrigerador, ya no recibes la lista del Asesor — eso no es asunto suyo y calla. Y tu tarjeta sigue siendo tuya: «mi tarjeta tiene un límite de $2,000» no se confunde con los límites del Asesor.",
        "Pedir directamente lo vedado ya no cae en silencio: «¿puedes darme consejos de inversión?» y «¿puedes mover mi dinero al ahorro?» reciben la frontera dicha — no opina de inversiones y no mueve tu dinero solo, a lo sumo deja un borrador en la bandeja.",
      ],
      en: [
        "The list of what the Advisor can't do can now be asked in many more forms and in both languages: what are your limits?, what can't you help me with?, what can't the Advisor do?. Before, it came through one narrow door and fell silent in English.",
        "The door judges whose limits they are: ask about your brother, the president or a refrigerator and you no longer get the Advisor's list — that's not its business and it stays silent. And your card stays yours: my card has a $2,000 limit is not confused with the Advisor's limits.",
        "Asking directly for a forbidden thing no longer falls silent: can you give me investment advice? and can you move my money to savings? get the boundary stated — it gives no investment opinions and never moves your money on its own, at most it leaves a draft in the tray.",
      ],
    },
  },
  {
    version: "1.3.585",
    date: "2026-12-03",
    level: "grande",
    title: { es: "El Asesor se describe entero, también en inglés", en: "The Advisor describes itself in full, in English too" },
    points: {
      es: [
        "La lista de lo que el Asesor sabe hacer sale de su propio banco en el momento, así que nunca promete lo que no tiene. Esa puerta era casi solo española: el menú, la frontera de lo que no puede responder y el alcance (negocio o personal) ya se piden y se contestan en los dos idiomas.",
        "Las sondas de un poder — «¿puedes detectar tendencias?», «¿sabes repartir una cuenta?», «¿cuánto vale mi hora, lo sabes?» — confirman el poder y nombran su pregunta de ejemplo sin calcular la cifra. En inglés caían en silencio; ahora confirman igual que en español.",
        "Dos formas españolas estaban muertas por dentro: la que termina justo en el verbo («¿qué tipos de análisis manejas?») y la que nombra los temas en plural. Las dos entran ya por su puerta.",
      ],
      en: [
        "The list of what the Advisor can do is generated from its own bank on the spot, so it never promises what it doesn't have. That door was almost Spanish-only: the menu, the boundary of what it cannot answer, and the scope (business or personal) can now be asked and answered in both languages.",
        "Probes of a single power — can you detect trends?, can you split a bill?, do you know what my hour is worth? — confirm the power and name its example question without computing the figure. In English they fell silent; now they confirm just like in Spanish.",
        "Two Spanish forms were dead from the inside: the one ending right on the verb (what kinds of analysis do you handle?) and the one naming topics in the plural. Both now come through their door.",
      ],
    },
  },
  {
    version: "1.3.584",
    date: "2026-12-03",
    level: "grande",
    title: { es: "El calendario cuenta los días sin inventarlos", en: "The calendar counts the days without inventing them" },
    points: {
      es: [
        "El mes nombrado manda: «¿qué día cae el 30 de noviembre?» ya no se contesta con el 30 de este mes. Y el día que no existe no se disfraza: el 29 de febrero cae en su próximo año bisiesto, y el día 32 ya no recibe un «faltan NaN días».",
        "Tres cuentas nuevas con su ancla en la pregunta: qué día es hoy, cuántos días tiene el mes que nombras con su año («febrero de 2024 tuvo 29»), y cuántos días hay entre hoy y la fecha que nombras.",
        "Lo que te deben se dice en su dirección: la fecha de lo que prestaste es el día en que te lo devuelven, no una obligación tuya. Y la cuenta de días en inglés ya entra por la puerta: «how many days until…» no se queda contando préstamos ni vistiendo números como precios.",
      ],
      en: [
        "A named month rules: what day is November 30th? is no longer answered with the 30th of this month. And a day that doesn't exist is not disguised: February 29 lands on its next leap year, and the 32nd no longer gets a NaN days answer.",
        "Three new counts anchored in the question itself: what day today is, how many days the month you name has in its year (February 2024 had 29), and how many days lie between today and the date you name.",
        "Money owed to you is spoken in its direction: the date on what you lent is the day you get it back, not a bill of yours. And day counts in English now come through the door: how many days until… no longer ends up counting loans or dressing numbers up as prices.",
      ],
    },
  },
  {
    version: "1.3.583",
    date: "2026-12-03",
    level: "grande",
    title: { es: "El conversor convierte lo que le pides, y solo eso", en: "The converter converts what you ask, and only that" },
    points: {
      es: [
        "«¿Cuánto es 100 dólares en euros?» ya no se invierte: convierte en el sentido que pediste. Y con dos monedas invitadas nombradas, la segunda es el destino, no un adorno que se ignora.",
        "La tasa de tu moneda invitada se pregunta a secas — «¿a cuánto está el euro?» — y se contesta con su fecha y su fuente. Sin tasa anotada, la respuesta lo dice y te lleva a la Mesa de cambio, sin inventar ninguna.",
        "Lo que no es conversión ya no se convierte: la mitad de un monto va a la calculadora, tu gasto «en dólares» del mes pasado va a tu historia, y la moneda dejó de declararse un nombre ausente en tu libro.",
      ],
      en: [
        "How much is 100 dollars in euros? no longer comes out inverted: it converts in the direction you asked. And with two guest currencies named, the second one is the target, not a decoration that gets ignored.",
        "Your guest currency's rate can be asked plainly — what is the euro at? — and is answered with its date and its source. With no rate recorded, the answer says so and takes you to the Exchange desk, inventing none.",
        "What isn't a conversion no longer gets converted: half of an amount goes to the calculator, your spending in dollars last month goes to your history, and a currency is no longer declared a missing name in your book.",
      ],
    },
  },
  {
    version: "1.3.582",
    date: "2026-12-03",
    level: "grande",
    title: { es: "Las suscripciones, medidas contra sí mismas", en: "Subscriptions, measured against themselves" },
    points: {
      es: [
        "Pregunta por una suscripción por su nombre y el Asesor mide ESA: si subió, si no subió, o si solo tiene un cobro anotado. Ya no contesta con la subida de otra.",
        "También dice cuándo se cobra la que nombras, y el costo de tus suscripciones al año ya entiende el «pago» en los dos idiomas.",
        "Y lo que no es una serie de tu libro ya no recibe su respuesta: el precio de la gasolina, la renta o las suscripciones de otra persona quedan fuera, cada uno con su razón.",
      ],
      en: [
        "Ask about a subscription by name and the Advisor measures THAT one: whether it went up, whether it didn't, or whether it only has one recorded charge. It no longer answers with another one's rise.",
        "It also says when the one you name is charged, and the yearly cost of your subscriptions now understands the pay forms in both languages.",
        "And what isn't a series in your book no longer gets its answer: the price of gas, the rent, or someone else's subscriptions stay out, each with its reason.",
      ],
    },
  },
  {
    version: "1.3.581",
    date: "2026-12-03",
    level: "menor",
    title: { es: "Las flechitas, en una sola línea", en: "The little arrows, on one line" },
    points: {
      es: [
        "La flechita que baja al fondo ya no está encima de la que sube: se desplazó a su izquierda, en la misma línea horizontal, bien alineadas las dos.",
      ],
      en: [
        "The arrow that goes to the bottom no longer sits above the one that goes back up: it moved to its left, on the same horizontal line, the two of them neatly aligned.",
      ],
    },
  },
  {
    version: "1.3.580",
    date: "2026-12-03",
    level: "grande",
    title: { es: "El año tiene dos puntas y la media ya se pide por su nombre", en: "The year has two ends, and the average is asked by its name" },
    points: {
      es: [
        "«¿En qué mes gasto menos?» ya no contesta con tu mes de más gasto: el año tiene dos puntas y ahora la pregunta por la suave nombra tu mes más suave, con la misma media de siempre al lado.",
        "«¿Cuál es mi media de gasto por mes?» ya va a su sitio: la media se contesta como media, sin disfrazarla con el veredicto del mes fuerte, y el Asesor ya oye la palabra «media» en español como oye «promedio».",
        "En inglés, «in which month do I spend the most?» ya no recibe un «no tengo nada anotado como «which»»: una palabra de pregunta no es una cosa que falte en tu libro. Y tu mes de más gasto ya no se contesta a quien pregunta en qué mes entra más dinero, ni al gasto de la gente en general: la forma es de tu año y de tu gasto.",
      ],
      en: [
        "\"In which month do I spend the least?\" no longer answers with your biggest spending month: the year has two ends, and now the soft-end question names your softest month, with the same average beside it.",
        "\"What is my average monthly spending?\" goes to its place now: the average is answered as an average, not dressed up in the strongest month's verdict.",
        "In English, \"in which month do I spend the most?\" no longer gets an \"I have nothing recorded as 'which'\": a question word isn't something missing from your book. And your biggest spending month is no longer served to someone asking which month the most money comes in, or what people in general spend: the shape is your year and your spending.",
      ],
    },
  },
  {
    version: "1.3.579",
    date: "2026-12-03",
    level: "grande",
    title: { es: "El reparto oye el singular y la cuenta sin nombres va a su sitio", en: "Splitting hears the singular, and the nameless split goes to its place" },
    points: {
      es: [
        "Los aportes ya se oyen como la gente los dice: «mamá dio 40, Carlos puso 30 y yo 50» callaba entero porque solo se oían los verbos en plural. Ahora la suma llega con sus nombres, también en inglés («Mom gave 40»), y la forma de dos puntos («mamá, Carlos y yo: 40, 30 y 50») también entra.",
        "Repartir entre un número de personas sin nombres («reparto 100 dólares entre 3 personas») ya no se disfraza de lista con la cifra y la palabra «people» tomadas por personas: es una cuenta de la calculadora y ahí se contesta, con el centavo que sobra declarado.",
        "«Reparte entre mamá y un desconocido» ya no parte el dinero entre dos como si el desconocido fuera una persona traída: un nombre que no se puede nombrar no se reparte.",
      ],
      en: [
        "Contributions are now heard the way people say them: \"mom gave 40, Carlos put in 30 and I gave 50\" went unanswered because only the plural verbs were heard. Now the sum arrives with its names, in English too, and the colon form (\"mom, Carlos and me: 40, 30 and 50\") gets in as well.",
        "Splitting among a number of people with no names (\"split $100 between 3 people\") is no longer dressed up as a list with the figure and the word \"people\" taken as people: it's a calculator sum and it's answered there, with the leftover cent declared.",
        "\"Split it between mom and a stranger\" no longer divides the money in two as if the stranger were a person you brought: a name that can't be named doesn't get a share.",
      ],
    },
  },
  {
    version: "1.3.578",
    date: "2026-12-03",
    level: "grande",
    title: { es: "Tus palabras aprendidas, contadas y olvidadas a tu orden", en: "Your learned words, counted and forgotten at your word" },
    points: {
      es: [
        "Preguntar «¿qué palabras has aprendido?» ya trae la lista: antes solo entraba la frase exacta de siempre y la pregunta natural callaba con tus palabras ya guardadas. En inglés la lista también llega por «what words have you learned?» y por «what patterns».",
        "«Olvida todo lo que aprendiste» ya no se contesta con la suma de lo que salió este mes: era una orden sobre tus patrones y se leía como una cuenta. Ahora el olvido pide su palabra, una por una, y en inglés «forget a word» también llega a esa respuesta.",
        "La palabra dentro de otra no manda: «did you forget the password?» ya no abre el olvido de patrones, porque «password» no es una palabra tuya aprendida.",
      ],
      en: [
        "\"What words have you learned?\" now brings the list: before, only the one exact phrasing got in and the natural question went unanswered with your words already saved. The list also arrives by \"what patterns\" now.",
        "\"Forget everything you learned\" is no longer answered with the sum of what went out this month: it was an order over your patterns and it was read as an account. Now forgetting asks for its word, one by one, and \"forget a word\" reaches that answer too.",
        "A word inside another word doesn't rule: \"did you forget the password?\" no longer opens pattern forgetting, because \"password\" isn't one of your learned words.",
      ],
    },
  },
  {
    version: "1.3.577",
    date: "2026-12-03",
    level: "grande",
    title: { es: "El simulador de deudas, sin trampas de fecha ni de ritmo", en: "The debt simulator, with no date or pace traps" },
    points: {
      es: [
        "La pregunta con fecha ya no se simula con el día como si fuera dinero: «¿puedo pagar la tarjeta el 15 de noviembre si abono $200?» recibía un ensayo de $15.00 al mes por 108 meses; ahora la responde la proyección con fecha, como le toca.",
        "Un ritmo que no es mensual ya no se sirve como mensual: si dices «$200 semanales» o «cada dos semanas», el simulador no te contesta «$200 al mes» con otra etiqueta; y el ensayo de un préstamo de tu hermano ya no se corre con tus deudas.",
        "El ensayo se oye en más formas: «pagando $200 al mes, ¿en qué mes termino?» ya no calla por no nombrar la deuda, el «abono extra» ya no se camina como un gasto cualquiera, y en inglés el simulador también oye «put» y «throw».",
      ],
      en: [
        "A dated question is no longer simulated with the day read as money: \"can I pay the card on November 15 if I pay $200?\" used to get a $15.00-a-month run over 108 months; now the dated projection answers it, as it should.",
        "A pace that isn't monthly is no longer served as monthly: if you say \"$200 a week\" or \"every two weeks\", the simulator won't answer you \"$200 a month\" under a changed label; and your brother's loan is no longer rehearsed against your debts.",
        "The rehearsal is heard in more shapes: \"paying $200 a month, in what month do I finish?\" no longer goes unanswered for not naming the debt, an extra payment is no longer walked as an ordinary expense, and in English the simulator also hears \"put\" and \"throw\".",
      ],
    },
  },
  {
    version: "1.3.576",
    date: "2026-12-03",
    level: "grande",
    title: { es: "La regla 50·30·20, medida sin disfraces", en: "The 50·30·20 rule, measured without disguises" },
    points: {
      es: [
        "El cubo de gustos ya no sale en cero por un error de cuentas: antes se restaban las necesidades (con la renta dentro) de un gasto que solo contaba compras, y con $200.00 de gustos anotados la regla decía $0.00. Ahora los dos cubos se miden sobre la misma alberca.",
        "El mes nombrado se mide de verdad: «¿cómo fue mi regla el mes pasado?» ya no recibe el mes en curso con otra etiqueta; el mes que está en tu libro se mide con su nombre, y el que no está no se inventa.",
        "La regla se mide solo sobre tu libro: lo de tu hermano ya no se contesta con tus cubos, y «¿qué es la regla?» ya no se contesta con tus porcentajes: su explicación vive en su tema.",
      ],
      en: [
        "The wants bucket no longer reads zero from an accounting slip: needs (rent included) used to be subtracted from a spend that counted purchases only, and with $200.00 of wants recorded the rule said $0.00. Now both buckets are measured over the same pool.",
        "A named month is really measured: \"how was my rule last month?\" no longer gets the current month under another label; a month that's in your book is measured under its name, and one that isn't is not invented.",
        "The rule is measured only over your book: your brother's standing is no longer answered with your buckets, and \"what is the rule?\" is no longer answered with your percentages: its explanation lives in its topic.",
      ],
    },
  },
  {
    version: "1.3.575",
    date: "2026-12-03",
    level: "grande",
    title: { es: "Tu dinero, medido en tu tiempo", en: "Your money, measured in your time" },
    points: {
      es: [
        "El artículo ya no es un precio: «¿cuántos días de trabajo me cuesta un yate?» ya no recibe «eso cuesta $1.00, cero días»; sin precio traído y sin línea en tu libro, la pregunta queda sin conversión, no con una inventada.",
        "Tu ritmo no se le presta a otra persona: lo que a tu esposa le cuesta un teléfono en su trabajo ya no se mide con tus días, y el precio de tu casa ya no sale del promedio de tu renta.",
        "La unidad concuerda: un precio de un día justo se dice «1 día de trabajo», no «1 días», en los dos idiomas; y el inglés ganó su forma «how much work» para preguntar cuánto cuesta algo en trabajo.",
      ],
      en: [
        "The article is no longer a price: \"how many days of work does a yacht cost?\" no longer gets \"that costs $1.00, zero days\"; with no price brought and no line in your book, the question stays unconverted, not converted with an invented one.",
        "Your pace isn't lent to someone else: what a phone costs your wife in her work is no longer measured with your days, and your house's price no longer comes from your rent's average.",
        "The unit agrees: a price of exactly one day is now \"1 day of work\", not \"1 days\", in both languages; and English gained its \"how much work\" form for asking what something costs in work.",
      ],
    },
  },
  {
    version: "1.3.574",
    date: "2026-12-03",
    level: "grande",
    title: { es: "Tus veces y tu ritmo, contados de tus fechas", en: "Your times and your pace, counted from your dates" },
    points: {
      es: [
        "La lista de suscripciones ya lee tu libro entero: una suscripción que este mes aún no cobra, como un gimnasio anotado el mes pasado, ya no desaparece de la respuesta.",
        "El conteo cuenta también lo que entra: «¿cuántas veces me pagaron?» ya no recibe un cero con pagos anotados, y la forma «en total» cuenta el libro entero en vez de servir el mes en curso con otra etiqueta.",
        "El futuro no se cuenta en ceros: «¿cuántas veces fui la semana que viene?» ya no recibe un «0 veces» disfrazado, y las veces de otra persona no se cuentan con tus líneas.",
      ],
      en: [
        "The subscription list now reads your whole book: a subscription that hasn't charged yet this month, like a gym recorded last month, no longer vanishes from the answer.",
        "The count now counts what comes in too: \"how many times did I get paid?\" no longer gets a zero with payments recorded, and the \"in total\" form counts the whole book instead of serving the current month under another label.",
        "The future isn't counted in zeros: \"how many times did I go next week?\" no longer gets a disguised \"0 times\", and someone else's times aren't counted with your lines.",
      ],
    },
  },
  {
    version: "1.3.573",
    date: "2026-12-03",
    level: "grande",
    title: { es: "El cuento de tu mes, solo de tu dinero", en: "Your month's story, only from your money" },
    points: {
      es: [
        "«¿Cómo fue?» ya no abre el relato de tu mes para cualquier cosa: el clima, un concierto, una fiesta o tus vacaciones ya no reciben el cuento de tu dinero, y el «¿cómo fue?» a secas tampoco.",
        "El relato es solo tuyo: el mes de tu hermano y los períodos que no se pueden fechar («mi primer mes») ya no se cuentan con tus piezas, y un año que tu libro no guarda no se narra en ceros.",
        "El inglés ganó sus formas: el resumen de un mes («summary of last month»), el «how did I do» y el año en posesivo («my year») llegan a su respuesta, y el «am I doing well» también.",
      ],
      en: [
        "\"How was it?\" no longer opens your month's story for just anything: the weather, a concert, a party or your vacation no longer get your money's tale, and a bare \"how was it?\" doesn't either.",
        "The story is yours alone: your brother's month and periods that can't be dated (\"my first month\") are no longer told with your pieces, and a year your book doesn't hold isn't narrated in zeros.",
        "English gained its forms: a month's summary (\"summary of last month\"), \"how did I do\" and the possessive year (\"my year\") reach their answers, and \"am I doing well\" does too.",
      ],
    },
  },
  {
    version: "1.3.572",
    date: "2026-12-03",
    level: "grande",
    title: { es: "Tus medidas, sobre el mes entero", en: "Your measures, over the whole month" },
    points: {
      es: [
        "«¿Cuánto gasto al día?» ya mide el mes entero, con la renta adentro: antes el ritmo se calculaba solo sobre las compras y salía más bajo que tu gasto real.",
        "El promedio ya no se disfraza: la media de todos tus meses no se sirve con la etiqueta de un mes nombrado ni con la del mes que viene, y la suma de un mes con su marco («¿cuál fue mi gasto promedio en el súper en septiembre?») llega a su dueña.",
        "Lo que no es tuyo no se mide con tu libro: el ritmo de tu hermano, el costo de vivir de otra persona, el gasto de la gente y el costo de vivir en otra ciudad ya no reciben tus cifras.",
      ],
      en: [
        "\"How much do I spend a day?\" now measures the whole month, rent included: before, the pace was figured on purchases alone and came out below your real spending.",
        "The average no longer wears a disguise: the mean of all your months isn't served under a named month's label or next month's, and a named month's sum with its frame (\"what was my average supermarket spend in September?\") reaches its owner.",
        "What isn't yours isn't measured with your book: your brother's pace, someone else's cost of living, people's spending, and the cost of living in another city no longer get your figures.",
      ],
    },
  },
  {
    version: "1.3.571",
    date: "2026-12-03",
    level: "grande",
    title: { es: "Tu ritmo y tu cierre, cruzados a la vista", en: "Your pace and your close, crossed in plain sight" },
    points: {
      es: [
        "«¿Estoy gastando más rápido que el mes pasado a estas alturas?» ya se contesta con el tramo justo: los mismos días de cada mes, las dos cifras y la diferencia.",
        "«¿Cómo terminaré el mes?» trae tu cierre proyectado contra el cierre real del mes pasado, con el supuesto dicho: si el ritmo sigue. Y «¿cuánto se va a gastar el mes que viene?» ya oye su forma impersonal.",
        "Lo que no es tuyo no se mide con tu libro: el ritmo de tu hermano, tu «voy bien» del trabajo y un mes que tu libro no guarda ya no reciben tus cifras ni ceros disfrazados.",
      ],
      en: [
        "\"Am I spending faster than last month at this point?\" is now answered at the fair stretch: the same days of each month, both figures and the difference.",
        "\"How will I end the month?\" brings your projected close against last month's real close, with the assumption stated: if the pace holds. And \"how much will be spent next month?\" now hears its impersonal form.",
        "What isn't yours isn't measured with your book: your brother's pace, your doing well at work, and a month your book doesn't hold no longer get your figures or zeros in disguise.",
      ],
    },
  },
  {
    version: "1.3.570",
    date: "2026-12-03",
    level: "grande",
    title: { es: "Tus afirmaciones, juzgadas con el libro", en: "Your claims, judged against the book" },
    points: {
      es: [
        "Afirma y el Asesor juzga con el libro: «mis ahorros son $600, ¿verdad?», «¿gasté $100 en zapatos?», «¿Carlos me debe más que Alvin?» — sí exacto, o no con la cifra real y la diferencia.",
        "Cada afirmación se mide contra lo suyo: el gasto contra su filtro y su período («shoes» en inglés ya encuentra tus Zapatos, y lo de la tarjeta se suma aparte, no contra el mes entero), en los dos idiomas.",
        "Lo de otra persona no se juzga con tus cifras: el guardado de tu hermano o media comparación con quien no te debe nada reciben su declaración honesta, no tu total disfrazado.",
      ],
      en: [
        "Make a claim and the Advisor judges it against the book: \"I have $600 saved, right?\", \"did I spend $100 on shoes?\", \"does Carlos owe me more than Alvin?\" — yes, exactly, or no with the real figure and the difference.",
        "Each claim is measured against its own thing: the spend against its filter and its period (\"shoes\" now finds your Zapatos, and card payments are summed on their own, not against the whole month), in both languages.",
        "Someone else's numbers aren't judged with yours: your brother's savings or half a comparison with someone who owes you nothing get their honest declaration, not your total in disguise.",
      ],
    },
  },
  {
    version: "1.3.569",
    date: "2026-12-03",
    level: "grande",
    title: { es: "Tus deudas, planas y sin disfraz", en: "Your debts, laid flat, no disguises" },
    points: {
      es: [
        "Pregunta «¿cuánto debo en total?», «¿a quién le debo?» o «¿quién me debe?» y el Asesor lo dice de una sola fuente: los préstamos, las tarjetas y lo que te deben, cada persona y cada tarjeta con su cifra.",
        "El préstamo y la tarjeta se oyen por su nombre: «¿cuánto me queda por pagar del préstamo del Banco?», «¿cuántas cuotas llevo?», «¿cuánto debo en la Visa?» — y si preguntas al revés («¿cuánto le debo a Carlos?» cuando es Carlos quien te debe a ti), la respuesta lo dice al revés y con la dirección correcta.",
        "Y el total ya no se sirve disfrazado: la hipoteca que no tienes, la tarjeta de otra persona o el «sin contar las tarjetas» no reciben el total como si fuera eso — reciben su declaración o su silencio honesto.",
      ],
      en: [
        "Ask \"how much do I owe in total?\", \"who do I owe?\" or \"who owes me?\" and the Advisor answers from one source: the loans, the cards and what's owed to you, each person and each card with its figure.",
        "The loan and the card are heard by name: \"how much do I have left to pay on the Banco loan?\", \"how many installments have I paid?\", \"how much do I owe on the Visa?\" — and if you ask it backwards (\"how much do I owe Carlos?\" when Carlos is the one who owes you), the answer says so, reversed, with the right direction.",
        "And the total is no longer served in disguise: the mortgage you don't have, someone else's card or \"not counting the cards\" don't receive the total as if it were that — they get their declaration or their honest silence.",
      ],
    },
  },
  {
    version: "1.3.568",
    date: "2026-12-03",
    level: "grande",
    title: { es: "El mundo que no pasó, medido", en: "The world that didn't happen, measured" },
    points: {
      es: [
        "Pregunta «si dejo de gastar en…» y el Asesor lo mide de tu propio historial: cuánto juntas al mes y en un año si ese gasto se apaga — y si traes un monto con su ritmo, como «$40 al mes en golosinas», la cuenta sale con tu cifra.",
        "También oye el mundo que no pasó: «si no hubiera comprado…» o «sin el gasto del súper, ¿cuánto tendría guardado?» se miden contra lo que sí pasó; lo que no se puede medir se dice, no se inventa.",
        "Y el espejo sobre lo que entra: «¿qué pasa si este mes no me entra el negocio?» resta esa fuente de tu mes y dice el cierre con ella y sin ella — y si la ausencia fuera de todos los meses, el agujero y cuántas veces lo cubre lo guardado.",
      ],
      en: [
        "Ask \"if I stop spending on…\" and the Advisor measures it from your own history: how much you'd keep a month and in a year if that spending went dark — and if you bring an amount with its pace, like \"$40 a month on treats\", the math runs on your figure.",
        "It also hears the world that didn't happen: \"if I hadn't bought…\" or \"without the super spending, how much would I have saved?\" are measured against what did happen; what can't be measured is said, not invented.",
        "And the mirror over what comes in: \"what if the business doesn't come in this month?\" subtracts that source from your month and states the close with it and without it — and if the absence were every month, the hole and how many times your savings cover it.",
      ],
    },
  },
  {
    version: "1.3.567",
    date: "2026-12-03",
    level: "grande",
    title: { es: "El envío que se propone, no se impone", en: "The send that's proposed, not imposed" },
    points: {
      es: [
        "Di «quiero enviar» y el Asesor hace la cuenta de los montos que traes y te propone las acciones con su puerta: enviarlo como remesa, convertirlo en la Mesa de cambio o dejarlo calculado en la bandeja — propone, y el toque dispone.",
        "La intención se oye entera en los dos idiomas: «quiero mandar» ya no se pierde por el camino, el «I'd like» y el «I have to» ingleses cuentan como intención, y «Mom» encuentra a la misma Mamá de tu libro.",
        "Enviar una cosa no es enviar dinero: un paquete, un mensaje o un correo ya no reciben la propuesta de remesa, y preguntar por tus remesas o por la tasa del dólar sigue en su familia, sin botones de hacer.",
      ],
      en: [
        "Say “I want to send” and the Advisor adds up the amounts you bring and proposes the actions with their doors: send it as a remittance, convert it at the Exchange desk, or leave it worked out in the tray — it proposes, and your tap decides.",
        "Intent is heard whole in both languages: “quiero mandar” no longer gets lost on the way, the English “I'd like” and “I have to” count as intent, and “Mom” finds the same Mamá from your book.",
        "Sending a thing is not sending money: a package, a message or an email no longer gets the remittance proposal, and asking about your remittances or the dollar's rate stays in its own family, with no action buttons.",
      ],
    },
  },
  {
    version: "1.3.566",
    date: "2026-12-03",
    level: "grande",
    title: { es: "La calculadora, con todas sus cuentas", en: "The calculator, with all its math" },
    points: {
      es: [
        "Las cuentas con los números que traes salen completas: «15% más de 200» ya no se suma como 200 más 15, el ritmo en inglés pasa de la semana al mes, y el promedio de una lista oye sus comas hasta el final.",
        "Lo imposible se dice en llano: dividir entre cero y la raíz cuadrada de un número negativo se explican sin fabricar cifras — antes, la raíz de −9 se contestaba como si fuera la de 9.",
        "Cada pregunta queda en su casa: tu promedio «en el súper» se mide sobre el súper, el «sin contar la renta» también resta en inglés, y la mitad de tu salario ya no se contesta con el salario entero.",
      ],
      en: [
        "Math with the numbers you bring comes out whole: “15% more than 200” is no longer added up as 200 plus 15, an English pace moves from the week to the month, and the average of a list hears its commas to the end.",
        "The impossible is said plainly: dividing by zero and the square root of a negative number are explained without inventing figures — before, the root of −9 was answered as if it were the root of 9.",
        "Each question stays in its own home: your average “at the supermarket” is measured on the supermarket, “not counting rent” subtracts in English too, and half your salary is no longer answered with the whole salary.",
      ],
    },
  },
  {
    version: "1.3.565",
    date: "2026-12-03",
    level: "grande",
    title: { es: "El seguro de vida, leído de su pieza", en: "Life insurance, read from its piece" },
    points: {
      es: [
        "Pregunta por tu seguro de vida y el Asesor lo lee de su pieza: cuánto pagas de prima, cuándo se cobra, de qué cuenta sale, quiénes son los beneficiarios y desde cuándo lo tienes — cada dato que la pieza no trae se dice ausente, jamás se adivina.",
        "La póliza no es un ahorro: no guarda saldo ni suma en tus totales, y preguntar «¿cuánto tengo en mi seguro?» o por su valor en efectivo recibe esa ley con tus cifras, no un saldo inventado.",
        "La cobertura vive como texto en la nota de la pieza: si la escribiste, se cita; si no, se dice — y nunca se contesta con la prima, que es otra cosa.",
      ],
      en: [
        "Ask about your life insurance and the Advisor reads it from its piece: how much premium you pay, when it's charged, which account it comes from, who the beneficiaries are and since when you've had it — any fact the piece doesn't carry is said to be missing, never guessed.",
        "The policy is not savings: it holds no balance and adds into no total, and asking “how much do I have in my insurance?” or about its cash value gets that law with your own figures, not an invented balance.",
        "Coverage lives as text in the piece's note: if you wrote it, it's quoted; if not, that's said — and it's never answered with the premium, which is something else.",
      ],
    },
  },
  {
    version: "1.3.564",
    date: "2026-12-03",
    level: "grande",
    title: { es: "El «si» camina con sus números", en: "The “if” walks with its numbers" },
    points: {
      es: [
        "Pregunta «si gasto esto, ¿cuánto me queda?» y el Asesor camina tu escenario sobre tu queda o sobre el saldo de tu cuenta, con cada monto en su dirección: lo que entraría suma, lo que saldría resta y lo apartado se dice tuyo — nada se anota.",
        "También camina el cambio de una línea («¿y si el internet sube a $60?»), la baja de tu sueldo en porcentaje o en monto nuevo, y el pago supuesto de tu tarjeta nombrada, siempre con el supuesto dicho.",
        "Lo que no es tuyo no camina: el gasto de otra persona no se resta de tu mes, y la cifra de un plazo («en 6 meses») nunca se lee como dinero.",
      ],
      en: [
        "Ask “if I spend this, how much would I have left?” and the Advisor walks your scenario over your month's left or your account balance, with every amount in its own direction: what would come in adds, what would go out subtracts, and what's set aside is said to stay yours — nothing is recorded.",
        "It also walks one line changing (“what if the internet goes up to $60?”), your salary dropping by a percentage or to a new amount, and a supposed payment on your named card, always with the assumption stated.",
        "What isn't yours doesn't walk: someone else's spending is never subtracted from your month, and a span's number (“in 6 months”) is never read as money.",
      ],
    },
  },
  {
    version: "1.3.563",
    date: "2026-12-03",
    level: "grande",
    title: { es: "Lo más grande y lo más pequeño, con su alcance", en: "The biggest and the smallest, with their scope" },
    points: {
      es: [
        "El Asesor encuentra tu gasto, compra, ingreso, remesa o cuota más grande y la más pequeña, con la línea que sigue para que el extremo se vea contra algo — y apartar nunca cuenta como gastar.",
        "El alcance que nombras manda: este mes, el mes pasado, este año o el mes que digas por su nombre («en septiembre»); un mes que no está en tu libro se queda en silencio en vez de disfrazarse con tu historial entero.",
        "También oye la forma hablada («el gasto más fuerte») y el filtro nombrado: tu gasto más grande en el súper es el del súper, no el mayor de todo tu historial.",
      ],
      en: [
        "The Advisor finds your biggest and smallest expense, purchase, income, remittance or due, with the runner-up so the extreme shows against something — and setting money aside never counts as spending.",
        "The scope you name rules: this month, last month, this year, or the month you name («in September»); a month that isn't in your book stays silent instead of wearing your whole history as a disguise.",
        "It also hears the spoken form («my strongest expense») and a named filter: your biggest expense at the supermarket is the supermarket's, not the biggest of your whole history.",
      ],
    },
  },
  {
    version: "1.3.562",
    date: "2026-12-03",
    level: "grande",
    title: { es: "Cuántas cosas tienes, contadas bien", en: "How many things you have, counted right" },
    points: {
      es: [
        "El Asesor ahora cuenta cada clase como la preguntas: cuántas cuotas estás pagando (con lo que suman por cobro), cuántas tarjetas tienes anotadas, cuántas personas te deben, cuántas cuentas con saldo y cuántos préstamos tienes.",
        "El conteo sale de lo anotado de verdad: las tarjetas son las que guardaste, no el catálogo; las cuotas son las series vivas que pagas.",
        "Y lo que no se cuenta como ciudadano (los gastos en bloque, las casas, las mascotas) no recibe un número inventado: se queda en silencio honesto.",
      ],
      en: [
        "The Advisor now counts each kind however you ask it: how many dues you're paying (with what they add up to per charge), how many cards you have recorded, how many people owe you, how many accounts with a balance and how many loans you have.",
        "The count comes from what's really recorded: the cards are the ones you saved, not the catalog; the dues are the live series you're paying.",
        "And what isn't counted as a citizen (expenses as a block, houses, pets) gets no invented number: it stays honestly silent.",
      ],
    },
  },
  {
    version: "1.3.561",
    date: "2026-12-03",
    level: "grande",
    title: { es: "Lo último que pasó, en todas sus formas", en: "The last thing that happened, in all its forms" },
    points: {
      es: [
        "El Asesor ahora oye lo último como lo preguntas: la última paga, la última compra, la última remesa a tu mamá, la última cuota, el último registro — y te lo enseña con su fecha y su monto.",
        "Lo nombrado manda: si preguntas por la última vez del súper o de la gasolina, contesta esa línea, no la última de todo el libro; y si preguntas si algo ya cayó, lo confirma con su fecha o declara que no se ve.",
        "Lo que tu libro no registra (un viaje, un préstamo que diste, el cine) ya no se disfraza con el último registro: se queda en silencio honesto.",
      ],
      en: [
        "The Advisor now hears the latest however you ask it: the last pay, the last purchase, the last remittance to your mom, the last installment, the last entry — and shows it to you with its date and its amount.",
        "What you name governs: ask for the last time at the supermarket or for gas and it answers that line, not the book's last one; and if you ask whether something landed, it confirms it with its date or declares it can't see it.",
        "What your book doesn't record (a trip, a loan you gave, the movies) is no longer dressed up as the last entry: it stays honestly silent.",
      ],
    },
  },
  {
    version: "1.3.560",
    date: "2026-12-03",
    level: "grande",
    title: { es: "El «¿cómo voy?», en todas sus formas", en: "The \"how am I doing?\", in all its forms" },
    points: {
      es: [
        "El Asesor ahora oye la lectura del mes como la preguntas: «¿cómo voy?», «¿cómo pinta este mes?», «¿cómo va mi plata?», «¿cómo están mis finanzas?» — y contesta con el titular honesto de tu mes y tu queda.",
        "La lectura sigue siendo la última en hablar: si nombras algo concreto (tus ahorros, un gasto, una llegada a fin de mes), contesta esa familia y no el «¿cómo voy?».",
        "Y el «¿cómo voy a pagar la renta?» ya no recibe el titular: eso pregunta por el medio de un pago futuro, no por cómo vas, y se queda en silencio honesto.",
      ],
      en: [
        "The Advisor now hears the month's reading however you ask it: \"how am I doing?\", \"how's this month looking?\", \"how's my money doing?\", \"how are my finances?\" — and answers with your month's honest headline and your left.",
        "The reading still speaks last: name anything concrete (your savings, a spend, getting to the end of the month) and that family answers instead of the \"how am I doing?\".",
        "And \"how am I going to pay the rent?\" no longer gets the headline: that asks about the means of a future payment, not how you're doing, and it stays honestly silent.",
      ],
    },
  },
  {
    version: "1.3.559",
    date: "2026-12-03",
    level: "grande",
    title: { es: "La queda, del mes y del año", en: "What's left, of the month and of the year" },
    points: {
      es: [
        "El Asesor ahora oye la queda como la preguntas: «¿cuánto me queda?», «¿qué me queda?», «¿no me queda nada?», «¿cuál es mi queda del mes?» — y contesta con la resta del mes: lo que entró, lo que salió y lo que queda.",
        "La queda del año es una proyección con el supuesto dicho en voz alta: la queda de este mes repetida en los meses que faltan. Nunca se presenta como promesa.",
        "Y lo que no se puede correr calla en vez de disfrazarse: la queda del mes que viene, la del mes pasado, la de otra persona y el «queda por pagar», que es deuda y no queda.",
      ],
      en: [
        "The Advisor now hears the left question however you ask it: \"how much do I have left?\", \"what do I have left?\", \"don't I have anything left?\", \"what is my left for the month?\" — and answers with the month's subtraction: what came in, what went out, and what's left.",
        "The year's left is a projection with its assumption stated out loud: this month's left repeated over the months remaining. It is never presented as a promise.",
        "And what can't be run stays silent instead of dressing up: next month's left, last month's, someone else's, and \"left to pay\", which is debt, not left.",
      ],
    },
  },
  {
    version: "1.3.558",
    date: "2026-12-03",
    level: "grande",
    title: { es: "Lo libre, con su resta a la vista", en: "What's free, with its subtraction in plain sight" },
    points: {
      es: [
        "El Asesor ahora oye lo libre como lo preguntas: «¿cuánto tengo libre?», «¿cuánto puedo sacar sin tocar mis ahorros?», «¿cuánto me sobra?» — y también en su forma técnica, «mi saldo disponible sin tocar las reservas».",
        "La respuesta es la resta entera, pieza por pieza: tu saldo en cuentas, menos lo apartado, menos lo que vence en 14 días, menos el colchón por cubrir.",
        "El marco «sin tocar» manda sobre las cifras vecinas: ya no recibes la suma de todo tu dinero ni el ritmo de hoy cuando preguntas por lo libre.",
      ],
      en: [
        "The Advisor now hears the free-money question however you ask it: \"how much do I have free?\", \"how much can I take out without touching my savings?\", \"what's left over?\" — and in its technical form too, \"my available balance without touching reserves\".",
        "The answer is the whole subtraction, piece by piece: your account balance, minus what's set aside, minus what's due in 14 days, minus the cushion still to cover.",
        "The \"without touching\" frame now rules over the neighboring figures: you no longer get the sum of all your money or today's pace when you ask what's free.",
      ],
    },
  },
  {
    version: "1.3.557",
    date: "2026-12-03",
    level: "grande",
    title: { es: "El chequeo de un gasto, en todas sus formas", en: "The spend check, in all its forms" },
    points: {
      es: [
        "El Asesor ahora oye el chequeo como lo preguntas: «¿puedo comprar…?», «¿tengo para gastar…?», «¿es viable un gasto de…?» — y hasta con la errata en el verbo — y contesta contra la queda de tu mes.",
        "Si nombras la cosa sin decir «hoy» («¿tengo para gastar $100 en zapatos?»), juzga el mes entero; la vara del ritmo de hoy queda para cuando preguntas por hoy.",
        "Y si pones el gasto en el mes que viene, ya no te contesta con la queda de este mes: ese chequeo pide otro mes y se queda en silencio honesto.",
      ],
      en: [
        "The Advisor now hears the check however you ask it: \"can I buy…?\", \"do I have enough to spend…?\", \"is a $100 spend viable?\" — even with a typo in the verb — and answers against your month's left.",
        "Name the thing without saying \"today\" (\"do I have enough to spend $100 on shoes?\") and it judges the whole month; the today's-pace yardstick stays for when you ask about today.",
        "And if you place the spend next month, it no longer answers with this month's left: that check belongs to another month, and it stays honestly silent.",
      ],
    },
  },
  {
    version: "1.3.556",
    date: "2026-12-03",
    level: "grande",
    title: { es: "Tu meta, caminada: si llegas, cuánto falta y en cuánto tiempo", en: "Your goal, walked: whether you make it, what's missing and how long it takes" },
    points: {
      es: [
        "Pregunta «¿llego a $1,000 para fin de año apartando $100 al mes?» y el Asesor camina tu aporte hasta la fecha: te dice si llegas, cuánto tendrás, cuánto te faltaría y qué ritmo haría falta para llegar.",
        "Tu meta puede ser un colchón en meses: «¿cuánto me falta para tener 3 meses de colchón?» y «quiero acumular tres meses de gastos» ya se miden contra tu mes esencial y tu guardado de hoy — no contra tres dólares.",
        "La meta también se oye en letras y el juntar tiene su cuándo: «¿cuánto me falta para los quinientos?» y «¿en cuántos meses junto $2,000 apartando lo de siempre?» ya tienen respuesta.",
        "Y la cosa nombrada sin precio se declara: si preguntas cuánto te falta para un viaje, un carro o un freezer y tu libro no guarda su precio, el Asesor te dice qué dato le falta en vez de callar o inventar una cifra.",
      ],
      en: [
        "Ask \"do I get to $1,000 by the end of the year setting aside $100 a month?\" and the Advisor walks your set-aside to the date: it tells you whether you make it, how much you'll have, how much would be missing and what pace it would take to get there.",
        "Your goal can be a cushion in months: \"how much do I need for 3 months of cushion?\" and \"I want to build up three months of expenses\" are now measured against your essential month and today's savings — not against three dollars.",
        "Goals are heard in words too, and saving up has its when: \"how much am I missing for the five hundred?\" and \"in how many months do I save up $2,000 at my usual pace?\" now get an answer.",
        "And a named thing with no price is declared: if you ask how much you're missing for a trip, a car or a freezer and your book doesn't hold its price, the Advisor tells you which fact it's missing instead of staying silent or making a figure up.",
      ],
    },
  },
  {
    version: "1.3.555",
    date: "2026-12-03",
    level: "grande",
    title: { es: "Tu respaldo, medido en tiempo: cuánto te dura lo que tienes", en: "Your runway, measured in time: how long what you have lasts you" },
    points: {
      es: [
        "Pregunta «¿cuántos meses me dura lo que tengo?», «¿cuánto aguanto si me quedo sin trabajo?» o «¿cuánto tiempo puedo estar sin trabajar?» y el Asesor te da la medida: tu guardado dividido por tu ritmo de gasto, con las dos cifras a la vista.",
        "La duración se dice en su unidad verdadera: si lo guardado no llega a un mes entero, te dice cuántos días te dura en vez de redondear a cero, y si preguntas por semanas, la respuesta sale en semanas.",
        "El respaldo ajeno se declara, no se sirve: cuánto le dura lo ahorrado a otra persona es un dato que tu libro no guarda, y el Asesor te lo dice en vez de darte tu medida como si fuera la suya.",
        "Y lo que no es la medida, calla: cuánto respaldo deberías tener, o cuánto dura una batería, ya no reciben tu cifra como respuesta — la norma la pones tú, con tu meta de colchón.",
      ],
      en: [
        "Ask \"how many months would what I have last me?\", \"how long would I last if I lost my job?\" or \"how long can I go without working?\" and the Advisor gives you the measure: what you've saved divided by your spending pace, with both figures in view.",
        "The duration is told in its true unit: if what you've saved doesn't reach a full month, it tells you how many days it lasts instead of rounding down to zero, and if you ask in weeks, the answer comes in weeks.",
        "Someone else's runway is declared, not served: how long another person's savings would last them is a fact your book doesn't hold, and the Advisor says so instead of giving you your measure as if it were theirs.",
        "And what isn't the measure stays silent: how much runway you should have, or how long a battery lasts, no longer get your figure as an answer — the standard is yours to set, with your cushion target.",
      ],
    },
  },
  {
    version: "1.3.554",
    date: "2026-12-03",
    level: "grande",
    title: { es: "Tus ahorros, completos: cuánto tienes, cuánto apartas y si te alcanza", en: "Your savings, complete: how much you have, how much you set aside and whether it's enough" },
    points: {
      es: [
        "Pregunta «¿cuánto tengo en mi fondo de emergencia?», «¿cuánto llevo en mi meta?» o «¿cuál de mis ahorros es el más grande?» y el Asesor contesta con la cifra de ese bolsillo y tu total al lado.",
        "El flujo lleva su mes: «¿cuánto aparté en septiembre?» contesta lo de septiembre, y «¿cuánto se fue a ahorros este mes?» lo de este mes — ya no contesta con el total de hoy una pregunta de un período.",
        "Sacar y meter se caminan: «¿puedo sacar $200 de mis ahorros?» y «si agrego $50 a mi meta, ¿cuánto tendría?» se miden contra tu guardado, y «¿tengo suficiente ahorrado?» se mide contra tu propia meta de colchón.",
        "Y lo que tu libro no sabe, lo dice: el interés que el banco te pague o lo que ahorre otra persona no se inventa — te dice qué dato falta en vez de servirte tu total como si fuera eso.",
      ],
      en: [
        "Ask \"how much do I have in my emergency fund?\", \"how much do I have in my goal?\" or \"which of my savings is the biggest?\" and the Advisor answers with that pocket's figure and your total beside it.",
        "The flow carries its month: \"how much did I set aside in September?\" answers September, and \"how much went into savings this month?\" answers this month — a period question no longer gets today's total.",
        "Taking out and putting in get walked: \"can I take $200 out of my savings?\" and \"if I add $50 to my goal, how much would I have?\" are measured against what you have, and \"do I have enough saved?\" is measured against your own cushion target.",
        "And what your book doesn't know, it says: the interest your bank may pay you or what someone else saves is never made up — it tells you which datum is missing instead of serving your total as if it were that.",
      ],
    },
  },
  {
    version: "1.3.553",
    date: "2026-12-03",
    level: "grande",
    title: { es: "Tu historia, completa: cuánto fue, en qué y en qué período", en: "Your history, complete: how much it was, on what and in which period" },
    points: {
      es: [
        "Pregunta «¿cuánto gasté el mes pasado en comida?», «¿cuánto entró este año?» o «¿cuánto gasté el fin de semana?» y el Asesor suma ese período con su filtro, diciendo el período y cuántos gastos o ingresos lo forman.",
        "También resta y une: «¿cuánto gasté sin la comida, salvo el mercado?» re-incluye la excepción, y «¿cuánto gasté en gasolina y comida este año?» nombra cada parte con su subtotal.",
        "En inglés entiende las formas de cobrar («how much did I get paid?», «how much did I receive?») y «gas» es tu gasolina. Y si pides un tiempo que tu libro no alcanza, te dice que no llega hasta allá en vez de inventarte un cero.",
      ],
      en: [
        "Ask 'how much did I spend on food last month?', 'how much came in this year?' or 'how much did I spend last weekend?' and the Advisor adds up that period with its filter, naming the period and how many expenses or incomes make it up.",
        "It also subtracts and joins: 'how much did I spend without food, except the market?' puts the exception back in, and 'how much did I spend on gas and food this year?' names each part with its subtotal.",
        "In English it understands the pay forms ('how much did I get paid?', 'how much did I receive?') and 'gas' is your fuel. And if you ask about a time your book doesn't reach, it tells you it doesn't go back that far instead of inventing a zero.",
      ],
    },
  },
  {
    version: "1.3.552",
    date: "2026-12-03",
    level: "grande",
    title: { es: "La prueba del mes, completa: si te alcanza, qué día aprieta y tu punto más bajo", en: "The month proof, complete: whether it reaches, which day squeezes and your lowest point" },
    points: {
      es: [
        "Pregunta «¿me alcanza el mes?» y el Asesor camina tus pagos día a día: te dice si el mes cierra, qué obligación aprieta, qué día y por cuánto — y distingue si el problema es un día o el mes entero.",
        "También contesta el pago en un día («¿puedo pagar $200 el día 31?»), lo que necesitas para terminar el mes y tu punto más bajo de las próximas 13 semanas, contando solo lo que ya tiene fecha.",
        "Y entiende las preguntas con el gasto por delante: «Soltar $500 para la estufa en dos pagos, ¿me alcanza sin tocar la renta?» o «¿me alcanza el mes si gasto $100 más en súper?» se caminan con ese gasto incluido.",
      ],
      en: [
        "Ask 'will my money last the month?' and the Advisor walks your payments day by day: it tells you whether the month closes, which obligation squeezes, on which day and by how much — and whether the problem is one day or the whole month.",
        "It also answers a payment on a given day ('can I pay $200 on the 31st?'), how much you need to finish the month, and your lowest point over the next 13 weeks, counting only what already has a date.",
        "And it understands questions with the expense up front: 'Letting go of $500 for the stove in two payments, can I afford it without touching the rent?' or 'will my money last the month if I spend $100 more on groceries?' are walked with that expense included.",
      ],
    },
  },
  {
    version: "1.3.551",
    date: "2026-12-03",
    level: "grande",
    title: { es: "El Asesor proyecta tu guardado: cuánto tendrías y cuándo llegas", en: "The Advisor projects your savings: how much you'd have and when you get there" },
    points: {
      es: [
        "Pregunta «¿cuánto tendría a fin de año si aparto 100 cada mes?» y el Asesor suma tu guardado de hoy con los aportes que caben hasta esa fecha, diciendo el supuesto: sin interés y con el aporte constante.",
        "También contesta la llegada sin fecha: «¿cuándo llego a 1,000 si sigo así?» se calcula con tu ritmo medido, y si la meta ya está cubierta te dice que ya lo tienes.",
        "Si traes un monto sin decir cada cuánto lo apartas, no adivina: te pregunta si es cada semana, cada mes o una sola vez.",
      ],
      en: [
        "Ask 'how much would I have by the end of the year if I set aside 100 every month?' and the Advisor adds today's savings to the set-asides that fit up to that date, stating the assumption: no interest and a steady set-aside.",
        "It also answers arrival with no date: 'when do I reach 1,000 if I keep this up?' is computed at your measured pace, and if the goal is already covered it tells you that you already have it.",
        "If you bring an amount without saying how often you set it aside, it doesn't guess: it asks whether it's every week, every month or just once.",
      ],
    },
  },
  {
    version: "1.3.550",
    date: "2026-12-02",
    level: "grande",
    title: { es: "El hilo no se pierde: el Asesor sigue tu pregunta", en: "The thread holds: the Advisor follows your question" },
    points: {
      es: [
        "Si después de una respuesta preguntas «¿y el mes pasado?», «¿y en el súper?» o «¿y en total?», el Asesor entiende que sigues la misma pregunta cambiando una sola cosa, y la vuelve a calcular con ese cambio.",
        "También oye la corrección: «no, en septiembre» rehace la pregunta en el mes que dijiste, y «con la renta, mejor» vuelve a contar lo que habías dejado fuera.",
        "Y si tu seguimiento llega sin una pregunta anterior, no adivina: calla, en vez de inventar una cifra sobre otra pregunta.",
      ],
      en: [
        "If after an answer you ask \"and last month?\", \"and at the supermarket?\" or \"and in total?\", the Advisor understands you are following the same question with one thing changed, and recomputes it with that change.",
        "It also hears the correction: \"no, in September\" remakes the question in the month you named, and \"with the rent, better\" counts again what you had left out.",
        "And if your follow-up arrives with no earlier question, it does not guess: it stays silent, instead of inventing a figure over some other question.",
      ],
    },
  },
  {
    version: "1.3.549",
    date: "2026-12-02",
    level: "grande",
    title: { es: "Dos preguntas en una, las dos contestadas", en: "Two questions in one, both answered" },
    points: {
      es: [
        "Si preguntas dos cosas en una sola pregunta — cuánto gastaste en zapatos y cuánto te debe Carlos — el Asesor contesta las dos, cada una con su cifra y su fuente.",
        "Y si una de las dos no se puede contestar con lo que tu libro guarda, la otra llega igual y la que falta se nombra en voz alta: ninguna mitad se pierde en silencio.",
        "El «¿me alcanza para…?» también se oye entero: si nombras una cuota, el Asesor camina su monto conocido contra tu queda; si el gasto va protegido — «sin faltar a la renta» — lo juzga con ese cuidado.",
      ],
      en: [
        "If you ask two things in a single question — how much you spent on shoes and how much Carlos owes you — the Advisor answers both, each with its figure and its source.",
        "And if one of the two can't be answered from what your book holds, the other still arrives and the missing one is named out loud: no half is lost in silence.",
        "“Can I afford…?” is heard whole too: if you name a due, the Advisor walks its known amount against what's left; if the spend is protected — “without missing the rent” — it judges it with that care.",
      ],
    },
  },
  {
    version: "1.3.548",
    date: "2026-12-02",
    level: "grande",
    title: { es: "El puente: cada cifra te lleva a su casa", en: "The bridge: every figure takes you to its home" },
    points: {
      es: [
        "Cuando el Asesor te da una cifra que ya vive en un área de la app, la respuesta trae el botón que te lleva ahí: lo ahorrado, lo que te queda, el saldo de tu tarjeta, tus remesas y los pagos que vienen ya llegan con su puerta.",
        "El Asesor aprendió preguntas que antes no oía: cuánto te falta para un mes de gastos, de cuánto es tu colchón, cuánto deberías si pagaras un poco más de una tarjeta, y cuánto gastaste en el supermercado dicho con esa palabra.",
        "Lo que solo vive en un supuesto sigue sin puerta, como debe ser: una cuenta hecha sobre un «si pagara…» no finge que haya una pantalla que la enseñe.",
      ],
      en: [
        "When the Advisor gives you a figure that already lives in an area of the app, the answer carries the button that takes you there: your savings, what's left, your card balance, your remittances and the payments coming up arrive with their door.",
        "The Advisor learned questions it didn't hear before: how much you need for one month of expenses, how big your cushion is, how much you'd owe if you paid a little more on a card, and how much you spent at the supermarket said in that word.",
        "What only lives in a supposition still has no door, as it should: math done on an \"if I paid…\" doesn't pretend there's a screen that shows it.",
      ],
    },
  },
  {
    version: "1.3.547",
    date: "2026-12-02",
    level: "grande",
    title: { es: "Gustos con su cruce, y lo que viene dicho entero", en: "Treats with their cross, and what's ahead said whole" },
    points: {
      es: [
        "Gustos: el Asesor cruza tu dinero libre con tu guía y te dice tu capacidad verdadera para gustos, con lo que ya gastaste en el mes a la vista.",
        "Lo que viene: las preguntas por tus cuotas oyen muchos más horizontes — mañana, esta semana, en los próximos días, en dos semanas — y una cuota vencida se dice vencida, no «la que viene».",
        "Recencia: un pago que todavía falta ya no se cuenta como tu último pago.",
      ],
      en: [
        "Treats: the Advisor crosses your free money with your guide and tells you your true capacity for treats, with what you've already spent this month in view.",
        "What's ahead: questions about your dues hear many more horizons — tomorrow, this week, in the next few days, in two weeks — and an overdue due is called overdue, not \"the next one\".",
        "Recency: a payment that's still missing no longer counts as your last payment.",
      ],
    },
  },
  {
    version: "1.3.546",
    date: "2026-12-01",
    level: "menor",
    title: { es: "El aviso, en su forma", en: "The notice, in its form" },
    points: {
      es: [
        "El aviso que deja la serie de novedades al cerrarla es ahora una tarjeta breve que se esconde sola, la forma de aviso de la casa: las notas quedan en Ajustes → Novedades.",
      ],
      en: [
        "The note the news series leaves when you close it is now a brief card that hides itself, the house's own notice form: the notes wait in Settings → What's new.",
      ],
    },
  },
  {
    version: "1.3.545",
    date: "2026-12-01",
    level: "menor",
    title: { es: "Pulidos de la casa", en: "House polish" },
    points: {
      es: [
        "La ✕ de las novedades ya responde siempre: una capa de la tarjeta la tapaba y se comía los toques. Y si cierras la serie sin leerla, no insiste: queda guardada en Ajustes → Novedades y un aviso breve te lo dice.",
        "La historia de un préstamo se presenta en cascada — lo prestado y el último abono — y se difumina al bajar; su botón vive en la misma línea de «hace x días», y al desplegarla baja despacio, con calma.",
        "La cuenta quedó pulida: su botón de despliegue es más fino, y Abonar y Archivar miden lo mismo y respiran. Y en Próximos pagos el texto ya no va pegado a la línea de arriba.",
        "Orden donde faltaba: la rejilla de meses de El año nombra sus columnas (Entra · Sale · Lo que queda), el candado de «¿Y si apartara?» cierra la fila de su palanca y su frase cabe en una línea, y la flecha para bajar al fondo llegó a Estudio y a Preguntar.",
      ],
      en: [
        "The news card's ✕ now always responds: a layer of the card covered it and ate the taps. And if you close the series without reading it, it does not insist: it stays in Settings → What's new, and a brief note tells you so.",
        "A loan's story now shows as a cascade — what was lent and the last payment — fading as it descends; its button lives on the same line as “x days ago”, and unfolding it comes down slowly, unhurried.",
        "The tally is polished: its fold button is slimmer, and Pay and Archive measure the same and breathe. And in Upcoming payments the text no longer hugs the line above.",
        "Order where it was missing: the year's month grid names its columns (In · Out · What remains), the “What if I saved?” lock closes its lever's row and its sentence fits on one line, and the go-to-the-bottom arrow reached Study and Ask.",
      ],
    },
  },
  {
    version: "1.3.544",
    date: "2026-12-01",
    level: "grande",
    topic: "preguntar-asesor",
    title: { es: "El Asesor te conoce: tu registro", en: "The Advisor knows you: your record" },
    points: {
      es: [
        "El Asesor ya guarda lo que le compartes de ti y de tu gente: tu fecha de nacimiento, tu edad y tu gente con su parentesco y sus cumpleaños. Pregúntale «¿cuándo cumple años mi mamá?» o «¿cuántos años tengo?» y te contesta desde ahí; lo que no le has dicho, no lo inventa: te dice que no se lo has dicho.",
        "Cuéntaselo hablando y él te lo pregunta antes de guardarlo; o míralo y corrígelo en Ajustes → Cuenta, junto a los dos nombres. El registro vive en tu libro y viaja con él entre tus aparatos.",
      ],
      en: [
        "The Advisor now keeps what you share about yourself and your people: your birth date, your age, and your people with their relation to you and their birthdays. Ask it “when is my mom's birthday?” or “how old am I?” and it answers from there; what you haven't told it, it never invents: it tells you that you haven't told it.",
        "Tell it in conversation and it asks you before saving anything; or see it and fix it in Settings → Account, next to the two names. The record lives in your book and travels with it across your devices.",
      ],
    },
  },
  {
    version: "1.3.543",
    date: "2026-12-01",
    level: "menor",
    topic: "vigilancia",
    title: { es: "La vigilancia, en orden", en: "The watch, in order" },
    points: {
      es: [
        "La vigilancia se ordena: primero lo que hay que cubrir, después lo que no llegó, después lo sin programar y al final los cambios. Y el aviso de lo descubierto trae sus cifras en renglones con nombre, sin el párrafo suelto.",
      ],
      en: [
        "The watch is ordered: first what needs covering, then what did not arrive, then the unscheduled, and last the changes. And the uncovered flag carries its figures in named rows, without the loose paragraph.",
      ],
    },
  },
  {
    version: "1.3.542",
    date: "2026-12-01",
    level: "grande",
    topic: "central",
    title: { es: "Central en reposo y la flecha al fondo", en: "Central at rest, and an arrow to the bottom" },
    points: {
      es: [
        "Sin ninguna ficha encendida, Central ya no enseña la lista de las fichas: enseña sus otros datos y la vigilancia. La lista, con su «Oportunidad de mejora», aparece solo cuando enciendes Tengo, Gastaré o Pagos, y se va cuando sueltas la ficha.",
        "Una flecha nueva, gemela de la de subir, te lleva al fondo de Central de un toque: vive encima de la de subir, aparece y se mueve con ella, y se esconde cuando ya estás en el fondo.",
      ],
      en: [
        "With no card lit, Central no longer shows the cards' list: it shows its other data and the watch. The list, with its “Room to improve”, appears only when you light Have, Will spend or Payments, and goes away when you let the card go.",
        "A new arrow, twin of the up one, takes you to the bottom of Central in one tap: it lives above the up arrow, appears and moves with it, and hides when you are already at the bottom.",
      ],
    },
  },
  {
    version: "1.3.541",
    date: "2026-12-01",
    level: "grande",
    topic: "preguntar-asesor",
    title: { es: "El Asesor distingue lo que se parece", en: "The Advisor tells look-alikes apart" },
    points: {
      es: [
        "Preguntas que suenan casi igual ya no se confunden: cuánto te falta para una meta no es lo mismo que cuánto tienes guardado, y el Asesor ahora responde cada una por su lado.",
        "El dinero quieto en una cuenta es ahorro; el que sale, se cobra o paga algo es movimiento. Si preguntas dónde está guardado algo, te dice el guardado; si preguntas de qué cuenta sale un pago, te dice la cuenta.",
        "Lo que el libro no tiene, lo dice: el saldo de otra persona, el precio de la calle o lo que cobra un oficio se declaran como datos que no guarda, en vez de disfrazarse de movimientos tuyos.",
      ],
      en: [
        "Questions that sound almost the same are no longer mixed up: how much you still need for a goal is not the same as how much you have saved, and the Advisor now answers each on its own side.",
        "Money sitting still in an account is savings; money that leaves, gets collected or pays for something is movement. Ask where something is kept and it tells you the keeping; ask which account a payment comes out of and it names the account.",
        "What the book doesn't hold, it says so: someone else's balance, a street price or what a trade charges are declared as data it doesn't keep, instead of dressing up as your own movements.",
      ],
    },
  },
  {
    version: "1.3.540",
    date: "2026-11-30",
    level: "grande",
    topic: "ejemplo",
    title: { es: "Los datos de ejemplo muestran todo Faro", en: "The sample data now shows all of Faro" },
    points: {
      es: [
        "La casa de ejemplo se corre sola: sus seis meses siempre terminan en el mes en curso, así que Central, el Estudio y el Asesor leen un mes vivo, nunca uno vacío.",
        "Ahora trae lo que le faltaba: dos topes de presupuesto fijados (uno cerca y uno pasado), un deseo en la Lista de espera, la ficha de Carlos y su Bitácora con los meses ya contados.",
        "Si nunca jugaste con el ejemplo, se renueva solo al cambiar de mes; si lo editaste, tus cambios se quedan: es tu caja de arena.",
      ],
      en: [
        "The sample household rolls itself forward: its six months always end in the current month, so Central, the Study and the Advisor read a living month, never an empty one.",
        "It now carries what it was missing: two budget caps set (one close, one over), a wish on the Waiting list, Carlos's own record and its Logbook with the months already told.",
        "If you never played with the sample, it renews itself when the month turns; if you edited it, your changes stay: it is your sandbox.",
      ],
    },
  },
  {
    version: "1.3.539",
    date: "2026-11-30",
    level: "grande",
    topic: "preguntar-asesor",
    title: { es: "La última compra, oída como la preguntas", en: "The last purchase, heard the way you ask it" },
    points: {
      es: [
        "Preguntar «qué fue lo último que compré» — con o sin acentos y con o sin signos — ya tiene respuesta: tu última compra, con su monto y su fecha.",
        "El espacio entero quedó oído: mi última compra, la compra más reciente, “my last purchase”, “what did I buy last?” y sus hermanas, en los dos idiomas.",
        "Y si le preguntas si es una IA sin nombrar a nadie, responde con la misma honestidad sin arrastrar marcas: las nombra solo cuando tu pregunta las trae.",
      ],
      en: [
        "Asking “what was the last thing I bought” — with or without accents or question marks — now gets its answer: your last purchase, with its amount and its date.",
        "The whole space is heard now: my last purchase, the most recent purchase, “¿cuál fue mi última compra?” and their sisters, in both languages.",
        "And if you ask whether it is an AI without naming anyone, it answers with the same honesty and no dragged-in brands: it names them only when your question does.",
      ],
    },
  },
  {
    version: "1.3.538",
    date: "2026-11-29",
    level: "grande",
    title: { es: "La pregunta de muestra rota", en: "The sample question rotates" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "La pregunta de ejemplo de la caja ya no es siempre la misma: rota entre doce, todas del mismo largo, y cada vez que abres Preguntar sale la siguiente.",
        "Todas son preguntas que el Asesor sí sabe responder: cuánto gastaste, cuánto te queda, cuánto debes, cuándo vence algo, cómo vas.",
      ],
      en: [
        "The sample question in the box is no longer always the same: it rotates among twelve, all about the same length, and each time you open Ask the next one shows.",
        "Every one is a question the Advisor really can answer: how much you spent, what you have left, what you owe, when something is due, how you're doing.",
      ],
    },
  },
  {
    version: "1.3.537",
    date: "2026-11-29",
    level: "grande",
    title: { es: "Tu Asesor puede tener nombre", en: "Your Advisor can have a name" },
    topic: "nombre",
    points: {
      es: [
        "Tu Asesor nace llamándose Asesor, y tú puedes ponerle otro nombre — incluso Faro: dile «quiero llamarte…» y el nombre, y él te lo confirma en primera persona antes de guardarlo. También puedes ponérselo en Ajustes, en tu Cuenta, junto a tu propio nombre.",
        "Con nombre, se presenta con él: el panel dice «Pregúntale a…» con su nombre, la pregunta de la casa lo nombra y su presentación se firma con él. Y si escribes solo su nombre y lo envías, siempre responde: con el saludo del día si acabas de llegar, o con un «¿Sí?» corto que varía.",
        "Y ahora sabe hablar de sí mismo: pregúntale quién es, cómo se llama, qué modelo es o si es ChatGPT, y te responde con honestidad — es el Asesor interno de Faro, vive en tu teléfono y no envía tus preguntas a ningún modelo externo.",
      ],
      en: [
        "Your Advisor is born called Advisor, and you can give it another name — even Faro: say “I want to call you…” and the name, and it confirms it with you in first person before saving it. You can also set it in Settings, in your Account, next to your own name.",
        "With a name, it presents itself by it: the panel says “Ask …” with its name, the house question names it and its presentation signs with it. And if you type only its name and send, it always answers: with the day's greeting if you've just arrived, or with a short “Yes?” that varies.",
        "And it can now talk about itself: ask who it is, what its name is, what model it is or whether it is ChatGPT, and it answers honestly — it is Faro's built-in Advisor, it lives on your phone and it sends your questions to no external model.",
      ],
    },
  },
  {
    version: "1.3.536",
    date: "2026-11-29",
    level: "grande",
    title: { es: "Tu pregunta se reedita al tocarla", en: "Your question re-edits on tap" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "El lápiz de la tarjeta de tu pregunta se va: tocar la tarjeta devuelve tu pregunta a la caja, tal como la escribiste, para corregirla y enviarla otra vez.",
        "En su esquina superior derecha vive ahora una X pequeña: la toca y la respuesta se cierra sin confirmación, y vuelven las preguntas base y las sugeridas.",
        "Antes, dos gestos peleaban por la misma tarjeta — tocarla cerraba y el lápiz reeditaba. Ahora cada gesto tiene su sitio y ninguno estorba al otro.",
      ],
      en: [
        "The pencil on your question's card is gone: tapping the card brings your question back to the box, exactly as you wrote it, to correct it and send it again.",
        "A small X now lives in its top-right corner: tap it and the answer closes with no confirmation, and the base and suggested questions come back.",
        "Before, two gestures fought over the same card — tapping closed it and the pencil re-edited. Now each gesture has its own place and neither gets in the other's way.",
      ],
    },
  },
  {
    version: "1.3.535",
    date: "2026-11-29",
    level: "grande",
    title: { es: "El Asesor te saluda por tu nombre", en: "The Advisor greets you by name" },
    topic: "nombre",
    points: {
      es: [
        "Al abrir Preguntar, el Asesor saluda según la hora — buenos días, buenas tardes o buenas noches — y con tu nombre, si elegiste uno. Saluda al llegar, no a cada pregunta: vuelve a saludar cuando cambia el tramo del día.",
        "La presentación de «¿Qué puede hacer el asesor?» también te nombra al abrir, como ya hacían la apertura de su lectura y la pregunta de la lista de espera.",
        "Nada más lleva tu nombre: ni las cifras, ni los avisos, ni las respuestas de cada día. Se lee donde una persona lo diría, para que quieras leerlo y no odiarlo.",
      ],
      en: [
        "When you open Ask, the Advisor greets you by the time of day — good morning, good afternoon or good evening — and by your name, if you chose one. It greets you on arrival, not at every question: it greets again when the day's stretch changes.",
        "The presentation of “What can the Advisor do?” now names you as it opens, as the opening of its reading and the waiting list's question already did.",
        "Nothing else carries your name: not the figures, not the notices, not the everyday answers. It reads where a person would say it, so you want to read it, not hate it.",
      ],
    },
  },
  {
    version: "1.3.534",
    date: "2026-11-29",
    level: "grande",
    title: { es: "Tu ajuste de siempre, a un toque", en: "Your go-to setting, one tap away" },
    topic: "novedades",
    points: {
      es: [
        "Arriba de los grupos de Ajustes, junto a la ficha de Plegar, vive ahora una puerta con tu ajuste a la mano: un toque abre su grupo y su pliegue y te desliza hasta él.",
        "Al principio sugiere por dónde empezar; con el uso ofrece tu último ajuste, y cuando un pliegue se abre cinco veces o más y más que ningún otro, la puerta lo nombra tu ajuste frecuente.",
        "El conteo vive solo en tu teléfono y se borra con su estado: nada sale de tu aparato.",
      ],
      en: [
        "Above the Settings groups, beside the Fold chip, there is now a door with your setting at hand: one tap opens its group and its fold and slides you to it.",
        "At first it suggests where to start; with use it offers your last setting, and when a fold has been opened five times or more and more than any other, the door names it your go-to setting.",
        "The count lives only on your phone and is erased with its state: nothing leaves your device.",
      ],
    },
  },
  {
    version: "1.3.533",
    date: "2026-11-29",
    level: "grande",
    title: { es: "Las novedades se presentan solas", en: "What's new now presents itself" },
    topic: "novedades",
    points: {
      es: [
        "Lo que pediste en estos días — la billetera que vuelve a oírse con PayPal, tu libro que nace con tus categorías, la historia de cada préstamo plegada y unos Ajustes que se pliegan — ahora se anuncia al abrir, como esta nota: ninguna función encargada pasa en silencio.",
        "Y cuando una etapa no trae cambios grandes, los menores tampoco se quedan mudos: se presentan una vez al abrir, resumidos en un solo punto, como el cambio de tu última versión a la nueva.",
        "Todo sigue guardado en Ajustes, en el pliegue de Novedades, para releerlo cuando quieras.",
      ],
      en: [
        "What you asked for in these days — the wallet heard again with PayPal, your book born with your categories, each loan's story folded and Settings that fold — now announces itself on open, like this note: no requested feature passes in silence.",
        "And when a stretch brings no big changes, the smaller ones no longer stay quiet either: they present themselves once on open, summed up in a single point, as the change from your last version to the new one.",
        "Everything stays kept in Settings, in the What's new fold, to re-read whenever you like.",
      ],
    },
  },
  {
    version: "1.3.532",
    date: "2026-11-29",
    level: "grande",
    title: { es: "La ciudad de Cyberpunk vuelve a verse", en: "Cyberpunk's city is visible again" },
    topic: "temas",
    points: {
      es: [
        "La ciudad que vive al fondo de Cyberpunk — sus torres, su lluvia, sus luces — dejó de verse en algunos teléfonos: su puerta dependía de una pieza que no todo navegador sabe leer, y al fallar esa pieza la ciudad entera se apagaba en silencio.",
        "Ahora la puerta es simple y la vigila la propia app: la ciudad se muestra tras tus pantallas y se esconde solo en el arranque y en las puertas de entrada, como siempre debió ser.",
      ],
      en: [
        "The city that lives behind Cyberpunk — its towers, its rain, its lights — had stopped showing on some phones: its gate depended on a piece not every browser can read, and when that piece failed the whole city went dark in silence.",
        "Now the gate is simple and the app itself watches it: the city shows behind your screens and hides only at start-up and at the entry gates, as it always should have.",
      ],
    },
  },
  {
    version: "1.3.531",
    date: "2026-11-29",
    level: "grande",
    title: { es: "Ajustes se pliega", en: "Settings now fold" },
    topic: "novedades",
    points: {
      es: [
        "Cada pliegue abierto de Ajustes lleva ahora, al fondo y a la derecha, una flechita en el color de la casa: un toque lo cierra y te desliza de vuelta a su cabecera.",
        "Los grupos de Ajustes — La app, El libro, Aprender, El teléfono y Tus datos — también se pliegan desde su cabecera, y quedan como los dejes.",
        "Arriba de La app va una ficha, Plegar, que los pliega todos de una vez; con todos plegados cambia a Desplegar.",
      ],
      en: [
        "Every open fold in Settings now carries, at the bottom right, a little arrow in the house color: one tap closes it and slides you back to its header.",
        "The Settings groups — The app, The book, Learn, The phone and Your data — also fold from their header, and stay as you leave them.",
        "Above The app sits a chip, Fold, that folds them all at once; with all of them folded it changes to Unfold.",
      ],
    },
  },
  {
    version: "1.3.530",
    date: "2026-11-29",
    level: "grande",
    title: { es: "La historia de cada préstamo se pliega", en: "Each loan's story now folds" },
    topic: "me-deben",
    points: {
      es: [
        "La bandeja de cada tarjeta de préstamo ya no enseña la cola entera de pagos: arriba queda el último pago, con su fecha y cuánto va cobrado o pagado.",
        "«Ver la historia» despliega la cola entera — lo prestado, cada pago y lo de hoy — y el pliegue queda como lo dejes, en cada tarjeta.",
        "Vale igual para lo que te deben y para lo que debes.",
        "El Asesor entiende mejor el tiempo y las cuentas en palabras — «hace quince días», «tres cuartos de lo que gano», la propina de una cuenta — y cuando el libro no guarda algo, lo declara en vez de inventar la cifra.",
      ],
      en: [
        "Each loan card's tray no longer shows the whole queue of payments: on top stays the last payment, with its date and how much is collected or paid so far.",
        "“See the story” unfolds the whole queue — what was lent, each payment and today — and the fold stays as you leave it, on each card.",
        "It works the same for what you are owed and for what you owe.",
        "The Advisor understands time and worded math better — “two weeks ago”, “three quarters of what I earn”, the tip on a check — and when the book does not keep something, it says so instead of inventing the figure.",
      ],
    },
  },
  {
    version: "1.3.529",
    date: "2026-11-29",
    level: "grande",
    title: { es: "Tu libro nace con tus categorías", en: "Your book is born with your categories" },
    topic: "estructura",
    points: {
      es: [
        "Al entrar por primera vez, después de elegir el modo, Faro te deja elegir tus categorías: vienen todas encendidas y solo nacen las que dejes así.",
        "En la misma puerta puedes crear la tuya, con su nombre, su icono y su color, en gastos fijos o variables: nace contigo y suma desde el primer día.",
        "Si apagas todas, nace el catálogo completo: tu libro nunca nace vacío. Y lo que no elijas hoy se crea cuando quieras en Estructura.",
      ],
      en: [
        "The first time you come in, after choosing your mode, Faro lets you choose your categories: they all start lit and only the lit ones are born.",
        "On that same door you can create your own, with its name, icon and color, under fixed or variable costs: it is born with you and counts from day one.",
        "If you turn them all off, the full catalog is born: your book is never born empty. And whatever you skip today can be created whenever you like in Structure.",
      ],
    },
  },
  {
    version: "1.3.528", date: "2026-11-29", level: "grande", topic: "billetera-notificaciones",
    title: { es: "La billetera vuelve a oírse, y PayPal entra", en: "The wallet is heard again, and PayPal joins" },
    points: {
      es: [
        "La escucha de avisos se reafirma sola cada vez que abres Faro: si el teléfono había soltado el oyente o la app se reinstaló, tu elección vuelve a la cáscara sin que tengas que abrir Ajustes.",
        "PayPal ya se puede escuchar, como Samsung Wallet y Google Wallet: sus avisos de pago también redactan su borrador en la bandeja.",
        "El comercio del borrador llega limpio: «MARATHON», no «MARATHON con Visa ****1234»; y cuando el aviso nombra el comercio en su título, el borrador lo lee de ahí.",
      ],
      en: [
        "Notice listening re-asserts itself every time you open Faro: if the phone had dropped the listener or the app was reinstalled, your choice goes back to the shell without your opening Settings.",
        "PayPal can now be listened to, like Samsung Wallet and Google Wallet: its payment notices also draft their entry in the tray.",
        "The draft's store arrives clean: “MARATHON”, not “MARATHON with Visa ****1234”; and when the notice names the store in its title, the draft reads it from there.",
      ],
    },
  },
  {
    version: "1.3.527", date: "2026-11-28", level: "menor", topic: "preguntar-asesor",
    title: { es: "El saldo de una tarjeta, por su nombre", en: "A card's balance, by its name" },
    points: {
      es: [
        "Preguntar «¿Cuánto debo en la Visa?» ya no responde el total de todo: responde el saldo de esa tarjeta, el que su último corte dice.",
        "«¿Cuál es el saldo de la Mastercard?» también tiene su respuesta, y nombrar una tarjeta ya no la declara ausente de tu libro.",
      ],
      en: [
        "Asking “How much do I owe on the Visa?” no longer answers the total of everything: it answers that card's balance, the one its latest statement gives.",
        "“What is the balance on the Mastercard?” has its answer too, and naming a card no longer declares it absent from your book.",
      ],
    },
  },
  {
    version: "1.3.526", date: "2026-11-28", level: "menor", topic: "vigilancia",
    title: { es: "La vigilancia vive al final de Central y se pliega", en: "The watch lives at the end of Central and folds" },
    points: {
      es: [
        "La tarjeta «La vigilancia» ya no ocupa el espacio de arriba: vive al final de Central, debajo de tu lista.",
        "Su ficha se puede plegar con la flecha de su cabecera, y queda como la dejes, desplegada o plegada, hasta que tú la cambies.",
      ],
      en: [
        "The “Watch” card no longer takes the space at the top: it lives at the end of Central, below your list.",
        "Its card folds with the arrow in its head, and stays as you leave it, open or folded, until you change it.",
      ],
    },
  },
  {
    version: "1.3.525", date: "2026-11-28", level: "menor", topic: "manual",
    title: { es: "El Asesor responde lo que tu libro dice, y el Manual creció", en: "The Advisor answers what your book says, and the Manual grew" },
    points: {
      es: [
        "El examen de conversaciones cazó cifras que no cuadraban con el libro y ya están curadas: el conteo de tarjetas cuenta solo las tuyas, la cuota de un préstamo ya no se confunde con una suscripción, y preguntar por un préstamo por su prestamista trae su cuota, lo pagado y lo que queda.",
        "Los seguimientos cortos heredan la conversación: “¿Y el doble de eso?” y “¿Y el mes pasado fue más?” se responden sobre la cifra de la que venías hablando, y un seguimiento que nombra a una persona, como “¿Y a Diego?”, trae lo de esa persona en el período del que venían hablando.",
        "El Manual creció con la Regla de 50: temas nuevos como eliminar tu cuenta, tu privacidad, las confirmaciones y la ayuda misma, y temas crecidos en casi todos los capítulos, cada uno con su signo de ayuda en su superficie.",
      ],
      en: [
        "The conversation exam caught figures that did not match the book, and they are cured: the card count counts only yours, a loan payment is no longer confused with a subscription, and asking about a loan by its lender brings its payment, what you have paid and what is left.",
        "Short follow-ups inherit the conversation: “And double that?” and “Was last month more?” are answered on the figure you were just talking about, and a follow-up naming a person, like “And to Diego?”, brings that person's figures in the period you were talking about.",
        "The Manual grew under the 50 Rule: new topics such as deleting your account, your privacy, confirmations and help itself, and grown topics in almost every chapter, each with its help sign on its surface.",
      ],
    },
  },
  {
    version: "1.3.524", date: "2026-11-27", level: "menor", topic: "preguntar-asesor",
    title: { es: "La proyección ya oye el ritmo en inglés", en: "The projection now hears the pace in English" },
    points: {
      es: [
        "Preguntas como “How much will I have in 6 months if I keep this up?” ya se responden con tu ritmo medido, igual que su gemela en español.",
        "El futuro inglés sin ritmo ni aporte sigue donde estaba: “How much will I have set aside by December?” lo sigue firmando ahorros.",
      ],
      en: [
        "Questions like “How much will I have in 6 months if I keep this up?” are now answered with your measured pace, just like their Spanish twin.",
        "The English future with no pace and no amount stays where it was: “How much will I have set aside by December?” is still signed by savings.",
      ],
    },
  },
  {
    version: "1.3.523",
    date: "2026-11-27",
    level: "menor",
    title: { es: "Mayúscula al principio del párrafo", en: "A capital letter opens the paragraph" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "Las proyecciones del Asesor abrían su párrafo con la etiqueta del plazo en minúscula («para diciembre tendrías…»). Ahora el párrafo abre como mandan las normas básicas de escritura: «Para diciembre tendrías…». En mitad de la frase la etiqueta sigue como va.",
      ],
      en: [
        "The Advisor's projections opened their paragraph with the horizon label in lowercase (“by December you'd have…”). Now the paragraph opens as basic writing rules require: “By December you'd have…”. Mid-sentence, the label stays as it is.",
      ],
    },
  },
  {
    version: "1.3.522",
    date: "2026-11-27",
    level: "menor",
    title: { es: "El presupuesto ya existe, y el Asesor oye más", en: "The budget is here, and the Advisor hears more" },
    topic: "presupuestos",
    points: {
      es: [
        "Cada categoría puede llevar tu tope del mes, fijado por ti en su ficha de Estructura, en dólares o en córdobas. Central gana la tarjeta «Presupuestos» cuando hay al menos un tope, Estudio su pliegue con la misma cuenta, y el Asesor responde contra tu tope: cuánto llevas, cuánto te queda y si te pasaste. El gasto en la otra moneda se convierte con la tasa anotada en tu libro y la respuesta lo dice; sin tasa, se declara y no se inventa.",
        "«¿Ya cayó el salario?» ya tiene respuesta: el Asesor confirma la llegada con su día, o dice «todavía no» con la fecha de la última que ve, o declara que ese nombre no está en tu libro.",
        "El total de tu dinero responde también como «saldo neto», con la resta de lo que debes hecha, como «en cuánto ando» o «con cuánto cuento», dicho en la moneda que nombres con la tasa de tu libro, y juzga tu umbral: «¿me quedan siquiera $100?» recibe su sí o su no contra el total.",
      ],
      en: [
        "Each category can now carry your monthly cap, set by you on its sheet in Structure, in dollars or córdobas. Central gains the “Budgets” card when at least one cap exists, Study its fold with the same count, and the Advisor answers against your cap: how much you've spent, what's left and whether you're over. Spending in the other currency is converted at the rate recorded in your book and the answer says so; with no rate, it's declared, never invented.",
        "“Has my pay arrived?” now has an answer: the Advisor confirms the arrival with its day, or says “not yet” with the date of the last one it sees, or states that the name isn't in your book.",
        "Your total money also answers as your “net balance”, with what you owe already subtracted, as “where do I stand” or “what can I count on”, said in the currency you name at your book's rate, and it judges your threshold: “do I even have $100 left?” gets its yes or no against the total.",
      ],
    },
  },
  {
    version: "1.3.520",
    date: "2026-11-27",
    level: "menor",
    title: { es: "El presupuesto deja de ofrecerse antes de existir", en: "The budget stops being offered before it exists" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "Por consistencia: el menú de lo que el Asesor sabe hacer y el catálogo de preguntas ya no ofrecen el presupuesto como un poder vivo, porque tu libro todavía no guarda topes y ninguno se puede fijar aún. El presupuesto queda donde le toca, en «lo que todavía no sé», y preguntarlo sigue recibiendo la misma respuesta honesta de la cerca: no tienes presupuesto fijado, con lo que llevas gastado en la categoría contado.",
      ],
      en: [
        "For consistency: the menu of what the Advisor can do and the question catalog no longer offer the budget as a live power, because your book doesn't keep caps yet and none can be set yet. The budget sits where it belongs, under “what I still can't do”, and asking about it still gets the fence's same honest answer: you have no budget set, with what you've spent in the category counted.",
      ],
    },
  },
  {
    version: "1.3.519",
    date: "2026-11-27",
    level: "menor",
    title: { es: "Preguntar por tu presupuesto ya no cae en otra respuesta", en: "Asking about your budget no longer lands on another answer" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "Si preguntas por tu presupuesto o tu tope («¿Cuánto me queda de mi presupuesto de alimentos?», «¿Ya me pasé de mi presupuesto?»), el Asesor ya no lo disfraza de la queda del mes: te dice la verdad — todavía no tienes presupuesto fijado, porque tu libro aún no guarda topes — y te cuenta la mitad que sí sabe, lo que llevas gastado en esa categoría este mes.",
      ],
      en: [
        "If you ask about your budget or your cap (“How much of my food budget do I have left?”, “Am I over budget?”), the Advisor no longer dresses it up as the month's left: it tells you the truth — you have no budget set yet, because your book doesn't keep caps yet — and counts the half it does know, what you've spent in that category this month.",
      ],
    },
  },
  {
    version: "1.3.518",
    date: "2026-11-27",
    level: "menor",
    title: { es: "«¿Tengo alguna deuda?» ya se responde", en: "“Do I have any debt?” now gets an answer" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "La pregunta más sencilla de las deudas ya tiene respuesta: «¿Tengo alguna deuda?», «¿Debo algo?», «¿Estoy endeudado?» y sus hermanas reciben el sí o el no con tu cifra total (préstamos, tarjetas y saldos anotados, de la misma fuente única de siempre).",
      ],
      en: [
        "The simplest debt question now has an answer: “Do I have any debt?”, “Do I owe anything?”, “Am I in debt?” and their siblings get the yes or no with your total figure (loans, cards and recorded balances, from the same single source as always).",
      ],
    },
  },
  {
    version: "1.3.517",
    date: "2026-11-27",
    level: "menor",
    title: { es: "Preguntar qué puede hacer el Asesor ya funciona en tus palabras", en: "Asking what the Advisor can do now works in your words" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "La pregunta sobre el Asesor mismo ya se oye como la haces: «¿qué sabes hacer?», «enumera tus funciones», «¿puedes decirme quién me debe?» o «¿qué no puedes hacer?» reciben el menú, la confirmación del poder con su ejemplo, o la frontera dicha — sin calcular ninguna cifra.",
      ],
      en: [
        "Asking about the Advisor itself is now heard the way you say it: “what do you know how to do?”, “list your functions”, “can you tell me who owes me?” or “what can't you do?” get the menu, the named power confirmed with its example question, or the boundary stated — without computing any figure.",
      ],
    },
  },
  {
    version: "1.3.516",
    date: "2026-11-27",
    level: "menor",
    title: { es: "La proyección ya tiene su puerta", en: "Projection now has its own door" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "«Si sigo poniendo 100 al mes, ¿cuánto tendré en diciembre?» ya lo responde la proyección con su nombre: oye tu aporte con su cadencia (también «los 100 mensuales» o «50 x quincena»), la meta con nombre aunque tu libro aún no la traiga, y la llegada con fecha o sin ella, siempre con el supuesto dicho.",
      ],
      en: [
        "“If I keep putting in 100 a month, how much will I have by December?” is now answered by projection under its own name: it hears your set-aside with its cadence (also “the monthly 100” or “50 per paycheck”), a named goal even if your book doesn't carry it yet, and the arrival with or without a date, always with the assumption stated.",
      ],
    },
  },
  {
    version: "1.3.515",
    date: "2026-11-27",
    level: "menor",
    title: { es: "La deriva ya lee una serie por su nombre", en: "Drift now reads a series by name" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "«¿Mis gastos de comida vienen subiendo?» ya tiene respuesta: la deriva lee la serie nombrada mes contra mes y dice su forma (sube de a poco, dio un salto, o se mantiene en su nivel), con la vara declarada. Y si tu libro no trae esa serie, lo declara en vez de leer el total en su lugar.",
      ],
      en: [
        "“Are my food expenses creeping up?” now has an answer: drift reads the named series month by month and names its shape (creeping up, jumped, or holding its level), with the bar stated. And if your book doesn't carry that series, it says so instead of reading the total in its place.",
      ],
    },
  },
  {
    version: "1.3.514",
    date: "2026-11-27",
    level: "menor",
    title: { es: "La respuesta se afina a la pregunta", en: "The answer now fits the question" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "«¿Cuánta lana me debe Carlos?» ya responde de Carlos y su cifra, no con la lista entera de deudores: la forma de monto cede del conteo a deudas. Y cuando sí pides el conteo («¿cuántas personas me deben?»), cada persona lleva lo que de veras debe, nunca ceros.",
      ],
      en: [
        "“How much money does Carlos owe me?” now answers about Carlos and his figure, not with the whole list of debtors: the amount form yields from counting to debts. And when you do ask for the count (“how many people owe me?”), each person carries what they truly owe, never zeros.",
      ],
    },
  },
  {
    version: "1.3.513",
    date: "2026-11-27",
    level: "menor",
    title: { es: "La tasa de ahorro ya se puede preguntar en tus palabras", en: "The savings rate can now be asked in your own words" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "«¿Qué porcentaje de lo que entró logré ahorrar este año?», «¿qué parte de mi ingreso terminé guardando?» y «¿estoy guardando más proporción que de costumbre?» ya llegan a la tasa de ahorro, que antes solo oía su nombre técnico y el resto caía en ahorros.",
      ],
      en: [
        "“What percentage of what came in did I manage to save this year?”, “what part of my income did I end up putting away?” and “am I saving a bigger share than usual?” now reach the savings rate, which before only heard its technical name while the rest fell to savings.",
      ],
    },
  },
  {
    version: "1.3.512",
    date: "2026-11-27",
    level: "menor",
    title: { es: "El oído deja de deformar las palabras de todos los días", en: "The ear stops bending everyday words" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "El corrector de erratas ya no convierte palabras correctas en otras: «ahora» no se vuelve «ahorra», «anda» no se vuelve un nombre, «suelo» no se vuelve «sueldo», y los nombres como Ana, Carlos o Luis quedan intactos aunque tu libro no los traiga.",
      ],
      en: [
        "The typo fixer no longer turns correct words into others: “ahora” doesn't become “ahorra”, “anda” doesn't become a name, “suelo” doesn't become “sueldo”, and names like Ana, Carlos or Luis stay intact even if your book doesn't carry them.",
      ],
    },
  },
  {
    version: "1.3.511",
    date: "2026-11-27",
    level: "menor",
    title: { es: "Los colores de la gráfica, un pelo más suaves", en: "The chart colors, a touch softer" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "Los colores con que la gráfica distingue a cada persona bajan un pelo su intensidad: la familia entera se lee igual de clara, sin gritar.",
      ],
      en: [
        "The colors the chart uses to tell each person apart drop a touch in intensity: the whole family reads just as clearly, without shouting.",
      ],
    },
  },
  {
    version: "1.3.510",
    date: "2026-11-27",
    level: "menor",
    title: { es: "Cada persona, su color en la gráfica", en: "Each person gets their own color in the chart" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "En la gráfica de barras del Asesor, cada persona lleva ahora su propio color, y el mismo color aparece junto a su nombre en la lista: el segmento y la persona se leen de un vistazo, sin adivinar por la posición.",
      ],
      en: [
        "In the Advisor's bar chart, each person now carries their own color, and the same color appears next to their name in the list: the segment and the person read at a glance, with no guessing by position.",
      ],
    },
  },
  {
    version: "1.3.509",
    date: "2026-11-27",
    level: "menor",
    title: { es: "El reparto ya oye dividir y suma los aportes con nombre", en: "Splitting now hears dividing and adds up named contributions" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "«Divide la cuenta entre Ana, Luis y yo» y «¿a cuánto salimos si somos cuatro?» ya responden: el reparto lee los nombres tal como los traes, aunque no estén en tu libro, y lo dice en la nota.",
        "Los aportes con nombre también suman: «Ramón 40, Lissette 25 y yo 45» da el total con cada aporte a la vista, sin anotar nada.",
      ],
      en: [
        "“Divide the bill between Ana, Luis and me” and “how much does each of us owe if there are four of us?” now answer: the split reads the names just as you bring them, even if they're not in your book, and says so in the note.",
        "Named contributions add up too: “Ramón 40, Lissette 25 and me 45” gives the total with each contribution in view, recording nothing.",
      ],
    },
  },
  {
    version: "1.3.508",
    date: "2026-11-27",
    level: "menor",
    title: { es: "Comparar ya oye la semana, la quincena y los meses por nombre", en: "Comparing now hears the week, the pay period and months by name" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "«Compara esta semana con la pasada», «esta quincena contra la anterior» y «compara agosto con septiembre» ya responden, a igual tramo y con el corte dicho, como mandaba el fallo de los meses.",
        "Si tu libro no existía en el tramo anterior, el Asesor lo declara en vez de comparar contra cero.",
      ],
      en: [
        "“Compare this week with last week”, “this pay period against the previous one” and “compare August with September” now answer, over the same stretch and with the cut stated, as the months ruling required.",
        "If your book didn't exist in the earlier stretch, the Advisor says so instead of comparing against zero.",
      ],
    },
  },
  {
    version: "1.3.507",
    date: "2026-11-27",
    level: "menor",
    title: { es: "La lista de movimientos ya se puede pedir", en: "You can now ask for the list of movements" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "«Muéstrame los movimientos de este mes» o «dame el historial de septiembre» ya responden: la lista del período, en orden, con la suma dicha arriba y la puerta a verla en Estudio.",
        "Las sumas del habla también entran: «¿cuánto se me fue en transporte?» y «gasto en comida este mes» suman como las formas de siempre.",
      ],
      en: [
        "“Show me this month's movements” or “give me September's history” now answer: the period's list, in order, with the total said up top and the door to see it in Study.",
        "Everyday sum phrasings count too: “how much slipped away on transport?” and “spending on food this month” add up like the usual forms.",
      ],
    },
  },
  {
    version: "1.3.506",
    date: "2026-11-27",
    level: "menor",
    title: { es: "«Done» y «donde» ya no se confunden", en: "“Done” and “donde” no longer get mixed up" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "Si escribes en español «¿done gasté más?», el Asesor lo lee como «¿dónde gasté más?»: el par se desempata por el idioma de la conversación.",
        "En inglés, «done» sigue siendo «done», intacta: el desempate solo corre en las frases en español.",
      ],
      en: [
        "If you type “¿done gasté más?” in Spanish, the Advisor reads it as “¿dónde gasté más?”: the pair is settled by the language of the conversation.",
        "In English, “done” stays “done”, untouched: the tie-break only runs on Spanish sentences.",
      ],
    },
  },
  {
    version: "1.3.505",
    date: "2026-11-27",
    level: "menor",
    title: { es: "El oído inglés se afina", en: "The English ear gets sharper" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "Una errata como escribir «donde» por «done» ya no deja al Asesor sin oír la pregunta en inglés: la palabra entró a su vocabulario de reparación.",
        "Las contracciones reales del inglés (don't, can't, isn't…) quedan protegidas al reparar, para que ninguna se parta y se pierda por el camino.",
      ],
      en: [
        "A typo like writing “donde” for “done” no longer leaves the Advisor unable to hear the English question: the word joined its repair vocabulary.",
        "Real English contractions (don't, can't, isn't…) are now protected while repairing, so none of them gets split and lost along the way.",
      ],
    },
  },
  {
    version: "1.3.504",
    date: "2026-11-27",
    level: "menor",
    title: { es: "«¿Cuánto aportó…?» ya tiene respuesta", en: "“How much did … bring in?” now has an answer" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "Preguntar cuánto aportó una fuente — «¿Cuánto aportó el salario este mes?» — caía en silencio; ahora el Asesor suma esa fuente en el período y dice el total con su nombre.",
        "La puerta solo se abre cuando el nombre es una fuente de tu libro: preguntar cuánto aportó una persona no se disfraza de suma de ingreso.",
      ],
      en: [
        "Asking how much a source brought in — “How much did my salary bring in this month?” — used to fall silent; now the Advisor adds up that source over the period and says the total with its name.",
        "The door only opens when the name is a source in your book: asking how much a person brought in does not dress itself up as an income sum.",
      ],
    },
  },
  {
    version: "1.3.503",
    date: "2026-11-27",
    level: "menor",
    title: { es: "El ranking aprende las fuentes y el peso", en: "Ranking learns the sources and the weight" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "Ahora puedes preguntar qué fuente de ingreso te aportó más o menos en un período, y pedir el orden entero de tus fuentes por lo que aportaron.",
        "Y también qué salida pesó más contra lo que entró: la respuesta da la mayor con su porcentaje de lo que entró en el mismo período; si no entró nada anotado, lo dice en vez de inventar un porcentaje.",
      ],
      en: [
        "You can now ask which income source brought in the most or the least in a period, and ask for the full order of your sources by what they brought in.",
        "And also which outflow weighed most against what came in: the answer gives the largest with its percentage of what came in over the same period; if nothing came in on record, it says so instead of inventing a percentage.",
      ],
    },
  },
  {
    version: "1.3.502",
    date: "2026-11-27",
    level: "menor",
    title: { es: "El botón de la casa, en voz baja", en: "The house button, in a lower voice" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "El botón «¿Qué puede hacer el asesor?» ya no lleva el fondo lleno de color: vuelve a su color de siempre, dicho en un tinte suave, con su borde y su letra en ese color.",
        "Su forma y su brújula se quedan como estaban; solo baja la voz.",
      ],
      en: [
        "The “What can the Advisor do?” button no longer wears the solid fill of color: it goes back to its usual color, spoken in a soft tint, with its border and text in that color.",
        "Its shape and its compass stay as they were; only the voice comes down.",
      ],
    },
  },
  {
    version: "1.3.501",
    date: "2026-11-27",
    level: "menor",
    title: { es: "La vigilancia propone y cumple", en: "The watch proposes and does it" },
    topic: "vigilancia",
    points: {
      es: [
        "Cada aviso de la tarjeta se lee ahora con el concepto primero y el problema después: «Salario - No llegó».",
        "El gasto que se repite sin estar programado trae su botón «Programarlo»: su programa mensual nace ahí mismo, por la mediana y en su día usual.",
        "El ingreso que no llegó trae «Anotarlo hoy»: queda asentado hoy por el monto que se esperaba.",
      ],
      en: [
        "Each flag on the card now reads with the concept first and the problem after: “Salary - Did not arrive”.",
        "The expense that repeats without being scheduled carries its “Schedule it” button: its monthly schedule is born right there, at the median and on its usual day.",
        "The income that did not arrive carries “Book it today”: it is recorded today at the expected amount.",
      ],
    },
  },
  {
    version: "1.3.500",
    date: "2026-11-27",
    level: "menor",
    title: { es: "La vigilancia respira", en: "The watch breathes" },
    topic: "vigilancia",
    points: {
      es: [
        "En la tarjeta «La vigilancia» de Central, el detalle de cada aviso ahora corre a todo el ancho de su renglón: la cifra y la ✕ viven en la línea de arriba y ya no dejan una banda vacía a la derecha.",
      ],
      en: [
        "On Central's “The watch” card, each notice's detail now runs the full width of its row: the amount and the ✕ live on the top line and no longer leave an empty band on the right.",
      ],
    },
  },
  {
    version: "1.3.499",
    date: "2026-11-27",
    level: "menor",
    title: { es: "Las respuestas de historia, en palabras llanas", en: "History answers, in plain words" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "Las sumas del Asesor ya nombran aquello por lo que preguntas y cuentan gastos o ingresos, sin palabras internas: «En este mes gastaste C$7,691.10 en alimentos (2 gastos). En dólares, los de tu libro, son $210.00».",
      ],
      en: [
        "The Advisor's sums now name what you asked about and count expenses or income, with no internal words: “In this month you spent C$7,691.10 on food (2 expenses). In dollars, your book's own, that's $210.00”.",
      ],
    },
  },
  {
    version: "1.3.498",
    date: "2026-11-27",
    level: "menor",
    title: { es: "La moneda que nombras, se oye", en: "The currency you name is heard" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "Si preguntas un gasto «en córdobas» en un libro en dólares — o al revés — el Asesor responde primero en la moneda que nombraste, con la tasa de tu libro dicha y el mismo total en tu moneda al lado.",
      ],
      en: [
        "If you ask about spending “in córdobas” in a dollar book — or the other way around — the Advisor answers first in the currency you named, with your book's rate stated and the same total in your currency beside it.",
      ],
    },
  },
  {
    version: "1.3.497",
    date: "2026-11-27",
    level: "menor",
    title: { es: "El saldo ya se puede preguntar", en: "You can ask for your balance now" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "«¿Cuál es mi saldo?», «¿cuánto tengo de saldo?» y «¿mi saldo?» ya reciben su respuesta: el Asesor suma tu queda, tu ahorro y lo que te deben.",
        "Y si preguntas por una persona que está en tu libro sin deuda — por un envío, por ejemplo — el Asesor lo dice: no le debes nada, en vez de callar.",
      ],
      en: [
        "“What is my balance?”, “how much balance do I have?” and “my balance” now get their answer: the Advisor adds your left, your savings and what you are owed.",
        "And if you ask about a person who is in your book with no debt — from a remittance, say — the Advisor says so: you owe them nothing, instead of staying silent.",
      ],
    },
  },
  {
    version: "1.3.496",
    date: "2026-11-27",
    level: "menor",
    title: { es: "La vigilancia se presenta sola", en: "The watch presents itself" },
    topic: "vigilancia",
    points: {
      es: [
        "Central gana la tarjeta «La vigilancia»: lo que cambió en tu libro — una deriva, un salto, un ingreso que no llegó, un gasto sin programar — se presenta sin que preguntes.",
        "Cada aviso se puede quitar por su mes con su ✕, y un recordatorio ya no se anuncia como un pago de $0.00.",
      ],
      en: [
        "Central gains the “Watch” card: what changed in your book — a drift, a jump, income that did not arrive, an unscheduled expense — presents itself without your asking.",
        "Each flag can be removed for its month with its ✕, and a reminder is no longer announced as a $0.00 payment.",
      ],
    },
  },
  {
    version: "1.3.495",
    date: "2026-11-27",
    level: "menor",
    title: { es: "El libro compartido explica sus pasos", en: "The shared book explains its steps" },
    topic: "libro-compartido",
    points: {
      es: [
        "La mesa de invitar, la vista previa, la lista de personas y la salida de un libro compartido llevan ahora su signo de interrogación: cada uno explica su paso en dos idiomas.",
        "El Manual suma cuatro temas nuevos: invitar a tu libro, la vista previa, quiénes están en tu libro y salir de un libro compartido.",
      ],
      en: [
        "The invitation mesa, the preview, the list of people and leaving a shared book now carry their question mark: each one explains its step in both languages.",
        "The Manual gains four new topics: inviting to your book, the preview, who is in your book and leaving a shared book.",
      ],
    },
  },
  {
    version: "1.3.494",
    date: "2026-11-27",
    level: "menor",
    title: { es: "Las ayudas con forma muestran su cálculo", en: "Shape-shaped helps show their working" },
    topic: "colchon",
    points: {
      es: [
        "El (?) del ritmo, del colchón y del piso de emergencia ahora abre su hoja de cálculo: qué es, cómo se calcula y qué significa, con tus cifras vivas y la brecha nombrada.",
        "El apartado del mes y el colchón de Estudio ganan la misma hoja. Las demás ayudas quedan en su burbuja de siempre: su texto basta.",
      ],
      en: [
        "The (?) on pace, the cushion and the emergency floor now opens its worked sheet: what it is, how it is calculated and what it means, with your live figures and the gap named.",
        "The month's set-aside and the Study cushion gain the same sheet. The other helps stay with their usual bubble: their text is enough.",
      ],
    },
  },
  {
    version: "1.3.493",
    date: "2026-11-26",
    level: "menor",
    title: { es: "El editor ya no es una caja dentro de otra caja", en: "The editor is no longer a box inside a box" },
    topic: "editor",
    points: {
      es: [
        "El editor de una línea era una caja propia dentro de la tarjeta del mes, con su borde, su tinte y su relleno: entre su borde y los campos quedaba una banda muerta a cada lado. Ya no es una caja — vive sobre la superficie de la tarjeta y sus campos caen en la misma columna que las filas.",
      ],
      en: [
        "The line editor was a box of its own inside the month's card, with its own border, tint and padding: a dead band sat on each side between its border and the fields. It is no longer a box — it lives on the card's surface and its fields fall in the same column as the rows.",
      ],
    },
  },
  {
    version: "1.3.492",
    date: "2026-11-26",
    level: "menor",
    title: { es: "Los botones del editor respiran", en: "The editor's buttons breathe" },
    topic: "f-compartido",
    points: {
      es: [
        "Los interruptores del editor — el de «Esto se compartió», los nombres de «Con quién» y también «Activo» y «Recurrente» — iban pegados a su caja por dentro; ahora llevan aire simétrico a los lados y el texto ya no toca los bordes.",
        "El bloque de «Compartido» separa más sus filas: el interruptor, el número de personas y los nombres ya no se amontonan.",
      ],
      en: [
        "The editor's toggles — “This was shared”, the “With whom” names and also “Active” and “Recurring” — were glued to their box from inside; they now carry even air on both sides and the text no longer touches the edges.",
        "The “Shared” block spaces its rows further apart: the toggle, the people count and the names no longer crowd together.",
      ],
    },
  },
  {
    version: "1.3.491",
    date: "2026-11-26",
    level: "menor",
    title: { es: "Los pliegues de Ajustes respiran", en: "The Settings folds breathe" },
    topic: "preguntas-a-la-mano",
    points: {
      es: [
        "El título largo de «Lo que tu Asesor ha aprendido» se salía de su renglón y se montaba sobre su signo de ayuda; ahora parte en dos líneas dentro de su sitio y nada se monta sobre nada.",
        "Las notas de «Preguntas a la mano» y de «Lo que tu Asesor ha aprendido» ya no van sueltas sobre el fondo: visten la tarjeta de notas de la casa, como sus hermanas de Ajustes.",
      ],
      en: [
        "The long title of “What your Advisor has learned” spilled out of its row and over its help sign; it now wraps onto two lines inside its place and nothing rides over anything.",
        "The notes in “Questions at hand” and “What your Advisor has learned” no longer sit loose on the background: they wear the house note card, like their Settings sisters.",
      ],
    },
  },
  {
    version: "1.3.490",
    date: "2026-11-26",
    level: "menor",
    title: { es: "El anillo de las novedades ya se ve entero", en: "The what's-new ring now shows whole" },
    topic: "novedades",
    points: {
      es: [
        "El anillo que nace del disco de esta ventana salía cortado por arriba y por un lado; ahora se ve completo, sin que nada más se mueva.",
      ],
      en: [
        "The ring that blooms from this window's disc used to come out clipped at the top and one side; it now shows whole, with nothing else moved.",
      ],
    },
  },
  {
    version: "1.3.489",
    date: "2026-11-26",
    level: "menor",
    title: { es: "Los gastos compartidos ya se pueden marcar", en: "Shared spending can now be marked" },
    topic: "f-compartido",
    points: {
      es: [
        "Abre una línea en Libros, en su editor, y en «Compartido» di entre cuántas personas se repartió, contándote, y con quién, si quieres los nombres.",
        "Con la marca puesta, pregúntale a tu Asesor cuánto puso cada uno: te dice tu parte y lo que pusiste por otros. Tus totales no cambian: el gasto sigue contando entero.",
      ],
      en: [
        "Open a line in Books, in its editor, and under “Shared” say among how many people it was split, counting you, and with whom, if you want the names.",
        "With the mark set, ask your Advisor how much each person put in: it tells you your share and what you put in for others. Your totals don't change: the spend keeps counting whole.",
      ],
    },
  },
  {
    version: "1.3.488",
    date: "2026-11-26",
    level: "menor",
    title: { es: "El pago de la tarjeta también se programa como abono", en: "A card payment also schedules as a payment" },
    topic: "asesor-relato",
    points: {
      es: [
        "Si le dices a tu Asesor «pagaré la tarjeta mañana» o «programa el pago de la Visa cada mes», el borrador ya no es de gasto: es de abono contra esa tarjeta.",
        "Queda asentado como transferencia con su fecha, y el saldo de la tarjeta lo cuenta desde esa fecha. Con dos tarjetas y sin nombrar cuál, pregunta cuál.",
      ],
      en: [
        "If you tell your Advisor “I'll pay the card tomorrow” or “schedule the Visa payment every month”, the draft is no longer a spend: it's a payment against that card.",
        "It is posted as a transfer with its date, and the card's balance counts it from that date. With two cards and none named, it asks which.",
      ],
    },
  },
  {
    version: "1.3.487",
    date: "2026-11-26",
    level: "menor",
    title: { es: "Las comparaciones, a igual tramo", en: "Comparisons, over the same stretch" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "Cuando preguntas si gastaste más este mes o el pasado, tu Asesor compara a igual tramo: del día 1 a hoy contra los mismos días del mes pasado. El mes pasado completo va en la nota.",
        "Si el mes pasado fue más corto, el corte se nombra; si no hay mes pasado (es el primer mes de tu libro, o el pasado quedó sin anotar), se dice así, nunca se compara contra cero.",
      ],
      en: [
        "When you ask whether you spent more this month or last, your Advisor compares over the same stretch: the 1st to today against the same days of last month. Last month in full goes in the note.",
        "If last month was shorter, the cut is named; if there is no last month (it's your book's first month, or last month has nothing recorded), it says so — it never compares against zero.",
      ],
    },
  },
  {
    version: "1.3.486",
    date: "2026-11-26",
    level: "menor",
    title: { es: "El abono guarda los dos montos", en: "The card payment keeps both amounts" },
    topic: "asesor-relato",
    points: {
      es: [
        "Si le cuentas al Asesor un abono en otra moneda — «pagué 7,000 córdobas de la tarjeta desde el banco» — la tarjetita guarda los dos extremos: lo que salió de tu cuenta en su moneda y lo que llega a la tarjeta en la suya.",
        "Si solo cuentas el monto de fuera, el de la tarjeta se estima con la tasa de tu libro y la tarjetita lo dice: corrígelo en la confirmación si tu banco aplicó otra, y quedan asentados los dos montos verdaderos.",
        "Nunca nace una línea de «diferencia cambiaria»: la tasa de la operación es la que sale de los dos montos.",
      ],
      en: [
        "If you tell the Advisor a card payment in another currency — “I paid 7,000 córdobas to my card from the bank” — the little card keeps both ends: what left your account in its currency and what reaches the card in its own.",
        "If you only tell the outside amount, the card's amount is estimated at your book's rate and the little card says so: correct it at the confirmation if your bank applied a different one, and both true amounts are what get posted.",
        "No “exchange difference” line is ever born: the operation's rate is the one the two amounts give.",
      ],
    },
  },
  {
    version: "1.3.485",
    date: "2026-11-26",
    level: "menor",
    title: { es: "Los nombres que no están, se dicen", en: "Names that aren't there get said" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "Si preguntas «¿cuánto le debo a Kenia?» y no tienes a ninguna Kenia en tu libro, el Asesor te lo dice con su nombre, en vez de quedarse callado.",
        "Y si preguntas por un nombre de tu estructura que no tiene ni un solo movimiento en todo tu libro, como Mascotas, lo declara así: ya no recibes un «$0.00» que suena a nombre vivo medido en cero.",
        "El nombre que sí tiene historia conserva su respuesta de siempre: si este mes da cero, el cero es la respuesta, con el nombre bajo el que se midió.",
      ],
      en: [
        "If you ask “How much do I owe Kenia?” and there's no Kenia anywhere in your book, the Advisor now says so, naming her, instead of staying silent.",
        "And if you ask about a name in your structure that has no movement anywhere in your book, like Pets, it says exactly that: you no longer get a “$0.00” that sounds like a living name measured at zero.",
        "A name with history keeps its usual answer: if this month comes to zero, the zero is the answer, with the name it was measured under.",
      ],
    },
  },
  {
    version: "1.3.484",
    date: "2026-11-26",
    level: "menor",
    title: { es: "El pago de vuelta abona el préstamo", en: "The payment back pays down the loan" },
    topic: "asesor-relato",
    points: {
      es: [
        "Si alguien te debe y le cuentas al Asesor «me pagó Alvin 30», ese ingreso ya no queda suelto: abona el préstamo de Alvin, y su tarjetita declara lo que queda pendiente, o que con esto queda saldado.",
        "El espejo también: si tú le debes a alguien y cuentas «le pagué 30 a Alvin», el gasto abona tu deuda con él.",
        "Si el pago se pasa de lo que se debe, o hay dos préstamos vivos con la misma persona, el Asesor pregunta antes de asentar y no toca nada. Y en inglés el pago que entra ya se oye bien: «Alvin paid me 50» es un ingreso que abona, no un gasto.",
      ],
      en: [
        "If someone owes you and you tell the Advisor “Alvin paid me 30”, that income no longer floats loose: it pays toward Alvin's loan, and its little card states what is left, or that this settles it in full.",
        "The mirror too: if you owe someone and you tell it “I paid Alvin 30”, the spend pays toward your debt with him.",
        "If the payment exceeds what is owed, or there are two live loans with the same person, the Advisor asks before posting and touches nothing. And in English the incoming payment is now heard right: “Alvin paid me 50” is income that pays down a loan, not a spend.",
      ],
    },
  },
  {
    version: "1.3.483",
    date: "2026-11-26",
    level: "menor",
    title: { es: "Prestar también se cuenta", en: "Lending is told too" },
    topic: "asesor-relato",
    points: {
      es: [
        "Ahora el Asesor también oye los préstamos cuando se los cuentas: «le presté 50 a Alvin» nace en Me deben, y «Alvin me prestó 50» nace en Debo, cada deuda en su lado.",
        "Prestar no es gastar y que te presten no es un ingreso: el flujo de tu mes no se mueve, solo nace el registro de la deuda.",
        "Sin el monto o sin el nombre, el Asesor pregunta por ese dato antes de asentar; y «pagué el préstamo» sigue siendo lo que era, pagar una deuda que ya existe.",
      ],
      en: [
        "Now the Advisor also hears loans when you tell them: “I lent Alvin 50” is born in Owed to me, and “Alvin lent me 50” is born in I owe, each debt on its own side.",
        "Lending is not spending and being lent to is not income: your month's flow does not move, only the debt record is born.",
        "With no amount or no name, the Advisor asks for that fact before posting; and “I paid the loan” stays what it was, paying a debt that already exists.",
      ],
    },
  },
  {
    version: "1.3.482",
    date: "2026-11-26",
    level: "menor",
    title: { es: "Pagar la tarjeta ya no es un gasto", en: "Paying the card is no longer a spend" },
    topic: "asesor-relato",
    points: {
      es: [
        "Corrección importante: si le contabas al Asesor «pagué 200 de la tarjeta», eso se asentaba como un gasto más, y el mes contaba la compra dos veces. Ya no: ahora nace un abono contra la tarjeta, que liquida su deuda y no suma gasto — el gasto ya contó al comprar.",
        "La tarjeta queda nombrada en su tarjetita, con su palabra «Abono» arriba y la cuenta de origen como detalle cuando la nombras («desde el banco»).",
        "Con dos tarjetas y sin nombrar cuál, el Asesor pregunta cuál antes de asentar; y pagar CON la tarjeta sigue siendo gasto, como debe ser: «compré un pollo con la tarjeta» no cambia.",
      ],
      en: [
        "An important fix: if you told the Advisor “I paid 200 to my credit card”, that posted as one more spend, and the month counted the purchase twice. No longer: now a payment against the card is born, which settles its debt and adds no spend — the spend already counted when you bought.",
        "The card is named on its little card, with its word “Payment” above and the origin account as a detail when you name it (“from my bank”).",
        "With two cards and none named, the Advisor asks which before posting; and paying WITH the card is still a spend, as it should be: “I bought a chicken with the card” doesn't change.",
      ],
    },
  },
  {
    version: "1.3.481",
    date: "2026-11-26",
    level: "menor",
    title: { es: "La puerta inglesa: el Asesor oye el «did»", en: "The English door: the Advisor hears the “did”" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "«How much did I send Mom?» ya responde: la puerta de remesas oye el «send» del «did» además del participio, y «Mom» encuentra a la persona anotada como «Mamá» por el puente de parentesco — responde con su nombre anotado y su cifra.",
        "«How much did I pay in rent?» confirma la renta pagada, con su cifra y su fecha: la búsqueda de lo ya pagado ahora trae los nombres en los dos idiomas, y el ciudadano resuelto manda cuando la palabra no casa.",
        "Y el cero con filtro nombra su ciudadano también en inglés: «no line falls in that period under “Groceries”» — el cero dice bajo qué nombre se midió.",
      ],
      en: [
        "“How much did I send Mom?” now answers: the remittances door hears the “send” of the “did” beside the participle, and “Mom” finds the person recorded as “Mamá” through the kinship bridge — it answers with her recorded name and her figure.",
        "“How much did I pay in rent?” confirms the rent as paid, with its figure and its date: the already-paid search now carries names in both languages, and the resolved citizen rules when the word doesn't match.",
        "And the zero with a filter names its citizen in English too: “no line falls in that period under “Groceries”” — the zero says under what name it was measured.",
      ],
    },
  },
  {
    version: "1.3.480",
    date: "2026-11-26",
    level: "menor",
    title: { es: "Los tres frentes declarados, cerrados", en: "The three declared fronts, closed" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "«¿Cuánto tengo?», a secas, ya tiene respuesta: el total de tu libro, con la queda de hoy como primera bolsa, nombrada. Antes callaba entero en los dos idiomas: nadie lo respondía.",
        "La conversión desnuda también convierte: «100 dólares a córdobas», dicho como orden de mostrador y sin voz de pregunta, usa la tasa de tu Mesa de cambio, con las cercas de siempre.",
        "Y si preguntas «¿cuánto gasté en comida o en efectivo?», la respuesta suma la comida y declara lo otro: tu libro no anota el medio de cada línea, así que esa parte no se puede medir — dicho, no callado.",
      ],
      en: [
        "“How much do I have?”, bare, now has an answer: your book's total, with today's left as its first bag, named. Before, it was wholly silent in both languages: nobody answered it.",
        "The bare conversion converts too: “100 dollars to cordobas”, said as a counter order with no question voice, uses your Exchange desk's rate, with the usual fences.",
        "And if you ask “how much did I spend on food or in cash?”, the answer adds up the food and declares the rest: your book doesn't record each line's payment method, so that side can't be measured — said, not silenced.",
      ],
    },
  },
  {
    version: "1.3.479",
    date: "2026-11-26",
    level: "menor",
    title: { es: "El hilo sin veneno: cambiar de asunto en el seguimiento", en: "The thread, unpoisoned: switching subjects mid-follow-up" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "Si preguntas «¿cuánto gasté en el supermercado?» y luego «¿y en gasolina?», la respuesta ya es la de la gasolina. Antes el seguimiento no sabía cambiar de concepto y repetía la cifra anterior como si fuera la nueva.",
        "Cambiar de asunto sin nombrar período vuelve al período de tu pregunta original, y el eco lo declara. Si nombras un período en el mismo turno («¿y en gasolina el mes pasado?»), ese manda.",
        "Y cuando un ajuste no se puede aplicar, la explicación ya no trae las cifras de la pregunta anterior: explica los ejes que sí se pueden cambiar, sin presentar números viejos como respuesta.",
      ],
      en: [
        "If you ask “how much did I spend at the supermarket?” and then “and on gas?”, the answer is now the gas figure. Before, the follow-up couldn't switch concepts and repeated the previous figure as if it were the new one.",
        "Switching subjects without naming a period returns to your original question's period, and the echo says so. If you name a period in the same turn (“and on gas last month?”), that one rules.",
        "And when an adjustment can't be applied, the explanation no longer carries the previous question's figures: it explains the axes that can change, without presenting old numbers as the answer.",
      ],
    },
  },
  {
    version: "1.3.478",
    date: "2026-11-26",
    level: "menor",
    title: { es: "El stock no es el flujo", en: "The stock is not the flow" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "«¿Cuánto ahorro tengo?» ya responde el total guardado («En ahorros tienes $…»), no el promedio de lo que apartas al mes. El stock y el flujo dejaron de confundirse: cada pregunta recibe su cifra.",
        "El flujo conserva su casa cuando trae su período: «¿cuánto ahorro al mes?», «¿cuánto guardo al mes?» y “how much do I save per month?” responden el promedio, como antes.",
      ],
      en: [
        "“How much savings do I have?” now answers the saved total (“In savings you have $…”), not the average of what you set aside per month. Stock and flow are no longer confused: each question gets its own figure.",
        "The flow keeps its home when it carries its period: “how much do I save per month?” answers the average, as before.",
      ],
    },
  },
  {
    version: "1.3.477",
    date: "2026-11-26",
    level: "menor",
    title: { es: "Las anclas de un día: ayer es ayer", en: "One-day anchors: yesterday is yesterday" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "«¿Cuánto gasté ayer?», «¿cuánto gasté hoy?» y «¿cuánto gasté el viernes pasado?» ya responden ese día, con su fecha nombrada en la respuesta. Antes caían al mes entero sin decirlo.",
        "«El fin de semana» también es el suyo: el sábado y el domingo últimos vividos, con sus fechas. Antes tomaba prestada la semana corriente y respondía otra cosa con el rótulo del fin de semana.",
        "Lo heredan el historial, el conteo, la frecuencia y la comparación: el día nombrado es un rango de un día en el motor de períodos, no un parche de una sola familia.",
      ],
      en: [
        "“How much did I spend yesterday?”, “today?” and “last Friday?” now answer that day, with its date named in the answer. Before, they fell back to the whole month without saying so.",
        "“The weekend” is its own too: the last Saturday and Sunday lived, with their dates. Before, it borrowed the current week and answered something else under the weekend's label.",
        "History, counting, frequency and comparisons all inherit it: the named day is a one-day range in the period engine, not a one-family patch.",
      ],
    },
  },
  {
    version: "1.3.476",
    date: "2026-11-26",
    level: "menor",
    title: { es: "La batería del hilo: la conversación aguanta", en: "The thread battery: the conversation holds" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "El seguimiento ya aguanta la reformulación: «¿y cuánto fue el mes pasado?» da la misma cifra y el mismo veredicto que «¿y el mes pasado?». La voz de pregunta es envoltura, no una pregunta nueva escondida.",
        "La corrección reemplaza: «en realidad quise decir septiembre» cambia el período y el hilo sigue desde ahí, sin caer en el mensaje de reparación. Y la suma añade: «muéstrame septiembre también» responde los dos períodos y declara que el primero no desaparece.",
        "La exclusión se revoca: tras «sin la renta», un «con la renta, mejor» vuelve a contarla y el eco declara el estado del filtro. Y todo seguimiento ahora nombra la pregunta que hereda («Viene de tu pregunta anterior («…»): …»): heredar declarándolo, nunca en silencio.",
      ],
      en: [
        "Follow-ups now survive rewording: “and how much was it last month?” gives the same figure and the same verdict as “and last month?”. The question voice is wrapping, not a hidden new question.",
        "Correction replaces: “actually, I meant September” changes the period and the thread continues from there, without falling into the repair message. And addition adds: “show me September too” answers both periods and declares the first one does not disappear.",
        "Exclusion can be revoked: after “without the rent”, a “with the rent, better” counts it again and the echo declares the filter's state. And every follow-up now names the question it inherits (“From your previous question (“…”): …”): inheriting by declaring it, never in silence.",
      ],
    },
  },
  {
    version: "1.3.475",
    date: "2026-11-26",
    level: "menor",
    title: { es: "El instrumento se endurece: pares e invariancias", en: "The instrument hardens: pairs and invariances" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "Tu historial ya oye el pretérito de recibir: «¿cuánto recibí?», «¿cuánto cobré?», «¿cuánto me pagaron?», «¿cuánto me depositaron?» y «¿cuánto dinero gané?» responden con lo que entró. Antes caían en silencio con el libro lleno.",
        "El umbral tiene dos lados: «gastos de más de $100» suma lo que supera la vara, igual que «de menos de $20» suma lo de abajo; lo que vale exactamente la vara no cae en ningún lado, y las dos mitades con el igual suman tu total exacto.",
        "Dos ciudadanos unidos se suman como unión: «¿cuánto gasté en comida y transporte?» nombra cada parte con su subtotal, y la excepción tiene su álgebra: «sin la comida, salvo el mercado» re-incluye el mercado, y «en salud, salvo la farmacia» excluye la farmacia del filtro. La comparación también lleva la exclusión en los dos meses.",
        "Y en el relato: «le pagué 50 a Juan» ya no asienta un gasto llamado «Le», y «Juan me pagó 50» ya se oye como el ingreso que es.",
      ],
      en: [
        "Your history now hears the preterite of receiving: “how much did I get paid?”, “how much was I deposited?” style forms in Spanish («¿cuánto recibí?», «¿cuánto cobré?», «¿cuánto me pagaron?») answer with what came in. Before, they fell silent with the book full.",
        "The yardstick has two sides: “expenses over $100” adds up what clears the bar, just as “under $20” adds up what's below; what is worth exactly the bar falls on neither side, and the two halves plus the equal sum your exact total.",
        "Two citizens joined add up as a union: “how much did I spend on food and transport?” names each part with its subtotal, and the exception has its algebra: “without food, except the market” re-includes the market, and “on health, except the pharmacy” excludes the pharmacy from the filter. Comparisons also carry the exclusion in both months.",
        "And in the telling: “le pagué 50 a Juan” no longer settles an expense called “Le”, and “Juan me pagó 50” is now heard as the income it is.",
      ],
    },
  },
  {
    version: "1.3.474",
    date: "2026-11-26",
    level: "menor",
    title: { es: "La exclusión ya oye los dos idiomas", en: "Exclusion now hears both languages" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "La exclusión de tus preguntas ya es bilingüe: «sin la renta», «without the rent», «except the food», «excluding the car» y «minus the fees» restan lo mismo. Antes, con el operador en inglés, la palabra siguiente se volvía el blanco y la respuesta te daba justo la cifra de lo excluido: la cuenta salía invertida.",
        "Y la exclusión anunciada ahora sí excluye: si tu línea se llama «Renta» y tu subcategoría se llama «Rent», el nombre en cualquiera de los dos idiomas ata la misma línea, la lleve o no puesta la subcategoría.",
        "Un nombre de persona que también es un mes ya no secuestra el período: «¿cuánto le envié a April en mayo?» responde mayo, porque la preposición marca que April es la persona. Sin preposición, el mes manda como siempre.",
      ],
      en: [
        "Exclusion in your questions is now bilingual: “sin la renta”, “without the rent”, “except the food”, “excluding the car” and “minus the fees” all subtract the same. Before, with the operator in English, the next word became the target and the answer handed you the very figure of what you excluded: the sum came out inverted.",
        "And an announced exclusion now truly excludes: if your line is called “Renta” and your subcategory is called “Rent”, the name in either language binds the same line, whether or not the line carries the subcategory.",
        "A person's name that is also a month no longer hijacks the period: “how much did I send to April in May?” answers May, because the preposition marks April as the person. Without the preposition, the month rules as always.",
      ],
    },
  },
  {
    version: "1.3.473",
    date: "2026-11-26",
    level: "menor",
    title: { es: "La calculadora desnuda y el quién con ventana", en: "The bare calculator and the who with a window" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "La calculadora ahora responde también la operación desnuda: «¿cuánto es 5 por 15?» da «5 por 15 es 75.», como número llano, en dígitos o en palabras y en los dos idiomas. La división y la resta entran igual, y dividir entre cero se dice imposible en llano.",
        "La forma está cercada: la pregunta entera tiene que ser la operación. Una cadena («5 por 15 más 3») no entra y no se finge, y «¿cuánto gasté menos la renta?» sigue siendo tu historia, no una resta.",
        "Y en remesas, el quién con ventana manda: «¿a quién le envié remesas el mes pasado?» responde la lista de ese período, cada destinatario con su suma y su conteo de envíos. Si en esa ventana no enviaste nada, lo dice y nombra tu último envío real.",
      ],
      en: [
        "The calculator now also answers the bare operation: “how much is 5 times 15?” gives “5 times 15 is 75.”, as a plain number, in digits or words and in both languages. Division and subtraction enter the same way, and dividing by zero is said to be impossible, plainly.",
        "The form is fenced: the whole question has to be the operation. A chain (“5 times 15 plus 3”) doesn't enter and isn't faked, and “how much did I spend minus the rent?” stays your history, not a subtraction.",
        "And in remittances, the who with a window rules: “who did I send remittances to last month?” answers with that period's list, each recipient with their sum and send count. If you sent nothing in that window, it says so and names your last real send.",
      ],
    },
  },
  {
    version: "1.3.472",
    date: "2026-11-26",
    level: "grande",
    title: { es: "La frontera, dicha en voz alta", en: "The frontier, said out loud" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "Hay preguntas que tu Asesor no falla: en qué invertir, qué deducir de tus impuestos, si te pueden embargar, cómo subir tu puntaje, si rentar o comprar. Ahora lo dice en voz alta, explica por qué el límite te protege, y te da lo que tu libro sí responde del mismo tema, con su cifra.",
        "Para invertir, por ejemplo, no te da un consejo: te da la materia prima de tu libro, cuánto tienes apartado hoy y cuánto te queda libre este mes, para que decidas tú.",
        "Y las definiciones ya no van en el aire: «¿qué es el APR?» se define en palabras llanas y se ata a tus propias tarjetas, con lo que ese porcentaje te sale al mes sobre tu saldo de hoy. Si tu tarjeta no trae la tasa anotada, lo dice y no inventa ninguna.",
      ],
      en: [
        "Some questions your Advisor won't call: what to invest in, what to deduct from your taxes, whether they can garnish you, how to raise your score, whether to rent or buy. Now it says so out loud, explains why the limit protects you, and gives you what your book does answer on the same topic, with its figure.",
        "For investing, for example, it gives you no advice: it gives you the raw material from your book, how much you have set aside today and how much is left free this month, so the decision stays yours.",
        "And definitions no longer float: “what is APR?” is defined in plain words and tied to your own cards, with what that percent comes to per month on today's balance. If your card carries no rate recorded, it says so and invents none.",
      ],
    },
  },
  {
    version: "1.3.471",
    date: "2026-11-26",
    level: "menor",
    title: { es: "La premisa con «tengo»: tu cifra manda", en: "The premise with “I have”: your figure rules" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "Si partes de lo que tienes («si tengo 300 en PayPal y gasto 100»), el Asesor corre la cuenta con tu cifra, declarada como premisa, y nunca la suma como si fuera un gasto más.",
        "Cuando nombras una cuenta, la nota confronta tu libro: si trae otra cifra en ese lugar, lo dice y te da también el resultado con la cifra del libro; si coinciden, lo dice; si no ata saldo a ese nombre, lo dice también.",
        "La forma ya no exige el «si»: «tengo 200 y gasto 50, ¿cuánto me queda?» se responde igual. Y si la frase trae una entrada además del gasto, la entrada también camina: la premisa es la base y cada movimiento entra con su signo.",
      ],
      en: [
        "If you start from what you have (“if I have 300 in PayPal and spend 100”), the Advisor runs the sum on your figure, stated as a premise, and never adds it in as if it were one more expense.",
        "When you name an account, the note checks your book: if it shows a different figure there, it says so and also gives you the result on the book's figure; if they agree, it says so; if no balance ties to that name, it says that too.",
        "The form no longer needs the “if”: “I have 200 and spend 50, how much is left?” is answered the same way. And if the sentence brings income beside the spending, the income walks too: the premise is the base and each movement enters with its sign.",
      ],
    },
  },
  {
    version: "1.3.470",
    date: "2026-11-26",
    level: "menor",
    title: { es: "La pareja se reparte y la casa tiene su color", en: "The pair shares the row and the house has its color" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "Los botones de confirmar y de «ahora no» ahora se reparten la fila entera de su tarjeta: cada uno con su parte igual, sin hueco muerto a un lado.",
        "La pregunta «¿Qué puede hacer el asesor?» estrena color propio, distinto del amarillo de confirmar, para que no se confundan: cada tema lo dice con su paleta, y lleva la brújula del Asesor al frente.",
        "El botón de crear en tu estructura se queda como estaba: único, ancho y con su aire.",
      ],
      en: [
        "The confirm and \"not now\" buttons now share the whole row of their card: each with its equal part, no dead gap at one side.",
        "The \"What can the advisor do?\" question gets its own color, distinct from the confirm yellow, so they're never confused: each theme voices it with its own palette, and it carries the Advisor's compass up front.",
        "The create-in-your-structure button stays as it was: unique, wide and with its air.",
      ],
    },
  },
  {
    version: "1.3.469",
    date: "2026-11-26",
    level: "menor",
    title: { es: "El hipotético cerrado: la cuenta de la pregunta misma", en: "The closed hypothetical: the question's own sum" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "«Si tengo 200 pesos y los gasto, ¿cuánto me queda?» ya se responde con la aritmética de la pregunta: te quedan C$0.00, en la moneda de la pregunta y sin tocar tu libro.",
        "El sobregasto se dice en llano: si gastas más de lo que traes, la respuesta dice cuánto más gastarías.",
        "Si el punto de partida vive en una cuenta nombrada, la forma no se cierra: esa pregunta es de tu libro y la juzgan sus ramas.",
      ],
      en: [
        "\"If I have 200 pesos and I spend them, how much is left?\" is now answered with the question's own arithmetic: you'd have C$0.00 left, in the question's currency and without touching your book.",
        "Overspending is said plainly: if you spend more than you bring, the answer says how much more you'd spend.",
        "If the starting point lives in a named account, the form doesn't close: that question belongs to your book and its branches judge it.",
      ],
    },
  },
  {
    version: "1.3.468",
    date: "2026-11-26",
    level: "menor",
    title: { es: "Las preguntas de la casa: el cómo se hace", en: "Questions about the house: how things are done" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "El Asesor ahora responde el cómo se hace dentro de Faro: cómo anotas a mano, cómo importas, cómo das de alta una tarjeta, cómo creas una meta, cómo armas el plan de pagos, cada respuesta con su pantalla y su puerta.",
        "El idioma se cambia en Ajustes y ya no se confunde con la Mesa de cambio: preguntarlo por su nombre lleva a su casa.",
        "Y la casa dice su verdad negativa: marcar un gasto como compartido todavía no se puede, y te dice lo más cercano que hoy sí existe.",
      ],
      en: [
        "The Advisor now answers how things are done inside Faro: how you write by hand, how you import, how you register a card, how you create a goal, how you build the payoff plan, each answer with its screen and its door.",
        "The language is changed in Settings and is no longer confused with the Exchange desk: asking for it by name leads to its home.",
        "And the house states its negative truth: marking an expense as shared can't be done yet, and it tells you the closest thing that exists today.",
      ],
    },
  },
  {
    version: "1.3.467",
    date: "2026-11-26",
    level: "menor",
    title: { es: "El reparto sobre lo anotado, dicho con honestidad", en: "Splits over what's recorded, answered honestly" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "Si preguntas cuánto puso cada uno en un gasto que ya anotaste, el Asesor te dice el total que salió de tu mano, entero, y nombra lo que falta: ninguna línea marca todavía si fue compartida ni entre cuántos.",
        "Nunca parte un total entre personas imaginadas: sin la marca en la línea, cualquier parte sería inventada.",
        "La marca de gasto compartido ya quedó especificada para construirse en la captura; cuando exista, esta misma pregunta responderá con la parte de cada uno.",
      ],
      en: [
        "If you ask how much each person put in for an expense you already recorded, the Advisor tells you the whole total that left your hand and names what's missing: no line yet marks whether it was shared or among how many.",
        "It never splits a total among imagined people: without the mark on the line, any share would be invented.",
        "The shared-expense mark is already specified to be built into capture; when it exists, this same question will answer with each person's share.",
      ],
    },
  },
  {
    version: "1.3.466",
    date: "2026-11-26",
    level: "menor",
    title: { es: "La vigilancia aprende tres avisos más", en: "The watch learns three more flags" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "Cuando preguntas qué cambió en tu libro, el Asesor ahora también avisa de un cobro repetido: la misma serie cobrando el mismo monto dos veces en el mes, dicho sin acusar, porque repetido no es automáticamente un error.",
        "Avisa del primer cobro de un compromiso nuevo: la primera vez que una suscripción o un cargo fijo aparece en tu libro.",
        "Y avisa del descubierto: cuando lo que vence en los próximos 14 días supera lo que hoy te queda del mes, nombra cuánto falta.",
      ],
      en: [
        "When you ask what changed in your book, the Advisor now also flags a repeated charge: the same series charging the same amount twice in the month, said without accusing, because repeated isn't automatically an error.",
        "It flags the first charge of a new commitment: the first time a subscription or a fixed charge appears in your book.",
        "And it flags an uncovered due: when what comes due in the next 14 days exceeds what's left of your month today, it names how much is short.",
      ],
    },
  },
  {
    version: "1.3.465",
    date: "2026-11-26",
    level: "menor",
    title: { es: "Los botones de la confirmación, con su forma", en: "The confirmation buttons, in their shape" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "Cuando el Asesor te ofrece crear algo en tu estructura, ese botón ya es un botón único, a lo ancho de la tarjeta y con aire sobre la pregunta, no un chip más.",
        "«Asentarlo así» y las demás confirmaciones ahora son botones llenos con el color de tu tema, y «Ahora no» un botón tranquilo a su lado.",
        "La forma sigue a tu tema: en Cyberpunk los botones se cuadran, como sus ventanas.",
      ],
      en: [
        "When the Advisor offers to create something in your structure, that button is now a unique button, across the card and with air above the question, not one more chip.",
        "“Post it like this” and the other confirmations are now filled buttons in your theme's color, with “Not now” as a quiet button beside them.",
        "The shape follows your theme: in Cyberpunk the buttons square up, like its windows.",
      ],
    },
  },
  {
    version: "1.3.464",
    date: "2026-11-26",
    level: "grande",
    title: { es: "Tu tasa de ahorro, contra la referencia", en: "Your savings rate, against the reference" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "Pregunta «¿cuál es mi tasa de ahorro?» y el Asesor la mide de tu libro: lo apartado entre lo que entró, con su derivación a la vista.",
        "La tasa se juzga contra dos referencias, en orden: primero tu propio promedio medido, y después la guía — la tuya si fijaste una en tu libro; si no, la regla publicada 50·30·20, nombrada como referencia y nunca como sentencia.",
        "También responde «¿qué porcentaje de mi ingreso ahorro?» y «¿estoy ahorrando lo suficiente?», y dice la tendencia contra el mes anterior cuando existe.",
        "Sin ingreso anotado no inventa porcentajes: dice que no hay tasa que medir.",
      ],
      en: [
        "Ask “What is my savings rate?” and the Advisor measures it from your book: what you set aside divided by what came in, with the working shown.",
        "The rate is judged against two references, in order: first your own measured average, then the guide — yours if you set one in your book; if not, the published 50·30·20 rule, named as a reference and never as a sentence.",
        "It also answers “What percentage of my income do I save?” and “Am I saving enough?”, and tells the trend against the month before when there is one.",
        "With no income recorded it invents no percentages: it says there's no rate to measure.",
      ],
    },
  },
  {
    version: "1.3.463",
    date: "2026-11-26",
    level: "menor",
    title: { es: "Sin repetir: la palabra corona la tarjeta", en: "No repeats: the word crowns the card" },
    topic: "asesor-relato",
    points: {
      es: [
        "La confirmación ya no repite lo mismo dos veces: el eco dice «Esto es lo que entendí» y su pregunta, y cada tarjetita lleva arribita su palabra — Gasto, Ingreso o Mover — con su fecha y su cuenta adentro cuando hacen falta.",
      ],
      en: [
        "Confirmation no longer says the same thing twice: the echo gives “Here's what I understood” and its question, and each little card wears its word on top — Expense, Income or Move — with its date and account inside when they're needed.",
      ],
    },
  },
  {
    version: "1.3.462",
    date: "2026-11-26",
    level: "menor",
    title: { es: "El eco, con su aire", en: "The echo, with room to breathe" },
    topic: "asesor-relato",
    points: {
      es: [
        "El eco de confirmación respira mejor: una línea de por medio tras «Esto es lo que entendí:» y otra antes de la pregunta, y el monto se separa con un guion corto — «Gasto: Chocolate - $6» — en vez del segundo dos puntos.",
      ],
      en: [
        "The confirmation echo breathes better: a blank line after “Here's what I understood:” and another before the question, and the amount is set off with a short dash — “Expense: Chocolate - $6” — instead of the second colon.",
      ],
    },
  },
  {
    version: "1.3.461",
    date: "2026-11-25",
    level: "grande",
    title: { es: "Pregunta por un cargo suelto", en: "Ask about a single charge" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "El Asesor ya responde por UN cargo: «¿cuál fue el cargo de Amazon?», «¿de qué es el cargo de $49.99?» — te lo identifica con lo que tu libro sabe de él: nombre, categoría, monto y fecha.",
        "Si no reconoces un cargo, dilo tal cual: «tengo un cargo de $12.34 que no reconozco». Te muestra lo anotado y te dice el límite con claridad: la disputa va con el banco que lo cobró; el libro guarda lo que se anotó, no juzga si un cargo es legítimo.",
        "También oye «¿me cobraron dos veces el internet?» y «¿de qué cuenta salió este cargo?»: si hay dos cobros iguales te los compara con sus fechas, y la cuenta o tarjeta de origen solo se nombra si la línea la trae anotada — si no, se dice que el libro no lo guarda.",
      ],
      en: [
        "The Advisor now answers about a SINGLE charge: “what was the Amazon charge?”, “what is the $49.99 charge?” — it identifies it with what your book knows about it: name, category, amount and date.",
        "If you don't recognize a charge, say it just like that: “I don't recognize a $12.34 charge”. It shows you what's recorded and states the limit plainly: the dispute goes to the bank that charged it; the book keeps what was recorded, it doesn't judge whether a charge is legitimate.",
        "It also hears “was I charged twice for the internet?” and “which account did this charge come from?”: if there are two matching charges it compares them with their dates, and the source account or card is named only if the line carries it — otherwise it says the book doesn't keep it.",
      ],
    },
  },
  {
    version: "1.3.460",
    date: "2026-11-25",
    level: "grande",
    title: { es: "Las órdenes también se oyen", en: "Orders are heard too" },
    topic: "asesor-relato",
    points: {
      es: [
        "Ya puedes ordenar en vez de contar: «mueve 200 pesos de meta a emergencia» e «ingresa 500 pesos a mi cuenta» se oyen como lo que son y llegan como borrador, con tu confirmación antes de asentarse — oír la orden la propone, no la ejecuta.",
        "La moneda que nombras manda sobre la frase entera: en «compré un pollo por 20 pesos y una licuadora por 300», el 300 también es en pesos, no en la moneda del libro.",
        "El cierre «añádelos a mi cuenta» ya no se vuelve una cosa más que asentar: es el marco de tu relato, no un gasto. Y si a una orden le falta el origen o el destino, la pregunta nombra esa casilla — «¿de dónde salió?», «¿a dónde fue?» — en vez de callar.",
      ],
      en: [
        "You can now give orders instead of telling stories: “move 200 pesos from savings goal to emergency” and “deposit 500 pesos into my account” are heard for what they are and arrive as a draft, with your confirmation before anything posts — hearing the order proposes it, it does not execute it.",
        "The currency you name rules the whole sentence: in “I bought a chicken for 20 pesos and a blender for 300”, the 300 is in pesos too, not in the book's currency.",
        "The closing “add them to my account” no longer becomes one more thing to post: it is the frame of your story, not an expense. And if an order is missing its origin or its destination, the question names that slot — “where from?”, “where to?” — instead of going silent.",
      ],
    },
  },
  {
    version: "1.3.459",
    date: "2026-11-25",
    level: "grande",
    title: { es: "El relato, con su tiempo", en: "Your story, with its time" },
    topic: "asesor-relato",
    points: {
      es: [
        "La confirmación de tu relato ahora se lee como las tarjetas: cada cosa en su propia línea y el monto separado con dos puntos — «Gasto: Comida: $200.00» — sin textos corridos cosidos con guiones.",
        "Cada parte de tu relato trae su propia fecha: «el mes pasado», «antier», «hace 2 días», «la semana pasada» — y el número del tiempo nunca se asienta como dinero: el 2 de «hace 2 días» ya no nace como un gasto de $2. Lo mismo en inglés: «2 days ago», «last week».",
        "Lo que cuentas en futuro no se asienta como si ya hubiera pasado: «mañana pago 60 de internet» se programa una sola vez, con su fecha, y «añadí 300 a mi banco» se oye como lo que es: dinero que entra.",
      ],
      en: [
        "Your story's confirmation now reads like the cards: each thing on its own line and the amount set off with a colon — “Expense: Food: $200.00” — no more run-on text stitched with dashes.",
        "Each part of your story carries its own date: “last month”, “day before yesterday”, “2 days ago”, “last week” — and the time's number is never posted as money: the 2 in “2 days ago” no longer becomes a $2 expense. The same in Spanish: “hace 2 días”, “la semana pasada”.",
        "What you tell in the future is not posted as if it had already happened: “tomorrow I'll pay 60 for internet” is scheduled once, with its date, and “I added 300 to my bank” is heard for what it is: money coming in.",
      ],
    },
  },
  {
    version: "1.3.458",
    date: "2026-11-25",
    level: "menor",
    title: { es: "La voz del «hay»", en: "The “is there” voice" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "Preguntar «¿cuánto billete hay?» ya tiene respuesta: es el mismo total de tu dinero — la queda de hoy, tus ahorros y lo que te deben — con cada bolsa nombrada y su cifra. Antes esa forma callaba aunque el libro tuviera dinero.",
        "Su par en inglés también entra: «how much money is there?» y «how much cash is there?» preguntan por el mismo total.",
      ],
      en: [
        "Asking “how much cash is there?” now gets its answer: the same total of your money — what's left today, your savings and what's owed to you — with each bag named and its figure. Before, that form stayed silent even with money in the book.",
        "Its Spanish twin came in too: “¿cuánto billete hay?” asks for the same total.",
      ],
    },
  },
  {
    version: "1.3.457",
    date: "2026-11-25",
    level: "grande",
    title: { es: "El Asesor oye tus erratas", en: "The Advisor hears your typos" },
    topic: "asesor-relato",
    points: {
      es: [
        "Cuando le cuentas al Asesor lo que ya hiciste — un gasto, un ingreso, un movimiento — una letra caída o cambiada en el verbo ya no tumba el relato: «paué la luz 45» se entiende y se asienta como la luz.",
        "Lo mismo al programar, al dar una orden y al crear algo nuevo: «apga los avisos» apaga los avisos, y las respuestas del diálogo de creación se oyen aunque vengan con errata.",
        "Un «por favor» al final ya no se vuelve una cosa más que asentar, y si olvidas las comas de una lista, cada monto se queda con su cosa: «luz 45 agua 30 internet 50» asienta las tres, cada una con lo suyo.",
        "Los nombres de tu libro nunca se «corrigen»: la palabra del idioma manda primero y tus cuentas y categorías se leen tal como las llamas.",
      ],
      en: [
        "When you tell the Advisor what you already did — an expense, an income, a move — a dropped or swapped letter in the verb no longer kills the story: “paué la luz 45” is understood and posts as the power bill.",
        "The same when scheduling, giving an order and creating something new: “apga los avisos” turns the alerts off, and the creation dialogue hears your answers even with a typo in them.",
        "A “please” at the end no longer becomes one more thing to post, and if you skip the commas in a list, each amount keeps its own thing: “luz 45 agua 30 internet 50” posts all three, each with its own.",
        "Your book's names are never “corrected”: the language's word rules first, and your accounts and categories are read exactly as you call them.",
      ],
    },
  },
  {
    version: "1.3.456",
    date: "2026-11-25",
    level: "grande",
    title: { es: "La caja obedece", en: "The box obeys" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "Tu pregunta ahora trae un lapicito en su esquina: tócalo y lo que preguntaste vuelve a la caja tal como lo escribiste, para corregirlo sin reescribirlo. La respuesta se queda en pantalla hasta que envíes la nueva versión.",
        "Lo que le cuentas al Asesor para asentar, programar u ordenar ya no desaparece: tu texto queda arriba, en su tarjeta, igual que cuando preguntas, mientras decides si se hace.",
        "El resumen de lo que el Asesor entendió de tu relato ahora se lee en sus renglones, uno por cosa, en el mismo orden en que abajo ves cada borrador con su monto.",
        "Cuando una respuesta te propone acciones abajo — enviarlo como remesa, convertirlo, dejarlo en la bandeja — los botones ahora sí están: antes la respuesta los prometía y la caja no los mostraba.",
      ],
      en: [
        "Your question now carries a little pencil in its corner: tap it and what you asked returns to the box exactly as you wrote it, so you can fix it without retyping. The answer stays on screen until you send the new version.",
        "What you tell the Advisor to post, schedule or carry out no longer disappears: your words stay on top, in their card, just as when you ask, while you decide whether it happens.",
        "The summary of what the Advisor understood from your story now reads in its own lines, one per thing, in the same order as the drafts you see below with their amounts.",
        "When an answer proposes actions below — send it as a remittance, convert it, leave it in the tray — the buttons are now actually there: before, the answer promised them and the box never showed them.",
      ],
    },
  },
  {
    version: "1.3.455",
    date: "2026-11-25",
    level: "grande",
    title: { es: "Escribir ya no se pega", en: "Typing no longer sticks" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "Escribir ya no se pega: cuando empiezas a escribir en cualquier campo, la app pausa las animaciones de la decoración que estén corriendo, y vuelven en cuanto terminas. El tema se ve exactamente igual; solo deja de moverse mientras tecleas.",
        "La causa era una pelea: cada tecla competía contra el repintado continuo de la decoración del tema, y en los temas con mucho movimiento el texto se quedaba atrás, tramo a tramo, hasta que la app podía llegar a cerrarse.",
        "Vale en todas partes donde escribes: la pregunta del Asesor, los campos de Anotar, los ajustes. La regla es de toda la app y de todo tema: escribir manda sobre decorar.",
        "Nada de lo que escribes cambia con la pausa: es solo la decoración la que se calla, y lo que el campo muestra y hace mientras escribes queda intacto.",
      ],
      en: [
        "Typing no longer sticks: when you start writing in any field, the app pauses the decorative animations that are running, and they come back as soon as you finish. The theme looks exactly the same; it just stops moving while you type.",
        "The cause was a fight: every keystroke competed against the theme decoration's constant repainting, and in the busiest themes the text fell behind, stretch by stretch, until the app could even be closed by the system.",
        "It holds everywhere you write: the Advisor's question, the fields in Add, the settings. The rule belongs to the whole app and every theme: writing outranks decorating.",
        "Nothing you write changes with the pause: only the decoration goes quiet, and what the field shows and does while you write stays untouched.",
      ],
    },
  },
  {
    version: "1.3.454",
    date: "2026-11-25",
    level: "grande",
    title: { es: "Tu ortografía ya no mata la pregunta", en: "Your spelling no longer kills the question" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "Escribe como escribes: «¿cuánto ahoro tengo?», «¿cuánto me quda este mes?» o «¿estoy palado?» se entienden igual — el Asesor repara la letra caída o cambiada en la palabra que abre la puerta, en español y en inglés, antes de juzgar tu pregunta.",
        "La reparación es cuidadosa: si una palabra podría ser dos, no se toca; los nombres de tu libro (tus cuentas, tus bolsillos, tus personas) están protegidos y jamás se “corrigen”; y las palabras que ya son palabras de verdad nunca se tratan como erratas.",
        "La forma tampoco mata: «dime cuánto gasto», «quiero saber cuánto me queda» o la misma pregunta sin signos y sin «por favor» llegan a la misma respuesta — la envoltura de la pregunta no es la pregunta.",
        "Y el dinero se oye con su nombre de todos los días: «¿tengo billete?» te responde que sí o que no, con tu cifra total delante.",
      ],
      en: [
        "Write the way you write: “how much do I have lfet this month?”, “Am I brke?” — the Advisor repairs the dropped or swapped letter in the word that opens the door, in English and Spanish, before judging your question.",
        "The repair is careful: if a word could be two words, it's left untouched; your book's names (your accounts, pockets and people) are protected and never “corrected”; and words that are already real words are never treated as typos.",
        "The wrapping doesn't kill it either: “tell me how much I spend”, the same question with no question marks and no “please” — all reach the same answer. The wrapping of the question is not the question.",
        "And money is heard by its everyday name: “do I have any cash?” gets a yes or a no, with your total figure in front.",
      ],
    },
  },
  {
    version: "1.3.453",
    date: "2026-11-25",
    level: "grande",
    title: { es: "El área de ahorros, mapeada entera", en: "The savings area, fully mapped" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "La clase que nombras manda su cifra: «¿cuánto tengo en mi fondo de emergencia?», «¿cuánto me falta para mi meta?» y «¿cuánto hay en mi retiro?» se responden con la cifra de esa clase — el total llega de escolta, nunca en su lugar.",
        "Sacar y meter con nombre: «¿puedo sacar $100 de PayPal?», «si aparto $100 más a mi emergencia, ¿cuánto tendría?» — el movimiento se mide contra la cifra del blanco que nombras, no contra todo tu guardado.",
        "Las comparaciones del ahorro se responden: «¿tengo más en el Banco o en PayPal?» trae las dos cifras y su diferencia, y «¿en qué cuenta tengo más dinero?» compite solo entre cuentas.",
        "Familia nueva: el seguro de vida. Cuánto pagas de prima, cuándo se cobra, de qué cuenta sale, quién es el beneficiario y desde cuándo lo tienes salen de tu pieza — y la ley queda dicha: la póliza no es un ahorro, no guarda saldo y no suma en ningún total.",
      ],
      en: [
        "The class you name rules its figure: “how much do I have in my emergency fund?”, “how much am I missing for my goal?” and “how much is in my retirement?” are answered with that class's figure — the total comes along as escort, never in its place.",
        "Taking out and putting in by name: “can I take $100 from PayPal?”, “if I set $100 more aside into my emergency fund, how much would I have?” — the move is measured against the figure of the target you name, not against all your savings.",
        "Savings comparisons are answered: “do I have more in the Bank or in PayPal?” brings both figures and their difference, and “which account holds the most money?” competes only among accounts.",
        "A new family: life insurance. How much premium you pay, when it's charged, which account it comes from, who the beneficiary is and since when you've had it come from your piece — and the law is stated: the policy is not savings, holds no balance and adds into no total.",
      ],
    },
  },
  {
    version: "1.3.452",
    date: "2026-11-25",
    level: "grande",
    title: { es: "Cada monto obedece a su verbo", en: "Every amount obeys its verb" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "El Asesor ya oye el porcentaje en palabras: «el quince por ciento de mil quinientos» y «ten percent of three hundred» tienen su respuesta, en dígitos o en letras.",
        "Cada monto obedece a su verbo: si ingresas 200 y gastas 100, ya no sale un gasto de 300 — la diferencia se dice firmada, a tu favor o en tu contra, y apartar a ahorros sigue siendo tuyo.",
        "Familia nueva: la proyección de ahorro. «Si aparto $100 cada semana, ¿cuánto tendría a fin de año?» se responde con tu guardado de hoy más los aportes completos que caben, con el supuesto dicho y su camino dibujado. Sin cadencia, el Asesor pregunta cada cuánto en vez de adivinar.",
        "Las preguntas de dos hechos se responden enteras: la última paga y la próxima (fechada de tu libro, nunca inventada), los dos extremos con su diferencia, y el juicio de las dos cosas — lo apartado y el gasto, medidos por separado.",
      ],
      en: [
        "The Advisor now hears percentages in words: “fifteen percent of fifteen hundred” and “el quince por ciento de mil quinientos” get their answer, in digits or in letters.",
        "Every amount obeys its verb: if you take in 200 and spend 100, it no longer comes out as 300 spent — the difference is stated signed, in your favor or against you, and setting money aside into savings keeps it yours.",
        "A new family: the savings projection. “If I save $100 each week, how much would I have by the end of the year?” is answered with today's savings plus the full set-asides that fit, the assumption stated and its path drawn. With no pace given, the Advisor asks how often instead of guessing.",
        "Two-fact questions are answered whole: the last pay and the next one (dated from your book, never invented), both extremes with their difference, and the judgment of the two things — what's set aside and what's spent, measured separately.",
      ],
    },
  },
  {
    version: "1.3.451",
    date: "2026-11-25",
    level: "menor",
    title: { es: "Seguir preguntando, con mejor memoria", en: "Asking on, with a better memory" },
    points: {
      es: [
        "Puedes excluir dos cosas en una misma pregunta de historia: «sin el carro y sin la renta» resta las dos y nombra cada una con su cifra. En inglés, el «without» de la pregunta fresca también se oye.",
        "Las comparaciones con el año pasado llegan a su puerta: «¿y el año pasado?» sirve solo ese lado, con su cifra verdadera, y el porqué que sigue cita la exclusión que sigue viva, no la que ya cambiaste.",
        "El tiempo también se oye en palabras: «hace un mes», «hace una semana» y «a month ago» sirven su período. Y si lo que excluiste ya no está en tu libro, el seguimiento calla esa parte en vez de arrastrar una cifra fantasma.",
      ],
      en: [
        "You can leave two things out of one history question: “without the car and without the rent” takes both out and names each one with its figure. A fresh question's “without” is heard in English too.",
        "Comparisons with last year reach their door: “and last year?” serves only that side, with its true figure, and the why that follows quotes the exclusion that's still alive, not the one you already changed.",
        "Time is heard in words too: “a month ago”, “a week ago” and “hace un mes” serve their period. And if what you left out is no longer in your book, the follow-up goes quiet on that part instead of dragging a phantom figure along.",
      ],
    },
  },
  {
    version: "1.3.450",
    date: "2026-11-24",
    level: "grande",
    title: { es: "Las figuras se dibujan", en: "The figures are drawn" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "Cuando la cifra de una respuesta es una forma, la respuesta ahora la DIBUJA bajo sus piezas: el camino de tu saldo día a día, con su día más bajo marcado, cuando preguntas si llegas a fin de mes.",
        "La escala de tu colchón y de tu meta, con su piso y su mediana como muescas. El mapa de tus meses de ingreso y de gasto, con el mejor mes encendido y las líneas de tu piso y tu mediana.",
        "Dos caminos lado a lado — avalancha contra bola de nieve, tu ritmo contra el pago que ensayas —, el árbol de un porqué con el signo de cada pieza, y las barras que suman tu queda: una barra partida cuando las piezas suman el total.",
        "Todo se dibuja con los números reales de tu libro y los colores de tu tema, y la brecha sigue nombrada en palabras junto a la figura. Donde una cifra no se puede medir con exactitud, la respuesta no trae figura: el texto manda.",
      ],
      en: [
        "When an answer's number is a shape, the answer now DRAWS it under its pieces: the path of your balance day by day, with its lowest day marked, when you ask whether you'll make it to month's end.",
        "The scale of your cushion and of your goal, with its floor and median as notches. The map of your income and spending months, with the best month lit and the lines of your floor and your median.",
        "Two paths side by side — avalanche against snowball, your pace against the payment you're trying on —, the tree of a why with the sign of each piece, and the bars that add up to what's left: one split bar when the pieces sum the total.",
        "Everything is drawn with your book's real numbers and your theme's colors, and the gap stays named in words beside the figure. Where a number cannot be measured exactly, the answer carries no figure: the text rules.",
      ],
    },
  },
  {
    version: "1.3.449",
    date: "2026-11-24",
    level: "menor",
    title: { es: "Las figuras, declaradas", en: "The figures, declared" },
    points: {
      es: [
        "El banco del Asesor ya declara la figura de cada respuesta cuya cifra es una forma: el camino de tu saldo día a día, la escala de tu colchón, el mapa de tus meses, dos caminos lado a lado, el árbol de un porqué y las barras que suman tu queda.",
        "Cada figura se declara con los números reales de tu libro — las piezas de una figura de barras suman su total, centavo a centavo — y donde una cifra no se puede medir con exactitud, la respuesta no trae figura: el texto honesto manda.",
        "Todavía no se dibujan: el dibujo, con los colores de tu tema, llega en la próxima versión. Esta deja las figuras declaradas y cercadas, una por una, dentro del motor.",
      ],
      en: [
        "The Advisor's bank now declares the figure of every answer whose number is a shape: the path of your balance day by day, the scale of your cushion, the map of your months, two paths side by side, the tree of a why, and the bars that add up to what's left.",
        "Each figure is declared with your book's real numbers — the pieces of a bars figure sum their total, cent by cent — and where a number cannot be measured exactly, the answer carries no figure: honest text rules.",
        "They aren't drawn yet: the drawing, in your theme's colors, arrives in the next version. This one leaves the figures declared and fenced, one by one, inside the engine.",
      ],
    },
  },
  {
    version: "1.3.448",
    date: "2026-11-24",
    level: "grande",
    title: { es: "Crear preguntando", en: "Creating by asking" },
    topic: "asesor-relato",
    points: {
      es: [
        "Si cuentas algo que tu estructura no conoce — «pagué 80 de jardinería» — el Asesor ya no lo deja sin ubicar: la tarjeta del relato trae el botón para crear ese lugar, con tu nombre tal como lo escribiste.",
        "Crear es preguntar: primero, si ya tienes algo con el mismo nombre o casi, te pregunta si es esa misma o una nueva — ningún duplicado entra sin que lo decidas sabiéndolo.",
        "Después pregunta solo lo que el relato no sabe: si es de gasto, de ingreso o de ahorro, y si va como categoría nueva o bajo una que ya tienes. Lo que tu verbo ya dijo — «pagué» es gasto — no se pregunta.",
        "La creación nace como borrador con su eco, como todo en la caja, y tu movimiento queda ubicado en la pieza nueva. También puedes pedirlo directo: «crea una categoría jardinería». Todo queda explicado en el Manual, en «Contarle al Asesor».",
      ],
      en: [
        "If you tell something your structure doesn't know — “I paid 80 for gardening” — the Advisor no longer leaves it unplaced: the story card brings the button to create that place, with your name spelled the way you wrote it.",
        "Creating is asking: first, if you already have something with the same name or nearly, it asks whether it's that same one or a new one — no duplicate comes in without your deciding it knowingly.",
        "Then it asks only what the story doesn't already say: whether it's for spending, income or saving, and whether it goes as a new category or under one you already have. What your verb already said — “I paid” is spending — is not asked.",
        "The creation is born as a draft with its echo, like everything in the box, and your movement ends up placed in the new piece. You can also ask directly: “create a category gardening”. It's all explained in the Manual, under “Telling the Advisor”.",
      ],
    },
  },
  {
    version: "1.3.447",
    date: "2026-11-24",
    level: "grande",
    title: { es: "El Asesor también obedece", en: "The Advisor takes orders too" },
    topic: "asesor-relato",
    points: {
      es: [
        "Ahora el Asesor también obedece órdenes sobre lo que ya tienes anotado: «archiva la luz» aparta esa línea al Archivo, nombrada con su monto y su fecha para que confirmes esa y no otra.",
        "Corregir es contar el arreglo: «corrige la luz, no fueron 45, fueron 50» cambia el monto, y «mueve la luz al día 15» cambia su fecha — siempre con su eco y tu sí antes de tocar el libro.",
        "Preguntar «¿dónde está el dato de la luz?» no toca nada: te dice dónde vive — en el historial, en la Bandeja o en tu estructura.",
        "Y cambia seis ajustes si se los nombras: la moneda de vista, el idioma, el modo, la tasa, las notificaciones y los avisos de pagos — cada uno con su antes y su después. Todo queda explicado en el Manual, en «Contarle al Asesor».",
      ],
      en: [
        "Now the Advisor also takes orders about what you already have posted: “archive the power bill” sets that line aside into the Archive, named with its amount and its date so you confirm that one and not another.",
        "Correcting is telling the fix: “correct the power bill, it wasn't 45, it was 50” changes the amount, and “move the power bill to day 15” changes its date — always with its echo and your yes before the book is touched.",
        "Asking “where is the power bill entry?” touches nothing: it tells you where it lives — in the history, in the Tray or in your structure.",
        "And it changes six settings if you name them: the display currency, the language, the mode, the rate, the notifications and the payment alerts — each with its before and after. It's all explained in the Manual, under “Telling the Advisor”.",
      ],
    },
  },
  {
    version: "1.3.446",
    date: "2026-11-24",
    level: "grande",
    title: { es: "Programar contándolo", en: "Scheduling by telling" },
    topic: "asesor-relato",
    points: {
      es: [
        "La misma caja del Asesor ahora también mira adelante: dile «programa la luz 45 cada mes el día 1» y nace el borrador de dejarlo programado — su monto, su cadencia y su primera fecha — cada uno con su tarjetita, como el relato.",
        "Nada se programa sin tu sí: la tarjeta te repite lo oído y pregunta «¿Lo dejo programado así?». Con «Dejarlo programado» queda escrito como una línea fija de su mes; con «Ahora no», nada se toca. Lo que ya estaba programado no se programa dos veces: su tarjetita lo dice.",
        "Sin monto no inventa ninguno: «recuérdame pagar la luz cada mes» queda como solo recordatorio — Faro recuerda y el monto se confirma cuando llega, como pasa con la luz de verdad.",
        "Y si falta el cuándo — ni cadencia ni fecha — pregunta antes de programar: sin eso no sabe cómo dejarlo programado.",
      ],
      en: [
        "The Advisor's same box now also looks ahead: say “schedule the power bill 45 every month on day 1” and the draft to schedule it is born — its amount, its cadence and its first date — each with its own little card, like the story.",
        "Nothing is scheduled without your yes: the card repeats what it heard and asks “Shall I schedule it like this?”. With “Schedule it” it is written as a fixed line of its month; with “Not now”, nothing is touched. What was already scheduled is never scheduled twice: its little card says so.",
        "With no amount it invents none: “remind me to pay the power bill every month” stays as a reminder only — Faro remembers, and the amount is confirmed when it arrives, the way the real power bill works.",
        "And if the when is missing — no cadence and no date — it asks before scheduling: without that it doesn't know how to schedule it.",
      ],
    },
  },
  {
    version: "1.3.445",
    date: "2026-11-24",
    level: "grande",
    title: { es: "El relato que se asienta", en: "The story that posts itself" },
    topic: "asesor-relato",
    points: {
      es: [
        "Ahora le puedes CONTAR al Asesor lo que ya hiciste en tu banco, de un tirón: «moví 200 del banco al colchón, pagué la luz 45 y me entró el salario 1200». Lo oye como un relato y te lo devuelve en borradores, cada uno con su tarjetita y ubicado en tu libro cuando tu libro ya lo conoce.",
        "Nada se asienta sin tu sí: la tarjeta te repite lo oído en palabras llanas y pregunta «¿Lo asiento así?». Con tu toque queda escrito en tu libro; con «Ahora no», nada se toca. Y lo que ya estaba asentado ese día no se asienta dos veces: su tarjetita lo dice.",
        "Si falta un dato — el monto, el concepto, el destino de un traslado — pregunta por ese dato y no adivina. Asentar en la cuenta equivocada es el error que esta capacidad no comete.",
        "También entiende tu forma de hablar: «me comí un pollo con tajadas, quedé palmado, vale 150» asienta el gasto de comida por 150, y lo de «palmado» se escucha como forma de hablar, no como un dato. Y si le preguntas «¿estoy palmado?» o «¿tengo un dineral?», responde el juicio contra tu libro: lo que te queda contra los pagos que aún vienen.",
      ],
      en: [
        "Now you can TELL the Advisor what you already did at your bank, all at once: “I moved 200 from the bank to my mattress, paid the power bill 45 and my salary 1200 came in”. It hears it as a story and hands it back as drafts, each with its own little card, filed in your book when your book already knows it.",
        "Nothing posts without your yes: the card repeats what it heard in plain words and asks “Shall I post it like this?”. With your tap it is written into your book; with “Not now”, nothing is touched. And what was already posted that day is never posted twice: its little card says so.",
        "If a fact is missing — the amount, the concept, a move's destination — it asks for that fact and does not guess. Posting into the wrong account is the one error this capability does not make.",
        "It also understands your way of speaking: “I ate a chicken with plantains, I'm wiped out, it was 150” posts the 150 food spend, and the “wiped out” is heard as a way of speaking, not as a fact. And if you ask it “am I broke?” or “do I have a fortune?”, it answers the judgment against your book: what you have left against the payments still coming.",
      ],
    },
  },
  {
    version: "1.3.444",
    date: "2026-11-24",
    level: "menor",
    title: { es: "La moneda se oye", en: "The currency is heard" },
    points: {
      es: [
        "El monto que no nombra su moneda se oye en la moneda de tu libro: si tu libro corre en córdobas, «pagué 500 de luz» son C$500, no $500. El signo $ y la palabra «dólares» o «córdobas» mandan cuando los escribes.",
        "La moneda invitada ya convierte: «¿cuánto es 100 dólares en euros?» usa la tasa de tu Mesa de cambio y la nombra, con su fecha. Si tu libro no tiene la tasa de esa moneda, el Asesor lo dice y no inventa ninguna.",
        "Y tras una respuesta puedes seguir con «¿y en córdobas?» o «¿y en euros?»: convierte la cifra que acabas de ver, nombrándola.",
        "También: «Puedo ir a cenar si la cena me cuesta 200 córdobas» ya recibe su juicio — el costo se convierte con la tasa de tu libro y la respuesta lo dice — y «¿puedo gastar cien en zapatos?» ya no pide el monto que escribiste en palabras.",
      ],
      en: [
        "An amount that doesn't name its currency is heard in your book's currency: if your book runs in córdobas, “I paid 500 for electricity” is C$500, not $500. The $ sign and the words “dollars” or “córdobas” rule when you write them.",
        "Your guest currency now converts: “how much is 100 dollars in euros?” uses your Exchange desk's rate and names it, with its date. If your book holds no rate for that currency, the Advisor says so and invents none.",
        "And after an answer you can follow with “and in córdobas?” or “and in euros?”: it converts the figure you just saw, naming it.",
        "Also: “Can I go out to dinner if dinner costs 200 cordobas?” now gets its judgment — the cost is converted at your book's rate and the answer says so — and “can I spend a hundred on shoes?” no longer asks for the amount you wrote in words.",
      ],
    },
  },
  {
    version: "1.3.443",
    date: "2026-11-24",
    level: "menor",
    title: { es: "La suma desnuda y el «cuánto sería»", en: "The bare sum and “how much would it be”" },
    points: {
      es: [
        "Si escribes solo la cuenta — «10 + 25 + 104 + 30», en dígitos o en palabras — el Asesor la suma: no hace falta preguntar nada más.",
        "Y «si envío 30 + 104 + 25 + 60, ¿cuánto sería?» recibe la suma, $219.00, no un juicio de capacidad que nadie pidió. El «cuánto sería» que nombra tu libro («el gasto total si compro…») sigue juzgándose como capacidad, como debe ser.",
      ],
      en: [
        "If you write just the math — “10 + 25 + 104 + 30”, in digits or in words — the Advisor adds it: nothing else needs asking.",
        "And “if I send 30 + 104 + 25 + 60, how much would it be?” gets the sum, $219.00, not a capacity judgment nobody asked for. The “how much would it be” that names your book (“the total spend if I buy…”) is still judged as capacity, as it should be.",
      ],
    },
  },
  {
    version: "1.3.442",
    date: "2026-11-24",
    level: "menor",
    title: { es: "Los números en palabras", en: "Numbers in words" },
    points: {
      es: [
        "El Asesor ya suma lo que dictas en palabras: «veinticinco dólares más ciento cuatro más treinta, ¿cuánto serían?» — $159.00, con cada parte a la vista. También en inglés: “two hundred fifty plus fifty”.",
        "Y el «si gasto…» oye el monto dictado: «si gasto doscientos dólares, ¿cuánto me queda?» resta de verdad. Lo que no es monto no se inventa: «una» no cuenta como número.",
      ],
      en: [
        "The Advisor now adds what you dictate in words: “veinticinco dólares más ciento cuatro más treinta” — $159.00, with each part in view. In English too: “two hundred fifty plus fifty.”",
        "And the “if I spend…” hears the dictated amount: “if I spend two hundred dollars, how much is left?” really subtracts. What isn't an amount isn't invented: “one” as an article doesn't count as a number.",
      ],
    },
  },
  {
    version: "1.3.441",
    date: "2026-11-24",
    level: "menor",
    title: { es: "El voseo, cercado entero", en: "The voseo, fenced whole" },
    points: {
      es: [
        "El Asesor ya oía el voseo — «¿qué podés hacer?» llega a sus capacidades —; ahora cada par del mapa está cercado por una prueba: tenés, querés, podés, venís, decís. Si una forma se pierde en una versión futura, la cerca lo dice el mismo día.",
      ],
      en: [
        "The Advisor already heard the voseo — “¿qué podés hacer?” reaches its capabilities —; now every pair of the map is fenced by a test: tenés, querés, podés, venís, decís. If a form is ever lost in a future version, the fence says so the same day.",
      ],
    },
  },
  {
    version: "1.3.440",
    date: "2026-11-24",
    level: "menor",
    title: { es: "Una sola casa por significado", en: "One home per meaning" },
    points: {
      es: [
        "«¿Me alcanza para gastar $100?» y “Can I afford to spend $100?” son la misma pregunta, y ahora reciben la misma respuesta: la de la verificación, en los dos idiomas.",
        "Y lo que se repite no se confunde con un gasto de una vez: “Can I afford $100 per month for the gym?” se juzga como lo que es — un compromiso de cada mes — en la capacidad.",
      ],
      en: [
        "“¿Me alcanza para gastar $100?” and “Can I afford to spend $100?” are the same question, and now they get the same answer: the verification's, in both languages.",
        "And what repeats is no longer mistaken for a one-time expense: “Can I afford $100 per month for the gym?” is judged as what it is — a monthly commitment — by capacity.",
      ],
    },
  },
  {
    version: "1.3.439",
    date: "2026-11-24",
    level: "menor",
    title: { es: "El extremo por abajo oye «más chico»", en: "The low end hears “smallest” in your words" },
    points: {
      es: [
        "«¿Cuál fue mi gasto más chico este mes?» ya tiene respuesta: el Asesor oye «más chico» y «más chica» como lo que son — el menor — en vez de quedarse en silencio.",
        "Y el adjetivo concuerda con lo que nombra: «tu compra más pequeña», «tu cuota más pequeña», no un masculino prestado.",
      ],
      en: [
        "“What was my smallest expense this month?” — asked your way, as “más chico” — now gets an answer: the Advisor hears those words as the minimum they mean instead of staying silent.",
        "And the adjective agrees with what it names: “your smallest purchase”, with the grammar to match.",
      ],
    },
  },
  {
    version: "1.3.438",
    date: "2026-11-23",
    level: "menor",
    title: { es: "La costura bilingüe", en: "The bilingual seam" },
    points: {
      es: [
        "Si anotaste una línea como «Renta» sin ponerle su subcategoría, el Asesor ya la encuentra preguntes como preguntes: «¿cuánto gasto en renta al mes?», «How much do I spend on rent per month?», «How many times did I pay rent?» — antes, en inglés, la línea quedaba invisible y la respuesta medía cero.",
        "La costura cose en los dos sentidos y en todas las puertas: la pregunta, su marco y el seguimiento («¿y el mes pasado?») usan el mismo filtro, así que la cifra no cambia al seguir preguntando.",
      ],
      en: [
        "If you wrote a line as “Rent” without filing it under its subcategory, the Advisor now finds it however you ask: “¿cuánto gasto en renta al mes?”, “How much do I spend on rent per month?”, “How many times did I pay rent?” — before, in English, the line stayed invisible and the answer measured zero.",
        "The seam sews both ways and through every door: the question, its frame and the follow-up (“and last month?”) use the same filter, so the figure doesn't change as you keep asking.",
      ],
    },
  },
  {
    version: "1.3.437",
    date: "2026-11-23",
    level: "menor",
    title: { es: "El conteo de veces, en su casa", en: "Counting the times, in its own home" },
    points: {
      es: [
        "Preguntar «¿cuántas veces pagué…?» — también en inglés — ya no se confunde con «¿ya pagué?»: el conteo lo responde su propia familia, con las veces en palabras y el total en dinero.",
        "Un conteo ya no se disfraza de dinero: las veces y los días dejaron de aparecer como cifras en moneda en las respuestas de frecuencia, y la gramática concuerda — «fue 1 vez», «1 vez anotada».",
      ],
      en: [
        "Asking \"how many times did I pay…?\" is no longer mistaken for \"did I already pay?\": the count is answered by its own family, with the times in words and the total in money.",
        "A count no longer dresses up as money: times and days stopped appearing as currency figures in frequency answers, and the grammar agrees — \"it was 1 time\", \"recorded 1 time\".",
      ],
    },
  },
  {
    version: "1.3.436",
    date: "2026-11-23",
    level: "menor",
    title: { es: "Los números dejan de gritar", en: "Numbers stop shouting" },
    points: {
      es: [
        "La respuesta de tu Asesor ya no viene en negrita: su texto se lee como prosa normal, y sus cifras llevan solo una énfasis suave.",
        "Los montos de tu bóveda — bolsillos, palanca, segmentos y el total de Ahorros —, el total grande de tu Central y los de las barras de tus libros bajan el peso de su negrita: se siguen viendo claros, sin sobresalir a la vista.",
      ],
      en: [
        "Your Advisor's answer no longer comes in bold: its text reads as plain prose, and its figures carry only a gentle emphasis.",
        "The amounts in your vault — pockets, the lever, segments and the Savings total —, Central's big total and those on your books' bars ease their bold weight: still clear, without glaring at the eye.",
      ],
    },
  },
  {
    version: "1.3.435",
    date: "2026-11-23",
    level: "menor",
    title: { es: "Bordes que se ven, en todo Estudio", en: "Borders you can see, across Study" },
    points: {
      es: [
        "Todos los bordes de Estudio ganan presencia a la vez — las tarjetas, sus filetes y sus rieles se leen con claridad en cualquier tema, sin que nada cambie de sitio ni de orden.",
        "La burbuja de ayuda — la de «¿Qué significa mi nota?» y sus hermanas — lleva ahora el borde más claro de la casa, casado con el color de tu tema, y se despega de su tarjeta con una sombra suave.",
      ],
      en: [
        "Every border in Study gains presence at once — the cards, their hairlines and their rails read clearly in any theme, with nothing moving or changing order.",
        "The help bubble — the one behind \"What does my score mean?\" and its sisters — now wears the clearest border in the house, married to your theme's color, and lifts off its card with a soft shadow.",
      ],
    },
  },
  {
    version: "1.3.434",
    date: "2026-11-23",
    level: "menor",
    title: { es: "El acabado que pediste, foto a foto", en: "The finish you asked for, photo by photo" },
    points: {
      es: [
        "El candadito de la palanca «Si apartas» es más pequeño y subió a la altura de la tarjeta del año; las tarjetas de tus bolsillos — Casa, Viaje y las demás — ya no se tocan: cada una respira con su hueco.",
        "La Lista de espera se lee de un vistazo: su título y su botón caben en una sola línea, y su tarjeta ganó el contraste y la presencia de las demás.",
        "El Saldo proyectado, día a día, conserva el orden de su texto y gana el acabado: el veredicto en su propia tarjeta, la cifra del día más apretado en su pastilla — la línea ya no la cruza —, la flecha que no respondía ahora despliega el camino, y cada día del camino y cada renglón del año van en su tarjetita.",
      ],
      en: [
        "The little lock on the \"If you set aside\" lever is smaller and rose to the height of the year card; your pocket cards — Casa, Viaje and the rest — no longer touch: each one breathes with its own gap.",
        "The Waiting list reads at a glance: its title and its button each fit on a single line, and its card gained the contrast and presence of the others.",
        "The Projected balance, day by day, keeps its text order and gains the finish: the verdict in its own card, the tightest day's figure in its pill — the line no longer crosses it —, the arrow that never answered now unfolds the path, and every day of the path and every row of the year sits in its own little card.",
      ],
    },
  },
  {
    version: "1.3.433",
    date: "2026-11-23",
    level: "menor",
    title: { es: "Seguir preguntando, sin perder el hilo", en: "Asking on, without losing the thread" },
    points: {
      es: [
        "Los seguimientos respetan tus exclusiones: si preguntas «sin» alguien o «sin» una cuenta, el Asesor mantiene esa exclusión al estrechar, al desplazar y al descomponer la cifra — nunca la convierte en su contrario.",
        "El Asesor oye más tiempo y más nombres: «el año pasado», «hace tres meses» y «the week» sirven su período, y un nombre completo manda sobre su primer nombre («Ana María» gana a «ana») al resolver de quién hablas.",
      ],
      en: [
        "Follow-ups respect your exclusions: if you ask \"without\" someone or \"without\" an account, the Advisor keeps that exclusion when narrowing, shifting and breaking down the figure — it never turns it into its opposite.",
        "The Advisor hears more time and more names: \"last year\", \"three months ago\" and \"the week\" serve their period, and a full name beats its first name (\"Ana María\" wins over \"ana\") when resolving who you mean.",
      ],
    },
  },
  {
    version: "1.3.432",
    date: "2026-11-23",
    level: "menor",
    title: { es: "Faro escucha mejor tus avisos de pago", en: "Faro hears your payment alerts better" },
    points: {
      es: [
        "Cuando compartes un aviso de pago de tu billetera o de tu banco, Faro lo lee con más cuidado: si el aviso nombra la tarjeta, el comercio se busca en el cuerpo del aviso, y el código de tienda que lo sigue se ignora como ruido.",
        "Si el aviso trae dos montos, el movimiento es el que pagaste — el saldo disponible nunca nace como gasto —, y cuando la billetera y el emisor avisan del mismo pago, Faro lo recoge una sola vez, como un solo movimiento.",
      ],
      en: [
        "When you share a payment alert from your wallet or your bank, Faro reads it more carefully: if the alert names the card, the store is looked for in the alert's body, and the store code after it is ignored as noise.",
        "If the alert carries two amounts, the movement is the one you paid — the available balance is never born as spending —, and when the wallet and the issuer both report the same payment, Faro picks it up once, as a single movement.",
      ],
    },
  },
  {
    version: "1.3.431",
    date: "2026-11-23",
    level: "menor",
    title: { es: "El Asesor, más fino en cada modo", en: "The Advisor, sharper in every mode" },
    points: {
      es: [
        "El Asesor entiende más formas de hablar del tiempo: «la primera quincena», «la segunda quincena» y sus hermanas en inglés ya sirven su período, en Esencial, Ritmo y Completo por igual.",
        "Los seguimientos cambian de persona o de período por palabra entera — una palabra parecida dentro de otra ya no se toca —, el aviso de cambio solo aparece cuando algo cambió de verdad, y el «¿Por qué?» ya no corta el hilo de la conversación.",
      ],
      en: [
        "The Advisor understands more ways of speaking about time: \"the first half of the month\", \"the second half\" and their Spanish sisters now serve their period, in Essential, Rhythm and Complete alike.",
        "Follow-ups switch person or period by whole word — a similar word inside another is never touched —, the change note only appears when something truly changed, and \"Why?\" no longer cuts the conversation's thread.",
      ],
    },
  },
  {
    version: "1.3.430",
    date: "2026-11-23",
    level: "menor",
    title: { es: "El candadito de las proyecciones", en: "The little lock for projections" },
    points: {
      es: [
        "Bajo la palanca de «Si apartas» — y junto a la de «¿Y si apartara cada mes…?» en Estudio — vive ahora un candadito: un toque lo pone o lo quita.",
        "Con el candado puesto, la palanca no se mueve por accidente al tocarla o arrastrarla; en su lugar, una nota corta te recuerda que está asegurada. Faro recuerda tu elección en cada libro.",
      ],
      en: [
        "Under the \"If you set aside\" lever — and beside the \"What if I set aside each month…?\" lever in Study — there is now a little lock: one tap sets it or releases it.",
        "With the lock on, the lever will not move by accident when touched or dragged; instead, a short note reminds you it is secured. Faro remembers your choice in each ledger.",
      ],
    },
    topic: "si-apartas",
  },
  {
    version: "1.3.429",
    date: "2026-11-23",
    level: "menor",
    title: { es: "Me deben, como una historia", en: "Owed to you, told as a story" },
    points: {
      es: [
        "La tarjeta de un préstamo en «Me deben» ahora se lee como su historia: lo prestado con su fecha, cada abono con su fecha y cuánto va cobrado hasta él, y hoy, con lo que queda por cobrar.",
        "Al abrir el préstamo ves LA CUENTA tal como la llevas a mano: el saldo inicial, menos cada abono con su fecha, hasta el saldo de hoy. «Préstamos» cuenta la misma historia con sus nombres.",
      ],
      en: [
        "A loan's card in \"Owed to you\" now reads as its story: what was lent with its date, each payment with its date and how much has been collected by then, and today, with what is still owed.",
        "Opening the loan shows THE ACCOUNT just as you keep it by hand: the starting balance, minus each payment with its date, down to today's balance. \"Loans\" tells the same story with its own names.",
      ],
    },
    topic: "me-deben",
  },
  {
    version: "1.3.428",
    date: "2026-11-22",
    level: "menor",
    title: { es: "La espera con su cara, el saldo con su línea", en: "The wait with its face, the balance with its line" },
    points: {
      es: [
        "La Lista de espera estrena cara: su título lleva el medallón del reloj de arena, como su hoja de anotar, y cuando no hay deseos en espera, el aviso vive en su propia tarjetita apagada, no en una línea suelta.",
        "El Saldo proyectado ahora dibuja su camino: una línea con lo libre de cada día, y tu día más apretado marcado sobre ella con su cifra.",
      ],
      en: [
        "The Waiting list has a face now: its title wears the hourglass medallion, like its note-a-wish sheet, and when no wishes are waiting, the notice lives in its own dimmed little card, not in a loose line.",
        "The Projected balance now draws its path: a line with each day's free balance, and your tightest day marked on it with its figure.",
      ],
    },
    topic: "saldo-proyectado",
  },
  {
    version: "1.3.427",
    date: "2026-11-22",
    level: "menor",
    title: { es: "La cabecera del lente, con la cara de su ficha", en: "The lens header, wearing its tile's face" },
    points: {
      es: [
        "Al desplegar Tengo, Gastaré o Pagos, la cabecera de abajo ya no es un título común: lleva el mismo ícono, la misma fuente y el mismo color que la ficha que tocaste.",
        "Cada lente se reconoce por su cara también abajo — el verde de Tengo, el ámbar de Gastaré y el rojo de Pagos, en cada tema.",
      ],
      en: [
        "When you open Have, Will spend or Payments, the header below is no longer a plain title: it wears the same icon, the same font and the same color as the tile you tapped.",
        "Each lens is recognizable by its face below too — Have's green, Will spend's amber and Payments' red, in every theme.",
      ],
    },
    topic: "lentes",
  },
  {
    version: "1.3.425",
    date: "2026-11-22",
    level: "menor",
    title: { es: "El cumpleaños, en Central", en: "The birthday, on Central" },
    points: {
      es: [
        "Cuando el cumpleaños de alguien llega en tres días o menos, Central lo anuncia con su propia tarjeta, de acabado especial: dice quién es y cuándo cumple.",
        "Al tocarla se despliega con lo básico: la fecha, la edad que cumple, lo que ya anotaste para este cumpleaños y lo del pasado.",
        "La tarjeta permanece el día del cumpleaños y se retira sola al pasar; también puedes quitarla con la ✕ cuando quieras.",
        "El pastel de la tarjeta viste el color de la persona, como su cara en Personas — no el color de siempre. Y de paso: el botón «Verlo» de tu año en Faro ya no lleva texto blanco sobre la píldora de acento.",
      ],
      en: [
        "When someone's birthday is three days away or less, Central announces it with its own card, specially finished: it says who it is and when the day falls.",
        "Tap it and it opens with the basics: the date, the age they turn, what you already noted for this birthday and last year's.",
        "The card stays through the birthday itself and retires on its own after; you can also dismiss it with the ✕ anytime.",
        "The card's cake wears the person's own color, like their face in People — not the usual theme color. And while at it: the “See it” button on your year in Faro no longer puts white text on the accent pill.",
      ],
    },
    topic: "asesor-personas",
  },
  {
    version: "1.3.424",
    date: "2026-11-22",
    level: "menor",
    title: { es: "Tres rincones, con su envoltorio", en: "Three corners, wrapped" },
    points: {
      es: [
        "La Lista de espera ahora vive en su propia bandeja: el título y sus tarjetas ya no quedan sueltos sobre el fondo.",
        "En la vista del año, las filas de lo guardado y los meses respiran: ya no pegan contra los bordes de la tabla.",
        "El Saldo proyectado lleva su relleno: el texto ya no corre de borde a borde ni la última línea se corta.",
      ],
      en: [
        "The Waiting list now lives in its own tray: its title and cards no longer sit loose on the background.",
        "In the year view, the saved rows and the months breathe: they no longer hug the table's edges.",
        "The Projected balance carries its padding: the text no longer runs edge to edge nor clips its last line.",
      ],
    },
    topic: "lista-espera",
  },
  {
    version: "1.3.423",
    date: "2026-11-22",
    level: "menor",
    title: { es: "El detalle de precio respira", en: "The price detail breathes" },
    points: {
      es: [
        "En el detalle de un cambio de precio, el efecto («más al mes») ya no se corta contra el borde: si no cabe, baja a su propia línea dentro de la tarjeta.",
        "La cabecera que nombra el lente en Central ahora viste el color de su ficha: «Tengo» con el acento, «Gastaré» con el frente y «Pagos» con el color de su semáforo.",
      ],
      en: [
        "In a price change's detail, the effect (“more per month”) no longer clips against the edge: if it does not fit, it drops to its own line inside the card.",
        "The header naming the lens on Central now wears its tile's color: “Have” in the accent, “Will spend” in the foreground and “Payments” in its semaphore color.",
      ],
    },
    topic: "cambios-precio",
  },
  {
    version: "1.3.422",
    date: "2026-11-22",
    level: "menor",
    title: { es: "La guía es tuya", en: "The guide is yours" },
    points: {
      es: [
        "La regla 50 · 30 · 20 ya no es fija: en su tarjeta de Estudio tocas «Ajustar mi guía» y repartes tus propios porcentajes.",
        "El título, las rayitas y los veredictos de la tarjeta — y la respuesta del Asesor — se recalculan con tu guía.",
        "Con «Volver a la clásica» regresas al 50 · 30 · 20 cuando quieras.",
      ],
      en: [
        "The 50 · 30 · 20 rule is no longer fixed: on its Study card you tap \"Adjust my guide\" and split your own percentages.",
        "The card's title, ticks and verdicts — and the Advisor's answer — recalculate with your guide.",
        "\"Back to the classic\" returns you to 50 · 30 · 20 whenever you want.",
      ],
    },
    topic: "regla-50-30-20",
  },
  {
    version: "1.3.421",
    date: "2026-11-22",
    level: "menor",
    title: { es: "Lo desplegado lleva su nombre", en: "What opens carries its name" },
    points: {
      es: [
        "La lista de un lente se abre con su nombre por cabecera: Tengo, Gastaré o Pagos.",
        "La vista de un bolsillo de Ahorros se encabeza con el nombre del bolsillo, no con su clase.",
      ],
      en: [
        "A lens's list now opens with its name as the header: Have, Spending or Payments.",
        "A savings pocket's view is headed by the pocket's own name, not its kind.",
      ],
    },
    topic: "lentes",
  },
  {
    version: "1.3.420",
    date: "2026-11-22",
    level: "grande",
    title: { es: "El Manual, con forma nueva y su primera figura", en: "The Manual, in a new form with its first figure" },
    points: {
      es: [
        "Cada tema del Manual se abre ahora con su tarjeta de cabecera — su número en placa, su capítulo y su título — y cada parte (Qué es, Cómo, Consejo) vive en su propia bandeja, con su ícono y la línea dorada tras su nombre.",
        "La idea clave de un tema gana su tarjeta ✦, los ejemplos de la casa salen de en medio del párrafo a su propio asiento, y cada renglón de una enumeración lleva su tarjetita con su título en negritas.",
        "Y el Manual dibuja por primera vez: el tema «La salud de tu dinero» trae tu nota en su escala, con las barras de cada parte sumando tu nota y el nombre de donde más te falta — con los números de tu libro, no una ilustración.",
      ],
      en: [
        "Every Manual topic now opens with its own head card — its number on a plate, its chapter and its title — and each part (What it is, How, Tip) lives in its own tray, with its icon and the golden line fading after its name.",
        "A topic's key idea gains its ✦ card, the house examples step out of the middle of the paragraph into their own seat, and every row of a list carries its little card with its title in bold.",
        "And the Manual draws for the first time: the topic \"Your money's health\" brings your grade on its scale, with each part's bars adding up to your grade and the name of where you have most to gain — with your book's numbers, not an illustration.",
      ],
    },
    topic: "salud",
  },
  {
    version: "1.3.419",
    date: "2026-11-22",
    level: "menor",
    title: { es: "Remesas más certeras, salidas verificadas", en: "Truer remittance answers, verified exits" },
    points: {
      es: [
        "El Asesor entiende mejor tus preguntas de remesas: «esta quincena», «en agosto», «a Al en octubre» — la persona y el período ya no se confunden, y cuando un nombre no está en tu libro lo dice sin inventar cifras.",
        "Al salir de un libro compartido, el registro de tu tiempo en él solo se anuncia cuando de verdad quedó guardado; y el empalme del servidor ahora juzga cada línea que guarda, como la puerta de la app.",
        "Las novedades de la 1.3.400 y la 1.3.403 ya llevan su puerta: tocan y abren el tema del Asesor en el Manual.",
      ],
      en: [
        "The Advisor reads your remittance questions better: \"this pay period\", \"in August\", \"to Al in October\" — the person and the period no longer blur, and when a name is not in your book it says so without inventing figures.",
        "When you leave a shared book, the record of your time in it is only announced once it truly landed; and the server's splice now judges every line it stores, just like the app's own gate.",
        "The 1.3.400 and 1.3.403 news entries now carry their door: tap them and they open the Advisor's topic in the Manual.",
      ],
    },
    topic: "preguntar-asesor",
  },
  {
    version: "1.3.418",
    date: "2026-11-22",
    level: "menor",
    title: { es: "El botón de añadir, a su medida", en: "The add button, at its right size" },
    points: {
      es: [
        "El botón «+ Añadir» de «Preguntas a la mano» baja a su medida: menos relleno, la palabra y el signo más pequeños.",
        "Con el ancho que el botón suelta, muchas preguntas del catálogo ahora caben en una sola línea y cada tarjeta se ordena mejor.",
      ],
      en: [
        "The \"+ Add\" button in \"Questions at hand\" comes down to its right size: less padding, the word and the plus sign smaller.",
        "With the width the button gives back, many catalog questions now fit on a single line and each card arranges itself better.",
      ],
    },
    topic: "preguntas-a-la-mano",
  },
  {
    version: "1.3.417",
    date: "2026-11-22",
    level: "menor",
    title: { es: "Cada cambio de precio, en su tarjetita", en: "Each price change, in its own little card" },
    points: {
      es: [
        "En «Cambios de precio», la lista de cambios ya no es texto suelto: cada cambio lleva su propia tarjetita, con su borde y su superficie.",
        "Las tarjetitas permanecen apagadas — atenuadas — hasta que tocas una: la elegida se enciende con el acento del tema, a juego con su detalle y su escalón en la escalera.",
      ],
      en: [
        "In \"Price changes\", the list of changes is no longer loose text: each change carries its own little card, with its border and its surface.",
        "The little cards stay dimmed until you tap one: the chosen one lights up with the theme's accent, matching its detail and its step on the staircase.",
      ],
    },
    topic: "cambios-precio",
  },
  {
    version: "1.3.416",
    date: "2026-11-22",
    level: "menor",
    title: { es: "El catálogo de preguntas, en tarjetas", en: "The question catalog, in cards" },
    points: {
      es: [
        "En «Preguntas a la mano», el catálogo de sugerencias deja la lista interminable: ahora vive en tarjetas por territorio — tu mes, tus movimientos, tus cuotas y deudas — con títulos cortos y su conteo a la vista.",
        "Las tarjetas llegan cerradas y se abre una a la vez: eliges el territorio, ves sus preguntas y añades las tuyas a un toque, como siempre.",
      ],
      en: [
        "In \"Questions at hand\", the suggestions catalog leaves the endless list behind: it now lives in cards by territory — your month, your movements, your dues and debts — with short titles and their count in view.",
        "The cards arrive closed and only one opens at a time: you pick the territory, see its questions and add yours in one tap, as always.",
      ],
    },
    topic: "preguntas-a-la-mano",
  },
  {
    version: "1.3.412",
    date: "2026-11-22",
    level: "menor",
    title: { es: "Lo que sé hacer, en tarjetas", en: "What I can do, in cards" },
    points: {
      es: [
        "La respuesta a «¿Qué puede hacer el asesor?» deja la lista interminable: cada territorio — tu mes, tus movimientos, tus cuotas y deudas — es ahora una tarjeta que se abre al tocarla.",
        "Las tarjetas llegan cerradas y se abre una a la vez: lees el mapa de un vistazo y abres solo lo que te interesa.",
        "El texto es el mismo de siempre, generado de lo que el Asesor sabe hacer en el momento — cambia la forma, no la honestidad.",
      ],
      en: [
        "The answer to \"What can the Advisor do?\" leaves the endless list behind: each territory — your month, your movements, your dues and debts — is now a card that opens when tapped.",
        "The cards arrive closed and only one opens at a time: you read the map at a glance and open only what interests you.",
        "The text is the same as always, generated from what the Advisor can do at that moment — the form changes, not the honesty.",
      ],
    },
    topic: "preguntar-asesor",
  },
  {
    version: "1.3.411",
    date: "2026-11-22",
    level: "menor",
    title: { es: "La escalera de precios, con su detalle", en: "The price staircase, with its detail" },
    points: {
      es: [
        "En Estudio, «Cambios de precio» estrena su acabado: la escalera vive en su bandeja, con el tramo del cambio elegido encendido.",
        "Bajo la escalera, una tarjeta de detalle responde por el cambio: de cuánto a cuánto, qué suma o resta al mes y cuánto lleva a ese precio.",
        "Y la selección es de doble vía: tocar el renglón de la lista o el escalón mismo en la escalera es el mismo toque.",
      ],
      en: [
        "In Study, \"Price changes\" gets its finish: the staircase lives in its tray, with the chosen change's stretch lit.",
        "Under the staircase, a detail card answers for the change: from how much to how much, what it adds or takes per month, and how long it has sat at that price.",
        "And the selection runs both ways: tapping the row in the list or the step itself on the staircase is the same tap.",
      ],
    },
    topic: "cambios-precio",
  },
  {
    version: "1.3.410",
    date: "2026-11-22",
    level: "menor",
    title: { es: "El aviso de cierre te lleva a su mes", en: "The close notice takes you to its month" },
    points: {
      es: [
        "Tocar el aviso de cierre de un mes ya no te deja en la puerta de Estudio: Faro abre puesto en ese mes, con «Entra, sale y queda» abierto en él — su Entró, su Salió y su Quedó a la vista.",
        "El aviso nombra un mes, y ahora el toque llega a ese mes.",
        "Y dos retoques de la ola pasada: en el teléfono, las tarjetas de dónde vive el dinero de un fondo van una sobre la otra, a todo el ancho — lado a lado queda para la tableta —; y el botón principal de las ventanas de confirmación ya no lleva el marco blanco que el navegador le ponía alrededor.",
      ],
      en: [
        "Tapping a month's close notice no longer leaves you at the door of Stats: Faro opens set on that month, with \"In, out and left\" open on it — its In, its Out and its Left in view.",
        "The notice names a month, and now the tap arrives at that month.",
        "And two touches from the last wave: on the phone, the cards for where a fund's money lives now stack one above the other, full width — side by side is for the tablet —; and the confirmation windows' main button no longer wears the white frame the browser put around it.",
      ],
    },
    topic: "avisos-app",
  },
  {
    version: "1.3.409",
    date: "2026-11-22",
    level: "menor",
    title: { es: "Las cajas del fondo, más bajas; los formularios, con relieve", en: "The fund boxes, lower; the forms, with relief" },
    points: {
      es: [
        "En la pregunta de dónde vive el dinero de un fondo, la lucecita de cada tarjeta ya no ocupa su propio renglón: se achica y vive en la misma línea del título — «Parte de mi saldo» y «Dinero aparte» se leen de una vez, y las cajas quedan más bajas.",
        "Los formularios de añadir y editar dejan de verse planos: el panel se asienta como una bandeja y cada campo se hunde en él con su sombra, como las demás superficies de la casa.",
        "Y esta misma ventana ya no se estira fuera de la pantalla cuando una novedad es larga: guarda sus límites y el texto se desliza por dentro.",
        "La ventana de confirmación — la de «¿Salir de Faro?» y sus hermanas — compone mejor: su texto se centra y sus dos botones llenan la fila, sin dejar la derecha hueca.",
      ],
      en: [
        "In the question of where a fund's money lives, each card's little light no longer takes a line of its own: it shrinks and lives on the title's line — \"Part of my balance\" and \"Money set aside\" read at a glance, and the boxes sit lower.",
        "The add and edit forms no longer look flat: the panel settles in like a tray and each field sinks into it with its shadow, like the house's other surfaces.",
        "And this very window no longer stretches off the screen when an announcement runs long: it keeps its bounds and the text scrolls inside.",
        "The confirmation window — the \"Leave Faro?\" one and its sisters — composes better: its text centres and its two buttons fill the row, leaving no hollow on the right.",
      ],
    },
    topic: "donde-vive",
  },
  {
    version: "1.3.408",
    date: "2026-11-22",
    level: "grande",
    title: { es: "La cámara del widget, y widgets que no prometen de más", en: "The widget camera, and widgets that promise nothing extra" },
    points: {
      es: [
        "El widget gana un tercer botón junto a + y −: la cámara. Abre la cámara del teléfono, la foto entra como un recibo y cae en la revisión de siempre — verificas, corriges, eliges la categoría y pones la nota antes de guardar. Llega con la próxima actualización de la app.",
        "El widget ya no esconde nada: «Próximo pago» nombra el pago vencido, en su color, en vez de decir «Nada en 31 días»; si un pago pasa de «vence pronto» a vencido, vuelve a avisar — cada etapa avisa la suya —; y el cierre de un mes ya no se pierde si te saltas un cambio de mes sin abrir Faro: al volver, se reporta.",
        "La cara honesta: el widget del teléfono ahora dice a qué hora llegó su foto, como el Panel y el de Vencimientos; en el selector del teléfono, las vistas previas ya no inventan cifras — enseñan la cara de montos ocultos —; y la tarjeta rápida ya lee bien la coma decimal: «68,26» se anota como $68.26, no cien veces más.",
        "La lucecita de tus fondos se achica un poco y se pega a la palabra, como un signo de grado; el lápiz también se achica y queda alineado con ella, un escalón abajo. En las píldoras de los bolsillos la luz se separa un poco y sube, y las letras de los nombres crecen un poco, con aire.",
      ],
      en: [
        "The widget gains a third button beside + and −: the camera. It opens the phone's camera, the photo comes in as a receipt and lands in the usual review — you check it, fix it, pick the category and add the note before saving. It arrives with the next app update.",
        "The widget hides nothing now: \"Next payment\" names the overdue payment, in its colour, instead of reading \"Nothing in 31 days\"; if a payment moves from \"due soon\" to overdue, it announces again — each stage announces its own —; and a month's close is no longer lost if you skip a month turn without opening Faro: when you return, it is reported.",
        "The honest face: the phone widget now says when its photo arrived, like the Panel and the Due dates widget; in the phone's widget picker, the previews no longer invent figures — they show the hidden-amounts face —; and the quick card now reads the decimal comma right: \"68,26\" is noted as $68.26, not a hundred times more.",
        "Your funds' little light shrinks a bit and hugs the word, like a degree sign; the pencil shrinks too and lines up with it, one step below. On the pocket pills the light moves a little away and rises, and the names' letters grow a bit, with room to breathe.",
      ],
    },
    topic: "widget-android",
  },
  {
    version: "1.3.407",
    date: "2026-11-22",
    level: "menor",
    title: { es: "La luz, como un grado", en: "The light, like a degree sign" },
    points: {
      es: [
        "La lucecita de color que dice dónde vive cada bolsa ya no flota a media palabra, apretada contra el lápiz: sube a la esquina de arriba de la palabra, como el signo de grado, y el lápiz se queda con el asiento de abajo — la fila se balancea.",
        "Las píldoras de los bolsillos llevan la luz en el mismo asiento nuevo, junto a su nombre.",
      ],
      en: [
        "The small coloured light that says where each pocket lives no longer floats mid-word, crowded against the pencil: it rises to the word's top corner, like a degree sign, and the pencil keeps the lower seat — the row balances.",
        "The pocket pills wear the light in the same new seat, beside their name.",
      ],
    },
  },
  {
    version: "1.3.406",
    date: "2026-11-22",
    level: "menor",
    title: { es: "La pantalla sube a enseñar", en: "The screen rises to show you" },
    points: {
      es: [
        "Tocar una ficha de Central — Tengo, Gastaré o Pagos — ahora sube la pantalla a enseñarte su lista, como ya hacían las bolsas de Ahorros. También suben la lista de cuentas al abrirla, el editor de cada cuenta y el panel de retiro.",
        "El botoncito para volver arriba aparece antes: a media pantalla de bajada, no casi al fondo.",
        "El panel de retiro de una cuenta vive ahora en su bandeja, con su explicación separada por un filete, y la ventana del color de la burbuja ocupa el ancho entero de su fila.",
      ],
      en: [
        "Tapping a Central tile — I have, I'll spend or Payments — now raises the screen to show you its list, just as the savings pockets already did. The accounts list rising to meet you, each account's editor and the retirement panel rise too.",
        "The back-to-top button appears sooner: halfway down the screen, not near the bottom.",
        "An account's retirement panel now lives in its own tray, with its explanation set off by a rule, and the bubble colour window spans the full width of its row.",
      ],
    },
  },
  {
    version: "1.3.405",
    date: "2026-11-22",
    level: "menor",
    title: { es: "Me deben, con el acabado de su lugar", en: "Owed to me, finished like its place" },
    points: {
      es: [
        "La tarjeta de cada persona en Me deben respira: tiene aire a los dos lados y una superficie propia con el color de su lugar — ya no queda cortada contra el borde de su grupo, y en Cyberpunk ya no se pinta del panel café de ese tema.",
        "La pregunta fija del Asesor se llama ahora «¿Qué puede hacer el asesor?», sin ambigüedad — en la ficha de Preguntas a la mano y cuando la escribes tú mismo.",
      ],
      en: [
        "Each person's card in Owed to me breathes: it has air on both sides and a surface of its own in its place's color — it no longer sits cut against its group's edge, and in Cyberpunk it no longer wears that theme's brown panel.",
        "The Advisor's fixed question is now “What can the Advisor do?”, with no ambiguity — on the At-hand questions chip and when you type it yourself.",
      ],
    },
  },
  {
    version: "1.3.404",
    date: "2026-11-22",
    level: "menor",
    title: { es: "Debo, con acabado", en: "I owe, finished" },
    points: {
      es: [
        "La tarjeta de cada préstamo deja el gris que no era de ningún tema: su base y su borde nacen ahora del color de tu tema, como el resto de la casa.",
        "Los hechos del préstamo (lo recibido, el interés, el día de pago, cuándo quedas libre) ya no flotan sueltos: viven ordenados en su bandeja, fila por fila.",
        "El Plan de pago gana un color amigo de base — el de tu tema — y sus tres cifras y su explicación se sientan en bandejas propias: ya no se ve plano.",
      ],
      en: [
        "Each loan's card drops the grey that belonged to no theme: its base and border now come from your theme's color, like the rest of the house.",
        "The loan's facts (what you received, the interest, the payment day, when you're free) no longer float loose: they live in order in their own tray, row by row.",
        "The Payoff plan gains a friendly base color — your theme's — and its three figures and its explanation sit in trays of their own: it no longer looks flat.",
      ],
    },
  },
  {
    version: "1.3.403",
    date: "2026-11-22",
    level: "menor",
    topic: "preguntar-asesor",
    title: { es: "El Asesor oye las remesas por período", en: "The Advisor hears remittances by period" },
    points: {
      es: [
        "Nueva pregunta viva en el Asesor: «¿Cuánto mandé esta semana?» — y este mes, el mes pasado, la semana pasada o una quincena — responde con la cifra de ese período, en los tres modos.",
        "Si nombras a la persona y el período («¿cuánto le mandé a Rosa este mes?»), la suma es de esa persona en ese período; y si la frase no deja claro a quién, el Asesor lo dice en vez de darte la remesa de todos disfrazada.",
        "La fusión de libros compartidos y los registros guardados al salir de un libro compartido juzgan ahora su contenido con la misma vara que el resto del libro: nada entra a pedazos.",
      ],
      en: [
        "A new live question in the Advisor: “How much did I send this week?” — or this month, last month, last week or a fortnight — answered with that period's figure, in all three modes.",
        "If you name the person and the period (“how much did I send Rosa this month?”), the sum is that person's within that period; and if the phrasing leaves the person unclear, the Advisor says so instead of handing you everyone's remittance in disguise.",
        "Shared-book merging and the records kept when leaving a shared book now judge their content by the same measure as the rest of the book: nothing gets in piecemeal.",
      ],
    },
  },
  {
    version: "1.3.402",
    date: "2026-11-22",
    level: "menor",
    title: { es: "Central, directa y con aire", en: "Central, direct and with room" },
    points: {
      es: [
        "El botón de Pagos abre Cobros directo: la pantalla intermedia que preguntaba a qué parte ir ya no está — las cuatro partes se ven dentro de Cobros, más sencillo.",
        "Al abrir el selector, el editor o Cobros desde las fichas de Tengo, Gastaré y Pagos, la pantalla sube y la hoja se despliega desde arriba, no desde el medio.",
        "La tarjeta «Pagos que se acercan» ahora se pliega: cerrada muestra solo el resumen — cuántos pagos vencieron y cuántos vienen — y el detalle aparece al desplegarla. Central gana espacio.",
        "La primera puerta del selector cambió de ícono: una hoja con renglones, para no confundirla con Escribir.",
      ],
      en: [
        "The Payments button now opens Collections directly: the in-between screen that asked which part you wanted is gone — the four parts are right there in Collections, simpler.",
        "Opening the chooser, the editor or Collections from the Have, Spending and Payments tiles, the screen rises and the sheet unfolds from the top, not from the middle.",
        "The “Payments coming up” card now folds: closed it shows only the summary — how many payments are overdue and how many are coming — and the detail appears when you unfold it. Central gains room.",
        "The chooser's first door has a new icon: a sheet with rows, so it is no longer confused with Write.",
      ],
    },
  },
  {
    version: "1.3.401",
    date: "2026-11-22",
    level: "menor",
    title: { es: "Las novedades pasan suaves", en: "The news cards glide now" },
    points: {
      es: ["Al pasar de una tarjeta de novedades a la otra, el contenido entra suave desde el lado hacia el que vas — sin el parpadeo de antes."],
      en: ["Moving from one news card to the next, the content now glides in from the side you're heading to — no more flicker."],
    },
  },
  {
    version: "1.3.400",
    date: "2026-11-22",
    level: "grande",
    topic: "preguntar-asesor",
    title: { es: "El Asesor recuerda la conversación", en: "The Advisor remembers the conversation" },
    points: {
      es: [
        "Cada respuesta del Asesor nace ahora con su marco: pregúntale «¿y el mes pasado?» o «¿y Ana?» y cambia solo ese eje, diciéndote qué cambió. Y si le preguntas «¿por qué?», te enseña la cuenta anterior pieza por pieza, con su fuente.",
        "Si una cuenta pide un dato que tu libro no guarda — tu patrimonio entero, tu puntaje de crédito — el Asesor cuenta la parte que sí puede y nombra el dato que falta, en vez de inventar una cifra.",
        "Las suscripciones se miden contra sí mismas: una subida se compara con la mediana de la propia serie, la cuota que no llegó se reporta como ausencia en tu libro, y el costo al año dice su ritmo. La quincena (del 1 al 15 y del 16 al fin) es ya un período con nombre propio, y el oído entiende el voseo, los diminutivos y los verbos con su «lo» pegado.",
      ],
      en: [
        "Every Advisor answer is now born with its frame: ask “and last month?” or “and Ana?” and it changes only that axis, telling you what changed. And if you ask “why?”, it shows you the previous reckoning piece by piece, with its source.",
        "If a reckoning needs a datum your book doesn't hold — your whole net worth, your credit score — the Advisor counts the part it can and names the missing datum, instead of inventing a figure.",
        "Subscriptions are measured against themselves: a rise is compared with the series' own median, a charge that didn't arrive is reported as an absence in your book, and the yearly cost states its pace. The pay period (the 1st–15th and the 16th–end) is now a period with its own name, and the ear understands voseo, diminutives and verbs with their clitics attached.",
      ],
    },
  },
  {
    version: "1.3.399",
    date: "2026-11-22",
    level: "menor",
    title: { es: "La Cura de la Ola 29, integrada", en: "The Wave 29 Cure, integrated" },
    points: {
      es: [
        "El Asesor sigue la conversación de remesas con el idioma entero: «al doctor Pérez» y «para la niña Rosa» ya nombran a su persona, y cuando una negativa nombra a alguien, nombra a la persona de verdad.",
        "Las lápidas del libro compartido se juzgan ahora con un solo juez en la puerta, en el lector y en el escritor — una fecha imposible ya no pasa — y la unión compara instantes, no textos. Las cercas del banco de preguntas barren ahora los 12 chips y el mapa entero por el turno real.",
      ],
      en: [
        "The Advisor now follows remittance talk in the full language: “al doctor Pérez” and “para la niña Rosa” name their person, and when a refusal names someone, it names the real person.",
        "Shared-book tombstones are now judged by one judge at the gate, in the reader and in the writer — an impossible date no longer passes — and fusion compares instants, not text. The question-bank fences now sweep all 12 chips and the whole map through the real turn.",
      ],
    },
  },
  {
    version: "1.3.398",
    date: "2026-11-22",
    level: "menor",
    title: { es: "Salir de un libro compartido, con serenidad", en: "Leaving a shared book, calmly" },
    points: {
      es: [
        "En «Compartidos conmigo», salir no pide razones: tu acceso termina, la copia se retira de tu teléfono y lo que anotaste queda en el libro, con tu firma.",
        "Al salir eliges qué hacer con tu copia: guardarla como registro en tu Archivo — historia que se lee, no toca ninguna cuenta y se borra cuando quieras sin tocar el libro de su dueño —, exportarla como archivo, o no llevarte nada. Y si te ofrecen un libro en traspaso, aceptarlo también vive ahí; ofrecerlo vive en la mesa del dueño.",
      ],
      en: [
        "Under “Shared with me”, leaving asks for no reasons: your access ends, the copy is withdrawn from your phone and what you noted stays in the book, with your signature.",
        "When you leave you choose what to do with your copy: keep it as a record in your Archive — history that reads, touches no account and can be deleted whenever you like without touching its owner's book —, export it as a file, or take nothing. And if a book is offered to you in transfer, accepting it lives there too; offering it lives on the owner's mesa.",
      ],
    },
  },
  {
    version: "1.3.397",
    date: "2026-11-22",
    level: "menor",
    title: { es: "El libro compartido se abre: tu mundo, y solo tu mundo", en: "The shared book opens: your world, and only your world" },
    points: {
      es: [
        "En Ajustes → El libro compartido, «Compartidos conmigo» abre los libros donde eres miembro: ves solo tu alcance — la copia se recorta en el servidor y otra vez en tu teléfono antes de enseñar una línea.",
        "Al tocar una cifra ves su composición: qué líneas la forman, quién las anotó y de quién fue el dinero, con las declaraciones marcadas como lo que son. Aceptar una invitación pide su código; el enlace solo no es una llave.",
      ],
      en: [
        "In Settings → The shared book, “Shared with me” opens the books where you are a member: you see only your scope — the copy is trimmed on the server and again on your phone before a single line is shown.",
        "Tapping a figure shows its composition: which lines form it, who noted them and whose money it was, with declarations marked as what they are. Accepting an invitation asks for its code; the link alone is not a key.",
      ],
    },
  },
  {
    version: "1.3.396",
    date: "2026-11-22",
    level: "menor",
    title: { es: "El libro compartido: el dinero de cada área", en: "The shared book: each area's money" },
    points: {
      es: [
        "Cada área del libro compartido tiene quién la financia: tú desde tus cuentas, o una persona del libro con su dinero. La vista previa de la invitación ahora lo dice área por área, leyendo ese mapa.",
        "La línea pagada por un invitado nace marcada como dinero suyo y no mueve tus cuentas; en su propio libro queda su reflejo, contado una sola vez. Y un pago suelto suyo en un área tuya entra como lo que es: una declaración firmada, nunca un hecho verificado.",
      ],
      en: [
        "Each area of the shared book has its funder: you from your accounts, or a person in the book with their money. The invitation preview now says so area by area, reading that map.",
        "A line paid by a guest is born marked as their money and moves none of your accounts; in their own book its reflection stays, counted once. And a one-off payment of theirs in one of your areas enters as what it is: a signed declaration, never a verified fact.",
      ],
    },
  },
  {
    version: "1.3.395",
    date: "2026-11-22",
    level: "menor",
    title: { es: "El libro compartido: la mesa de invitación", en: "The shared book: the invitation mesa" },
    points: {
      es: [
        "En Ajustes → El libro compartido puedes invitar a alguien a tu libro: eliges quién, qué verá y si puede anotar o solo mirar, en el orden que quieras.",
        "Ninguna invitación sale sin la vista previa por los ojos del otro: qué verá, qué podrá hacer, qué no verá y quién financia cada área. Y en «Quiénes están en este libro» queda tu «qué compartí», verificable cuando quieras.",
      ],
      en: [
        "In Settings → The shared book you can invite someone to your book: you choose who, what they will see, and whether they can note or only look, in any order you like.",
        "No invitation leaves without the preview through the other person's eyes: what they will see, what they can do, what they will not see and who funds each area. And in “Who is in this book” your “what I shared” stays, checkable whenever you like.",
      ],
    },
  },
  {
    version: "1.3.394",
    date: "2026-11-22",
    level: "menor",
    title: { es: "La Cura de la Ola 28, integrada", en: "The Wave 28 Cure, integrated" },
    points: {
      es: [
        "El Asesor resuelve a las personas con una sola ley: ya no confunde a una persona con otra de nombre parecido, ni responde de alguien cuando le preguntan por un desconocido.",
        "Las preguntas del banco pasan ahora por el turno real de conversación, y las formas aprendidas de avisos agrupan mejor: menos borradores repetidos por la misma compra.",
      ],
      en: [
        "The Advisor resolves people under one law: it no longer confuses one person with a similar-named other, nor answers about someone when asked about a stranger.",
        "The bank's questions now run through the real conversation turn, and learned notice shapes group better: fewer duplicate drafts for the same purchase.",
      ],
    },
  },
  {
    version: "1.3.393",
    date: "2026-11-22",
    level: "menor",
    title: { es: "El libro compartido: las firmas", en: "The shared book: signatures" },
    points: {
      es: [
        "Cuarta pieza del cimiento: cada línea de un libro compartido podrá decir quién la anotó, con el nombre que esa persona tenía al anotar — renombrarse después no reescribe ninguna firma.",
        "Lo que Faro anota solo firma «Faro», y la firma se ve igual en las líneas, en el Historial y en la actividad: discreta, en el color del tema, sin competir con la cifra.",
      ],
      en: [
        "Fourth piece of the foundation: every line in a shared book will be able to say who noted it, with the name that person had when noting — renaming later rewrites no signature.",
        "What Faro notes on its own signs «Faro», and the signature looks the same on lines, in History and in activity: quiet, in the theme's colour, never competing with the figure.",
      ],
    },
  },
  {
    version: "1.3.392",
    date: "2026-11-22",
    level: "menor",
    title: { es: "El libro compartido: dos personas, un solo libro", en: "The shared book: two people, one book" },
    points: {
      es: [
        "Tercera pieza del cimiento: ya existe el motor que compone lo que dos personas anotan a la vez en el mismo libro — sin duplicados, y lo borrado no resucita desde ningún teléfono.",
        "Si los dos tocan la misma línea, se compone campo a campo; la estructura sigue ganando por revisión, con la puerta de conflicto de siempre si hiciera falta.",
      ],
      en: [
        "Third piece of the foundation: the engine now exists that composes what two people note at the same time in the same book — no duplicates, and what is deleted never comes back from any phone.",
        "If both touch the same line, it composes field by field; structure still wins by revision, with the usual conflict door if it is ever needed.",
      ],
    },
  },
  {
    version: "1.3.391",
    date: "2026-11-22",
    level: "menor",
    title: { es: "El libro compartido: el alcance se cumple en el servidor", en: "The shared book: scope is enforced on the server" },
    points: {
      es: [
        "Segunda pieza del cimiento: quien comparta solo algunas categorías, su invitado recibirá del servidor únicamente esas líneas — las demás nunca salen del servidor, ni sus categorías ni sus tiendas.",
        "Y hay cosas que no viajan nunca, ni compartiendo el libro entero: tus ajustes, tu auditoría y tu bandeja son de tu cuenta, no del libro.",
      ],
      en: [
        "Second piece of the foundation: if you share only some categories, your guest will receive only those lines from the server — the rest never leaves the server, nor their categories or stores.",
        "And some things never travel, not even when sharing the whole book: your settings, your audit and your tray belong to your account, not to the book.",
      ],
    },
  },
  {
    version: "1.3.390",
    date: "2026-11-22",
    level: "menor",
    title: { es: "Los cimientos del libro compartido", en: "The shared book's foundation" },
    points: {
      es: [
        "El libro compartido empieza por su base: la membresía ya puede vivir en el servidor — invitar a una cuenta, aceptar, salir, remover y pasar la batuta, con su vencimiento de 30 días y su tope de 10 personas.",
        "Todavía no hay botones nuevos: la mesa de invitación, con su previa, es la siguiente pieza. Esto es el cimiento, puesto y verificado.",
      ],
      en: [
        "The shared book starts with its base: membership can now live on the server — invite an account, accept, leave, remove and hand over the book, with its 30-day expiry and its 10-people cap.",
        "No new buttons yet: the invitation desk, with its preview, is the next piece. This is the foundation, laid and verified.",
      ],
    },
  },
  {
    version: "1.3.389",
    date: "2026-11-22",
    level: "menor",
    title: { es: "El Asesor, más justo con tus palabras", en: "The Advisor, fairer with your words" },
    points: {
      es: [
        "Si preguntas cuánto le mandaste a una persona, el Asesor suma los envíos de esa persona — y si el nombre no está en tu libro, lo dice en vez de darte la remesa de otro.",
        "Tus palabras aprendidas ahora también sirven al seguir una respuesta («¿y solo en…?»), y olvidar o aprender una palabra ya no puede pisar otra aprendida después.",
        "La descripción de lo que el Asesor sabe hacer ya cuenta el seguimiento de respuestas, que llevaba vivo desde la 1.3.380 sin ser nombrado.",
      ],
      en: [
        "Ask how much you sent to a person and the Advisor adds up that person's sends — and if the name isn't in your book, it says so instead of handing you someone else's remittance.",
        "Your learned words now also serve when you follow up on an answer (\"and only in…?\"), and forgetting or learning a word can no longer overwrite one learned later.",
        "The description of what the Advisor can do now names follow-ups, alive since 1.3.380 but never counted.",
      ],
    },
  },
  {
    version: "1.3.388",
    date: "2026-11-22",
    level: "menor",
    topic: "billetera-notificaciones",
    title: { es: "La billetera por notificaciones", en: "The wallet by notifications" },
    points: {
      es: [
        "Solo en la app de Android: si lo activas en Ajustes, Faro escucha los avisos de pago de Samsung Wallet y Google Wallet.",
        "Cada aviso con forma de movimiento se vuelve un borrador en la bandeja, con su origen dicho: nada se anota sin tu mesa.",
        "Los códigos de verificación se ignoran por construcción — no se leen, no se guardan, no llegan a la bandeja.",
      ],
      en: [
        "Android app only: if you turn it on in Settings, Faro listens to Samsung Wallet and Google Wallet payment notices.",
        "Every notice with a movement's shape becomes a draft in the tray, with its origin stated: nothing is noted without your table.",
        "Verification codes are ignored by construction — never read, never kept, never reaching the tray.",
      ],
    },
  },
  {
    version: "1.3.387",
    date: "2026-11-22",
    level: "menor",
    title: { es: "Tus vencimientos, a tu calendario", en: "Your dues, to your calendar" },
    points: {
      es: [
        "En Exportar, «Al calendario» saca los vencimientos del mes que estás viendo en un archivo estándar para el calendario de tu aparato.",
        "Es una foto fechada, no una sincronía: si un vencimiento cambia después en Faro, tu calendario no lo sigue — la nota lo dice en el mismo panel.",
        "El Manual anuncia la pantalla grande en el tema de la bandeja: la mesa se trabaja también en el navegador de una computadora, con tu misma cuenta.",
      ],
      en: [
        "In Export, “To calendar” takes the dues of the month you're viewing out in a standard file for your device's calendar.",
        "It's a dated photo, not a sync: if a due changes in Faro later, your calendar won't follow it — the note says so in the same panel.",
        "The Manual announces the big screen in the tray topic: the table can also be worked in a computer's browser, with your same account.",
      ],
    },
    topic: "exportar",
  },
  {
    version: "1.3.386",
    date: "2026-11-22",
    level: "menor",
    title: { es: "Ahorros: la elegida se lee, y una a la vez", en: "Savings: the chosen one reads, one at a time" },
    points: {
      es: [
        "La tarjeta de ahorros elegida — Meta, Retiro, Emergencia o una cuenta — se marca con más fuerza: su color llena más, la rodea un aro y su nombre va en su color.",
        "Al pasar de una parada de ahorros a otra, la nueva se presenta primero: la tarjeta abierta de la anterior se cierra sola.",
      ],
      en: [
        "The chosen savings card — Goal, Retirement, Emergency or an account — now marks itself more strongly: its color fills more, a ring surrounds it and its name wears its color.",
        "Moving from one savings stop to another, the new one presents first: the previous stop's open card closes on its own.",
      ],
    },
    topic: "ahorros-tabs",
  },
  {
    version: "1.3.385",
    date: "2026-11-22",
    level: "menor",
    title: { es: "El anuncio trae todas las novedades", en: "The announcement brings every major note" },
    points: {
      es: [
        "Si te perdiste más de una actualización importante, el anuncio ahora las presenta todas, una tras otra: puedes pasar de una a la siguiente y cada una lleva su puerta.",
        "Cerrar el anuncio sin terminar no marca nada como visto: las notas siguen esperándote en Ajustes → Novedades.",
      ],
      en: [
        "If you missed more than one major update, the announcement now presents them all, one after another: you can move from one to the next and each carries its door.",
        "Closing the announcement unfinished marks nothing as seen: the notes keep waiting for you in Settings → What's new.",
      ],
    },
    topic: "novedades",
  },
  {
    version: "1.3.384",
    date: "2026-11-22",
    level: "menor",
    title: { es: "El Asesor conoce más casas de Faro", en: "The Advisor knows more of Faro's homes" },
    points: {
      es: [
        "Preguntar ya sabe dónde viven el saldo proyectado, los cambios de precio, el aviso de precio, la Bitácora y tus preguntas a la mano — y te lleva a su casa.",
        "En inglés, cada respuesta nombra su área en inglés (Desk, Study, Account…): nada de Spanglish.",
        "La Bitácora ya no pierde lo que no reconoce: lo guarda intacto, aunque no lo pinte.",
      ],
      en: [
        "Ask now knows where the projected balance, price changes, the price alert, the Logbook and your questions at hand live — and takes you to their home.",
        "In English, every answer names its area in English (Desk, Study, Account…): no Spanglish.",
        "The Logbook no longer loses what it doesn't recognize: it keeps it intact, even when it doesn't paint it.",
      ],
    },
    topic: "preguntar-asesor",
  },
  {
    version: "1.3.383",
    date: "2026-11-22",
    level: "grande",
    topic: "preguntar-asesor",
    title: { es: "El Asesor, con todo su banco", en: "The Advisor, with its whole bank" },
    points: {
      es: [
        "La batería completa llegó: dos preguntas en una, el ensayo de un pago contra tu plan, el reparto entre personas, tu mes más fuerte y la calculadora en tus palabras.",
        "Debajo de muchas respuestas van sus acciones: la puerta a donde la cifra vive y el verbo que sugiere — la respuesta propone y tú dispones.",
        "El Asesor aprende tus palabras — solo las que confirmas con un toque — y en Ajustes las ves y las borras cuando quieras.",
      ],
      en: [
        "The whole battery is here: two questions in one, trying a payment against your plan, splitting among people, your strongest month and the calculator in your words.",
        "Under many answers ride their actions: the door to where the figure lives and the verb it suggests — the answer proposes, you decide.",
        "The Advisor learns your words — only the ones you confirm with a tap — and in Settings you see them and delete them whenever you like.",
      ],
    },
  },
  {
    version: "1.3.382",
    date: "2026-11-22",
    level: "grande",
    topic: "buscar",
    title: { es: "Buscar encuentra; preguntar, al Asesor", en: "Search finds; questions go to the Advisor" },
    points: {
      es: [
        "La lupa ahora encuentra en grupos: Lugares, Funciones y Líneas — tus cuentas y categorías primero cuando las nombras, y las funciones de la app con una línea de qué hacen y dónde viven.",
        "Si escribes una pregunta en la lupa, su puerta con la brújula la lleva al Asesor tal como la escribiste: la búsqueda no calcula respuestas, y al volver atrás tu búsqueda te espera intacta.",
        "Escribe como hablas: las palabras de relleno ya no estorban, y los chips bajo las líneas estrechan por mes, ingresos o gastos sin salir de la búsqueda.",
      ],
      en: [
        "The magnifier now finds in groups: Places, Functions and Lines — your accounts and categories first when you name them, and the app's functions with one line on what they do and where they live.",
        "If you type a question into the magnifier, its compass door takes it to the Advisor exactly as you wrote it: search does not compute answers, and going back, your search waits for you untouched.",
        "Type the way you talk: filler words no longer get in the way, and the chips under the lines narrow by month, income or spending without leaving search.",
      ],
    },
  },
  {
    version: "1.3.381",
    date: "2026-11-22",
    level: "menor",
    topic: "avisos-pagos",
    title: { es: "«Pagos que se acercan», arriba y a tu mano", en: "“Payments coming up”, up top and at hand" },
    points: {
      es: [
        "La tarjeta vive ahora arriba de Tengo · Gastaré · Pagos, para que las fichas se desplieguen normalmente.",
        "Su ✕ la quita de Central solo por ahora, tras preguntarte: vuelve mañana, o en cuanto cambie un pago. Los avisos de tu teléfono no se tocan.",
      ],
      en: [
        "The card now sits above I have · I will spend · Payments, so the tiles unfold normally below it.",
        "Its ✕ removes it from Central only for now, after asking you: it comes back tomorrow, or as soon as a payment changes. Your phone notices are untouched.",
      ],
    },
  },
  {
    version: "1.3.380",
    date: "2026-11-21",
    level: "grande",
    topic: "preguntar-asesor",
    title: { es: "El Asesor sigue la conversación", en: "The Advisor follows the conversation" },
    points: {
      es: [
        "Ahora puedes seguir preguntando sobre la respuesta que acabas de recibir: «¿en qué gasté más?», «¿y en comida?», «¿y el mes anterior?» — el Asesor recuerda el hilo.",
        "Cada respuesta de seguimiento nombra su hilo en la primera línea, y la cuenta cierra exacta: las subidas menos las bajadas dan la diferencia.",
        "El hilo vive solo en la caja de preguntas: no entra en tu libro ni viaja con él.",
      ],
      en: [
        "Now you can keep asking about the answer you just got: “what did I spend the most on?”, “and on food?”, “and the month before?” — the Advisor remembers the thread.",
        "Every follow-up answer names its thread in the first line, and the account closes exactly: the rises minus the falls give the difference.",
        "The thread lives only in the ask box: it never enters your book or travels with it.",
      ],
    },
  },
  {
    version: "1.3.379",
    date: "2026-11-21",
    level: "grande",
    topic: "manual",
    title: { es: "El Manual, con forma", en: "The Manual, given form" },
    points: {
      es: [
        "Todo el Manual se reescribió en su presentación: párrafos cortos, de una sola idea, y las listas como grupos con su renglón — la información es la misma, ya no abruma.",
        "Cada enumeración se lee en su propio renglón, con la marca del color de tu tema: la forma se adapta a tu tema, no impone la suya.",
        "Y queda la cerca: ningún texto del Manual puede volver a crecer como un muro de párrafo.",
      ],
      en: [
        "The whole Manual was rewritten in its presentation: short paragraphs, one idea each, and lists as groups with their own line — the information is the same, it no longer overwhelms.",
        "Every enumeration reads on its own line, marked with your theme's colour: the form adapts to your theme, it doesn't impose its own.",
        "And the fence stays: no Manual text can ever grow back into a paragraph wall.",
      ],
    },
  },
  {
    version: "1.3.378",
    date: "2026-11-21",
    level: "menor",
    title: { es: "Lo que se borra ya no se lleva el pago automático", en: "Deleting no longer takes the autopay with it" },
    points: {
      es: [
        "Si borras la línea que llevaba el pago automático de una serie — también desde el Archivo o deshaciendo una importación —, la instrucción pasa a la instancia más nueva que quede: la serie sigue pagándose sola.",
        "Preguntar «¿Cómo cambio mi nombre?» ahora lleva a su sitio: el Asesor conoce «Tu nombre en Faro» y «Compartir con Faro», sin confundirlos con la mesa de cambio.",
      ],
      en: [
        "If you delete the line that carried a series' autopay — from the Archive or by undoing an import, too — the instruction moves to the newest remaining instance: the series keeps paying itself.",
        "Asking “How do I change my name?” now leads to its place: the Advisor knows “Your name in Faro” and “Sharing with Faro”, without mistaking them for the exchange desk.",
      ],
    },
  },
  {
    version: "1.3.377",
    date: "2026-11-21",
    level: "menor",
    title: { es: "Notificaciones, a tu manera", en: "Notifications, your way" },
    points: {
      es: [
        "Avisos se llama ahora Notificaciones, y su tarjeta se despliega: eliges qué tipos quieres recibir — vencimientos, ritmo de gasto y cierre del mes — cada uno con su interruptor.",
        "«Avisos de pagos», la tarjeta de Central, conserva su nombre.",
      ],
      en: [
        "Notices are now called Notifications, and their card unfolds: you choose which kinds you want — due dates, spending pace and the month's close — each with its own switch.",
        "“Payment notices”, the Desk card, keeps its name.",
      ],
    },
  },
  {
    version: "1.3.376",
    date: "2026-11-21",
    level: "menor",
    title: { es: "Tus preguntas, primeras de verdad", en: "Your questions, truly first" },
    points: {
      es: [
        "En la caja del Asesor, tus preguntas a la mano van primeras, como promete Ajustes; las sugerencias del banco van debajo, con su propio rótulo.",
        "Las sugerencias son solo tres, y cambian cada vez que entras al Asesor.",
      ],
      en: [
        "In the Advisor's box, your questions at hand come first, as Settings promises; the bank's suggestions sit below them, under their own label.",
        "The suggestions are only three, and they change every time you enter the Advisor.",
      ],
    },
  },
  {
    version: "1.3.375",
    date: "2026-11-21",
    level: "menor",
    title: { es: "La barra vuelve a su orden", en: "The bar returns to its order" },
    points: {
      es: [
        "La barra superior vuelve a leerse como antes: tema, Asesor, lupa, calendario y moneda. Entre el calendario y la lupa queda el espacio que la rejilla les guarda.",
        "Todo lo demás de la nota anterior queda: la brújula del Asesor, el aterrizaje en la caja entera, los botones más pequeños y su esquina sobre el Manual.",
      ],
      en: [
        "The top bar reads as it did before: theme, Advisor, search, calendar and the coin. Between the calendar and the search there is the space the grid keeps for them.",
        "Everything else from the previous note stays: the Advisor's compass, the landing on the whole box, the smaller buttons and their corner over the Manual.",
      ],
    },
  },
  {
    version: "1.3.374",
    date: "2026-11-21",
    level: "menor",
    title: { es: "La barra, en su orden; el aterrizaje, completo", en: "The bar, in its order; the landing, whole" },
    points: {
      es: [
        "La barra superior se lee ahora: tema, calendario, Asesor, lupa y moneda. El acceso al Asesor lleva la brújula, su marca en Faro.",
        "Tocar ese acceso te lleva a la caja de preguntas entera — cabecera, campo, sugeridas y tus preguntas a la mano — no a un pedazo de ella.",
        "El botón flotante de Vista y el de subir miden menos: otro 13 % más pequeños, sin cambiar su forma de viajar con la barra.",
        "Con el Manual abierto, los dos botones bajan a su esquina — no hay barra que sostenerlos — y el de Vista vive también sobre el Manual: eliges una vista y el Manual se cierra con tu vista delante.",
      ],
      en: [
        "The top bar now reads: theme, calendar, Advisor, search and the coin. The Advisor shortcut wears the compass, its mark in Faro.",
        "Tapping that shortcut takes you to the whole question box — header, field, suggestions and your questions at hand — not to a piece of it.",
        "The floating View button and the back-to-top button are smaller: another 13 % down, with their way of travelling with the bar unchanged.",
        "With the Manual open, both buttons settle into their corner — there is no bar to hold them up — and the View button lives over the Manual too: pick a view and the Manual closes with your view in front.",
      ],
    },
  },
  {
    version: "1.3.373",
    date: "2026-11-21",
    level: "menor",
    title: { es: "La descripción, ordenada; la pregunta, cierra", en: "The description, in order; the question, closes" },
    points: {
      es: [
        "La respuesta a «¿Qué puedes hacer?» se presenta ahora en grupos — tu mes, tus movimientos, tus cuotas, tus ahorros — con una línea corta por capacidad, en vez de un solo párrafo.",
        "Tocar la tarjeta «Tu pregunta» cierra la respuesta y vuelven a aparecer las preguntas sugeridas.",
      ],
      en: [
        "The answer to “What can you do?” now comes in groups — your month, your movements, your dues, your savings — with one short line per capability, instead of a single paragraph.",
        "Tapping the “Your question” card closes the answer and brings the suggested questions back.",
      ],
    },
  },
  {
    version: "1.3.372",
    date: "2026-11-21",
    level: "menor",
    title: { es: "El Asesor en la barra; las vistas, flotantes", en: "The Advisor in the bar; the views, floating" },
    points: {
      es: [
        "El icono de la pregunta en la barra superior te lleva directo a Preguntar al Asesor, con la caja lista para escribir.",
        "Las vistas (una pantalla, dos pisos, ventana flotante) viven ahora en un botón flotante abajo a la izquierda: se sienta sobre la barra inferior y se hunde con ella cuando la barra se oculta, junto al botón de subir. Ambos son un poco más pequeños.",
      ],
      en: [
        "The question icon in the top bar takes you straight to Ask the Advisor, with the box ready to type in.",
        "The views (one screen, two floors, floating window) now live in a floating button at the bottom left: it sits above the bottom bar and sinks with it when the bar hides, together with the back-to-top button. Both are a little smaller.",
      ],
    },
  },
  {
    version: "1.3.371",
    date: "2026-11-21",
    level: "menor",
    title: { es: "La fija describe; la respuesta, arriba", en: "The fixed one describes; the answer, on top" },
    points: {
      es: [
        "«¿Qué puedes hacer?» ya no entrega una lista de preguntas: describe con honestidad lo que tu Asesor sabe hacer, lo que todavía no, y sus límites. La descripción se actualiza sola cuando el Asesor aprende algo nuevo.",
        "La fila «A la mano» vive ahora debajo de la respuesta: primero tu pregunta y su respuesta; tus preguntas guardadas, después, siempre a la vista.",
      ],
      en: [
        "“What can you do?” no longer hands you a list of questions: it honestly describes what your Advisor knows how to do, what it doesn't yet, and its limits. The description updates itself when the Advisor learns something new.",
        "The “At hand” row now lives below the answer: first your question and its answer; your saved questions after, always in sight.",
      ],
    },
  },
  {
    version: "1.3.370",
    date: "2026-11-21",
    level: "menor",
    title: { es: "Folios en armonía", en: "Folios in harmony" },
    points: {
      es: [
        "Las pastillas de Folios van ahora en una sola línea y en su orden: Bitácora · Historial · Archivo.",
        "La Bitácora estrena el acabado de la casa en su aviso y en su estado vacío: nada de textos sueltos.",
      ],
      en: [
        "The Folios chips now sit on a single line and in their order: Logbook · History · Archive.",
        "The Logbook gains the house finish on its notice and its empty state: no more loose text.",
      ],
    },
  },
  {
    version: "1.3.369",
    date: "2026-11-21",
    level: "grande",
    topic: "preguntas-a-la-mano",
    title: { es: "Tus preguntas, a la mano", en: "Your questions, at hand" },
    points: {
      es: [
        "La caja del Asesor trae ahora una fila que nunca se esconde: «A la mano». Tus preguntas están ahí también tras una respuesta.",
        "La primera es de Faro: «¿Qué puedes hacer?» — su respuesta es todo lo que el Asesor sabe responder, y tocar una pregunta la pregunta de verdad.",
        "Guarda las tuyas desde el engranaje de la caja o en Ajustes → Preguntas a la mano: elige del catálogo o escribe la tuya, y ordénalas como quieras.",
      ],
      en: [
        "The Advisor's box now carries a row that never hides: “At hand”. Your questions are there even after an answer.",
        "The first one is Faro's: “What can you do?” — its answer is everything the Advisor knows how to answer, and tapping a question really asks it.",
        "Save yours from the gear in the box or in Settings → Questions at hand: pick from the catalog or write your own, and order them as you like.",
      ],
    },
  },
  {
    version: "1.3.368",
    date: "2026-11-21",
    level: "menor",
    title: { es: "Pulido: la línea del modo y la tarjeta de precios", en: "Polish: the mode line and the price card" },
    points: {
      es: [
        "La línea del modo en Ajustes cabe ahora en una sola línea, en los tres modos.",
        "La tarjeta de cambios de precio de Estudio estrena su envoltorio acabado, con sus bordes, y su gráfica marca cada escalón con su valor y su fecha.",
      ],
      en: [
        "The mode line in Settings now fits on a single line, in all three modes.",
        "The price-changes card in Study gains its finished wrapper, with its borders, and its chart now marks each step with its value and its date.",
      ],
    },
  },
  {
    version: "1.3.367",
    date: "2026-11-21",
    level: "grande",
    topic: "bitacora",
    title: { es: "La Bitácora: tu año, contado una vez", en: "The Logbook: your year, counted once" },
    points: {
      es: [
        "Folios gana un tercer cuarto: la [[Bitácora]]. Cada mes que cierra guarda ahí su foto, callada.",
        "Al cerrar el año, tus meses se encuadernan en [[Tu año en Faro]]: una serie de tarjetas con tus propios números, que Central anuncia una vez.",
        "La edición queda congelada tal como se contó: corregir el libro después no reescribe tu historia.",
      ],
      en: [
        "Folios gains a third room: the [[Logbook]]. Each month that closes quietly keeps its photo there.",
        "When the year closes, your months are bound into [[Your year in Faro]]: a series of cards with your own numbers, which Central announces once.",
        "The edition stays frozen exactly as counted: correcting the book later does not rewrite your history.",
      ],
    },
  },
  {
    version: "1.3.366",
    date: "2026-11-21",
    level: "grande",
    topic: "cambios-precio",
    title: { es: "El vigilante de fijos", en: "The fixed-charge watch" },
    points: {
      es: [
        "Si un cargo fijo — la renta, el internet, una suscripción — llega con un monto distinto al de siempre, el Asesor te lo dice una vez, con las dos anotaciones que lo prueban. El monto nuevo se vuelve el patrón desde ese momento.",
        "En Estudio, la carpeta Cambios de precio guarda la evidencia de los últimos 12 meses: qué cambió, de cuánto a cuánto y cuándo, ordenado por su efecto, con su gráfica de escalones.",
        "De los precios de tienda no hay aviso: solo entran a la evidencia cuando una compra salta 5% o más contra la anterior del mismo producto en la misma tienda.",
      ],
      en: [
        "If a fixed charge — rent, internet, a subscription — arrives at a different amount than usual, the Advisor tells you once, with the two entries that prove it. The new amount becomes the pattern from that moment on.",
        "In Study, the Price changes fold keeps the last 12 months of evidence: what changed, from how much to how much and when, ordered by its effect, with its step chart.",
        "There is no notice for store prices: they enter the evidence only when a purchase jumps 5% or more against the previous one of the same product at the same store.",
      ],
    },
  },
  {
    version: "1.3.365",
    date: "2026-11-21",
    level: "grande",
    topic: "saldo-proyectado",
    title: { es: "Tu saldo, día a día", en: "Your balance, day by day" },
    points: {
      es: [
        "El Asesor ahora camina tu saldo día a día hasta el fin del mes que viene, solo con lo que ya está comprometido: tus cuotas en su fecha, tus tarjetas con el pago del mes pasado y tus fijos de cada mes.",
        "El veredicto se lee sobre lo libre — tu saldo menos lo apartado — y si un día aprieta más que los demás, queda marcado en el camino. Toca una cifra y el camino se abre: cada evento con su fuente dicha.",
        "También puedes preguntarle: «¿llego al día 20?», «¿cómo llego a fin de mes?», «¿cuál es mi día más apretado?» — responde del mismo camino.",
      ],
      en: [
        "The Advisor now walks your balance day by day to the end of next month, with only what is already committed: your installments on their date, your cards at last month's payment and your every-month fixed charges.",
        "The verdict reads on the free balance — your balance minus what you set aside — and if one day squeezes tighter than the rest, it stays marked along the way. Tap a figure and the way opens: every event with its source stated.",
        "You can also ask it: “will I make it to day 20?”, “how do I get to the end of the month?”, “what's my tightest day?” — it answers from the same walk.",
      ],
    },
  },
  {
    version: "1.3.364",
    date: "2026-11-21",
    level: "menor",
    topic: "lista-espera",
    title: { es: "La lista de espera y los pagos automáticos, afinados", en: "The waiting list and automatic payments, tuned" },
    points: {
      es: [
        "La pregunta de la lista de espera ya no escribe nada en tu libro al aparecer: el Deshacer ahora alcanza todo, siempre, aunque la lista esté abierta.",
        "Si una serie despierta a mitad del día, su pago automático se asienta ese mismo día; y borrar una anotación vieja ya no apaga la instrucción de su serie: pasa a la anotación más nueva que quede.",
        "Los libros de versiones anteriores ya no anuncian como vencido un período que ya pagaste.",
      ],
      en: [
        "The waiting list's question no longer writes anything into your book when it appears: Undo now reaches everything, always, even while the list is open.",
        "If a series wakes up mid-day, its automatic payment settles that same day; and deleting an old note no longer switches off its series' instruction: it moves to the newest note that remains.",
        "Books from earlier versions no longer announce a period you already paid as overdue.",
      ],
    },
  },
  {
    version: "1.3.363",
    date: "2026-11-21",
    level: "menor",
    topic: "nombre",
    title: { es: "Tu nombre en Faro", en: "Your name in Faro" },
    points: {
      es: [
        "Faro ya puede nombrarte: el Asesor te habla por tu nombre al abrir su lectura, y la lista de espera también al preguntarte por un deseo vencido.",
        "El nombre vive en tu cuenta: ponlo, cámbialo o quítalo en Ajustes → Cuenta → «Cómo te nombra Faro». Sin nombre, Faro te habla como siempre.",
      ],
      en: [
        "Faro can now call you by name: the Advisor uses it as its reading opens, and the waiting list does too when it asks about a wish that came due.",
        "The name lives in your account: add it, change it or remove it in Settings → Account → “How Faro names you”. With no name, Faro speaks to you as it always has.",
      ],
    },
  },
  {
    version: "1.3.362",
    date: "2026-11-21",
    level: "grande",
    topic: "compartir",
    title: { es: "Compartir con Faro", en: "Sharing with Faro" },
    points: {
      es: [
        "Comparte un enlace de una tienda con Faro y elige su puerta: a la lista de espera, a un plan, anotarlo como compra o guardar la tienda — con lo leído ya puesto y la puerta sugerida marcada.",
        "El correo de una compra en línea se lee como recibo digital, sin foto y con su texto exacto; y una captura puede ser un producto, con el precio leído de la imagen cuando se ve.",
        "Al vencer la espera de un deseo con enlace, Faro mira su precio otra vez en la página y lo dice junto a la pregunta. La tasa del dólar también se trae sola al abrir, con su fuente y su fecha — la manual siempre manda.",
      ],
      en: [
        "Share a store link with Faro and choose its door: to the waiting list, to a plan, noted as a purchase, or save the store — with what was read already filled in and the suggested door marked.",
        "An online purchase's email reads as a digital receipt, no photo and with its exact text; and a screenshot can be a product, with the price read from the picture when it shows.",
        "When a linked wish's wait is up, Faro looks at its price again on the page and says it next to the question. The dollar rate also fetches itself on opening, with its source and date — the manual one always rules.",
      ],
    },
  },
  {
    version: "1.3.361",
    date: "2026-11-21",
    level: "menor",
    topic: "avisos-pagos",
    title: { es: "Pagos y mesa, juzgados con justicia", en: "Payments and the tray, judged fairly" },
    points: {
      es: [
        "El pago automático camina ahora todo su calendario: un vencimiento lejano ya no frena los que vienen después, y deshacer un asiento no lo vuelve a cobrar el mismo día.",
        "La tarjeta de pagos ya no anuncia como vencido lo que ya pagaste, la mesa distingue una corrección de un reemplazo hecho en otra parte, y el Asesor dice en cada modo hasta dónde llegan sus respuestas.",
      ],
      en: [
        "Autopay now walks its whole calendar: a far-off due date no longer stalls the ones after it, and undoing an entry does not charge it again the same day.",
        "The payments card no longer shows as overdue what you already paid, the review table tells a correction apart from a replacement made elsewhere, and the Advisor says in each mode how far its answers reach.",
      ],
    },
  },
  {
    version: "1.3.360",
    date: "2026-11-21",
    level: "grande",
    topic: "lista-espera",
    title: { es: "La lista de espera: el freno de impulso", en: "The waiting list: the impulse brake" },
    points: {
      es: [
        "¿Un gusto que todavía no decides comprar? Anótalo en la lista de espera del Asesor, con su precio y su tienda: espera 48 horas (el plazo se cambia en Ajustes) con su cuenta atrás a la vista.",
        "Mientras espera, su botón «¿Qué pasaría si lo compro?» corre el escenario sobre tu mes real. Al vencer el plazo, Faro te pregunta una vez si todavía lo quieres: comprarlo lo manda a la bandeja ya rellenado; dejarlo suma a lo que la espera te ahorró este año.",
      ],
      en: [
        "A treat you have not decided to buy? Note it on the Advisor's waiting list, with its price and store: it waits 48 hours (the time can be changed in Settings) with its countdown in view.",
        "While it waits, its “What if I buy it?” button runs the scenario over your real month. When the time is up, Faro asks once if you still want it: buying sends it to the tray already filled in; leaving it adds to what the wait saved you this year.",
      ],
    },
  },
  {
    version: "1.3.359",
    date: "2026-11-21",
    level: "menor",
    topic: "importar",
    title: { es: "El PDF de Faro vuelve a casa", en: "Faro's PDF comes home" },
    points: {
      es: [
        "El PDF que exportas de Faro ahora puede volver por Importar: Faro lo reconoce como suyo. Desde esta versión el PDF trae una copia de datos invisible, y cada línea regresa exacta, a su mes y a su casa.",
        "Los PDF exportados antes vuelven por lo impreso: mes, tipo, nombre y monto. Lo que el papel no guarda — el día exacto, la nota — cada fila lo declara en la revisión, sin inventar nada.",
      ],
      en: [
        "The PDF you export from Faro can now come back through Import: Faro recognizes it as its own. From this version on, the PDF carries an invisible data copy, and every line returns exact, to its month and its house.",
        "PDFs exported earlier return by the print: month, kind, name and amount. What paper does not keep — the exact day, the note — each row declares in the review, inventing nothing.",
      ],
    },
  },
  {
    version: "1.3.358",
    date: "2026-11-21",
    level: "menor",
    topic: "captura-mesa",
    title: { es: "La mesa juzga contra su foto", en: "The table judges against its photo" },
    points: {
      es: [
        "La mesa de revisión ahora compara contra la foto de cuando la abriste: si una fila cambió mientras tanto en otra pestaña, la mesa lo nombra — «Cambió mientras tanto: …» — y al guardar, la corrección más nueva manda en lo suyo y lo tuyo en lo tuyo. Nada se pisa en silencio.",
        "La ayuda de los botones + y − decía una cosa que no era: el de + abre el mismo selector que el de −, sin Escanear, porque Faro no escanea ingresos. El texto ya dice la verdad en los dos idiomas.",
      ],
      en: [
        "The review table now compares against the photo from when you opened it: if a row changed meanwhile in another tab, the table names it — “Changed meanwhile: …” — and on saving, the newest correction rules its fields and yours rule yours. Nothing is overwritten in silence.",
        "The help for the + and − buttons said something untrue: the + opens the same chooser as the −, without Scan, because Faro does not scan income. The text now tells the truth in both languages.",
      ],
    },
  },
  {
    version: "1.3.357",
    date: "2026-11-20",
    level: "grande",
    topic: "lista-plan",
    title: { es: "La lista-plan", en: "The plan list" },
    points: {
      es: [
        "La lista que escribes antes de comprar vive ahora como plan en tu bandeja (modo Ritmo): abre Lista, elige Planear, y sus filas nacen pendientes con el precio estimado de tus propios precios.",
        "En la tienda, un toque marca lo comprado con su monto real; «No había» y «Después» nombran lo que no se compró, y «Compré menos» parte la fila.",
        "Al cerrar, «A la mesa» lleva lo comprado a la mesa de siempre, lo que quedó elige destino, y la lista cerrada vive en el Archivo como folio: desde ahí se reanuda.",
      ],
      en: [
        "The list you write before shopping now lives as a plan in your tray (Rhythm mode): open List, choose Plan, and its rows are born pending with estimates from your own prices.",
        "In the store, one tap marks what you bought with its real amount; “Sold out” and “Later” name what you didn't buy, and “Got fewer” splits the row.",
        "On closing, “To review” takes what you bought to the usual table, what's left chooses where it goes, and the closed list lives in the Archive as a record: from there it resumes.",
      ],
    },
  },
  {
    version: "1.3.356",
    date: "2026-11-20",
    level: "grande",
    title: { es: "Avisos y pago automático", en: "Payment notices and autopay" },
    topic: "avisos-pagos",
    points: {
      es: [
        "Central avisa cuando un pago se acerca — tres días antes, o si ya venció — aunque el banco lo cobre automáticamente en línea; cada aviso es la puerta a ese pago, a tiempo de cambiar el monto, la fecha o la cuenta.",
        "Una cuota puede pagarse sola: enciende el pago automático en la cuota, elige la cuenta, y Faro anota el cargo en su fecha al abrir la app — y te lo dice.",
        "El aviso se apaga en Ajustes → Avisos de pagos; el pago automático se apaga en la propia cuota.",
      ],
      en: [
        "Central warns when a payment is coming up — three days ahead, or if it is already overdue — even if the bank charges it automatically online; each warning is the door to that payment, in time to change the amount, the date or the account.",
        "A cuota can pay itself: turn autopay on in the cuota, choose the account, and Faro books the charge on its date when you open the app — and tells you.",
        "The warning turns off in Settings → Payment notices; autopay turns off on the cuota itself.",
      ],
    },
  },
  {
    version: "1.3.355",
    date: "2026-11-20",
    level: "grande",
    title: { es: "El Asesor responde mucho más", en: "The Advisor answers much more" },
    topic: "preguntar-asesor",
    points: {
      es: [
        "Preguntar al Asesor aprendió la batería entera: cuánto tienes ahorrado y para gustos, lo último que entró, compraste o enviaste, las cuotas que vienen y sus fechas, cuánto gastaste en un período, una categoría o una tienda, quién te debe más, cuándo terminas de pagar tus deudas y dónde vive cada cosa en Faro — con su puerta.",
        "Si una pregunta necesita un dato que solo tú sabes — de cuál cuenta sacar un monto, con ahorros en varios bolsillos — el Asesor te pregunta de vuelta con chips antes de calcular. Y si tu premisa es falsa, te corrige primero con el dato real.",
      ],
      en: [
        "Ask the Advisor learned the whole battery: how much you have saved and for treats, the latest that came in, you bought or you sent, the dues coming up and their dates, how much you spent in a period, a category or a store, who owes you the most, when you finish paying your debts, and where each thing lives in Faro — with its door.",
        "If a question needs a fact only you know — which account a withdrawal should come from, with savings in several pockets — the Advisor asks back with chips before computing. And if your premise is false, it corrects you first with the real figure.",
      ],
    },
  },
  {
    version: "1.3.354",
    date: "2026-11-20",
    level: "grande",
    title: { es: "Novedades que saltan", en: "What's new, with doors" },
    topic: "novedades",
    points: {
      es: [
        "Las notas de Novedades ahora llevan su puerta: cuando una nota nombra un lugar de Faro, su «Ir allí» te lleva a esa función por la misma vía del Manual, y el atrás de tu teléfono te devuelve a Novedades.",
        "El pliegue guarda las diez notas más recientes — y una nota que aún no has visto nunca desaparece sin verse: se queda junto a las diez hasta que la veas.",
      ],
      en: [
        "What's new notes now carry their door: when a note names a place in Faro, its “Go there” takes you to that function by the Manual's own route, and your phone's back brings you back to What's new.",
        "The fold keeps the ten most recent notes — and a note you haven't seen yet never disappears unseen: it stays beside the ten until you see it.",
      ],
    },
  },
  {
    version: "1.3.353",
    date: "2026-11-20",
    level: "grande",
    topic: "atajos-mas-menos",
    title: { es: "Una sola selección", en: "One selection at a time" },
    points: {
      es: [
        "Los botones de Central muestran su selección: el +, el − y el de Pagos se encienden con el color de su ficha cuando su panel está abierto — y solo uno a la vez: abrir Pagos ya no se combina con lo que hubiera abierto.",
        "Pagos estrena selector: un toque abre Me deben, Debo, Cuotas y Préstamos, y te deja en esa parte de Cobros — como el + y el − con sus puertas.",
        "Escribir ya no te saca de la hoja: tocar Interpretar deja tu frase en la bandeja y te muestra el resultado, sin cerrar nada. Y «pesos» se entiende como córdobas: «200 pesos de caramelo» nace con su monto en córdobas.",
        "En el Asesor, tu pregunta queda en su propia tarjeta sobre la respuesta — la caja se vacía, el contexto no — y la siguiente pregunta la reemplaza. Y el botón «Ver en la presentación» de la búsqueda ya se lee en todos los temas.",
      ],
      en: [
        "Central's buttons now show their selection: the +, the − and the Payments button light up in their card's colour when their panel is open — and only one at a time: opening Payments no longer combines with whatever was open.",
        "Payments gets its own chooser: one tap opens Owed to me, I owe, Plans and Loans, and lands you on that part of Collections — like the + and the − with their doors.",
        "Write no longer throws you out of the sheet: tapping Interpret leaves your phrase in the tray and shows you the result, closing nothing. And “pesos” is understood as córdobas: “200 pesos de caramelo” is born with its amount in córdobas.",
        "In the Advisor, your question stays in its own card above the answer — the box empties, the context doesn't — and the next question replaces it. And the search's “See it in the presentation” button now reads well in every theme.",
      ],
    },
  },
  {
    version: "1.3.352",
    date: "2026-11-20",
    level: "menor",
    topic: "captura-mesa",
    title: { es: "La mesa dice su foto", en: "The table tells its photo" },
    points: {
      es: [
        "La mesa de revisión dice su foto: si una fila se resuelve en otra pestaña mientras revisas, la mesa la retira y lo nombra — «Ya no están en la bandeja: …» — en vez de guardarla a ciegas. Lo que escribiste en las filas vivas nunca se repone.",
        "Dos pestañas abiertas ya no se pisan: si ambas anuncian entradas sobre la misma revisión, Faro aparta el conflicto y conserva las dos entradas, para que decidas con calma.",
      ],
      en: [
        "The review table tells its photo: if a row is resolved in another tab while you review, the table removes it and names it — “No longer in the tray: …” — instead of saving it blind. What you typed in the live rows is never put back.",
        "Two open tabs no longer step on each other: if both announce entries over the same revision, Faro sets the conflict aside and keeps both entries, so you can decide calmly.",
      ],
    },
  },
  {
    version: "1.3.351",
    date: "2026-11-20",
    level: "grande",
    topic: "preguntar-asesor",
    title: { es: "El Asesor, en su sitio", en: "The Advisor, in its place" },
    points: {
      es: [
        "«Pregúntale a tu Asesor» vuelve debajo de «Palabras claras»: primero el consejo general, después tu pregunta — y su envoltorio luce ahora el material del héroe, con el resplandor de tu tema.",
        "«Palabras claras» estrena presentación: cada término vive en su propia pieza acabada, con su definición respirando — ya no es texto suelto.",
        "Las barras de búsqueda de Faro aprenden dos modales: al tocarlas, todo el texto queda seleccionado para escribir encima; y si quedan en reposo, se limpian solas tras 30 segundos.",
      ],
      en: [
        "“Ask your Advisor” returns below “Plain words”: the general counsel first, then your question — and its wrapper now wears the hero's material, with your theme's glow.",
        "“Plain words” gets a finished presentation: each term lives in its own finished piece, its definition breathing — no longer loose text.",
        "Faro's search bars learn two manners: tap one and all its text is selected, ready to type over; leave one resting and it clears itself after 30 seconds.",
      ],
    },
  },
  {
    version: "1.3.350",
    date: "2026-11-20",
    level: "grande",
    topic: "atajos-mas-menos",
    title: { es: "Las puertas de Central", en: "Central's doors" },
    points: {
      es: [
        "Toca el + o el − de Central y elige cómo anotar: Anotar, Escribir, Lista o Escanear — cada puerta abre directo en su modo.",
        "Los gestos de los botones aprenden las puertas: mantener, doble toque o deslizar el dedo puede abrir Escribir, Lista o Escanear sin pasos intermedios.",
        "Todo se asigna en Ajustes → Atajos de Central, con los botones de captura y el de Pagos bien separados; el botón de Pagos también acepta deslizar hacia Me Deben, Debo, Cuotas o Préstamos.",
      ],
      en: [
        "Tap Central's + or − and choose how to add: Note it, Write, List or Scan — each door opens straight into its mode.",
        "The buttons' gestures learn the doors: hold, double tap or swipe can open Write, List or Scan with no steps in between.",
        "Everything is assigned in Settings → Central shortcuts, with the capture buttons and the Pagos button kept well apart; the Pagos button also takes a swipe to Owed to me, I owe, Plans or Loans.",
      ],
    },
  },
  {
    version: "1.3.349",
    date: "2026-11-20",
    level: "menor",
    title: { es: "La fila que cabe", en: "The row that fits" },
    points: {
      es: [
        "Escribir, Lista y Escanear ya caben dentro de su caja en cualquier teléfono: su fila es completa y las pastillas nunca se salen.",
      ],
      en: [
        "Write, List and Scan now fit inside their box on any phone: the row is fully theirs and the pills never spill out.",
      ],
    },
  },
  {
    version: "1.3.348",
    date: "2026-11-20",
    level: "menor",
    topic: "preguntar-asesor",
    title: { es: "La caja que respira", en: "The box that breathes" },
    points: {
      es: [
        "La caja de Preguntar al Asesor crece con lo que escribes, para que veas tu pregunta entera.",
        "Al preguntar, la caja vuelve a su tamaño y tu pregunta queda en la respuesta.",
      ],
      en: [
        "The Ask your Advisor box grows as you write, so you can see your whole question.",
        "When you ask, the box returns to its size and your question lives in the answer.",
      ],
    },
  },
  {
    version: "1.3.347",
    date: "2026-11-20",
    level: "menor",
    topic: "captura-mesa",
    title: { es: "La mesa, contra lo vivo", en: "The table, against the live books" },
    points: {
      es: [
        "La mesa de revisión ahora guarda contra tus libros vivos: si corregiste algo en otro lugar con la mesa abierta, tu corrección ya no se pierde.",
        "La barra de listas en bache ahora cabe en cualquier teléfono, y los consejos del Manual cuentan la verdad entera: los borradores viajan con tu libro y las recompensas de un escaneo entran directas a su tarjeta.",
      ],
      en: [
        "The review table now saves against your live books: fix something elsewhere while the table is open, and your fix is never lost.",
        "The batch bar now fits any phone, and the Manual's tips tell the whole truth: drafts travel with your book, and a scan's rewards go straight onto their card.",
      ],
    },
  },
  {
    version: "1.3.346",
    date: "2026-11-20",
    level: "grande",
    topic: "novedades",
    title: { es: "Novedades y Acerca de", en: "What's new and About" },
    points: {
      es: [
        "Cada cambio importante de Faro llega ahora con su nota: la ves una vez al abrir, como esta, y después vive en Ajustes.",
        "En Ajustes → Novedades están las notas de las versiones recientes, para releerlas cuando quieras.",
        "Y el Acerca de cuenta qué es Faro y qué busca, con la versión al pie.",
      ],
      en: [
        "Every major change in Faro now arrives with its note: you see it once when you open the app, like this one, and then it lives in Settings.",
        "In Settings → What's new you'll find the notes of recent versions, to re-read whenever you like.",
        "And About tells what Faro is and what it seeks, with the version at its foot.",
      ],
    },
  },
  {
    version: "1.3.345",
    date: "2026-11-20",
    level: "grande",
    topic: "preguntar-asesor",
    title: { es: "Preguntar al Asesor", en: "Ask your Advisor" },
    points: {
      es: [
        "El Asesor responde preguntas en tus palabras: «¿puedo gastar $100 en zapatos?», «¿cuánto puedo sacar sin tocar mis ahorros?», «¿cuánto me queda?».",
        "Cada respuesta es un cálculo de tu libro, con sus piezas a la vista — Faro no inventa cifras.",
        "Si la respuesta es un gasto, «Registrarlo» lo deja en la bandeja para revisarlo.",
      ],
      en: [
        "Your Advisor answers questions in your own words: “can I spend $100 on shoes?”, “how much can I take out without touching my savings?”, “how much is left?”.",
        "Every answer is a calculation from your book, with its pieces in sight — Faro never makes numbers up.",
        "If the answer is a purchase, “Register it” leaves it in the tray for review.",
      ],
    },
  },
  {
    version: "1.3.344",
    date: "2026-11-20",
    level: "grande",
    title: { es: "La moneda invitada", en: "The guest currency" },
    points: {
      es: [
        "Toca dos veces la monedita y todo Faro se lee en otra moneda — euros, pesos, la que elijas entre 16 — sin tocar una sola línea de tu libro.",
        "Es solo lectura: tu dinero sigue viviendo en dólares y córdobas, y Faro siempre reabre en tu moneda oficial.",
      ],
      en: [
        "Double-tap the little coin and all of Faro reads in another currency — euros, pesos, your pick among 16 — without touching a single line of your book.",
        "It's read-only: your money keeps living in dollars and córdobas, and Faro always reopens in your official currency.",
      ],
    },
  },
  {
    version: "1.3.343",
    date: "2026-11-20",
    level: "menor",
    title: { es: "El Excel entra por la misma puerta", en: "Excel comes in the same door" },
    points: {
      es: [
        "El importador del banco lee también tus Excel: te muestra el mapa de columnas antes que las filas, y las filas de total quedan fuera, contadas en voz alta.",
      ],
      en: [
        "The bank importer also reads your Excel files: it shows you the column map before the rows, and total rows stay out, counted out loud.",
      ],
    },
  },
  {
    version: "1.3.342",
    date: "2026-11-20",
    level: "menor",
    title: { es: "Pegar una lista", en: "Paste a list" },
    points: {
      es: [
        "Pega la lista del día — una compra por línea, con monto o sin él — y Faro la reparte en borradores en la bandeja, para revisarlos en la mesa.",
      ],
      en: [
        "Paste the day's list — one purchase per line, amount or not — and Faro splits it into drafts in the tray, ready for the review table.",
      ],
    },
  },
  {
    version: "1.3.340",
    date: "2026-11-20",
    level: "grande",
    title: { es: "Escribir como pienso", en: "Write as I think" },
    points: {
      es: [
        "Escribe «pagué 200 de luz y 150 de agua» y Faro lo entiende: dos borradores en la bandeja, con sus dudas dichas.",
        "Lo que no entiende, lo pregunta en la mesa — nunca guarda en silencio.",
      ],
      en: [
        "Write “I paid 200 for power and 150 for water” and Faro understands: two drafts in the tray, with their doubts spoken.",
        "What it doesn't understand, it asks at the table — it never saves in silence.",
      ],
    },
  },
  {
    version: "1.3.339",
    date: "2026-11-20",
    level: "menor",
    title: { es: "La carpeta de Cuotas", en: "The Dues folder" },
    points: {
      es: [
        "Las cuotas archivadas tienen su carpeta en Debo, con su récord y el botón Mover para reactivarlas.",
      ],
      en: [
        "Archived dues have their own folder in Dues, with their record and the Move button to bring them back.",
      ],
    },
  },
  {
    version: "1.3.337",
    date: "2026-11-20",
    level: "menor",
    title: { es: "El lector gira el papel", en: "The reader turns the paper" },
    points: {
      es: [
        "Si la foto de un recibo sale de lado, el lector ahora gira el papel solo hasta leerlo.",
      ],
      en: [
        "If a receipt photo comes out sideways, the reader now turns the paper by itself until it reads.",
      ],
    },
  },
  {
    version: "1.3.331",
    date: "2026-11-19",
    level: "grande",
    title: { es: "La bandeja y la mesa", en: "The tray and the table" },
    points: {
      es: [
        "Todo lo que Faro captura — recibos escaneados y más — cae primero en la bandeja: una mesa de revisión donde cada duda trae su herramienta para corregirla.",
        "Nada entra a tu libro sin pasar por tus ojos.",
      ],
      en: [
        "Everything Faro captures — scanned receipts and more — lands first in the tray: a review table where every doubt carries its own tool to fix it.",
        "Nothing enters your book without passing your eyes.",
      ],
    },
  },
];

/** Compara dos versiones «1.3.345» por partes: -1, 0 o 1. */
export function cmpVersion(a: string, b: string): number {
  const pa = a.split(".").map((n) => parseInt(n, 10) || 0);
  const pb = b.split(".").map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d !== 0) return d < 0 ? -1 : 1;
  }
  return 0;
}

/** Las notas que el usuario aún no ha visto: seen < versión ≤ current. */
export function newsBetween(seen: string, current: string): NewsEntry[] {
  return NEWS.filter((n) => cmpVersion(n.version, seen) > 0 && cmpVersion(n.version, current) <= 0);
}

/** El anuncio de la primera apertura: la nota GRANDE más nueva entre lo
 * no visto — una sola tarjeta, nunca una pila. Si solo hubo cambios
 * menores, silencio (null): viven en Ajustes. */
export function announcementFor(seen: string, current: string): NewsEntry | null {
  const fresh = newsBetween(seen, current);
  return fresh.find((n) => n.level === "grande") ?? null;
}

/** TODAS las notas grandes sin ver (1.3.385, Oscar): el anuncio las
 * ofrece como SERIE — de la más nueva a la más vieja, cada una con su
 * puerta — en vez de anunciar solo la más nueva y dejar las demás
 * mudas en el pliegue. announcementFor sigue siendo la primera de
 * esta lista (su cerca lo clava); la serie es la que la tarjeta
 * presenta. Las menores nunca entran en el anuncio: viven en Ajustes. */
export function announcementsFor(seen: string, current: string): NewsEntry[] {
  return newsBetween(seen, current).filter((n) => n.level === "grande");
}

export interface NewsSummary {
  title: { es: string; en: string };
  points: { es: string[]; en: string[] };
}

/** LAS LÍNEAS DEL RESUMEN, UNA POR CAMBIO (ola de Novedades,
 * fallo de Oscar del 2026-12-25): la hoja fundía los títulos
 * de varias versiones en una sola línea bajo «Cambios
 * menores», cortada con «y más cambios menores», y así no se
 * sabía qué cambió ni si fue arreglo o añadidura. Ahora cada
 * cambio del tramo lleva su línea propia: su primer punto
 * verdadero — el que trae el contexto y la frase para
 * probarlo — con su clase marcada delante cuando la nota la
 * trae. El punto medio de oro que Oscar pidió manda en el
 * largo: pasadas cinco líneas, las demás no se funden en una
 * frase falsa — una última línea cuenta las que quedan y
 * dice dónde vive cada una con la suya. */
export function summaryLinesFor(fresh: NewsEntry[], lang: "es" | "en"): string[] {
  const oldestFirst = [...fresh].reverse();
  const mismoTexto = (a: string, b: string): boolean => a.replace(/[.\s]+$/, "").toLowerCase() === b.replace(/[.\s]+$/, "").toLowerCase();
  const MAX = 5;
  const linea = (n: NewsEntry): string => {
    const pts = n.points[lang];
    const cuerpo = pts.find((p) => !mismoTexto(p, n.title[lang])) ?? n.title[lang];
    return n.clase ? `${newsClassLabel(n.clase, lang)} · ${cuerpo}` : cuerpo;
  };
  const lineas = oldestFirst.slice(0, MAX).map(linea);
  if (oldestFirst.length > MAX) {
    const quedan = oldestFirst.length - MAX;
    lineas.push(lang === "es"
      ? `y ${quedan} cambio${quedan === 1 ? "" : "s"} más, cada uno con su línea en Ajustes, en Novedades.`
      : `and ${quedan} more change${quedan === 1 ? "" : "s"}, each with its own line in Settings, under What's new.`);
  }
  return lineas;
}

/** El resumen de un tramo sin grandes (1.3.533, fallo de Oscar): si entre
 * lo no visto no hay ninguna nota grande pero sí menores, el tramo se
 * presenta UNA vez al abrir como una sola tarjeta, con UNA LÍNEA POR
 * CAMBIO (summaryLinesFor), leídas de la más vieja a la más nueva.
 * Con alguna grande dentro manda la serie de grandes y esto calla
 * (null); sin nada nuevo, también. La forma fundida original — los
 * títulos resumidos en un punto, cortado con «y más cambios
 * menores» — murió con la ola de Novedades (fallo de Oscar del
 * 2026-12-25): esa línea era la que su captura mostraba.
 * ESCUDRIÑIO · FRENTE E (1.3.612): EL TÍTULO NOMBRA EL TEMA, NO EL
 * TRAMO — la tarjeta ya dice «Novedades · {versión}» en su línea de
 * arriba, y el título «De la X a la Y» repetía los números sin decir
 * de qué trata el cambio. Prohibido ese formato como título: con una
 * sola menor, el título es el suyo; con varias del mismo territorio
 * (un solo tema entre todas), el título es el nombre de ese tema en
 * el Manual; con varias de territorios mezclados, el tema verdadero
 * que comparten es ser cambios menores, y el punto de abajo los
 * nombra uno a uno. La versión vive solo en el encabezado. */
export function summaryFor(seen: string, current: string): NewsSummary | null {
  const fresh = newsBetween(seen, current);
  if (fresh.length === 0 || fresh.some((n) => n.level === "grande")) return null;
  const oldestFirst = [...fresh].reverse();
  const theme = (lang: "es" | "en"): string => {
    if (oldestFirst.length === 1) return oldestFirst[0].title[lang];
    const topics = new Set(oldestFirst.map((n) => n.topic).filter(Boolean));
    if (topics.size === 1) {
      const tp = findTopic([...topics][0]);
      if (tp) return tp.title[lang === "es" ? 0 : 1];
    }
    return lang === "es" ? "Cambios menores" : "Smaller changes";
  };
  /* 1.3.892 (fallo de Oscar, 2026-12-14, ley de envoltorio: redundancia
   * cero) sigue gobernando por línea: la línea de cada cambio es su
   * primer punto que no repite su propio título, como summaryLinesFor
   * lo cose; título de la tarjeta y línea nunca dicen lo mismo en el
   * tramo de una sola menor, que era su espécimen. La fusión de
   * títulos en un solo punto (con su gramática de la coma de la
   * 1.3.857) murió con la ola de Novedades: ya no hay frase fundida
   * cuya gramática guardar. */
  const title = { es: theme("es"), en: theme("en") };
  return {
    title,
    points: { es: summaryLinesFor(fresh, "es"), en: summaryLinesFor(fresh, "en") },
  };
}

/** Cuántas notas recientes guarda el pliegue (1.3.354, Oscar). */
export const NEWS_KEEP = 10;

/** Las notas que el pliegue MUESTRA (1.3.354, Oscar): las NEWS_KEEP más
 * recientes, en su orden — MÁS cualquier nota que el usuario aún no ha
 * visto (su versión es mayor que la última vista en este teléfono):
 * una nota no vista nunca desaparece sin verse; convive junto a las
 * diez hasta que se ve. Sin marca de visto (seen null: instalación o
 * sin almacenamiento), el pliegue muestra las diez recientes. */
export function visibleNews(seen: string | null, born?: string | null): NewsEntry[] {
  /* 1.3.858 · NADIE HEREDA LA HISTORIA (Oscar, 2026-12-10): quien
   * llega nuevo no recibe las novedades de antes de llegar, ni en
   * tarjeta ni en el pliegue. Su versión de nacimiento en este
   * teléfono es el suelo; solo lo que salga usándola es suyo. Sin
   * marca de nacimiento (quien ya estaba), todo como siempre. */
  const suyas = born ? NEWS.filter((n) => cmpVersion(n.version, born) > 0) : NEWS;
  return suyas.filter((n, i) => i < NEWS_KEEP || (seen != null && cmpVersion(n.version, seen) > 0));
}

/** La fecha de una nota en voz humana CON año (envío de Inspiration,
 * 2026-12-06): Novedades es superficie de registro, así que su fecha
 * se dice entera («5 dic 2026» / «Dec 5, 2026»), nunca en ISO. */
const NEWS_MONTHS: { es: string[]; en: string[] } = {
  es: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};
export function newsDateLabel(iso: string, lang: "es" | "en"): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return iso;
  const month = NEWS_MONTHS[lang][Number(m[2]) - 1] ?? m[2];
  const day = String(Number(m[3]));
  return lang === "en" ? `${month} ${day}, ${m[1]}` : `${day} ${month} ${m[1]}`;
}
