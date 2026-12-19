/**
 * Escanear (1.3.101): reads receipt photos and subscription screenshots on the device. Nothing is uploaded or kept.
 * Reuses the Retiro OCR stack (tesseract.js 7 + eng/spa "fast" data in ./ocr/, lazy, cached by the SW after first use).
 * One worker serves the whole batch (loaded once), images go one at a time, and stop() ends it at once.
 * Gives the parser lines with their boxes, and crops a small thumbnail per draft and the app-icon tile beside a block.
 */
import { readStrength, type OcrBox, type OcrLine } from "./receiptparse";
import { shrinkIcon } from "./icon";
import { OCR_TIMEOUT_MS, withOcrTimeout } from "./ocrrun";
import { openPaddle, paddleLines, paddleReady } from "./ppocr";
import { decodeHeic, decodeTiff, sniffBlob } from "./formatos";

export type ScanStage = "load" | "read" | "fetch";
export type ScanImage = { lines: OcrLine[]; text: string; w: number; h: number; dark: boolean; canvas: HTMLCanvasElement; ms: number; reader: "new" | "backup"; newFailed: boolean; fail?: "open" | "reader" | "format"; failFormat?: string };

/** The new reader's first download gets its own clock (1.3.920): 32 MB is
 * not a reading, and losing it against the 90 s reading timeout — in
 * silence — is how Oscar's first scans with the new engine fell back to
 * the old reader without a word. Five minutes, with the sheet showing
 * the download; a timeout here does not cancel the load underneath, so
 * a later scan can still find the reader at home. */
export const ENGINE_LOAD_MS = 300_000;
type Worker = { recognize: (img: Blob, o?: unknown, out?: unknown) => Promise<{ data: ScanData }>; setParameters: (p: Record<string, string>) => Promise<unknown>; terminate: () => Promise<unknown> };
type Bbox = { x0: number; y0: number; x1: number; y1: number };
type ScanData = { text: string; blocks?: { paragraphs: { lines: { text: string; bbox: Bbox; words: { text: string; bbox: Bbox }[] }[] }[] }[] | null };

/** The end (exclusive) of the FIRST JPEG stream inside a file, or 0 when
 * the file is not a JPEG or its first stream has no clean end. The walk
 * follows the segment lengths to SOS and then the entropy data to its
 * EOI; segment payloads are jumped, never scanned, so an EXIF thumbnail's
 * own EOI cannot fake the end. In the entropy data an FF is always
 * followed by a stuffed 00, a restart marker (D0–D7) or a real marker,
 * so the first FF D9 met is the end of the picture. */
export function primaryJpegEnd(b: Uint8Array): number {
  if (b.length < 4 || b[0] !== 0xff || b[1] !== 0xd8) return 0;
  let i = 2;
  while (i + 3 < b.length) {
    if (b[i] !== 0xff) return 0;
    const m = b[i + 1];
    if (m === 0xda) {
      const ls = (b[i + 2] << 8) | b[i + 3];
      if (ls < 2) return 0;
      let j = i + 2 + ls;
      while (j + 1 < b.length) {
        if (b[j] === 0xff && b[j + 1] === 0xd9) return j + 2;
        j++;
      }
      return 0;
    }
    if (m === 0xd9 || m === 0xd8 || m === 0x01 || (m >= 0xd0 && m <= 0xd7)) { i += 2; continue; }
    const ln = (b[i + 2] << 8) | b[i + 3];
    if (ln < 2) return 0;
    i += 2 + ln;
  }
  return 0;
}

/** The photo's own first picture, cut out of a multi-picture file
 * (1.3.926). A phone camera that shoots with its motion/portrait mode on
 * saves an MPO: the receipt's JPEG followed by a second, small picture.
 * Some phones' decoders refuse the whole container — Oscar's phone
 * rejected his receipt photo on every road while a computer opened the
 * same file fine, which is why the bench could never reproduce it. The
 * cut is byte-exact (the primary stream carries its own EXIF and colour
 * profile), so the pixels every decoder sees are the photo itself, in a
 * container no decoder refuses. Null when the file is not a JPEG with
 * trailing data: a plain JPEG goes to the decoders untouched. */
async function primaryJpegSlice(file: Blob): Promise<Blob | null> {
  const buf = new Uint8Array(await file.arrayBuffer());
  const end = primaryJpegEnd(buf);
  if (end <= 0 || end >= buf.length) return null;
  return new Blob([buf.subarray(0, end)], { type: "image/jpeg" });
}

/** Colour copy of the picture, at most capW px wide / 2800 px tall (tall phone screenshots keep their text size).
 * 1.3.921: three roads to the pixels. A phone's camera file can defeat the
 * first decoder (a huge original, an orientation the bitmap path dislikes)
 * while another road opens it fine; the read used to die with the first
 * road and the sheet could only say «No se leyó». The bitmap with EXIF
 * orientation goes first, the plain bitmap second, and an <img> over an
 * object URL last; only when all three refuse is the photo unopenable,
 * and that fact travels in the result (fail: "open") instead of a throw.
 * 1.3.926: a multi-picture file is cut to its first picture BEFORE any
 * road (see primaryJpegSlice); when the cut exists, the whole file is
 * still tried after it, in case a decoder prefers the original. */
async function draw(file: Blob, capW = 1280): Promise<HTMLCanvasElement> {
  const roads = async (form: Blob): Promise<ImageBitmap | HTMLImageElement | null> => {
    try { return await createImageBitmap(form, { imageOrientation: "from-image" } as ImageBitmapOptions); } catch { /* next road */ }
    try { return await createImageBitmap(form); } catch { /* next road */ }
    try {
      return await new Promise<HTMLImageElement>((ok, no) => {
        const img = new Image();
        const url = URL.createObjectURL(form);
        img.onload = () => { URL.revokeObjectURL(url); ok(img); };
        img.onerror = () => { URL.revokeObjectURL(url); no(new Error("foto-no-abre")); };
        img.src = url;
      });
    } catch { return null; }
  };
  const sliced = await primaryJpegSlice(file).catch(() => null);
  let src: ImageBitmap | HTMLImageElement | null = null;
  if (sliced) src = await roads(sliced);
  if (!src) src = await roads(file);
  if (!src) throw new Error("foto-no-abre");
  const sw = src instanceof HTMLImageElement ? src.naturalWidth : src.width;
  const sh = src instanceof HTMLImageElement ? src.naturalHeight : src.height;
  if (!sw || !sh) throw new Error("foto-no-abre");
  const k = Math.min(1, capW / sw, 2800 / sh);
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(sw * k));
  c.height = Math.max(1, Math.round(sh * k));
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.imageSmoothingQuality = "high";
  g.drawImage(src, 0, 0, c.width, c.height);
  if (src instanceof ImageBitmap) src.close?.();
  return c;
}

/** Greyscale for the reader; a dark-mode screenshot is inverted (black text on white reads best). */
async function forOcr(c: HTMLCanvasElement): Promise<{ blob: Blob; dark: boolean }> {
  const o = document.createElement("canvas");
  o.width = c.width; o.height = c.height;
  const g = o.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(c, 0, 0);
  const img = g.getImageData(0, 0, o.width, o.height);
  const d = img.data;
  let sum = 0;
  for (let i = 0; i < d.length; i += 4) {
    const y = (d[i] * 299 + d[i + 1] * 587 + d[i + 2] * 114) / 1000;
    d[i] = d[i + 1] = d[i + 2] = y;
    sum += y;
  }
  const dark = sum / (d.length / 4) < 110;
  if (dark) for (let i = 0; i < d.length; i += 4) d[i] = d[i + 1] = d[i + 2] = 255 - d[i];
  g.putImageData(img, 0, 0);
  const blob = await new Promise<Blob>((ok, no) => o.toBlob((b) => (b ? ok(b) : no(new Error("canvas"))), "image/png"));
  return { blob, dark };
}

/** Lines from words; a lone 1–2 letter "word" far right of the text (an app icon read as "A") is dropped. */
function linesOf(data: ScanData, w: number): OcrLine[] {
  const out: OcrLine[] = [];
  for (const b of data.blocks ?? []) for (const p of b.paragraphs) for (const l of p.lines) {
    const words = (l.words ?? []).filter((x) => x.text.trim());
    const keep = words.filter((x, i) => {
      if (i === 0) return true;
      const gap = x.bbox.x0 - words[i - 1].bbox.x1;
      return !(x.text.trim().length <= 2 && x.bbox.x0 > w * 0.62 && gap > w * 0.12);
    });
    if (!keep.length) continue;
    const text = keep.map((x) => x.text).join(" ").trim();
    const box = { x0: Math.min(...keep.map((x) => x.bbox.x0)), y0: Math.min(...keep.map((x) => x.bbox.y0)), x1: Math.max(...keep.map((x) => x.bbox.x1)), y1: Math.max(...keep.map((x) => x.bbox.y1)) };
    out.push({ text, box });
  }
  if (!out.length && data.text) for (const t of data.text.split(/\r?\n/)) if (t.trim()) out.push({ text: t.trim() });
  return out;
}

/** The same picture, turned. A receipt lying sideways on the table is upright
 * to the phone (no EXIF can know) and sideways to the reader: its text reads
 * as nothing. 90 = clockwise, as a person turns the paper to read it. */
function rotate(c: HTMLCanvasElement, deg: 90 | 180 | 270): HTMLCanvasElement {
  const swap = deg !== 180;
  const o = document.createElement("canvas");
  o.width = swap ? c.height : c.width;
  o.height = swap ? c.width : c.height;
  const g = o.getContext("2d")!;
  g.imageSmoothingQuality = "high";
  g.translate(o.width / 2, o.height / 2);
  g.rotate((deg * Math.PI) / 180);
  g.drawImage(c, -c.width / 2, -c.height / 2);
  return o;
}

export type Scanner = { read: (file: Blob, onProgress: (stage: ScanStage, p: number) => void) => Promise<ScanImage>; stop: () => void };

/** Opens the reader once for a batch. Test hook: window.__faroScanText = ["text of image 1", …] skips the OCR. */
export async function openScanner(): Promise<Scanner> {
  const inject = (window as Window & { __faroScanText?: string[] }).__faroScanText;
  let stopped = false;
  let worker: Worker | null = null;
  let report: (stage: ScanStage, p: number) => void = () => {};
  let n = 0;
  // 1.3.163 (audit P5): the shared OCR watchdog (ocrrun.withOcrTimeout, 90 s). A wedged worker is
  // terminated and forgotten, so the picture fails loudly and the NEXT picture reboots a fresh one.
  const killWorker = () => { const w = worker; worker = null; if (w) void w.terminate().catch(() => {}); };
  const boot = async () => {
    const base = new URL("./ocr/", import.meta.url).href;
    const T = (await import(/* @vite-ignore */ `${base}tesseract.esm.min.js`)) as { default?: unknown; createWorker?: unknown };
    const createWorker = ((T.default as { createWorker?: unknown } | undefined)?.createWorker ?? T.createWorker) as (langs: string[], oem: number, opts: Record<string, unknown>) => Promise<Worker>;
    worker = await withOcrTimeout(createWorker(["eng", "spa"], 1, {
      workerPath: `${base}worker.min.js`, corePath: base, langPath: base, gzip: true, workerBlobURL: false, cacheMethod: "none",
      logger: (m: { status?: string; progress?: number }) => report(m.status === "recognizing text" ? "read" : "load", typeof m.progress === "number" ? m.progress : 0),
    }), OCR_TIMEOUT_MS, killWorker);
    if (stopped) { void worker.terminate().catch(() => {}); throw new Error("stopped"); }
  };
  const readDrawn = async (canvas: HTMLCanvasElement, t0: number, onProgress: (stage: ScanStage, p: number) => void): Promise<ScanImage> => {
      // 1.3.916 (Oscar, 2026-12-18): the new engine reads first. PP-OCRv6
      // (ppocr.ts) is a generation above the Tesseract stack below: on real
      // receipt photos it finds the words Tesseract misses, which is the
      // failure Oscar kept hitting on his own receipts. It reads the colour
      // picture as it stands (no greyscale, no segmentation modes) and its
      // lines arrive already assembled by geometry. When it finds an amount,
      // the old stack never even boots. When it cannot run, or finds no
      // amount, the whole ladder below still runs as before — it remains the
      // only path that turns a sideways picture — and the stronger read wins.
      // 1.3.920: the download is its own stage, on its own clock, and its
      // failure is a fact the result carries (newFailed) instead of a
      // silence: the sheet names which reader read each photo, and offers
      // the new reader again when it could not open. The reading below
      // keeps the 90 s clock; only the opening of the engine is separate.
      let newFailed = false;
      if (!paddleReady()) {
        onProgress("fetch", 0);
        try {
          await withOcrTimeout(openPaddle(), ENGINE_LOAD_MS, () => {});
        } catch { newFailed = true; }
        if (stopped) throw new Error("stopped");
      }
      let paddle: { lines: OcrLine[]; text: string; dark: boolean } | null = null;
      if (!newFailed) {
        onProgress("load", 0);
        try {
          const lines = await withOcrTimeout(paddleLines(canvas), OCR_TIMEOUT_MS, () => {});
          if (stopped) throw new Error("stopped");
          paddle = { lines, text: lines.map((l) => l.text).join("\n"), dark: false };
        } catch { paddle = null; newFailed = true; }
      }
      if (paddle && readStrength(paddle.lines).amounts) {
        onProgress("read", 1);
        return { lines: paddle.lines, text: paddle.text, w: canvas.width, h: canvas.height, dark: false, canvas, ms: Math.round(performance.now() - t0), reader: "new", newFailed: false };
      }
      if (!worker) { onProgress("load", 0); await boot(); }
      const readCanvas = async (c: HTMLCanvasElement, psm: "6" | "3") => {
        await withOcrTimeout(worker!.setParameters({ tessedit_pageseg_mode: psm }), OCR_TIMEOUT_MS, killWorker);
        const { blob, dark } = await forOcr(c);
        onProgress("read", 0);
        const { data } = await withOcrTimeout(worker!.recognize(blob, {}, { text: true, blocks: true }), OCR_TIMEOUT_MS, killWorker);
        if (stopped) throw new Error("stopped");
        return { lines: linesOf(data, c.width), text: data.text || "", dark };
      };
      const stronger = (a: { lines: OcrLine[] }, b: { lines: OcrLine[] }) => {
        const sa = readStrength(a.lines), sb = readStrength(b.lines);
        return sa.amounts > sb.amounts || (sa.amounts === sb.amounts && sa.letters > sb.letters);
      };
      // 1.3.337 (Oscar, 2026-11-20): the rotation retry. His UPS receipt lay
      // sideways in the photo — the reader found no amounts and gave up
      // («No encontré montos») in BOTH orientations he tried, because the
      // paper, not the phone, was turned. A pass that finds no amount has
      // failed as a receipt read, so the picture is turned and read again —
      // clockwise first, then counter-clockwise, then upside down — and the
      // strongest pass wins (readStrength: amounts first, letters break
      // ties). A readable picture never pays for the extra passes: the
      // retry only wakes when the first pass found no amount at all. The
      // winning canvas travels with its lines, so boxes, thumbnails and
      // icon crops stay in the turned picture's own coordinates.
      // 1.3.913 (Oscar, 2026-12-18): the segmentation ladder. The reader ran
      // with Tesseract's automatic page segmentation (PSM 3), which treats a
      // receipt as a two-column page: it reads the item names as one block
      // and the price column as a separate block, splitting amounts in half
      // ("C$ 185." here, "50" there), so no line the parser sees holds a
      // whole amount and the sheet gives up («No encontré montos») on
      // receipts that are perfectly readable. Measured on five invented
      // images (clean screenshot, clean print, easy photo, hard photo with
      // small faded print and a shadow band, dark subscription screenshot):
      // PSM 3 failed or garbled three of five; PSM 6 (one uniform block,
      // each receipt line read whole) read all five and faster. So the
      // first pass reads as a uniform block; only when it finds no amount
      // does the automatic pass get its turn, the stronger read wins, and
      // the rotation retry below turns the winner.
      let psm: "6" | "3" = "6";
      let best = { ...(await readCanvas(canvas, psm)), canvas };
      if (!readStrength(best.lines).amounts) {
        const alt = { ...(await readCanvas(canvas, "3")), canvas };
        if (stronger(alt, best)) { best = alt; psm = "3"; }
      }
      if (!readStrength(best.lines).amounts) {
        for (const deg of [90, 270, 180] as const) {
          const rc = rotate(canvas, deg);
          const r = await readCanvas(rc, psm);
          if (stronger(r, best)) best = { ...r, canvas: rc };
          if (readStrength(best.lines).amounts) break;
        }
      }
      let reader: "new" | "backup" = "backup";
      if (paddle && stronger(paddle, best)) { best = { ...paddle, canvas }; reader = "new"; }
      return { lines: best.lines, text: best.text, w: best.canvas.width, h: best.canvas.height, dark: best.dark, canvas: best.canvas, ms: Math.round(performance.now() - t0), reader, newFailed };
  };
  return {
    async read(file, onProgress) {
      if (stopped) throw new Error("stopped");
      report = onProgress;
      const t0 = performance.now();
      const i = n++;
      if (inject) {
        const canvas = await draw(file).catch(() => document.createElement("canvas"));
        onProgress("read", 1);
        const text = inject[i] ?? inject[inject.length - 1] ?? "";
        const lines = text.split(/\r?\n/).filter((x) => x.trim()).map((t) => ({ text: t.trim() }));
        return { lines, text, w: canvas.width, h: canvas.height, dark: false, canvas, ms: 0, reader: "backup", newFailed: false };
      }
      // 1.3.921: a read that dies is tried once more on a smaller copy
      // of the photo (960 px wide: about half the memory, still perfectly
      // readable), and a read that dies twice says WHY in the result
      // (fail) instead of throwing into the sheet's old silence: "open"
      // when no road could open the photo at all, "reader" when the
      // photo opened and both readers died on it.
      // 1.3.927: the format speaks first. A HEIC photo (the Samsung
      // camera's own format) is converted on the device before the
      // ladder, because no browser road can open it at all; a format
      // that still never opens is named in the result (fail: "format")
      // so the sheet can say which format it is, instead of the old
      // mute «No se leyó». When the conversion fails, the ladder still
      // gets the original file: some browsers open HEIC natively.
      let work = file;
      let unopenedFormat: string | undefined;
      const fmt = await sniffBlob(file).catch(() => "unknown" as const);
      if (fmt === "heic") {
        onProgress("load", 0);
        try { work = await decodeHeic(file); } catch { work = file; }
        if (work === file) unopenedFormat = "HEIC";
      } else if (fmt === "tiff") {
        onProgress("load", 0);
        try { work = await decodeTiff(file); } catch { work = file; }
        if (work === file) unopenedFormat = "TIFF";
      }
      let fail: "open" | "reader" | "format" = "reader";
      for (const cap of [1280, 960]) {
        let canvas: HTMLCanvasElement;
        try { canvas = await draw(work, cap); } catch { fail = unopenedFormat ? "format" : "open"; continue; }
        try { return await readDrawn(canvas, t0, onProgress); } catch { if (stopped) throw new Error("stopped"); fail = "reader"; }
      }
      const blank = document.createElement("canvas");
      return { lines: [], text: "", w: 0, h: 0, dark: false, canvas: blank, ms: Math.round(performance.now() - t0), reader: "backup", newFailed: true, fail, ...(fail === "format" ? { failFormat: unopenedFormat } : {}) };
    },
    stop() {
      stopped = true;
      if (worker) void worker.terminate().catch(() => {});
      worker = null;
    },
  };
}

/** A small JPEG of the draft's source lines (the whole picture when there are no boxes). Lives in memory only. */
export function cropThumb(c: HTMLCanvasElement, box: OcrBox | null): string {
  const pad = 10;
  const x = box ? Math.max(0, box.x0 - pad) : 0, y = box ? Math.max(0, box.y0 - pad) : 0;
  const w = box ? Math.min(c.width - x, box.x1 - box.x0 + pad * 2) : c.width, h = box ? Math.min(c.height - y, box.y1 - box.y0 + pad * 2) : c.height;
  const k = Math.min(1, 220 / w, 132 / h);
  const t = document.createElement("canvas");
  t.width = Math.max(1, Math.round(w * k)); t.height = Math.max(1, Math.round(h * k));
  const g = t.getContext("2d")!;
  g.imageSmoothingQuality = "high";
  g.drawImage(c, x, y, w, h, 0, 0, t.width, t.height);
  return t.toDataURL("image/jpeg", 0.72);
}

/**
 * The app-icon tile beside a subscription block (Google Play draws it at the right edge, level with the name):
 * the background is the region's edge colour; the tile is the box of pixels clearly unlike it. Shrunk to 64 px with
 * rounded corners (transparent) through shrinkIcon, so it costs ~2 KB in the synced ledger. "" when nothing square is there.
 */
export async function cropIcon(c: HTMLCanvasElement, box: OcrBox | null): Promise<string> {
  if (!box) return "";
  const W = c.width;
  const bh = box.y1 - box.y0;
  const rx0 = Math.round(Math.max(box.x1 + W * 0.02, W * 0.5));
  if (rx0 > W - W * 0.06) return "";
  const ry0 = Math.max(0, Math.round(box.y0 - bh * 0.45)), ry1 = Math.min(c.height, Math.round(box.y1 + bh * 0.45));
  const rw = W - rx0, rh = ry1 - ry0;
  if (rw < 8 || rh < 8) return "";
  const d = c.getContext("2d", { willReadFrequently: true })!.getImageData(rx0, ry0, rw, rh).data;
  const px = (x: number, y: number) => { const i = (y * rw + x) * 4; return [d[i], d[i + 1], d[i + 2]]; };
  // Background: median of the region's border.
  const edge: number[][] = [];
  for (let x = 0; x < rw; x += 3) { edge.push(px(x, 0), px(x, rh - 1)); }
  for (let y = 0; y < rh; y += 3) { edge.push(px(0, y), px(rw - 1, y)); }
  const med = [0, 1, 2].map((k) => edge.map((e) => e[k]).sort((a, b) => a - b)[edge.length >> 1]);
  const far = (p: number[]) => Math.abs(p[0] - med[0]) + Math.abs(p[1] - med[1]) + Math.abs(p[2] - med[2]) > 60;
  // The tile is the longest run of rows that hold enough "unlike" pixels (a 3 px separator line is a short run), then the
  // longest run of columns inside those rows.
  const run = (v: number[], min: number): [number, number] => {
    let best: [number, number] = [-1, -1], at = -1;
    for (let i = 0; i <= v.length; i++) {
      if (i < v.length && v[i] > min) { if (at < 0) at = i; continue; }
      if (at >= 0 && i - at > best[1] - best[0] + 1) best = [at, i - 1];
      at = -1;
    }
    return best;
  };
  const rows = new Array(rh).fill(0);
  for (let y = 0; y < rh; y++) for (let x = 0; x < rw; x++) if (far(px(x, y))) rows[y]++;
  const [y0, y1] = run(rows, rw * 0.04);
  if (y0 < 0) return "";
  const cols = new Array(rw).fill(0);
  for (let y = y0; y <= y1; y++) for (let x = 0; x < rw; x++) if (far(px(x, y))) cols[x]++;
  const [x0, x1] = run(cols, (y1 - y0 + 1) * 0.08);
  if (x0 < 0 || x1 <= x0 || y1 <= y0) return "";
  const w = x1 - x0 + 1, h = y1 - y0 + 1;
  if (w / h < 0.6 || w / h > 1.6 || Math.max(w, h) < W * 0.05 || Math.max(w, h) > W * 0.35) return "";
  const side = Math.max(w, h);
  const sx = Math.max(0, Math.round(x0 + w / 2 - side / 2)), sy = Math.max(0, Math.round(y0 + h / 2 - side / 2));
  const t = document.createElement("canvas");
  t.width = t.height = 128;
  const g = t.getContext("2d")!;
  g.imageSmoothingQuality = "high";
  g.beginPath();
  (g as CanvasRenderingContext2D & { roundRect?: (x: number, y: number, w: number, h: number, r: number) => void }).roundRect?.(0, 0, 128, 128, 28);
  g.clip();
  g.drawImage(c, rx0 + sx, ry0 + sy, side, side, 0, 0, 128, 128);
  const blob = await new Promise<Blob | null>((ok) => t.toBlob(ok, "image/png"));
  if (!blob) return "";
  try { return await shrinkIcon(new File([blob], "icon.png", { type: "image/png" })); } catch { return ""; }
}
