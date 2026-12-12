/* EL EXPEDIENTE DEL ASESOR (1.3.839, acta 2026-12-04 y su
 * FORMA-EXPEDIENTE): la tarjeta vive en el río de la conversación
 * con el contenedor de las respuestas, las cifras como filas, las
 * salidas como pastillas de contorno y el sello de completitud en
 * texto menor normal. La ventana es pantalla propia: totales fijos
 * arriba, cada territorio un grupo hundido que se abre, las salidas
 * siempre en el pie. El aviso de salida se muestra una sola vez, en
 * claro, antes de que nada salga del teléfono. */
import { useState } from "react";
import { ChevronDown, Compass, X } from "lucide-react";
import { construirVivo, libroSinNombres, pickDelPlan, type PlanExpediente, type Territorio } from "@/lib/faro/expediente/canon";
import { exportPdf, exportWorkbook } from "@/lib/faro/export-docs";
import { formatMoney } from "@/lib/faro/money";
import { monthName } from "@/lib/faro/i18n";
import { useLayer } from "@/lib/manual/back";
import { useFaro } from "./provider";
import "./expediente.css";

const AVISO = "faro-expediente-aviso-v1";
type Salida = "excel" | "pdf" | "encargo";

export function ExpedienteCard({ plan, today }: { plan: PlanExpediente; today: string }) {
  const { session, lang, names, has } = useFaro();
  const [ventana, setVentana] = useState(false);
  const [abierta, setAbierta] = useState<Territorio | null>(null);
  const [pendiente, setPendiente] = useState<Salida | null>(null);
  const [copiado, setCopiado] = useState(false);
  const [sinNombres, setSinNombres] = useState(plan.sinNombres);
  useLayer(ventana, () => setVentana(false));
  if (!session || !has("export.panel")) return null;
  const ledger = session.ledger;
  const L = (es: string, en: string) => (lang === "en" ? en : es);
  const vivo = construirVivo(ledger, plan, lang, today);
  const dinero = (n: number) => formatMoney(n, ledger.settings.display, lang);
  const nombre: Record<Territorio, string> = {
    ingresos: L("Ingresos", "Income"), gastos: L("Gastos", "Spending"),
    ahorros: L("Lo apartado", "Set aside"), deudas: L("Deudas, al día de hoy", "Debts, as of today"),
  };
  const corte = plan.scope === "all"
    ? L("Todo lo anotado y vigente", "Everything recorded and current")
    : plan.scope === "year"
      ? L(`El año ${plan.key.slice(0, 4)}`, `The year ${plan.key.slice(0, 4)}`)
      : `${monthName(lang, Number(plan.key.slice(5, 7)))} ${plan.key.slice(0, 4)}`;
  /* OLA 842 (Oscar, 2026-12-10): el título no repite lo que el
   * sello dice debajo. Con todo el libro es «Expediente» a secas;
   * un mes o un año sí se nombran, porque el sello no los trae. */
  const titulo = plan.scope === "all" ? L("Expediente", "Dossier") : `${L("Expediente", "Dossier")} · ${corte}`;

  const encargo = () => {
    const lineas = vivo.secciones.map((s) => `${nombre[s.territorio]}: ${dinero(s.total)}`).join("\n");
    return L(
      `Te adjunto un expediente de mis finanzas, preparado por Faro el ${today}. Corte: ${corte}.\n\nTotales de control, para que compruebes que lees el archivo entero:\n${lineas}\nEntró: ${dinero(vivo.ingresos)}. Salió: ${dinero(vivo.salio)}. Quedó: ${dinero(vivo.queda)}.\n\nReglas: usa solo las cifras del archivo; si un dato no está, dilo en vez de suponerlo. Lo apartado a ahorros no es gasto. Las deudas son saldos al día de preparación. Si el adjunto no te llegó, dímelo antes de analizar nada.\n\nAnaliza mi situación y dime qué ves, qué me conviene y qué debería vigilar.`,
      `I am attaching a dossier of my finances, prepared by Faro on ${today}. Scope: ${corte}.\n\nControl totals, so you can check you are reading the whole file:\n${lineas}\nCame in: ${dinero(vivo.ingresos)}. Went out: ${dinero(vivo.salio)}. Left: ${dinero(vivo.queda)}.\n\nRules: use only the figures in the file; if something is not there, say so instead of assuming it. Money set aside into savings is not spending. Debts are balances as of the day it was prepared. If the attachment did not reach you, tell me before analyzing anything.\n\nAnalyze my situation and tell me what you see, what serves me, and what I should watch.`,
    );
  };
  const ejecutar = (s: Salida) => {
    const libro = sinNombres ? libroSinNombres(ledger, lang) : ledger;
    if (s === "excel") exportWorkbook(libro, plan.key, lang, names, pickDelPlan(plan));
    else if (s === "pdf") exportPdf(libro, plan.key, lang, names, pickDelPlan(plan));
    else void navigator.clipboard?.writeText(encargo()).then(() => setCopiado(true));
  };
  const salir = (s: Salida) => {
    let visto = false;
    try { visto = localStorage.getItem(AVISO) === "1"; } catch { /* sin almacén, el aviso se muestra */ }
    if (visto) ejecutar(s);
    else setPendiente(s);
  };
  const decidir = (seguir: boolean) => {
    try { localStorage.setItem(AVISO, "1"); } catch { /* la decisión vale esta vez */ }
    const s = pendiente;
    setPendiente(null);
    if (seguir && s) ejecutar(s);
  };

  const salidas = (
    <div className="ask-chips exp-salidas">
      <button type="button" className="ask-chip" data-anchor="exp-excel" onClick={() => salir("excel")}>Excel →</button>
      <button type="button" className="ask-chip" data-anchor="exp-pdf" onClick={() => salir("pdf")}>PDF →</button>
      <button type="button" className={`ask-chip${sinNombres ? " is-fixed" : ""}`} data-anchor="exp-sin-nombres" aria-pressed={sinNombres} onClick={() => setSinNombres((v) => !v)}>{sinNombres ? L("Sin nombres ✓", "No names ✓") : L("Sin nombres", "No names")}</button>
      <button type="button" className="ask-chip" data-anchor="exp-encargo" onClick={() => salir("encargo")}>{copiado ? L("Encargo copiado", "Brief copied") : L("Copiar el encargo", "Copy the brief")} →</button>
    </div>
  );
  const aviso = pendiente ? (
    <div className="exp-aviso" data-anchor="exp-aviso">
      <p>{sinNombres ? L(
        "Esto sale de tu teléfono: el archivo lleva tus cifras, y los nombres van cambiados por Persona 1, Persona 2, porque el filtro sin nombres está puesto. Faro no lo envía a ningún sitio; lo bajas tú y tú decides a quién se lo das. El encargo tampoco lleva ningún nombre: solo los totales de control y las reglas para la otra IA.",
        "This leaves your phone: the file carries your figures, and the names are replaced by Person 1, Person 2, because the no-names filter is on. Faro sends it nowhere; you download it and you decide who gets it. The brief carries no names either: only the control totals and the rules for the other AI.",
      ) : L(
        "Esto sale de tu teléfono: el archivo lleva tus cifras y los nombres tal como están en tu libro. Faro no lo envía a ningún sitio; lo bajas tú y tú decides a quién se lo das. El encargo, en cambio, no lleva ningún nombre: solo los totales de control y las reglas para la otra IA.",
        "This leaves your phone: the file carries your figures and the names exactly as they sit in your book. Faro sends it nowhere; you download it and you decide who gets it. The brief, by contrast, carries no names at all: only the control totals and the rules for the other AI.",
      )}</p>
      <div className="ask-chips">
        <button type="button" className="ask-chip is-fixed" data-anchor="exp-seguir" onClick={() => decidir(true)}>{L("Seguir", "Go ahead")}</button>
        <button type="button" className="ask-chip" data-anchor="exp-no" onClick={() => decidir(false)}>{L("Ahora no", "Not now")}</button>
      </div>
    </div>
  ) : null;
  const sello = L(
    `Todo lo anotado y vigente en este corte, preparado el ${today}. Lo borrado no sale.${plan.montoMin ? ` Solo lo de ${dinero(plan.montoMin)} en adelante.` : ""} El período corta los movimientos; las deudas son saldos y van como están hoy${has("export.full-sheets") ? "" : ", en esta tarjeta: la hoja de deudas del archivo es del modo Completo"}.${plan.fuera.length ? ` No lleva ${plan.fuera.join(" ni ")} como territorio propio: la hoja de exportación no los tiene.` : ""}`,
    `Everything recorded and current in this scope, prepared on ${today}. What was deleted does not leave.${plan.montoMin ? ` Only ${dinero(plan.montoMin)} and up.` : ""} The period cuts the movements; debts are balances and go as they stand today${has("export.full-sheets") ? "" : ", on this card: the file's debt sheet belongs to Complete mode"}.${plan.fuera.length ? ` It does not carry ${plan.fuera.join(" or ")} as their own territory: the export sheet does not have them.` : ""}`,
  );

  return (
    <div className="ask-card" data-anchor="ask-expediente">
      <p className="exp-titulo"><Compass size={16} aria-hidden /> <span>{titulo}</span></p>
      <div className="ask-pieces">
        {vivo.secciones.map((s) => (
          <div className="ask-piece" key={s.territorio}>
            <span>{nombre[s.territorio]}{s.filas.length ? ` · ${s.filas.length} ${L("registros", "records")}` : ""}</span>
            <strong>{dinero(s.total)}</strong>
          </div>
        ))}
        <div className="ask-piece">
          <span>{L("Te quedó en el corte", "Left over the scope")}</span>
          <strong>{dinero(vivo.queda)}</strong>
        </div>
      </div>
      <p className="ask-note">{sello}</p>
      {aviso}
      <div className="ask-chips exp-salidas">
        <button type="button" className="ask-chip" data-anchor="exp-ver" onClick={() => setVentana(true)}>{L("Ver", "See")} →</button>
      </div>
      {salidas}
      {ventana ? (
        <div className="exp-ventana" data-anchor="exp-ventana" role="dialog" aria-label={titulo}>
          <header className="exp-cabecera">
            <p className="exp-titulo"><Compass size={16} aria-hidden /> <span>{titulo}</span></p>
            <button type="button" className="ask-q-close" data-anchor="exp-cerrar" onClick={() => setVentana(false)} aria-label={L("Cerrar el expediente", "Close the dossier")}><X size={14} /></button>
            <div className="ask-pieces exp-totales">
              {vivo.secciones.map((s) => (
                <div className="ask-piece" key={s.territorio}><span>{nombre[s.territorio]}</span><strong>{dinero(s.total)}</strong></div>
              ))}
            </div>
          </header>
          <div className="exp-cuerpo">
            {vivo.secciones.map((s) => (
              <section className="exp-grupo" key={s.territorio}>
                <button type="button" className="exp-grupo-cab" aria-expanded={abierta === s.territorio} onClick={() => setAbierta((v) => (v === s.territorio ? null : s.territorio))}>
                  <span>{nombre[s.territorio]}</span>
                  <strong>{dinero(s.total)}</strong>
                  <ChevronDown size={15} aria-hidden />
                </button>
                {abierta === s.territorio ? (
                  s.filas.length ? (
                    <div className="ask-pieces exp-filas">
                      {s.filas.map((f, i) => (
                        <div className="ask-piece" key={`${f.fecha}-${i}`}><span>{f.fecha}{f.concepto ? ` · ${f.concepto}` : ""}</span><strong>{dinero(f.minor)}</strong></div>
                      ))}
                    </div>
                  ) : <p className="exp-vacio">{s.territorio === "deudas" ? L("El detalle de cada deuda vive en la hoja de deudas del archivo.", "Each debt in detail lives on the file's debts sheet.") : L("Sin registros en este corte.", "No records in this scope.")}</p>
                ) : null}
              </section>
            ))}
            <p className="ask-note">{sello}</p>
            {aviso}
          </div>
          <footer className="exp-pie">{salidas}</footer>
        </div>
      ) : null}
    </div>
  );
}
