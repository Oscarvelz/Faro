/* LAS PREGUNTAS ULTRACORTAS (territorio abierto
 * por Oscar el 2026-12-21; construcción del
 * Constructor sobre el censo del Corredor:
 * 266 formas medidas, 64 en su puerta, 14 en
 * otra, 186 en silencio, 2 en aclaración).
 *
 * La ley del territorio: no se construyen
 * respuestas nuevas; las puertas ya saben
 * responder. Lo que aquí se construye es la
 * COBERTURA DE FORMAS: cada forma de una a tres
 * palabras (y los especímenes de nacimiento) se
 * enruta, por su foco, a la pregunta canónica de
 * la puerta que ya sirve ese foco, y la cascada
 * responde con su voz de siempre. La escritura
 * informal cae igual que la cuidada: la tabla se
 * lee plegada, sin acentos ni signos.
 *
 * La tabla es de formas EXACTAS, cada una
 * adjudicada a mano contra el censo: ninguna
 * forma entra por patrón abierto. Las formas de
 * doble vida se adjudican, no se roban: el saludo
 * social («¿cómo estamos?», «¿qué hay?», «¿todo
 * bien?») queda en su puerta social, y «net
 * worth?» queda en la falta que ya lo compone.
 * La ambigüedad verdadera conserva su salida:
 * «¿me alcanza?» sigue pidiendo el monto, y
 * «¿corte?» queda sin ruta, entre el flujo y el
 * corte de la tarjeta.
 *
 * La ruta solo corre en el turno fresco (sin
 * marco de cadena ni pin): dentro de una cadena,
 * las hijas ultracortas son de la maquinaria de
 * seguimiento de la casa, no de esta tabla. */

const CANON = {
  sintesisEs: "¿cómo voy?",
  sintesisEn: "how am I doing?",
  totalEs: "¿cuánto tengo?",
  totalEn: "how much do I have?",
  ahorrosEs: "¿cuánto tengo ahorrado?",
  ahorrosEn: "how much do I have saved?",
  deudasEs: "¿cuánto debo en total?",
  deudasEn: "how much do I owe in total?",
  pagadoEs: "¿cuánto he pagado en préstamos?",
  pagadoEn: "how much have I paid toward my debts?",
  agendaEs: "¿qué vence?",
  agendaEn: "what's due?",
  vienenEs: "¿qué pagos vienen?",
  vienenEn: "what do I have to pay?",
  gastoMesEs: "¿cuánto gasté este mes?",
  gastoMesEn: "how much did I spend this month?",
  gastoHoyEs: "¿cuánto gasté hoy?",
  gastoHoyEn: "how much did I spend today?",
  entroMesEs: "¿cuánto entró este mes?",
  entroMesEn: "how much came in this month?",
  entroHoyEs: "¿cuánto entró hoy?",
  entroHoyEn: "how much came in today?",
  recenciaEs: "¿ya me pagaron?",
  recenciaEn: "did I get paid yet?",
  presuEs: "¿cuánto me queda de presupuesto?",
  presuEn: "how much budget do I have left?",
  paseEs: "¿me pasé del presupuesto?",
  paseEn: "how much budget do I have left?",
  rojoEs: "¿estoy en rojo?",
  rojoEn: "¿estoy en rojo?",
  flujoEs: "¿flujo de caja?",
  pagosMesEs: "¿pagos de deudas este mes?",
  /* ENMIENDA DE CANON (1.3.986, solo tipos): la forma
   * cuidada del interés entra como miembro propio del
   * registro; la fila de la tabla la nombra por su
   * clave en vez de por el literal suelto, que el tipo
   * Canon no admitía. La cadena servida es la misma. */
  interesEn: "interest earned?",
} as const;

type Canon = (typeof CANON)[keyof typeof CANON];

/* La tabla: la forma plegada y su canónica. Las
 * formas del censo en silencio y las capturas
 * adjudicadas; ninguna forma ya en su puerta. */
const TABLA: [string, Canon][] = [
  /* — el estado general: la síntesis — */
  ["update", CANON.sintesisEn], ["status", CANON.sintesisEn], ["summary", CANON.sintesisEn],
  ["overview", CANON.sintesisEn], ["recap", CANON.sintesisEn], ["snapshot", CANON.sintesisEn],
  ["numbers", CANON.sintesisEn], ["standing", CANON.sintesisEn],
  ["money update", CANON.sintesisEn], ["quick update", CANON.sintesisEn],
  ["financial update", CANON.sintesisEn], ["any news", CANON.sintesisEn],
  ["any updates", CANON.sintesisEn], ["how's it", CANON.sintesisEn],
  ["where's it", CANON.sintesisEn], ["account summary", CANON.sintesisEn],
  ["how's the month", CANON.sintesisEn],
  ["estado", CANON.sintesisEs], ["numeros", CANON.sintesisEs],
  ["actualizacion", CANON.sintesisEs], ["alguna novedad", CANON.sintesisEs],
  ["resumen rapido", CANON.sintesisEs], ["como va el mes", CANON.sintesisEs],
  /* — el saldo: el total — */
  ["totals", CANON.totalEn], ["cash status", CANON.totalEn],
  ["balance check", CANON.totalEn], ["current balance", CANON.totalEn],
  ["total funds", CANON.totalEn], ["account status", CANON.totalEn],
  ["money check", CANON.totalEn], ["cash left", CANON.totalEn],
  ["enough left", CANON.totalEn],
  ["balance", CANON.totalEs], ["cuentas", CANON.totalEs],
  /* HUECO H8 (libro ×10 de Duet, fallado por el comandante,
   * 2026-12-24): «plata» y «dinero» SOLAS salen de la tabla.
   * La palabra-tema desnuda no recibe la síntesis del total:
   * se pregunta qué se quiere saber de ella (la cerca vive
   * en totalTodoAnswer, ask2.ts). Las formas con pregunta
   * («queda plata», «que tengo») se quedan: traen su
   * esqueleto. */
  ["que tengo", CANON.totalEs], ["queda plata", CANON.totalEs],
  ["estado de cuenta", CANON.totalEs],
  ["cuanto cash", CANON.totalEs], ["hay cash", CANON.totalEs],
  /* — el flujo: el total lo compone en español;
   * en inglés la síntesis trae la entrada, la
   * salida y el neto — */
  ["flujo", CANON.flujoEs], ["cashflow", CANON.sintesisEn],
  /* — el gasto — */
  ["spending update", CANON.gastoMesEn], ["monthly spend", CANON.gastoMesEn],
  ["expense check", CANON.gastoMesEn], ["expenses so far", CANON.gastoMesEn],
  ["gastos mes", CANON.gastoMesEs], ["total gastos", CANON.gastoMesEs],
  ["como gasto", CANON.gastoMesEs], ["gastos", CANON.gastoMesEs],
  ["ingresos", CANON.entroMesEs],
  /* — el presupuesto — */
  ["burn rate", CANON.sintesisEn], ["burn check", CANON.sintesisEn],
  ["me pase", CANON.paseEs], ["cuanto sobra", CANON.presuEs],
  ["sobro algo", CANON.presuEs],
  /* — las entradas — */
  ["income update", CANON.entroMesEn], ["cash in", CANON.entroMesEn],
  ["got paid", CANON.recenciaEn], ["paycheck status", CANON.recenciaEn],
  ["deposits yet", CANON.recenciaEn], ["pending deposits", CANON.recenciaEn],
  ["any deposits", CANON.recenciaEn], ["incoming funds", CANON.recenciaEn],
  ["me pagaron", CANON.recenciaEs], ["hay depositos", CANON.recenciaEs],
  ["cobre ya", CANON.recenciaEs], ["entradas hoy", CANON.entroHoyEs],
  ["ingresos mes", CANON.entroMesEs], ["algo pendiente", CANON.vienenEs],
  ["anything pending", CANON.vienenEn],
  /* — las deudas y sus pagos — */
  ["debt update", CANON.deudasEn], ["owed total", CANON.deudasEn],
  ["deuda total", CANON.deudasEs], ["que debo", CANON.deudasEs],
  /* ENMIENDA DE CANON (1.3.986, adjudicación de la corrida): la
   * fila [«deudas»] salió de la tabla. La sonda sobre la base lo
   * probó: el nombre desnudo ya estaba en su puerta, con la
   * lectura rica de su familia («Debes $7,197: Banco Nacional…»,
   * con el desglose), y la canónica del total lo empobrecía —
   * contra la regla declarada de la pieza (ninguna forma ya en
   * su puerta entra en la tabla) y contra el pin de captura849.
   * La forma queda donde la casa ya la servía. */
  ["bills due", CANON.agendaEn], ["upcoming bills", CANON.agendaEn],
  ["que toca", CANON.vienenEs], ["facturas pendientes", CANON.vienenEs],
  ["vencimientos", CANON.agendaEs],
  /* — los abonos: la puerta que guarda los pagos
   * de las deudas (el primer hueco nombrado) — */
  ["abonos", CANON.pagadoEs], ["tengo abonos", CANON.pagadoEs],
  ["hay abonos", CANON.pagadoEs], ["abonos hoy", CANON.pagosMesEs],
  ["abonos este mes", CANON.pagosMesEs],
  /* — los ahorros y las metas — */
  ["savings update", CANON.ahorrosEn], ["saved so far", CANON.ahorrosEn],
  ["emergency fund", CANON.ahorrosEn], ["goal progress", CANON.ahorrosEn],
  ["ahorro actual", CANON.ahorrosEs], ["fondo emergencia", CANON.ahorrosEs],
  ["ahorros", CANON.ahorrosEs],
  /* — las directas: el juicio es la síntesis; el
   * color es la factibilidad — */
  ["am i", CANON.sintesisEn], ["short yet", CANON.sintesisEn],
  ["all good", CANON.sintesisEn], ["profit yet", CANON.sintesisEn],
  ["still good", CANON.sintesisEn], ["break even", CANON.sintesisEn],
  ["red yet", CANON.rojoEn],
  ["alcanza hoy", CANON.sintesisEs], ["voy corto", CANON.sintesisEs],
  ["estoy corto", CANON.sintesisEs], ["en verde", CANON.rojoEs],
  ["sali tablas", CANON.sintesisEs],
  /* — las capturas adjudicadas: «pagos próximos»
   * pide lo que viene, no lo que salió; las
   * noticias del día son el día, no el mes — */
  ["pagos proximos", CANON.vienenEs],
  ["dame las noticias del dia", CANON.gastoHoyEs],
  /* — la gemela sin signos del interés: la forma
   * cuidada ya cae en la falta; la informal se
   * enruta a esa misma forma — */
  ["interest earned", CANON.interesEn],
];

const MAPA = new Map<string, Canon>(TABLA);

function pliegaForma(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[¿?¡!.,;:()"«»]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/* La ruta de una forma ultracorta: la pregunta
 * canónica de su puerta, o nada. La forma se lee
 * entera y plegada; la tabla no conoce mitades. */
export function rutaUltracorta(raw: string): string | null {
  const forma = pliegaForma(raw);
  if (!forma) return null;
  return MAPA.get(forma) ?? null;
}
