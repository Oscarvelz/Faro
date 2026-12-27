/**
 * El Archivo universal (Oscar, 2026-11-12): el cuarto ciudadano del dock, entre
 * Libros y Estudio — se gana el asiento porque CONSOLIDA: los períodos apartados del
 * Historial y los archivos de Me deben, Préstamos, Tarjetas y Debo bajo un solo techo,
 * cada cosa con su procedencia puesta y sus fechas.
 *
 * Es una vista de UNIÓN, nunca una pila mezclada ni una copia: cada Restaurar llama al
 * MISMO mutador que su área usa (restoreLent, restoreLoan, restoreCard, el archivo de
 * Debo con su mecánica propia, descanso.restoreSpan vía el proveedor) — el mismo ítem
 * por dos puertas. Los archivos por área se quedan en sus áreas, intactos.
 *
 * Y es el único lugar donde un período apartado puede morir: Eliminar lleva la ventana
 * de confirmación de la casa — la que nombra y cuenta, con «Descargar mi libro primero»
 * de salida amable y el botón de peligro. Escribir el correo NO hace falta aquí: esa
 * puerta quedó solo para eliminar la cuenta entera, lo más drástico (orden de Oscar
 * del 2026-12-18; antes, del 2026-11-12 al 2026-12-18, estos borrados llevaban el
 * correo escrito como la cuenta). Lo que descansa aquí no cuenta en ninguna lectura:
 * la puerta anti-fuga (descanso.ts) lo garantiza en la fuente, no en esta pantalla.
 */
import { dateFmt } from "@/lib/faro/datefmt";
import { useMemo, useState, type CSSProperties } from "react";
import { RotateCcw, Trash2 } from "lucide-react";
import { useFaro, type ConfirmPart } from "./provider";
import { useLongPress } from "./use-longpress";
import { SelectionBar, SelMark, useSelection } from "./selection";
import { Note } from "./finish";
import { PiecePlate } from "./fit-pick";
import { Glyph } from "./icons";
import { bookLabel, dayLabel, shortDay } from "./historial";
import { PassiveFolios } from "./passive-folios";
import { passiveRecordsOf } from "@/lib/faro/exit";
import { SaveNote } from "./fund-light";
import { fundOfLine, saveKindOf } from "@/lib/faro/funds";
import { movementDate, restingEntries, type RestingEntry } from "@/lib/faro/descanso";
import { lentOf, restoreLent } from "@/lib/faro/debts";
import { loansOf, restoreLoan } from "@/lib/faro/loans";
import { restoreCard, storedCards } from "@/lib/faro/cards";
import { applyDueFile, reactivateDueSeries, readDueFileRows } from "@/lib/faro/duefile";
import { closedPlans, dropPlan, resumePlan } from "@/lib/faro/plan";
import { archivedEnvelopesOf } from "@/lib/faro/sobre";
import { SobresArchivoGroup } from "./sobres";
import { todayIso } from "@/lib/faro/loans";
import { browserPackStorage } from "@/lib/faro/packguard";
import { namedIconFor, subIconFor } from "@/lib/faro/faces";
import { categoryColor, subColorFor } from "@/lib/faro/colors";
import { convertMinor, formatMoney } from "@/lib/faro/money";
import type { DueFile, Line } from "@/lib/faro/types";
import "./historial.css";
import "./hist-temas.css";

export function ArchivoScreen() {
  const api = useFaro();
  const { session, t, lang, fmt, names, commit, commitGuarded, confirm, restoreRestingSpan, deleteRestingSpan, deleteRestingLineSelection, exportJson, recordLine, has } = api;
  const state = session?.ledger ?? null;
  const [dueRows, setDueRows] = useState<DueFile[]>(() => readDueFileRows(browserPackStorage()));

  const spans = useMemo(() => (state ? restingEntries(state) : []), [state]);
  const lent = useMemo(() => (state ? lentOf(state).filter((l) => l.archived) : []), [state]);
  const loans = useMemo(() => (state ? loansOf(state).filter((l) => l.archived) : []), [state]);
  const cards = useMemo(() => (state ? storedCards(state).filter((c) => c.archived) : []), [state]);
  /* La lista-plan (D6): los folios de los planes cerrados — documentos
   * intocables con su resumen; reanudar crea una lista nueva de sus
   * restos por la receta única de plan.ts, como cada ciudadano de esta
   * unión llama al mutador de su área. */
  const folios = useMemo(() => (state ? closedPlans(state) : []), [state]);
  const passives = useMemo(() => (state ? passiveRecordsOf(state).length : 0), [state]);
  /* La carpeta «Presupuestos» de los sobres (1.3.948, diseño §9): los
   * sobres archivados mueren aquí, cada uno en su burbuja con su
   * resumen sellado, y desde aquí vuelven como base con fechas
   * nuevas. La carpeta nace con la pieza: su estado vacío se enseña
   * en cuanto el Archivo guarda cualquier otra cosa. */
  const sobresArch = useMemo(() => (state ? archivedEnvelopesOf(state) : []), [state]);
  const total = spans.length + lent.length + loans.length + cards.length + dueRows.length + folios.length + passives + sobresArch.length;

  if (!state) return null;
  const display = state.settings.display;
  const rate = state.settings.rateE4;
  const view = (minor: number, currency: Line["currency"]) => convertMinor(minor, currency, display, rate);
  const stamp = (iso: string) => (iso ? dayLabel(lang, iso.slice(0, 10)) : "");
  // La fecha sin el día de la semana, para la línea de una sola fila
  // de la tarjeta del período (Oscar, 2026-12-19): «6 de diciembre».
  const dayPlain = (iso: string) => (iso ? dateFmt(lang === "en" ? "en-US" : "es-NI", { day: "numeric", month: "long" }).format(new Date(`${iso.slice(0, 10)}T12:00:00`)) : "");

  const spanPeriod = (e: RestingEntry) => e.span.label || `${shortDay(lang, e.span.from)} – ${shortDay(lang, e.span.to)}`;
  /* La cabeza de la tarjeta (Oscar, 2026-12-25, con su captura): la
     fecha sale del título — cada tarjeta de movimiento ya lleva la
     suya — y la tarjeta se nombra por lo que es, con un título
     universal. Esto sustituye su orden del 2026-12-19 (la fecha entera
     para un día, la forma corta para el rango). El nombre de fuente,
     cuando el período lo trae, se queda: es un nombre, no una fecha.
     spanPeriod sigue sirviendo a los textos de las ventanas. */
  const spanTitle = (e: RestingEntry) => e.span.label || t("arch.spans.one");
  const countWords = (n: number) => (n === 1 ? t("hist.count1") : t("hist.count").replace("{n}", String(n)));

  const askDeleteSpan = (e: RestingEntry) => {
    // La forma de partes (mockup de Oscar, 2026-12-18): el hecho en su
    // tarjeta con las cifras en pastillas, y cada consecuencia con su
    // icono. La línea de los libros solo entra si el período toca
    // alguno: con la lista vacía la ventana decía «Libros que toca: .»
    // (captura de Oscar, 2026-12-18, la misma de la clase 17).
    const parts: ConfirmPart[] = [
      {
        icon: "card" as const,
        text: t("arch.del.part1"),
        sub: t("arch.del.sub")
          .replace("{count}", countWords(e.count))
          .replace("{period}", spanPeriod(e)),
        pills: [`+ ${t("hist.in")}: ${fmt(e.inMinor)}`, `− ${t("hist.out")}: ${fmt(e.outMinor)}`],
      },
      ...(e.months.length
        ? [{ icon: "book" as const, text: t("arch.books").replace("{list}", e.months.map((mk) => bookLabel(lang, mk)).join(", ")) }]
        : []),
      { icon: "cloud" as const, text: t("arch.backup") },
      { icon: "chart" as const, text: t("arch.rhythm") },
    ];
    confirm({
      title: t("arch.del.title"),
      subtitle: t("ask.undo"),
      parts,
      body: parts.map((p) => [p.text, p.sub, p.note].filter(Boolean).join(" ")).join("\n\n"),
      danger: true,
      // Sin correo escrito (Oscar, 2026-12-18): dentro del Archivo basta la
      // ventana de confirmación; el correo queda solo para la cuenta entera.
      extraLabel: t("arch.del.getBook"),
      extraRun: () => exportJson(),
      yes: t("arch.del.yes"),
      run: () => deleteRestingSpan(e.span.id),
    });
  };

  // Restaurar un período gana su ventana (Oscar, 2026-11-13: que nadie restaure
  // por error): la casa confirma nombrando lo que vuelve a contar. Solo el
  // período — las demás casas del Archivo conservan su toque único.
  const askRestoreSpan = (e: RestingEntry) => {
    confirm({
      title: t("arch.restore.title"),
      body: t("arch.restore.body")
        .replace("{count}", countWords(e.count))
        .replace("{period}", spanPeriod(e))
        .replace("{inn}", fmt(e.inMinor))
        .replace("{out}", fmt(e.outMinor)),
      yes: t("arch.restore"),
      run: () => restoreRestingSpan(e.span.id),
    });
  };

  // Fo-1 (tres modos, etapa 3.3): los grupos del Archivo se quedan con sus
  // datos en todo modo y Restaurar funciona siempre (fallo 15: restaurar lo
  // propio es existencia, no gestión) — lo restaurado cae a la cara lectora
  // del modo, nunca a la superficie editable (la cara lectora vive en Libros).
  // Ola de prejuicio 1 (B1): los verbos de los apartados NO son otra familia —
  // la lectura gobernante de Fo-1 dice que el grupo de períodos apartados,
  // universal, no cambia, y su borrado definitivo con puerta de correo
  // tampoco: restaurar/borrar un período y borrar sus líneas son existencia
  // (archive.restore-span / delete-span / delete-lines = Esencial desde la
  // cura), así que estos dos interruptores viven encendidos en los tres
  // modos y la nota «se hace en Completo» ya no se pinta nunca.
  const canSpanVerbs = has("archive.restore-span");
  // Cada verbo con SU asiento: el borrado del período se puertaba por el de
  // restaurar (la forma B2 de la ola) — hoy ambos son Esencial, pero el
  // asiento delete-span merece su propio consumidor.
  const canDeleteSpan = has("archive.delete-span");
  const canDeleteLines = has("archive.delete-lines");
  // El motor de selección sobre las líneas apartadas (Oscar, 2026-11-13):
  // sostener entra al modo, tocar marca, y UNA sola puerta escrita cubre la
  // selección entera — la misma guarda del borrado de período, jamás más débil.
  // El toque sin modo ofrece borrar ESA línea sola, tras la misma puerta (S4).
  const selection = useSelection();
  const lp = useLongPress((id) => (selection.mode ? selection.toggle(id) : selection.enter(id)));
  const restingById = useMemo(() => {
    const map = new Map<string, Line>();
    for (const e of spans) for (const l of e.lines) map.set(l.id, l);
    return map;
  }, [spans]);
  const askDeleteLines = (lines: Line[]) => {
    if (!lines.length) return;
    const one = lines.length === 1 ? lines[0] : null;
    let inMinor = 0;
    let outMinor = 0;
    for (const l of lines) {
      const v = view(l.amountMinor, l.currency);
      if (l.kind.startsWith("income")) inMinor += v;
      else if (!l.xfer) outMinor += v;
    }
    // La misma forma de partes que el período (mockup de Oscar,
    // 2026-12-18): hecho en tarjeta, la copia como su fila.
    const parts: ConfirmPart[] = one
      ? [
          {
            icon: "card" as const,
            text: t("arch.delOne.part1"),
            sub: t("arch.delOne.sub")
              .replace("{concept}", one.concept)
              .replace("{amount}", recordLine(one)),
            // La fecha baja separada del monto, como texto secundario
            // sin énfasis (Oscar, 2026-12-19, con su foto de la tarjeta).
            note: dayLabel(lang, movementDate(one)),
          },
          { icon: "cloud" as const, text: t("arch.backup") },
        ]
      : [
          {
            icon: "card" as const,
            text: t("arch.delSel.part1"),
            sub: t("arch.delSel.sub").replace("{n}", String(lines.length)),
            pills: [`+ ${t("hist.in")}: ${fmt(inMinor)}`, `− ${t("hist.out")}: ${fmt(outMinor)}`],
          },
          { icon: "cloud" as const, text: t("arch.backup") },
        ];
    confirm({
      title: one
        ? t("arch.delOne.title")
        : t(lines.length === 1 ? "arch.delSel.title.one" : "arch.delSel.title").replace("{n}", String(lines.length)),
      subtitle: t("ask.undo"),
      parts,
      body: parts.map((p) => [p.text, p.sub, p.note].filter(Boolean).join(" ")).join("\n\n"),
      danger: true,
      extraLabel: t("arch.del.getBook"),
      extraRun: () => exportJson(),
      yes: t("arch.del.yes"),
      run: () => { deleteRestingLineSelection(lines.map((l) => l.id)); selection.exit(); },
    });
  };
  const lineTap = (line: Line) => {
    if (selection.mode) { selection.toggle(line.id); return; }
    askDeleteLines([line]);
  };

  /** El Archivo de Debo vive fuera del libro (duefile.ts): restaurar es su mecánica
   *  propia al revés — la fila sale del archivo y la serie se reactiva en su mes más
   *  reciente, como DueOwe.archive la apagó (screens.tsx). */
  const restoreDue = (row: DueFile) => {
    const next = dueRows.filter((r) => r.id !== row.id);
    setDueRows(next);
    applyDueFile(browserPackStorage(), next);
    /* Ola 18 (BR18-1): la puerta guardada — si la serie ya no vive en el
     * libro, la receta aborta devolviendo null y la restauración no
     * deja marco: ni la entrada con el nombre de la fila, ni revisión,
     * ni Deshacer por una restauración que no ocurrió. La receta vive en
     * duefile.ts (reactivateDueSeries) desde la 1.3.339: es la mecánica
     * única de reanudar una cuota, la misma en las dos puertas. */
    commitGuarded((s) => reactivateDueSeries(s, row.seriesId), row.name);
  };

  const resumeFolio = (folioId: string, name: string) => {
    commitGuarded((s) => resumePlan(s, folioId, todayIso(), new Date().toISOString()).state, name);
  };
  const askDeleteFolio = (folioId: string, name: string) => {
    confirm({
      title: t("arch.plan.del.title"),
      body: t("arch.plan.del.body").replace("{name}", name),
      danger: true,
      yes: t("arch.plan.del.yes"),
      run: () => { commitGuarded((s) => dropPlan(s, folioId), name); },
    });
  };

  const groupHead = (label: string, n: number) => (
    <div className="arch-group-head"><h3>{label}</h3><b>{n}</b></div>
  );
  const restoreBtn = (run: () => void) => (
    <button type="button" className="btn secondary" data-anchor="arch-restore" onClick={run}><RotateCcw aria-hidden />{t("arch.restore")}</button>
  );

  return (
    <>
      {/* El chip par de Folios ya no vive en esta pantalla (1.3.249): lo
          sienta shell.tsx en el padre persistente, como el par de Estudio. */}
      <div className="arch">
      <p className="arch-sub">{t("arch.sub")}</p>
      {!total ? <Note>{t("arch.empty")}</Note> : null}

      {spans.length ? (
        <section className="arch-group">
          {groupHead(t("arch.spans"), spans.length)}
          {canSpanVerbs ? null : <p className="arch-meta">{t("arch.spans.muteNote")}</p>}
          {spans.map((e, i) => (
            <article key={e.span.id} className="arch-card" data-anchor={i === 0 ? "arch-card" : undefined}>
              <div className="arch-card-top">
                {/* La tarjeta con nombre de fuente lleva su icono (Oscar,
                    2026-12-19: «al banco le hace falta su icono»): la
                    placa de la casa con el Landmark, el glifo del banco.
                    Y la que no trae nombre lleva la marca del Archivo
                    (Oscar, 2026-12-19, con su captura: la cabecera no
                    puede salir pelada, solo la fecha): toda tarjeta de
                    período abre con su placa. */}
                {e.span.label ? <PiecePlate small color="var(--muted)" icon="Landmark" /> : <PiecePlate small color="var(--muted)" icon="Archive" />}
                <strong className="arch-name">{spanTitle(e)}</strong>
                <span className="arch-origin">{t("arch.spans")}</span>
              </div>
              {/* La ley de envoltorio sobre esta meta (Oscar, 2026-12-19,
                  «aplica la ley a estos textos», como en la línea de
                  Inspiration): no un solo párrafo corrido de cinco
                  hechos cosidos con puntos. El orden asentado por
                  Oscar el mismo día («Ahí muere»): la línea del
                  contexto con su icono secundario de primero, en una
                  sola línea (los libros que toca y cuándo se apartó,
                  con la fecha sin el día de la semana para que quepa);
                  después la tarjeta de la línea; y la banda de la
                  maqueta A cierra el resumen: tres celdas (movimientos,
                  entró, salió) que se ven de un vistazo. */}
              <p className="arch-meta arch-meta-sub">
                <Glyph name="Lightbulb" className="arch-meta-ico" />
                <span>
                  {t("arch.span.months").replace("{months}", e.months.map((mk) => bookLabel(lang, mk)).join(", "))}
                  {" · "}{t("arch.span.hiddenOn").replace("{date}", dayPlain(new Date(e.span.hiddenAt).toISOString()))}
                </span>
              </p>
              <div className="arch-lines">
                {[...e.lines].sort((a, b) => movementDate(b).localeCompare(movementDate(a))).map((line) => {
                  const cat = state.structure.categories.find((c) => c.id === line.categoryId);
                  const tone = line.subId && cat
                    ? subColorFor(state.structure, line.categoryId, line.subId)
                    : cat
                      ? categoryColor(cat.id, cat.color)
                      : "var(--faint)";
                  const marked = canDeleteLines && selection.sel.has(line.id);
                  return (
                    <div
                      key={line.id}
                      className={`hist-row${marked ? " is-selected" : ""}`}
                      data-line-id={line.id}
                      {...(canDeleteLines ? lp.bind(line.id) : {})}
                      onClick={canDeleteLines ? () => { if (!lp.consumeClick()) lineTap(line); } : undefined}
                      style={{ "--selc": tone } as CSSProperties}
                    >
                      {canDeleteLines && selection.mode ? <SelMark on={marked} /> : null}
                      {line.subId && cat
                        ? <PiecePlate small color={subColorFor(state.structure, line.categoryId, line.subId)} icon={subIconFor(state.structure, line.categoryId, line.subId)} />
                        : cat
                          ? <PiecePlate small color={categoryColor(cat.id, cat.color)} icon={namedIconFor(cat)} />
                          : <PiecePlate small color="var(--faint)" icon="Package" />}
                      <div className="hist-row-main">
                        <strong className="hist-row-concept">{line.concept}</strong>
                        <span className="hist-row-meta">{dayLabel(lang, movementDate(line))}{names.cat(line.categoryId) ? ` · ${names.cat(line.categoryId)}` : ""}</span>
                        {(() => {
                          // El Archivo pinta las mismas líneas descansando (§4.6): la luz y la nota
                          // VIAJAN con la entrada — descansar no despoja a la línea de sus campos.
                          const kind = saveKindOf(state, line);
                          if (!kind) return null;
                          const nature = kind === "fund" ? fundOfLine(line) : undefined;
                          return (
                            <SaveNote
                              kind={kind}
                              nature={nature}
                              fundName={kind === "cuenta" ? (names.sub(line.subId) || line.concept) : (line.concept || names.sub(line.subId))}
                              hostName={nature === "saldo" && line.fundHost ? names.sub(line.fundHost) : undefined}
                              tone={tone}
                            />
                          );
                        })()}
                      </div>
                      <strong className="hist-row-amt num">{recordLine(line)}</strong>
                    </div>
                  );
                })}
              </div>
              <div className="arch-band">
                <div className="arch-band-cell"><b>{e.count}</b><span>{t(e.count === 1 ? "arch.span.mov1" : "arch.span.movN")}</span></div>
                <div className="arch-band-cell"><b>{fmt(e.inMinor)}</b><span>{t("arch.span.in")}</span></div>
                <div className="arch-band-cell"><b>{fmt(e.outMinor)}</b><span>{t("arch.span.out")}</span></div>
              </div>
              {canSpanVerbs || canDeleteSpan ? (
              <div className="arch-acts">
                {canSpanVerbs ? restoreBtn(() => askRestoreSpan(e)) : null}
                {canDeleteSpan ? <button type="button" className="btn danger" data-anchor="arch-delete" onClick={() => askDeleteSpan(e)}><Trash2 aria-hidden />{t("arch.delete")}</button> : null}
              </div>
              ) : null}
            </article>
          ))}
        </section>
      ) : null}

      {lent.length ? (
        <section className="arch-group">
          {groupHead(t("arch.lent"), lent.length)}
          {lent.map((row) => (
            <article key={row.id} className="arch-card">
              <div className="arch-card-top">
                <strong className="arch-name">{row.person}</strong>
                <span className="arch-origin">{t("arch.lent")}</span>
              </div>
              <p className="arch-meta">
                {t("arch.lent.meta").replace("{unpaid}", fmt(view(row.unpaidMinor ?? 0, row.currency))).replace("{lent}", fmt(view(row.amountMinor, row.currency)))}
                {row.archivedOn ? ` · ${stamp(row.archivedOn)}` : ""}
              </p>
              <div className="arch-acts">{restoreBtn(() => commitGuarded((s) => restoreLent(s, row.id), row.person))}</div>
            </article>
          ))}
        </section>
      ) : null}

      {loans.length ? (
        <section className="arch-group">
          {groupHead(t("arch.loans"), loans.length)}
          {loans.map((loan) => (
            <article key={loan.id} className="arch-card">
              <div className="arch-card-top">
                <strong className="arch-name">{loan.lender}</strong>
                <span className="arch-origin">{t("arch.loans")}</span>
              </div>
              <p className="arch-meta">
                {t("arch.loan.meta").replace("{unpaid}", fmt(view(loan.unpaidMinor ?? 0, loan.currency))).replace("{got}", fmt(view(loan.amountMinor, loan.currency)))}
                {loan.archivedOn ? ` · ${stamp(loan.archivedOn)}` : ""}
              </p>
              <div className="arch-acts">{restoreBtn(() => commitGuarded((s) => restoreLoan(s, loan.id), loan.lender))}</div>
            </article>
          ))}
        </section>
      ) : null}

      {cards.length ? (
        <section className="arch-group">
          {groupHead(t("arch.cards"), cards.length)}
          {cards.map((card) => (
            <article key={card.id} className="arch-card">
              <div className="arch-card-top">
                <strong className="arch-name">{card.name}</strong>
                <span className="arch-origin">{t("arch.cards")}</span>
              </div>
              <p className="arch-meta">{t("arch.card.meta")}{card.archivedOn ? ` · ${stamp(card.archivedOn)}` : ""}</p>
              <div className="arch-acts">{restoreBtn(() => commitGuarded((s) => restoreCard(s, card.id), card.name))}</div>
            </article>
          ))}
        </section>
      ) : null}

      {dueRows.length ? (
        <section className="arch-group">
          {groupHead(t("arch.dues"), dueRows.length)}
          {dueRows.map((row) => (
            <article key={row.id} className="arch-card">
              <div className="arch-card-top">
                <strong className="arch-name">{row.name}</strong>
                <span className="arch-origin">{t("arch.dues")}</span>
              </div>
              <p className="arch-meta">
                {t("arch.due.meta").replace("{max}", formatMoney(row.maxMinor, row.currency, lang)).replace("{n}", String(row.pays.length))}
                {row.archivedOn ? ` · ${stamp(row.archivedOn)}` : ""}
              </p>
              <div className="arch-acts">{restoreBtn(() => restoreDue(row))}</div>
            </article>
          ))}
        </section>
      ) : null}
      {folios.length ? (
        <section className="arch-group">
          {groupHead(t("arch.plans"), folios.length)}
          {folios.map((p) => (
            <article key={p.id} className="arch-card" data-anchor="arch-plan-card">
              <div className="arch-card-top">
                <strong className="arch-name">{p.name}</strong>
                <span className="arch-origin">{t("arch.plans")}</span>
              </div>
              {p.summary ? (
                <>
                  <p className="arch-meta">
                    {t("arch.plan.meta")
                      .replace("{n}", String(p.rows.length))
                      .replace("{b}", String(p.summary.bought))
                      .replace("{g}", String(p.summary.gone))
                      .replace("{l}", String(p.summary.later))
                      .replace("{o}", String(p.summary.out))}
                  </p>
                  <p className="arch-meta">
                    {t("arch.plan.money")
                      .replace("{est}", formatMoney(p.summary.estMinor, p.summary.currency, lang))
                      .replace("{real}", formatMoney(p.summary.realMinor, p.summary.currency, lang))}
                    {" · "}{t("arch.plan.closedOn").replace("{date}", stamp(p.closedAt))}
                  </p>
                </>
              ) : null}
              <div className="arch-lines">
                {p.rows.map((r, i) => (
                  <p key={i} className="arch-meta">{r.concept}{r.state === "bought" && r.amountMinor != null && r.currency ? ` · ${formatMoney(r.amountMinor, r.currency, lang)}` : ""}</p>
                ))}
              </div>
              <div className="arch-acts">
                <button type="button" className="btn secondary" data-anchor="arch-plan-resume" onClick={() => resumeFolio(p.id, p.name)}>
                  <RotateCcw aria-hidden />{t("arch.plan.resume")}
                </button>
                <button type="button" className="btn secondary" data-anchor="arch-plan-delete" onClick={() => askDeleteFolio(p.id, p.name)}>
                  <Trash2 aria-hidden />{t("arch.delete")}
                </button>
              </div>
            </article>
          ))}
        </section>
      ) : null}
      <SobresArchivoGroup anyOther={total - sobresArch.length > 0} />
      <PassiveFolios />
      {canDeleteLines && selection.mode ? (
        <SelectionBar count={selection.count} onExit={selection.exit}>
          <button
            type="button"
            className="btn danger"
            disabled={!selection.count}
            onClick={() => askDeleteLines([...selection.sel].map((id) => restingById.get(id)).filter((l): l is Line => !!l))}
            data-testid="sel-delete"
          >
            <Trash2 className="size-4" aria-hidden />{t("sel.delete")}
          </button>
        </SelectionBar>
      ) : null}
      </div>
    </>
  );
}
