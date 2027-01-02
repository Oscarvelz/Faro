/* 1.3.346 — Novedades y Acerca de (orden de Oscar, 2026-11-20).
 * Cada cambio mayor llega con su nota; la cerca mayor de esta entrega
 * es contra el olvido: la versión vigente SIEMPRE tiene su nota, así
 * ninguna entrega futura nace muda. Y la lógica del anuncio es pura:
 * una sola tarjeta, solo si hay algo grande sin ver. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { FARO_VERSION } from "./build-version.ts";
import { NEWS, announcementFor, cmpVersion, newsBetween } from "./novedades.ts";

const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");

test("346 · la versión vigente tiene su nota — ninguna entrega nace muda", () => {
  const mine = NEWS.find((n) => n.version === FARO_VERSION);
  assert.ok(mine, `NEWS no trae nota para ${FARO_VERSION}`);
  // La 1.3.346, la entrega que estrenó las novedades, se anuncia
  // (grande). Las entregas siguientes eligen su nivel con honestidad:
  // la 1.3.347 es menor — una cura sin superficie nueva no se anuncia.
  const debut = NEWS.find((n) => n.version === "1.3.346");
  assert.equal(debut!.level, "grande", "la entrega que estrena las novedades se anuncia");
});

test("346 · las notas van de la más nueva a la más vieja, sin repetir versión", () => {
  const seen = new Set<string>();
  for (let i = 0; i < NEWS.length; i++) {
    assert.ok(!seen.has(NEWS[i].version), `versión repetida: ${NEWS[i].version}`);
    seen.add(NEWS[i].version);
    if (i > 0) assert.ok(cmpVersion(NEWS[i - 1].version, NEWS[i].version) > 0, "orden descendente");
  }
});

test("346 · cada nota habla los dos idiomas, con 1–4 puntos por idioma y el mismo conteo", () => {
  for (const n of NEWS) {
    assert.ok(n.title.es.length > 0 && n.title.en.length > 0, n.version);
    assert.equal(n.points.es.length, n.points.en.length, n.version);
    assert.ok(n.points.es.length >= 1 && n.points.es.length <= 4, n.version);
    assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(n.date), n.version);
    if (n.level === "grande") assert.ok(n.points.es.length >= 2, `grande con un solo punto: ${n.version}`);
  }
});

test("346 · cmpVersion compara por partes", () => {
  assert.equal(cmpVersion("1.3.346", "1.3.345"), 1);
  assert.equal(cmpVersion("1.3.345", "1.3.346"), -1);
  assert.equal(cmpVersion("1.3.345", "1.3.345"), 0);
  assert.equal(cmpVersion("1.4.0", "1.3.999"), 1);
});

test("346 · el anuncio: una sola tarjeta, la grande más nueva sin ver", () => {
  // Nada sin ver → silencio.
  assert.equal(announcementFor(FARO_VERSION, FARO_VERSION), null);
  // Desde la 344: lo grande sin ver más nuevo manda. Era la 346 en su ola;
  // la sucedieron la 350, la 1.3.351, la 1.3.353 («Una sola selección»), la
  // 1.3.355 («El Asesor responde mucho más»), la 1.3.356 («Avisos y pago
  // automático»), la 1.3.357 («La lista-plan»), la 1.3.360 («La lista de
  // espera»), la 1.3.362 («Compartir con Faro»), la 1.3.365 («Tu saldo,
  // día a día»), la 1.3.366 («El vigilante de fijos»), la 1.3.367
  // («La Bitácora»), la 1.3.369 («Tus preguntas, a la mano») y la
  // 1.3.379 («El Manual, con forma»), la 1.3.380 («El Asesor sigue
  // la conversación»), la 1.3.382 («Buscar encuentra; preguntar, al
  // Asesor») y la 1.3.383 («El Asesor, con todo su banco») y la
  // 1.3.400 («El Asesor recuerda la conversación»), la 1.3.408
  // («La cámara del widget») y la 1.3.420 («El Manual, con forma
  // nueva y su primera figura») y la 1.3.445 («El relato que se
  // asienta») y la 1.3.446 («Programar contándolo») y la 1.3.447
  // («El Asesor también obedece») y la 1.3.448 («Crear
  // preguntando»), del puerto de la Rama Agente, grandes, y la
  // 1.3.450 («Las figuras se dibujan»), la 1.3.452 («Cada monto
  // obedece a su verbo»), la 1.3.453 («El área de ahorros, mapeada
  // entera»), la 1.3.454 («Tu ortografía ya no mata la pregunta») y la
  // 1.3.455 («Escribir ya no se pega») y la
  // 1.3.456 («La caja obedece») y la
  // 1.3.457 («El Asesor oye tus erratas»), la
  // 1.3.459 («El relato, con su tiempo»), la
  // 1.3.460 («Las órdenes también se oyen») y la
  // 1.3.461 («Pregunta por un cargo suelto») y la
  // 1.3.464 («Tu tasa de ahorro, contra la referencia») y la
  // 1.3.472 («La frontera, dicha en voz alta») y la
  // 1.3.532 («La ciudad de Cyberpunk vuelve a verse») y la
  // 1.3.533 («Las novedades se presentan solas») — esta expectativa se
  // mueve con cada nota grande nueva, a propósito. (La 408 la dejó
  // desactualizada en silencio: su suite corrió con el sello en 1.3.407 y
  // la expectativa vieja pasaba por el tope; la enfocada de la 409 la cazó.)
  // 1.3.535 («El Asesor te saluda por tu nombre»), la
  // 1.3.536 («Tu pregunta se reedita al tocarla») y la
  // 1.3.539 («La última compra, oída como la preguntas») y la
  // 1.3.540 («Los datos de ejemplo muestran todo Faro») y la
  // 1.3.541 («El Asesor distingue lo que se parece») y la
  // 1.3.544 («El Asesor te conoce: tu registro») y la
  // 1.3.547 («Gustos con su cruce, y lo que viene dicho entero») y la
  // 1.3.548 («El puente: cada cifra te lleva a su casa») y la
  // 1.3.549 («Dos preguntas en una, las dos contestadas») y la
  // 1.3.550 («El hilo no se pierde: el Asesor sigue tu pregunta») y la
  // 1.3.553 («Tu historia, completa: cuánto fue, en qué y en qué período») y la
  // 1.3.552 («La prueba del mes, completa: si te alcanza, qué día aprieta y tu punto más bajo») y la
  // 1.3.554 («Tus ahorros, completos: cuánto tienes, cuánto apartas y si te alcanza») y la
  // 1.3.555 («Tu respaldo, medido en tiempo: cuánto te dura lo que tienes») y la
  // 1.3.556 («Tu meta, caminada: si llegas, cuánto falta y en cuánto tiempo») y la
  // 1.3.557 («El chequeo de un gasto, en todas sus formas») y la
  // 1.3.559 («La queda, del mes y del año») y la
  // 1.3.560 («El «¿cómo voy?», en todas sus formas») y la
  // 1.3.563 («Lo más grande y lo más pequeño, con su alcance») y la
  // 1.3.567 («El envío que se propone, no se impone») y la
  // 1.3.568 («El mundo que no pasó, medido») y la
  // 1.3.569 («Tus deudas, planas y sin disfraz») y la
  // 1.3.580 («El año tiene dos puntas y la media ya se pide por su nombre») y la
  // 1.3.587 («El ranking corona en las dos direcciones») y la
  // 1.3.640 («El rediseño y el plan de envoltorio») y la
  // 1.3.667 («La ventana de avisos se abre con un gesto») y la
  // 1.3.678 («La misma pregunta, en su tiempo») y la
  // 1.3.681 («La mente del Asesor por fin baja») y la
  // 1.3.713 («La ciudad de siempre, visible») — la grande más nueva es la 713; antes la 706 («Las cantidades enteras, sin ceros»); antes la 705 («El presupuesto nace en su chip»); antes la 704 («La ciudad se ve, y se queda quieta»); antes la 703 («La meta dice su blanco»); antes la 702 («Tu palabra manda: el nombre y la respuesta»); antes la 701 («El calendario se mueve con tu teléfono»); antes la 700 («La ventana entra entera y la mente dice su fallo»); antes la 683 («El bolsillo aterriza exacto»); antes la 682 («La ventana entera se mueve, y los iconos dicen su nombre»); antes la 681; antes la 678; antes la 674 («Queda rehecha y las fechas en voz humana»); antes la 672 («La ventana se abre sin pelear con el teléfono»); antes la 667; antes la 662 («Lo nuevo te llega solo, y la ventana obedece»); antes la 660 («La ventana de avisos, acabada»); antes la 640; la 543 nació menor: la cura de un defecto señalado.
  // ENMIENDA 1.3.906: la cadena sigue — la 1.3.902 («El Asesor te saluda por tu
  // nombre», grande) y la 1.3.904 («El Asesor entiende muchas más de tus
  // preguntas», grande, la capa de lecturas); la 903, la 905 y la 906 nacieron
  // menores. La expectativa de abajo nombra la grande más nueva: la 904. La
  // enmienda llega tarde a propósito declarado: la ola 904 debió moverla y su
  // batería la dejó pasar dentro del conjunto; esta ola la pone al día.
  // ENMIENDA 1.3.919: la cadena sigue — la 1.3.917 («Un lector de recibos
  // nuevo y mucho más capaz», grande, el motor nuevo del escáner); la 907
  // a la 916 y la 918 nacieron menores. La expectativa de abajo nombra la
  // grande más nueva: la 917. La enmienda llega con la 919 y declara su
  // retraso: la corrida de la 917 corrió con el sello en 1.3.916, porque
  // el número de la ola se movió bajo ella a mitad de vuelo (la 916 la
  // tomó el traslado), y la expectativa vieja pasó por el tope, el mismo
  // accidente de la 408 que este archivo ya narra; la batería entera del
  // Constructor la cazó y la dejó nombrada a esta línea.
  // ENMIENDA 1.3.923: la cadena sigue — la 1.3.923 («Tus preguntas: el
  // Asesor ahora guarda sus respuestas», grande, orden de Oscar del
  // 2026-12-18) es la grande más nueva; la 918 y la 920 a la 922
  // nacieron menores. La expectativa de abajo nombra la 923.
  // ENMIENDA 1.3.926: la cadena sigue — la 924, la 925 y la 926 (el
  // escáner abre las fotos con dos fotos dentro) nacieron menores, así
  // que la grande más nueva sigue siendo la 923 y la expectativa no se
  // mueve; el pin queda re-fijado a la verdad del árbol en la 926.
  // ENMIENDA 1.3.927: la cadena sigue — la 927 (el escáner abre las
  // fotos HEIC de la cámara) también nació menor, así que la grande
  // más nueva sigue siendo la 923 y la expectativa no se mueve; el pin
  // queda re-fijado a la verdad del árbol en la 927.
  // ENMIENDA 1.3.928: la cadena sigue — la 928 (las puertas de borrado
  // de Folios) también nació menor, así que la grande más nueva sigue
  // siendo la 923 y la expectativa no se mueve; el pin queda re-fijado
  // a la verdad del árbol en la 928.
  // ENMIENDA 1.3.930: la cadena sigue — la 930 (la justificación y el
  // texto corto de las ventanas) también nació menor, así que la
  // grande más nueva sigue siendo la 923 y la expectativa no se
  // mueve; el pin queda re-fijado a la verdad del árbol en la 930.
  // ENMIENDA 1.3.931: la cadena sigue — la 931 (el paquete de forma
  // de Inspiration) también nació menor, así que la grande más
  // nueva sigue siendo la 923 y la expectativa no se mueve; el pin
  // queda re-fijado a la verdad del árbol en la 931.
  // ENMIENDA 1.3.936: la cadena sigue — la 936 (la ventana de
  // iconos de los borrados del Archivo) también nació menor, así
  // que la grande más nueva sigue siendo la 923 y la expectativa
  // no se mueve; el pin queda re-fijado a la verdad del árbol
  // en la 936.
  // ENMIENDA 1.3.937: la cadena sigue — la 937 (la tarjeta del
  // Archivo bajo la ley de envoltorio, con el paquete de textos
  // de Inspiration) también nació menor, así que la grande más
  // nueva sigue siendo la 923 y la expectativa no se mueve; el
  // pin queda re-fijado a la verdad del árbol en la 937.
  // ENMIENDA 1.3.948: la cadena se mueve — la 948 (LOS SOBRES)
  // nace GRANDE, así que la grande más nueva pasa a ser la 948
  // y la expectativa se re-fija a la verdad del árbol en la 948.
  // ENMIENDA 1.3.962: la cadena se mueve — la 962 (LOS SOBRES
  // BAJO SU CATEGORÍA, el rediseño de Oscar) nace GRANDE, así
  // que la grande más nueva pasa a ser la 962 y la expectativa
  // se re-fija a la verdad del árbol en la 962.
  // ENMIENDA 1.3.969: la cadena se mueve — la 969 (el paquete
  // de diseño de Inspiration: presupuestos y planes con cara
  // nueva) nace GRANDE, así que la grande más nueva pasa a ser
  // la 969 y la expectativa se re-fija a la verdad del árbol
  // en la 969.
  // ENMIENDA 1.3.972 (re-fijada en la 973, cuya corrida la cazó):
  // la 972 (TINTA, de Inspiration) también nace GRANDE: la
  // grande más nueva pasa a ser la 972.
  // ENMIENDA 1.3.977: la 977 (el parque de consejos sube a
  // servir) también nace GRANDE: la grande más nueva pasa a
  // ser la 977.
  // ENMIENDA 1.3.981 (la deuda era de la 980): la 980 (el faro
  // del Asesor vuelve a girar, de Inspiration) también nace
  // GRANDE y su ola no re-fijó este pin; la 981, menor, lo trae
  // a la verdad del árbol: la grande más nueva es la 980.
  // ENMIENDA 1.3.982: la 982 (la banda de las reglas y el
  // relieve de Deudas, de Inspiration) también nace GRANDE:
  // la grande más nueva pasa a ser la 982.
  // ENMIENDA 1.3.984: la 984 (Tu día en breve) también nace
  // GRANDE: la grande más nueva pasa a ser la 984.
  // ENMIENDA 1.3.991: la 991 (el resumen del día a tu toque
  // y el Balance neto en su ámbar, de Inspiration) también
  // nace GRANDE: la grande más nueva pasa a ser la 991.
  // ENMIENDA 1.3.996: la 996 (el Paso 1 del plan: el Asesor
  // responde cada deuda por su nombre) también nace GRANDE:
  // la grande más nueva pasa a ser la 996.
  // ENMIENDA 1.3.992: la 992 (Faro se mueve más rápido, las
  // curas de velocidad) también nace GRANDE: la
  // grande más nueva pasa a ser la 992.
  // ENMIENDA 1.3.1003: la 1003 (la meta con plazo, primer
  // corte del frente del cubo 2) también nace GRANDE: la grande
  // más nueva pasa a ser la 1003.
  // ENMIENDA 1.3.1001: la 1001 (el saldo declarado, primer
  // corte del Paso 3 del plan) también nace GRANDE: la grande
  // más nueva pasa a ser la 1001.
  // ENMIENDA 1.3.1007: la 1007 (la luz del faro en reposo y
  // el resplandor tenue de la cifra corta, de Inspiration)
  // también nace GRANDE: la grande más nueva pasa a ser
  // la 1007.
  // ENMIENDA 1.3.1013: la 1013 (la noche de envoltorio de
  // Inspiration: el Estudio más fino, la ventana de guardar
  // reproporcionada, la leyenda con su línea de color)
  // también nace GRANDE: la grande más nueva pasa a ser
  // la 1013.
  // ENMIENDA 1.3.1019: la 1019 (Tus preguntas con su hora
  // y su forma, de Inspiration: el historial asentado el
  // 2026-12-21 por fin en la app, y las flechitas de scroll
  // en su sitio en las hojas completas) también nace
  // GRANDE: la grande más nueva pasa a ser la 1019.
  // ENMIENDA 1.3.1023: la 1023 (Tu historial día por día,
  // de Inspiration: la ventana de «Tus preguntas», solo Hoy
  // desplegado, los días plegados en su fecha, 15 días a la
  // vista y la búsqueda entera) también nace GRANDE: la
  // grande más nueva pasa a ser la 1023.
  // ENMIENDA 1.3.1029: la 1029 (Las cabeceras de Estudio,
  // de Inspiration: la banda con su placa y su icono único
  // en las 21 tarjetas, los títulos en una línea y las
  // bombillas de las líneas que explican) también nace
  // GRANDE: la grande más nueva pasa a ser la 1029.
  // ENMIENDA 1.3.1031: la 1031 (La letra de las cabeceras,
  // de Inspiration: los títulos de Estudio dejan el Orbitron
  // por la letra de la casa y quedan en una línea, y la
  // tarjeta de Ganancias gana su icono junto al título y
  // pierde la placa junto a la cifra) también nace GRANDE:
  // la grande más nueva pasa a ser la 1031.
  // ENMIENDA 1.3.1033: la 1033 (El Estudio se lee con
  // iconos, de Inspiration: Ganancias con su identidad por
  // fuente y las tarjetas de Estudio con su placa en cada
  // fila, Presupuestos en su tarjeta madre) también nace
  // GRANDE: la grande más nueva pasa a ser la 1033. La 1032
  // nació menor y no entra.
  // ENMIENDA 1.3.1034: la 1034 (Un solo verbo: Remover,
  // de Inspiration: el barrido de TINTA que esperaba desde
  // el 2026-12-21, los diálogos de Presupuestos con un
  // solo verbo y el cuerpo afirmativo) también nace
  // GRANDE: la grande más nueva pasa a ser la 1034.
  // ENMIENDA 1.3.1040: la 1040 (Planes a tu manera, la ola
  // grande de Inspiration del 2026-12-24) también nace
  // GRANDE: la grande más nueva pasa a ser la 1040.
  // ENMIENDA 1.3.1042: la 1042 (El reinicio a tu manera, la
  // ola grande de Inspiration del 2026-12-24) también nace
  // GRANDE: la grande más nueva pasa a ser la 1042.
  // ENMIENDA 1.3.1046: la 1046 (El ejemplo del plan,
  // siempre el mismo, la figura del Manual de Inspiration
  // del 2026-12-24) también nace GRANDE: la grande más
  // nueva pasa a ser la 1046.
  // ENMIENDA 1.3.1047: la 1047 (Enviar a, con su
  // destinatario, la ventana rehecha de Inspiration del
  // 2026-12-24) también nace GRANDE: la grande más
  // nueva pasa a ser la 1047.
  // ENMIENDA 1.3.1050: la 1050 (Presupuestos tiene su
  // propio espacio, la caja propia de Inspiration del
  // 2026-12-24) también nace GRANDE: la grande más
  // nueva pasa a ser la 1050. La 1048 y la 1049
  // nacieron menores y no entran.
  // ENMIENDA 1.3.1051: la 1051 (La cámara abre dentro
  // de Faro, el arreglo del PR #44
  // compuesto en Canon el 2026-12-24) también nace
  // GRANDE: la grande más nueva pasa a ser la 1051.
  // ENMIENDA 1.3.1055: la 1055 (El Asesor ya escucha:
  // el asiento del micrófono de Inspiration compuesto
  // en Canon el 2026-12-24, con su mitad nativa) también
  // nace GRANDE: la grande más nueva pasa a ser la 1055.
  // ENMIENDA 1.3.1086: la 1086 (El Asesor llega a tu
  // pantalla de inicio, el paquete del widget de
  // Inspiration integrado por ella misma el
  // 2026-12-26 por orden de Oscar) también nace
  // GRANDE: la grande más nueva pasa a ser la 1086.
  // ENMIENDA 1.3.1088: la 1088 (Empezar de nuevo:
  // borrar tu libro desde Ajustes, el paquete de las
  // tres ventanas de borrado de la línea Windows,
  // aprobado por Oscar foto a foto el 2026-12-26 y
  // portado a Canon) también nace GRANDE: la grande
  // más nueva pasa a ser la 1088.
  // ENMIENDA 1.3.1109: la 1109 (las dos puertas de
  // la cuenta de bolsillo y el sistema de iconos, el
  // paquete de la línea Windows aprobado por Oscar
  // foto a foto el 2026-12-26 y portado a Canon cura
  // por cura) también nace GRANDE: la grande más
  // nueva pasa a ser la 1109.
  // ENMIENDA 1.3.1112: la 1112 (el widget del Asesor
  // con sus cinco curas, el paquete de la línea
  // Windows portado a Canon cura por cura) también
  // nace GRANDE: la grande más nueva pasa a ser la
  // 1112.
  // ENMIENDA 1.3.1117: la 1117 (la página de
  // Presupuestos y la página de cada plan, el paquete
  // de la línea Windows publicado por ella misma con
  // el protocolo de Inspiration) también nace GRANDE:
  // la grande más nueva pasa a ser la 1117.
  // ENMIENDA 1.3.1123: la 1123 (la tarjeta de pagos
  // en el panel de notificaciones, «Pagos por
  // atender», el paquete de la línea Windows
  // publicado por ella misma con el protocolo de
  // Inspiration y a Canon parado) también nace
  // GRANDE: la grande más nueva pasa a ser la 1123.
  // ENMIENDA 1.3.1144: la 1144 (el paquete de
  // ayuditas y editor de la línea Budget and more:
  // la ventana definida del editor, las puertas
  // Ícono y Detalles con su fondo blanco, el menú
  // universal de ícono y color con su hoja
  // «Apariencia», la raya como límite de la ventana
  // de iconos, la fila de pagos que cierra el panel
  // y la puerta del Manual de «En guardia»,
  // publicado por ella misma con el protocolo y a
  // Canon parado tras su 1143) también nace
  // GRANDE: la grande más nueva pasa a ser la 1144.
  // ENMIENDA 1.3.1145: la 1145 (la barra de Central
  // sin la barrita de USADO y con USADO a la
  // izquierda, el icono del Asesor que abre el
  // teclado, Divisas sin el velo y las tres fichas
  // de Ahorros con su encabezado propio, su línea
  // de progreso y el asiento de las entradas del
  // mes, el paquete de la línea de Presentaciones
  // publicado por ella misma con el protocolo y a
  // Canon parado tras su 1144) también nace
  // GRANDE: la grande más nueva pasa a ser la 1145.
  // ENMIENDA 1.3.1147: la 1147 (la fila de «Pagos
  // por atender» lleva a su pago exacto: la línea
  // abre su editor en su libro y su mes y la
  // tarjeta abre su hoja, el paquete de la línea
  // Budget and more publicado por ella misma con
  // el protocolo y a Canon parado tras su 1146)
  // también nace GRANDE: la grande más nueva
  // pasa a ser la 1147.
  // ENMIENDA 1.3.1182: la 1182 (el apartado de Ahorros
  // con su escudo, su pastilla y su barra en la
  // proporción exacta, las tarjetas que dan la cuenta
  // completa en una línea, la multiplicación exacta de
  // la meta con su puerta al porciento y el % dentro
  // de la caja, el paquete de la línea de
  // Presentaciones publicado por ella misma con el
  // protocolo sobre la 1181 de Canon) también nace
  // GRANDE: la grande más nueva pasa a ser la 1182.
  assert.equal(announcementFor("1.3.344", FARO_VERSION)?.version, "1.3.1182");
  // Desde la 342 (menor): la grande más nueva del tramo es una sola, no una pila.
  assert.equal(announcementFor("1.3.342", FARO_VERSION)?.version, "1.3.1182");
  // El tramo (seen, current] no incluye lo ya visto ni lo futuro.
  const tramo = newsBetween("1.3.340", "1.3.344").map((n) => n.version);
  assert.deepEqual(tramo, ["1.3.344", "1.3.343", "1.3.342"]);
});

test("346 · los asientos y las superficies existen", () => {
  const mode = read("./mode.ts");
  assert.match(mode, /"settings\.news": E/);
  assert.match(mode, /"settings\.about": E/);
  const screens = read("../../components/faro/screens.tsx");
  assert.match(screens, /<Fold id="novedades"/);
  assert.match(screens, /<Fold id="acerca"/);
  // Hasta la 353 el pliegue rendía NEWS entero; la 354 (orden de Oscar:
  // retiro de diez + excepción de lo no visto) rinde visibleNews.
  assert.match(screens, /visibleNews\(newsSeen,/);
  const shell = read("../../components/faro/shell.tsx");
  assert.match(shell, /faro-news-seen/);
  // ENMIENDA 1.3.385: el shell anuncia con announcementsFor (la SERIE
  // completa de grandes sin ver); announcementFor sigue existiendo
  // como la primera de la serie y su espécimen de arriba no cambia.
  assert.match(shell, /announcementsFor\(seen, FARO_VERSION\)/);
  const dock = read("../../components/faro/bank-dock.tsx");
  assert.match(dock, /data-anchor="news-card"/);
  assert.match(dock, /localStorage\.setItem\("faro-news-seen", news\.current\)/);
  const topics = read("../manual/topics.ts");
  assert.match(topics, /id: "novedades"/);
});

test("346 · el destello de lo nuevo existe y se raciona (tres latidos, no un bucle)", () => {
  const bank = read("../../components/faro/bank.css");
  assert.match(bank, /@keyframes news-ping/);
  assert.match(bank, /@keyframes news-twinkle/);
  assert.match(bank, /news-ping 2\.4s cubic-bezier\(0, 0, \.2, 1\) 3 both/);
  assert.match(bank, /prefers-reduced-motion: reduce\) \{ \.news-card-ico::after, \.news-card-ico svg/);
  const screens = read("../../components/faro/screens.tsx");
  assert.match(screens, /newsUnseen \? <span className="news-dot"/);
  const clusters = read("../../components/faro/clusters.css");
  assert.match(clusters, /\.news-dot \{/);
});
