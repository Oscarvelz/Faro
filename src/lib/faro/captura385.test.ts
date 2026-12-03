/* captura385 — EL ANUNCIO OFRECE TODAS (1.3.385, Oscar): el pliegue ya
 * guardaba toda nota no vista junto a las diez, pero el anuncio de la
 * primera apertura presentaba SOLO la grande más nueva — quien se
 * perdía tres actualizaciones importantes veía una y las otras dos
 * quedaban mudas. Desde esta ola el anuncio es una SERIE: todas las
 * grandes sin ver, de la más nueva a la más vieja, navegable (flechas
 * y deslizar), cada tarjeta con la puerta de su nota cuando la nota
 * nombra un lugar. Terminar la serie — o tomar una puerta — marca la
 * versión como vista; cerrarla sin terminar no marca nada.
 * (1.3.545, fallo de Oscar con su foto: la serie volvía a salir en cada
 * apertura y quien no quería revisarlas todas era perseguido — desde
 * esta ola la ✕ TAMBIÉN marca visto y un aviso breve dice dónde quedan
 * las notas: en Ajustes → Novedades. La doctrina de la ✕ sin marca
 * queda reemplazada; la serie y su orden no cambian.)
 *
 * La cerca clava: la serie completa y en orden; announcementFor como
 * su primera; las menores jamás en la serie; y las superficies (el
 * shell anuncia con la serie; el dock rinde navegación, puerta y
 * cierre sin marcar). */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { announcementFor, announcementsFor } from "./novedades.ts";
import { FARO_VERSION } from "./build-version.ts";

const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");

test("385 · la serie ofrece TODAS las grandes sin ver, en orden", () => {
  const serie = announcementsFor("1.3.344", FARO_VERSION);
  assert.ok(serie.length > 3, `la serie trae la pila entera (${serie.length})`);
  assert.equal(serie[0].version, "1.3.560"); // la más nueva primero (1.3.560, el «¿cómo voy?» del programa de cobertura — el Asesor oye la lectura del mes en sus formas llanas, coloquiales y técnicas (el «pinta», la plata, las finanzas, el «how do I stand?»), la lectura sigue hablando última tras todo objeto nombrado, y el «¿cómo voy a pagar…?» de futuro calla en vez de recibir el titular; antes la 1.3.559, la queda del programa de cobertura — el Asesor contesta la queda del mes con su resta (entró, salió, queda) y la del año como proyección con el supuesto dicho, oye el «qué me queda», el «no me queda nada» y el sustantivo «mi queda», y calla la queda del mes que viene, la pasada, la de otra persona y el «queda por pagar»; antes la 1.3.558, lo libre del programa de cobertura — el Asesor corre la resta nombrada pieza por pieza (saldo menos apartado menos lo que vence en 14 días menos el colchón por cubrir), el marco «sin tocar» manda sobre la suma total y sobre el ritmo de hoy, la trampa de ahorros oye el marco entero en inglés y el dinero libre de otra persona se declara falta; antes la 1.3.557, el chequeo de un gasto del programa de cobertura — el Asesor oye el «¿puedo comprar…?» que la reparación volvía «compra», el «¿tengo para gastar…?» con su cosa nombrada se juzga contra el mes y no contra el ritmo de hoy, la forma técnica «¿es viable…?» clasifica y marca su registro, y el chequeo puesto en el mes que viene calla en vez de contestar con la queda de este mes; antes la 1.3.556, la meta del programa de cobertura — el Asesor camina el aporte traído hasta la fecha y dice si llegas y qué ritmo haría falta, la meta de meses de colchón se mide contra el mes esencial y no contra tres dólares, la meta se oye dicha en letras y el cuándo del juntar contesta, y la cosa nombrada sin precio se declara con su dato ausente en vez de callar; antes la 1.3.555, el respaldo del programa de cobertura — el Asesor mide el guardado en tiempo con las dos cifras a la vista y lo dice en su unidad verdadera: días si no llega al mes entero, semanas si las pides, oye el «aguanto» de primera persona, el estar sin trabajar y el «backup», y declara el respaldo de otra persona en vez de servir el tuyo, por su orden; antes la 1.3.554, los ahorros del programa de cobertura — el Asesor contesta el bolsillo nombrado con su cifra y el total al lado, el flujo lleva su mes nombrado y calla el mes que el libro no cubre, sacar y meter se caminan contra el guardado, la suficiencia se mide contra la vara del colchón y la que trae su blanco puesto queda en la meta, y el rendimiento, la tasa del guardado y el ahorro de otra persona se declaran dato que falta en vez de servirse el total; antes la 1.3.553, la historia del programa de cobertura — el Asesor suma el período con su filtro y lo nombra con su conteo, resta con excepción que re-incluye y une dos ciudadanos con sus subtotales, oye los verbos ingleses de cobrar y el «gas» por la gasolina, y declara el alcance del libro cuando el tiempo pedido queda fuera; antes la 1.3.552, la prueba del mes del programa de cobertura — el Asesor camina los pagos día a día y nombra el conflicto con su día, distingue el problema del día del problema del mes, oye el pago en un día y el «mañana» en los dos idiomas, y la declaración con el gasto por delante y el mes con gasto traído se caminan con su premisa, por su orden; antes la 1.3.551, la proyección del programa de cobertura — el Asesor suma el guardado de hoy con los aportes que caben hasta la fecha y dice el supuesto, oye la cadencia pelada y la diaria en los dos idiomas, y la llegada al ritmo sin fecha es suya mientras la llegada con meta y fecha queda en la meta, por su orden; antes la 1.3.550, el seguimiento del programa de cobertura — el hilo sigue la pregunta cambiando un solo eje, la corrección y la revocación se oyen en los dos idiomas y el seguimiento suelto calla sin adivinar, por su orden; antes la 1.3.549, la compuesta del programa de cobertura — dos preguntas en una se contestan las dos, la mitad que no se puede contestar se nombra en voz alta y el «¿me alcanza para…?» oye su cuota nombrada y su premisa protegida, por su orden; antes la 1.3.548, el puente del programa de cobertura — cada cifra que ya vive en un área llega con su puerta, el hipotético sobre la tarjeta se construye y el sinónimo hablado nombra solo ciudadanos que el libro ha usado, por su orden; antes la 1.3.547, el programa de cobertura sin oído — la Regla de los 50 sobre las familias: gustos cruza el dinero libre con la guía y dice la capacidad verdadera, la agenda oye sus horizontes y dice vencida la vencida, y la instancia pendiente deja de leerse como pago, por su orden; antes la 1.3.544, el registro de la persona — el Asesor guarda lo que le compartes de ti y de tu gente y contesta desde ahí, con su puerta en Cuenta junto a los dos nombres, por su fallo; antes la 1.3.542, Central en reposo y la flecha al fondo — sin ficha encendida la lista de los lentes no se enseña y la gemela de subir lleva al fondo, por su fallo con fotos; antes la 1.3.541, el Asesor distingue lo que se parece — las siete fronteras de pares, la ronda 2 y el encargo de meta y falta publicados como un solo cuerpo por el sí de Oscar y el consejo de Hark: con las mismas frases el oído en vivo se equivocaba 456 veces y este 245, y ninguna cerca cedió; antes la 1.3.540, los datos de ejemplo que muestran todo Faro — el arco relativo que rueda al mes en curso y habita Presupuestos, la Lista de espera y la Bitácora, por su fallo; antes la 1.3.539, la última compra oída como la preguntas y la IA genérica sin marcas, por su fallo; antes la 1.3.538, la pregunta de muestra rota entre doce del mismo largo, por su fallo; antes la 1.3.537, tu Asesor puede tener nombre — el renombre por chat en primera persona, la ranura en Cuenta y las respuestas sobre sí mismo, por su fallo; antes la 1.3.536, tu pregunta se reedita al tocarla — el lápiz se va y la X cierra, por su fallo; antes la 1.3.535, el Asesor te saluda por tu nombre — la lista cerrada del nombre se amplía por su fallo; antes la 1.3.534, tu ajuste de siempre a un toque — la puerta que aprende, encargada por Oscar; antes la 1.3.533, las novedades que se presentan solas — la ola del fallo de Oscar: lo pedido nace grande y el tramo sin grandes se resume en un punto; antes la 1.3.532, la ciudad de Cyberpunk que vuelve a verse; antes la 1.3.472, la grande de la Ola 73 del banco — la frontera, dicha en voz alta; antes la 1.3.464 de la Ola 69 — la tasa de ahorro contra la referencia, la 1.3.461 de la Ola 68 — el cargo suelto, la 1.3.460 de las cazas del teléfono de la Rama, la 1.3.459 del relato con su tiempo, la 1.3.457 del Asesor que oye las erratas en los escalones del agente, la 1.3.456 de la caja que obedece, la 1.3.455 de la calma al escribir, la 1.3.454 de la campaña de mutaciones, la 1.3.453 del área de ahorros mapeada, la 1.3.452 del paquete 57–60 del banco, la 1.3.450 de las figuras que se dibujan, la 1.3.448 de crear preguntando, la 1.3.447 del Asesor que obedece, la 1.3.446 de programar contándolo, la 1.3.445 del relato que se asienta, la 1.3.420 del Manual premium, y antes la 1.3.408 — la expectativa se mueve con cada grande, y la de la 408 quedó desactualizada en silencio hasta que la suite de la 409 corrió con el sello ya en 1.3.408)
  assert.ok(serie.every((n) => n.level === "grande"), "solo grandes: las menores viven en Ajustes");
  const vs = serie.map((n) => n.version);
  assert.deepEqual(vs, [...vs].sort().reverse(), "de la más nueva a la más vieja");
  assert.ok(!vs.includes("1.3.384") && !vs.includes("1.3.385"), "las menores del tramo no entran");
  // announcementFor sigue siendo la primera de la serie.
  assert.equal(announcementFor("1.3.344", FARO_VERSION)?.version, serie[0].version);
  // Nada sin ver → serie vacía (silencio).
  assert.deepEqual(announcementsFor(FARO_VERSION, FARO_VERSION), []);
  // Las grandes sin ver desde la 1.3.400 vista: la 1.3.408, la 1.3.420,
  // la 1.3.445, la 1.3.446, la 1.3.447, la 1.3.448, la 1.3.450, la
  // 1.3.452, la 1.3.453, la 1.3.454, la 1.3.455, la 1.3.456, la 1.3.457, la 1.3.459, la 1.3.460, la 1.3.461, la 1.3.464, la 1.3.472, la 1.3.528, la 1.3.529, la 1.3.530, la 1.3.531, la 1.3.532, la 1.3.533, la 1.3.534, la 1.3.535, la 1.3.536, la 1.3.537, la 1.3.538, la 1.3.539, la 1.3.540, la 1.3.541, la 1.3.542 y la 1.3.544, en orden — la serie las ofrece todas, como manda esta cerca. (La 533 subió las 528–531 a grandes: eran funciones pedidas por Oscar que habían nacido menores en la sequía.)
  const una = announcementsFor("1.3.400", FARO_VERSION);
  assert.deepEqual(una.map((n) => n.version), ["1.3.560", "1.3.559", "1.3.558", "1.3.557", "1.3.556", "1.3.555", "1.3.554", "1.3.553", "1.3.552", "1.3.551", "1.3.550", "1.3.549", "1.3.548", "1.3.547", "1.3.544", "1.3.542", "1.3.541", "1.3.540", "1.3.539", "1.3.538", "1.3.537", "1.3.536", "1.3.535", "1.3.534", "1.3.533", "1.3.532", "1.3.531", "1.3.530", "1.3.529", "1.3.528", "1.3.472", "1.3.464", "1.3.461", "1.3.460", "1.3.459", "1.3.457", "1.3.456", "1.3.455", "1.3.454", "1.3.453", "1.3.452", "1.3.450", "1.3.448", "1.3.447", "1.3.446", "1.3.445", "1.3.420", "1.3.408"]);
});

test("385 · las superficies: el shell anuncia la serie; el dock la rinde entera", () => {
  const shell = read("../../components/faro/shell.tsx");
  assert.match(shell, /announcementsFor\(seen, FARO_VERSION\)/);
  assert.match(shell, /topic: entry\.topic/);
  const dock = read("../../components/faro/bank-dock.tsx");
  for (const anchor of ["news-card", "news-ok", "news-next", "news-prev", "news-count", "news-door", "news-close"]) {
    assert.ok(dock.includes(`data-anchor="${anchor}"`), anchor);
  }
  // La puerta y el Entendido final marcan visto; desde la 1.3.545 la ✕
  // también marca (fallo de Oscar: la serie no insiste).
  assert.match(dock, /localStorage\.setItem\("faro-news-seen", news\.current\)/);
  assert.match(dock, /goTopic\(doorTopic\.id, doorGo, "news"\)/);
});
