/**
 * Escanear (1.3.101): from a book's editor, read receipt photos or subscription screenshots on the device, one or many,
 * and review every draft before anything is saved. Saved drafts are ordinary ledger lines (same shape LineForm builds).
 * The OCR (scanrun + ./ocr/) loads only when a picture is chosen; pictures are never kept (thumbnails live in memory
 * while the sheet is open; an app icon cropped for a Cuota is stored like any custom icon, ~2 KB, only if kept).
 */
import { useEffect, useRef, useState, type MouseEvent, type RefObject } from "react";
import { createPortal } from "react-dom";
import { Aperture, Camera, Check, Images, Trash2, X } from "lucide-react";
import { isDuplicate, parseScan, type ScanBook, type ScanDraft, type ScanField } from "@/lib/faro/receiptparse";
import { freqPresetsOf } from "@/lib/faro/cadence";
import { addDrafts } from "@/lib/faro/drafts";
import { parseAmount, uid } from "@/lib/faro/money";
import { scanToDraft } from "@/lib/faro/scanadapter";
import type { Currency, Line, LineKind } from "@/lib/faro/types";
import { useLayer } from "@/lib/manual/back";
import { useFaro } from "./provider";
import { ReviewTable } from "./review-table";
import { Hint } from "./hint";
import { SubMark } from "./icons";
import { DayField, ThemeSelect } from "./line-form";
import { FreqPick } from "./fit-pick";
import "./scan.css";
import { ScanRewardsRow, saveScanRewards, scanRewards, type ScanRw } from "./cards";

const L = (lang: string, es: string, en: string) => (lang === "en" ? en : es);
const BOOKS: ScanBook[] = ["subscription", "purchase", "expense-variable"];
type Item = { name: string; stage: "wait" | "load" | "read" | "done" | "fail" | "fetch"; p: number; found: number; reader?: "new" | "backup"; newFailed?: boolean; failWhy?: "open" | "reader" | "format"; failFormat?: string };
type Card = {
  id: string; src: number; on: boolean; dup: boolean; book: ScanBook | "expense-fixed";
  concept: string; amount: string; currency: Currency; date: string; cadence: string; note: string;
  brand: string; crop: string; useCrop: boolean; generic: string; category: string; sub: string; unsure: ScanField[]; thumb: string;
};

const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const money = (minor: number | null) => (minor == null ? "" : (minor / 100).toFixed(2));

/**
 * The editor's scan entry (1.3.103; renamed and re-seated 1.3.333): one "Escanear" pill with the aperture
 * inside, on the right of its own row under the Concepto field. Tapping it opens a small anchored chooser
 * with two equal options, Cámara (capture) and Imágenes (one or many, the gallery where screenshots live).
 * A desktop with a fine pointer and no camera skips the chooser and opens the file picker at once.
 * The chooser and the sheet are portalled to <body>.
 */
export function ScanEntry({ from, bare, startRect, onSettled }: { from: LineKind; bare?: boolean; startRect?: DOMRect | null; onSettled?: () => void }) {
  const { lang } = useFaro();
  const [files, setFiles] = useState<File[] | null>(null);
  const [review, setReview] = useState(false);
  const [menu, setMenu] = useState<DOMRect | null>(null);
  const [camOpen, setCamOpen] = useState(false);
  const [hasCam, setHasCam] = useState(true);
  const btn = useRef<HTMLButtonElement>(null);
  const many = useRef<HTMLInputElement>(null);
  // 1.3.350: born bare when a Central gesture fires the scan door — no pill of
  // its own; the Cámara/Imágenes chooser opens at once, anchored to the corner
  // button the finger just left (startRect), and onSettled tells the host the
  // whole flow came back to rest so it can unmount this entry.
  const bareStarted = useRef(false);
  useEffect(() => {
    if (!bare || bareStarted.current) return;
    bareStarted.current = true;
    if (!hasCam) { many.current?.click(); return; }
    setMenu(startRect ?? null);
  }, [bare, hasCam, startRect]);
  useEffect(() => {
    // Phones and tablets always offer the camera; a mouse-only device offers it only when it has one.
    const fine = typeof matchMedia === "function" && matchMedia("(pointer: fine)").matches && !matchMedia("(any-pointer: coarse)").matches;
    if (!fine) return;
    const md = navigator.mediaDevices;
    if (!md?.enumerateDevices) { setHasCam(false); return; }
    md.enumerateDevices().then((d) => setHasCam(d.some((x) => x.kind === "videoinput"))).catch(() => setHasCam(false));
  }, []);
  const pick = (list: FileList | null) => { const f = [...(list ?? [])].filter((x) => x.type.startsWith("image/") || /\.(jpe?g|png|webp|heic)$/i.test(x.name)); if (f.length) setFiles(f.slice(0, 12)); };
  const tap = (e: MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    if (!hasCam) { many.current?.click(); return; }
    setMenu((m) => (m ? null : btn.current?.getBoundingClientRect() ?? null));
  };
  const choose = (r: RefObject<HTMLInputElement | null>) => { setMenu(null); r.current?.click(); };
  // Bare only: a camera probe that lands on "no camera" swaps the open menu for the file picker, like a tap would.
  useEffect(() => {
    if (bare && menu && !hasCam) { setMenu(null); many.current?.click(); }
  }, [bare, menu, hasCam]);
  const closeMenu = () => { setMenu(null); if (bare) onSettled?.(); };
  const closeSheet = () => { setFiles(null); if (bare) onSettled?.(); };
  const closeReview = () => { setReview(false); if (bare) onSettled?.(); };
  return (
    <span className="scn-entry" onClick={(e) => e.stopPropagation()}>
      {bare ? null : (
        <button ref={btn} type="button" className="scn-btn" data-anchor="scan-add" aria-haspopup={hasCam ? "menu" : undefined} aria-expanded={hasCam ? !!menu : undefined} onClick={tap}>
          <span>{L(lang, "Escanear", "Scan")}</span>
          <Aperture aria-hidden />
        </button>
      )}
      <input ref={many} className="scn-file" type="file" accept="image/*" multiple tabIndex={-1} aria-hidden onChange={(e) => { pick(e.target.files); e.target.value = ""; }} />
      {menu ? createPortal(<ScanChooser at={menu} onCamera={() => { setMenu(null); setCamOpen(true); }} onImages={() => choose(many)} onClose={closeMenu} />, document.body) : null}
      {camOpen ? createPortal(<ScanCamera onDone={(f) => { setCamOpen(false); if (f.length) setFiles(f.slice(0, 12)); else if (bare) onSettled?.(); }} onClose={() => { setCamOpen(false); if (bare) onSettled?.(); }} onFallback={() => { setCamOpen(false); many.current?.click(); }} />, document.body) : null}
      {files ? createPortal(<ScanSheet files={files} from={from} onClose={closeSheet} onReview={() => { setFiles(null); setReview(true); }} />, document.body) : null}
      {review ? <ReviewTable onClose={closeReview} /> : null}
    </span>
  );
}

/** The two-option chooser under (or, near the bottom of the screen, above) the pill. Owns a Back step; outside tap and Escape close it. */
function ScanChooser({ at, onCamera, onImages, onClose }: { at: DOMRect; onCamera: () => void; onImages: () => void; onClose: () => void }) {
  const { lang } = useFaro();
  const first = useRef<HTMLButtonElement>(null);
  useLayer(true, onClose);
  useEffect(() => {
    first.current?.focus({ preventScroll: true });
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); onClose(); } };
    window.addEventListener("keydown", k, true);
    return () => window.removeEventListener("keydown", k, true);
  });
  const W = Math.min(240, innerWidth - 16);
  const left = Math.max(8, Math.min(at.right - W, innerWidth - 8 - W));
  const below = at.bottom + 8 + 64 <= innerHeight - 8;
  const pos = below ? { top: at.bottom + 8 } : { bottom: innerHeight - at.top + 8 };
  const stop = (e: MouseEvent) => e.stopPropagation();
  return (
    <div className="scn-pop-scrim" onPointerDown={(e) => { if (e.target === e.currentTarget) { e.preventDefault(); onClose(); } }} onClick={stop}>
      <div className={`scn-pop${below ? "" : " is-up"}`} role="menu" aria-label={L(lang, "Escanear", "Scan")} style={{ left, width: W, ...pos }}>
        <button ref={first} type="button" role="menuitem" className="scn-opt" data-opt="camera" onClick={(e) => { stop(e); onCamera(); }}>
          <Camera aria-hidden /><span>{L(lang, "Cámara", "Camera")}</span>
        </button>
        <button type="button" role="menuitem" className="scn-opt" data-opt="images" onClick={(e) => { stop(e); onImages(); }}>
          <Images aria-hidden /><span>{L(lang, "Imágenes", "Images")}</span>
        </button>
      </div>
    </div>
  );
}

/**
 * LA CÁMARA INTERNA (1.3.974, orden de Oscar por su fallo de campo
 * «Escanear con la cámara pierde la foto»): la puerta nativa
 * (input capture) sacaba al usuario a la app de cámara del
 * teléfono y Android podía descartar la página de Faro mientras
 * tanto; la foto nunca llegaba. Ahora el visor vive dentro de
 * Faro (getUserMedia): el usuario no sale de la app, saca las
 * fotos que quiera — cada una se alinea en la tira de abajo,
 * con su conteo y su quitar — y Continuar entrega el lote
 * entero a la vía del escaneo; nada se procesa hasta Continuar,
 * así ninguna foto espera a la anterior. Sin permiso o sin
 * cámara usable, la hoja ofrece Imágenes: las puertas de hoy
 * quedan como camino, nunca un callejón.
 */
function ScanCamera({ onDone, onClose, onFallback }: { onDone: (files: File[]) => void; onClose: () => void; onFallback: () => void }) {
  const { lang } = useFaro();
  const video = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [shots, setShots] = useState<{ url: string; file: File }[]>([]);
  const [camState, setCamState] = useState<"starting" | "live" | "blocked">("starting");
  useLayer(true, onClose);
  useEffect(() => {
    let dead = false;
    const md = navigator.mediaDevices;
    if (!md?.getUserMedia) { setCamState("blocked"); return; }
    md.getUserMedia({ video: { facingMode: "environment" }, audio: false })
      .then((s) => {
        if (dead) { s.getTracks().forEach((t) => t.stop()); return; }
        streamRef.current = s;
        if (video.current) { video.current.srcObject = s; void video.current.play().catch(() => {}); }
        setCamState("live");
      })
      .catch(() => { if (!dead) setCamState("blocked"); });
    return () => {
      dead = true;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, []);
  useEffect(() => () => { shots.forEach((s) => URL.revokeObjectURL(s.url)); }, [shots]);
  const shoot = () => {
    const v = video.current;
    if (!v || camState !== "live" || shots.length >= 12) return;
    const cv = document.createElement("canvas");
    cv.width = v.videoWidth || 1280;
    cv.height = v.videoHeight || 960;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(v, 0, 0, cv.width, cv.height);
    cv.toBlob((b) => {
      if (!b) return;
      const file = new File([b], `faro-foto-${Date.now()}.jpg`, { type: "image/jpeg" });
      setShots((s) => (s.length >= 12 ? s : [...s, { url: URL.createObjectURL(b), file }]));
    }, "image/jpeg", 0.92);
  };
  const remove = (i: number) => setShots((s) => s.filter((_, j) => j !== i));
  return (
    <div className="scn-scrim" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="scn-sheet scn-cam" role="dialog" aria-modal="true" aria-label={L(lang, "Cámara", "Camera")}>
        <div className="scn-head">
          <span className="scn-badge" aria-hidden><Camera /></span>
          <strong>{L(lang, "Cámara", "Camera")}</strong>
          <span className="scn-cam-count">{shots.length ? `${shots.length}` : ""}</span>
          <button type="button" className="scn-x" aria-label={L(lang, "Cerrar", "Close")} onClick={onClose}><X aria-hidden /></button>
        </div>
        {camState === "blocked" ? (
          <div className="scn-cam-blocked">
            <p>{L(lang, "La cámara no está disponible aquí. Puedes traer las fotos desde Imágenes.", "The camera is not available here. You can bring the photos from Images.")}</p>
            <button type="button" className="scn-go" onClick={onFallback}><Images aria-hidden />{L(lang, "Imágenes", "Images")}</button>
          </div>
        ) : (
          <>
            <div className="scn-cam-view">
              <video ref={video} autoPlay playsInline muted aria-label={L(lang, "Visor de la cámara", "Camera viewfinder")} />
              {camState === "starting" ? <span className="scn-cam-start">{L(lang, "Abriendo la cámara…", "Opening the camera…")}</span> : null}
            </div>
            {shots.length ? (
              <div className="scn-cam-strip" role="list" aria-label={L(lang, "Fotos tomadas", "Photos taken")}>
                {shots.map((s, i) => (
                  <span key={s.url} className="scn-cam-thumb" role="listitem">
                    <img src={s.url} alt="" />
                    <button type="button" aria-label={L(lang, "Quitar esta foto", "Remove this photo")} onClick={() => remove(i)}><Trash2 aria-hidden /></button>
                  </span>
                ))}
              </div>
            ) : null}
            <div className="scn-cam-foot">
              <button type="button" className="scn-cam-cancel" onClick={onClose}>{L(lang, "Cancelar", "Cancel")}</button>
              <button type="button" className="scn-shutter" aria-label={L(lang, "Tomar la foto", "Take the photo")} disabled={camState !== "live" || shots.length >= 12} onClick={shoot} />
              <button type="button" className="scn-go" disabled={!shots.length} onClick={() => onDone(shots.map((s) => s.file))}>
                <Check aria-hidden />{L(lang, "Continuar", "Continue")}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export function ScanSheet({ files, from, onClose, onReview }: { files: File[]; from: LineKind; onClose: () => void; onReview: () => void }) {
  const { session, commit, lang, t, has } = useFaro();
  // Ola 1 (fallo 16): la hoja de revisión obedece al modo — la revisión
  // completa (cambiar destino, declarar cadencia) es de Ritmo
  // (scan.receipt-full-review); en Esencial el destino se lee como texto y
  // la cadencia que se guarda es la que el lector leyó. La fila de
  // recompensas es de Completo (scan.receipt-rewards-row): ni se pinta ni
  // entra en el guardado fuera de él.
  const rwOn = has("scan.receipt-rewards-row");
  const ledger = session?.ledger;
  const [items, setItems] = useState<Item[]>(() => files.map((f) => ({ name: f.name, stage: "wait", p: 0, found: 0 })));
  // Ola 1 de Captura Inteligente: lo leído ya no se revisa en esta hoja —
  // cae en la bandeja como Draft y se revisa en la mesa universal. La Card
  // sigue siendo el paso intermedio del lector (su enrutado es la conducta
  // viva) y el adaptador scanToDraft la traduce sin tocar receiptparse.
  const [pairs, setPairs] = useState<{ d: ScanDraft; c: Card }[]>([]);
  // 1.3.109: a rewards line in any picture is assumed to be credit card rewards (matched, or a best guess to confirm).
  const [rws, setRws] = useState<ScanRw[]>([]);
  const [done, setDone] = useState(false);
  const stopRef = useRef<() => void>(() => {});
  const rereadRef = useRef<(srcs: number[]) => void>(() => {});
  const close = () => { stopRef.current(); onClose(); };
  useLayer(true, close);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });

  useEffect(() => {
    let live = true;
    (async () => {
      let run: typeof import("@/lib/faro/scanrun");
      try { run = await import("@/lib/faro/scanrun"); } catch { setItems((l) => l.map((x) => ({ ...x, stage: "fail" }))); setDone(true); return; }
      const day = today();
      const all = (ledger?.months ? Object.values(ledger.months).flatMap((m) => m.lines ?? []) : []) as Line[];
      // One photo, read and turned into drafts. `replace` (the 1.3.920
      // second chance, below) drops the photo's earlier drafts first and
      // leaves its rewards rows from the first read alone.
      const doPhoto = async (scanner: Awaited<ReturnType<typeof run.openScanner>>, i: number, replace: boolean) => {
        setItems((l) => l.map((x, j) => (j === i ? { ...x, stage: "load", p: 0 } : x)));
        try {
          const img = await scanner.read(files[i], (stage, p) => { if (live) setItems((l) => l.map((x, j) => (j === i ? { ...x, stage, p } : x))); });
          // 1.3.921: the read itself now reports a total failure (fail)
          // instead of throwing; the sheet marks the photo failed and
          // keeps the reason, so the empty line below can say it plainly.
          if (img.fail) {
            if (!live) return;
            setItems((l) => l.map((x, j) => (j === i ? { ...x, stage: "fail", p: 0, failWhy: img.fail, failFormat: img.failFormat } : x)));
            return;
          }
          const found = replace ? [] : scanRewards(img.lines, day, ledger);
          const rwAmounts = new Set(found.flatMap((x) => [parseAmount(x.amount), parseAmount(x.earned)]).filter((v): v is number => v != null));
          // The rewards figure itself is not a purchase: drop a draft that is only that line.
          // The rewards figure (and the card screen around it) is not a purchase: drop drafts that are only those lines.
          const drafts = parseScan(img.lines, day).filter((d) => !(found.length && (d.amountMinor == null || d.amountMinor === 0 || rwAmounts.has(d.amountMinor)) && /reward|recompens|cash ?back|reembols|year to date|current|outstanding|balance|saldo/i.test(`${d.concept} ${d.note}`)));
          if (found.length && live) setRws((l) => [...l, ...found]);
          const next: { d: ScanDraft; c: Card }[] = [];
          for (const d of drafts) {
            const crop = d.type === "subscription" && !d.brand ? await run.cropIcon(img.canvas, d.box) : "";
            next.push({ d, c: toCard(d, i, run.cropThumb(img.canvas, d.box), crop, from, all) });
          }
          if (!live) return;
          setPairs((p) => [...(replace ? p.filter((x) => x.c.src !== i) : p), ...next].sort((a, b) => a.c.src - b.c.src));
          setItems((l) => l.map((x, j) => (j === i ? { ...x, stage: "done", p: 1, found: drafts.length, reader: img.reader, newFailed: img.newFailed } : x)));
        } catch {
          if (!live) return;
          setItems((l) => l.map((x, j) => (j === i ? { ...x, stage: "fail", p: 0 } : x)));
        }
      };
      const scanner = await run.openScanner();
      stopRef.current = () => { live = false; scanner.stop(); };
      for (let i = 0; i < files.length && live; i++) await doPhoto(scanner, i, false);
      scanner.stop();
      // 1.3.920: the second chance the failure notice offers — the new
      // reader could not be downloaded on the first pass, so those photos
      // were read with the backup. The button retries the download (the
      // fetch stage shows it) and reads those photos again with the new
      // reader, replacing their drafts. If the download fails again, the
      // items keep newFailed and the notice stays, worded the same.
      rereadRef.current = (srcs: number[]) => {
        if (!srcs.length) return;
        void (async () => {
          setDone(false);
          const again = await run.openScanner();
          stopRef.current = () => { live = false; again.stop(); };
          for (const i of srcs) { if (!live) break; await doPhoto(again, i, true); }
          again.stop();
          stopRef.current = () => { live = false; };
          if (live) setDone(true);
        })();
      };
      if (live) setDone(true);
    })();
    return () => { live = false; stopRef.current(); };
    // One run per opened sheet.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const rwReady = rwOn ? rws.filter((x) => x.on && x.target && (parseAmount(x.amount) != null || parseAmount(x.earned) != null)) : [];
  const busy = !done;

  // El aterrizaje (Ola 1): los borradores caen en la bandeja y las
  // recompensas confirmadas se guardan, en UN commit «Escaneo». «Luego»
  // cierra; «Revisar ahora» abre la mesa con la bandeja entera. Cerrar la
  // hoja sin aterrizar no guarda nada, como siempre.
  function land(review: boolean) {
    if (!ledger) return;
    // El asiento de la bandeja gobierna el aterrizaje: sin bandeja no
    // cae ningún borrador (las recompensas guardan por su camino).
    const drafts = has("capture.tray") ? pairs.map(({ d, c }) => scanToDraft(d, c, ledger)) : [];
    const n = drafts.length + rwReady.length;
    if (n) commit((s) => saveScanRewards(addDrafts(s, drafts), rwReady), L(lang, `Escaneo ${n}`, `Scan ${n}`));
    if (review) onReview();
    else onClose();
  }

  const total = items.length;
  const doneN = items.filter((x) => x.stage === "done" || x.stage === "fail").length;
  // 1.3.920: the sheet names its reader. Which photos the new reader read,
  // which fell to the backup on merit, and which fell because the new
  // reader could not be downloaded — three different facts, three lines,
  // none of them silent (Oscar's first scans with the new engine, where
  // the fallback hid everything).
  const readDone = items.map((x, i) => ({ x, i })).filter(({ x }) => x.stage === "done");
  const formatItem = items.find((x) => x.failWhy === "format");
  const failedIdx = readDone.filter(({ x }) => x.newFailed).map(({ i }) => i);
  const backupIdx = readDone.filter(({ x }) => !x.newFailed && x.reader === "backup").map(({ i }) => i);
  const allNew = readDone.length > 0 && !failedIdx.length && !backupIdx.length;
  const photoList = (idx: number[]) => idx.map((i) => i + 1).join(", ");
  const bookOpts = [
    { value: "subscription", label: t("tab.subs") },
    { value: "purchase", label: t("nav.shops") },
    { value: "expense-variable", label: t("nav.variable") },
    { value: "expense-fixed", label: t("nav.fixed") },
  ];


  return (
    <div className="scn-scrim" onPointerDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className="scn-sheet" role="dialog" aria-modal="true" aria-label={L(lang, "Escanear", "Scan")}>
        <div className="scn-head">
          <span className="scn-badge" aria-hidden><Camera /></span>
          <h3 className="lab-head">{busy ? L(lang, "Leyendo imágenes", "Reading pictures") : L(lang, "Listo para revisar", "Ready to review")}<Hint topic="escanear" /></h3>
          <button type="button" className="scn-x" aria-label={L(lang, "Cerrar", "Close")} onClick={close}><X /></button>
        </div>
        <div className="scn-body">
          {busy || items.some((x) => x.stage === "fail") ? (
            <div className="scn-prog" role="status">
              {items.map((x, i) => (
                <div key={i} className={`scn-pi is-${x.stage}`}>
                  <span className="scn-pn">{L(lang, `Imagen ${i + 1} de ${total}`, `Picture ${i + 1} of ${total}`)}</span>
                  <i aria-hidden><b style={{ width: `${Math.round((x.stage === "done" ? 1 : x.stage === "read" ? 0.15 + x.p * 0.85 : x.stage === "load" ? x.p * 0.15 : x.stage === "fetch" ? 0.1 : 0) * 100)}%` }} /></i>
                  <span className="scn-ps">{x.stage === "done" ? (x.found ? L(lang, `${x.found} leídos`, `${x.found} found`) : L(lang, "Sin datos", "No data")) : x.stage === "fail" ? L(lang, "No se leyó", "Not read") : x.stage === "wait" ? L(lang, "En cola", "Queued") : x.stage === "fetch" ? L(lang, "Descargando el lector nuevo", "Downloading the new reader") : x.stage === "load" ? L(lang, "Preparando", "Preparing") : L(lang, "Leyendo", "Reading")}</span>
                </div>
              ))}
            </div>
          ) : null}
          {rwOn ? rws.map((x) => <ScanRewardsRow key={x.id} item={x} onSet={(p) => setRws((l) => l.map((y) => (y.id === x.id ? { ...y, ...p } : y)))} onDrop={() => setRws((l) => l.filter((y) => y.id !== x.id))} />) : null}
          {pairs.map(({ c }) => (
            <div key={c.id} className="tray-row" data-anchor="scan-summary">
              <span className="tray-src">{L(lang, "Foto", "Photo")}</span>
              <span className="tray-main">
                <strong>{c.concept || L(lang, "(sin concepto)", "(no concept)")}</strong>
                <span>{c.amount ? `${c.currency === "USD" ? "$" : "C$"}${c.amount}` : L(lang, "sin monto", "no amount")} · {bookOpts.find((o) => o.value === c.book)?.label ?? ""}</span>
              </span>
              {c.dup ? <span className="scn-dup">{L(lang, "Duplicado", "Duplicate")}</span> : null}
            </div>
          ))}
          {done && failedIdx.length ? (
            <div className="scn-note">
              <p>{L(lang, "El lector nuevo no pudo descargarse esta vez; esas fotos se leyeron con el lector de respaldo.", "The new reader could not be downloaded this time; those photos were read with the backup reader.")}</p>
              <button type="button" className="btn secondary mt-2" onClick={() => rereadRef.current(failedIdx)}>{L(lang, "Descargar el lector nuevo y leerlas otra vez", "Download the new reader and read them again")}</button>
            </div>
          ) : null}
          {done && backupIdx.length ? <p className="scn-note">{backupIdx.length === 1 ? L(lang, `La foto ${backupIdx[0] + 1} se leyó con el lector de respaldo.`, `Photo ${backupIdx[0] + 1} was read with the backup reader.`) : L(lang, `Las fotos ${photoList(backupIdx)} se leyeron con el lector de respaldo.`, `Photos ${photoList(backupIdx)} were read with the backup reader.`)}</p> : null}
          {done && allNew ? <p className="scn-note">{L(lang, "Leído con el lector nuevo.", "Read with the new reader.")}</p> : null}
          {done && !pairs.length && !rws.length ? <p className="scn-empty">{formatItem ? L(lang, `Esa foto viene en formato ${formatItem.failFormat ?? "HEIC"}, que el teléfono no puede abrir tal cual. Prueba con una captura de pantalla de la foto.`, `That photo is in ${formatItem.failFormat ?? "HEIC"} format, which the phone cannot open as it is. Try a screenshot of the photo.`) : items.some((x) => x.failWhy === "open") ? L(lang, "Faro no pudo abrir esa foto. Prueba con otra foto del recibo.", "Faro could not open that photo. Try another photo of the receipt.") : items.some((x) => x.failWhy === "reader") ? L(lang, "Ningún lector pudo con esa foto. Prueba con otra, con más luz y el recibo plano.", "No reader could read that photo. Try another one, with more light and the receipt flat.") : L(lang, "No encontré montos. Prueba otra foto.", "No amounts found. Try another photo.")}</p> : null}
          {done && pairs.length ? <p className="scn-note">{L(lang, "Caen en la bandeja para revisarlos en la mesa.", "They land in the tray, to review at the table.")}</p> : null}
          {done && (pairs.length || rws.length) ? <p className="scn-note">{L(lang, "Las fotos no se guardan ni salen del teléfono.", "Photos are never kept or sent anywhere.")}</p> : null}
        </div>
        <div className="scn-foot">
          {busy ? (
            <>
              <button type="button" className="btn secondary" onClick={close}>{L(lang, "Cancelar", "Cancel")}</button>
              <button type="button" className="btn" disabled>{`${doneN}/${total}`}</button>
            </>
          ) : (
            <>
              <button type="button" className="btn secondary" onClick={() => land(false)}>{L(lang, "Luego", "Later")}</button>
              <button type="button" className="btn" disabled={!(pairs.length + rwReady.length)} onClick={() => land(true)}>{L(lang, "Revisar ahora", "Review now")}</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function toCard(d: ScanDraft, src: number, thumb: string, crop: string, from: LineKind, all: Line[]): Card {
  // Started from Cuotas: everything goes to Cuotas. Otherwise a subscription goes to Cuotas and a receipt to the book
  // it came from when that book holds spending (Compras/Variables/Fijos), else to the parser's guess.
  const book: Card["book"] = from === "subscription" ? "subscription"
    : d.type === "subscription" ? "subscription"
    : from === "purchase" || from === "expense-variable" || from === "expense-fixed" ? (from === "purchase" && d.book === "expense-variable" ? "expense-variable" : from) : d.book;
  const dup = isDuplicate(d, all);
  return {
    id: uid(), src, on: !dup, dup, book, concept: d.concept, amount: money(d.amountMinor), currency: d.currency, date: d.date,
    cadence: d.cadence || (book === "subscription" ? "monthly" : ""), note: d.note, brand: d.brand, crop, useCrop: !!crop,
    generic: d.generic, category: book === d.book ? d.category : "", sub: book === d.book ? d.sub : "", unsure: d.unsure, thumb,
  };
}

/** La tarjeta de revisión anterior a la mesa (Ola 1): queda en el árbol
 * como REVERSA de la migración — si la mesa fallara en vivo, la hoja del
 * escaneo vuelve a enrutar la revisión aquí (brief §8). */
export function DraftCard({ c, lang, bookOpts, presets, full, onSet, onDrop }: {
  c: Card; lang: string; bookOpts: { value: string; label: string }[]; presets: string[];
  /** Ola 1 (fallo 16): la revisión completa — destino elegible y cadencia
   *  declarable — solo desde Ritmo; en Esencial el destino se lee y la
   *  cadencia guardada es la leída por el lector. */
  full: boolean;
  onSet: (p: Partial<Card>) => void; onDrop: () => void;
}) {
  const un = (f: ScanField) => (c.unsure.includes(f) ? " is-unsure" : "");
  const sub = c.book === "subscription";
  const mark = sub ? (c.brand ? c.brand : c.crop && c.useCrop ? c.crop : c.generic) : "";
  const recur = sub || c.book === "expense-fixed";
  return (
    <div className={`scn-card${c.on ? "" : " is-off"}${recur ? " has-freq" : ""}`} data-book={c.book}>
      <div className="scn-r1">
        <button type="button" role="switch" className="scn-switch" aria-checked={c.on} aria-label={L(lang, "Incluir", "Include")} onClick={() => onSet({ on: !c.on })}><i /></button>
        {sub ? (
          <span className="scn-mark">
            {mark ? <SubMark id={mark} className="scn-mk" /> : <span className="scn-mk is-none" aria-hidden />}
            {c.crop && !c.brand && c.useCrop ? <button type="button" className="scn-unmark" aria-label={L(lang, "Quitar ícono", "Remove icon")} onClick={() => onSet({ useCrop: false })}><X /></button> : null}
            {c.crop && !c.brand && !c.useCrop ? <button type="button" className="scn-unmark is-back" aria-label={L(lang, "Usar ícono", "Use icon")} onClick={() => onSet({ useCrop: true })}><Check /></button> : null}
          </span>
        ) : null}
        <input className={`field scn-concept${un("concept")}`} value={c.concept} placeholder={L(lang, "Concepto", "Concept")} aria-label={L(lang, "Concepto", "Concept")} onChange={(e) => onSet({ concept: e.target.value })} />
        <button type="button" className="scn-del" aria-label={L(lang, "Quitar", "Remove")} onClick={onDrop}><Trash2 /></button>
      </div>
        <span className={`scn-amt${un("amount")}`}>
          <button type="button" className="scn-cur" aria-label={c.currency} onClick={() => onSet({ currency: c.currency === "USD" ? "NIO" : "USD" })}>{c.currency === "USD" ? "$" : "C$"}</button>
          <input className={`field num${c.currency === "NIO" ? " is-nio" : ""}`} inputMode="decimal" value={c.amount} placeholder="0.00" aria-label={L(lang, "Monto", "Amount")} onChange={(e) => onSet({ amount: e.target.value })} />
        </span>
        <span className={`scn-day${un("date")}`} aria-label={sub ? L(lang, "Próximo cobro", "Next charge") : L(lang, "Día", "Day")}><DayField value={c.date} onChange={(v) => onSet({ date: v })} /></span>
        {recur && full ? <span className={`scn-freq${un("cadence")}`}><FreqPick value={c.cadence || "monthly"} presets={presets} onChange={(v) => onSet({ cadence: v })} /></span> : null}
        {c.thumb ? <img className="scn-thumb" src={c.thumb} alt="" /> : null}
        {full
          ? <span className="scn-book"><ThemeSelect value={c.book} options={bookOpts} onChange={(v) => onSet({ book: v as Card["book"], cadence: c.cadence || (v === "subscription" || v === "expense-fixed" ? "monthly" : "") })} /></span>
          : <span className="scn-book is-static">{bookOpts.find((o) => o.value === c.book)?.label ?? ""}</span>}
        <input className="field scn-notef" value={c.note} placeholder={L(lang, "Nota", "Note")} aria-label={L(lang, "Nota", "Note")} onChange={(e) => onSet({ note: e.target.value })} />
      {c.dup ? <p className="scn-dup">{L(lang, "Ya está en tus libros", "Already in your books")}</p> : null}
    </div>
  );
}

export const SCAN_BOOKS = BOOKS;
