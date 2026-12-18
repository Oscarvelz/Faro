/**
 * The receipt reader's new engine (1.3.916): PP-OCRv6 tiny (PaddleOCR), running
 * on the device through its official JavaScript SDK and ONNX Runtime Web.
 * Oscar's verdict on the old reader (Tesseract) was that it could not read his
 * real receipts, and the outside measure agrees: on 190 real photographs,
 * Tesseract found 37.6 % of the words on receipt photos, PaddleOCR 94.8 %.
 * The assets live in ./ocr2/ (the reader bundle, the runtime and the two
 * models, 32 MB in all), load lazily on the first scan and are kept by the
 * service worker in their own cache (ocr2-1), which survives app updates
 * (1.3.920: before that they rode the generation cache, so every release
 * threw the reader away and the next scan paid the download again, in
 * silence); no photo ever leaves the phone.
 */
import type { OcrBox, OcrLine } from "./receiptparse";

export type PaddleItem = { text: string; poly: [number, number][] };

/**
 * Lines from the reader's boxes, assembled by geometry. The engine returns
 * one box per fragment, and on a tilted or perspective photo a line's right
 * end sits higher or lower than its left end, so grouping by plain height
 * pairs an amount with the line above or below it (measured on the bench:
 * the text was complete and the draft still took another line's amount).
 * So the items are projected onto the photo's own dominant text angle:
 * fragments are clustered along the axis across the lines and ordered along
 * the axis of the lines. That is what pairs each amount with its own item.
 */
export function assembleLines(items: PaddleItem[]): OcrLine[] {
  const rows = items.filter((i) => i.text.trim()).map((i) => {
    const xs = i.poly.map((p) => p[0]);
    const ys = i.poly.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    return {
      text: i.text.trim(),
      cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, h: Math.max(1, y1 - y0),
      ang: Math.atan2(i.poly[1][1] - i.poly[0][1], i.poly[1][0] - i.poly[0][0]),
      x0, y0, x1, y1, u: 0, v: 0,
    };
  });
  if (!rows.length) return [];
  const median = (v: number[]) => v.slice().sort((a, b) => a - b)[v.length >> 1];
  const a = median(rows.map((r) => r.ang));
  const dir = { x: Math.cos(a), y: Math.sin(a) };
  const nor = { x: -Math.sin(a), y: Math.cos(a) };
  const mh = median(rows.map((r) => r.h)) || 20;
  for (const r of rows) { r.u = r.cx * dir.x + r.cy * dir.y; r.v = r.cx * nor.x + r.cy * nor.y; }
  const sorted = rows.slice().sort((p, q) => p.v - q.v);
  const groups: (typeof rows)[] = [];
  for (const r of sorted) {
    const last = groups[groups.length - 1];
    if (last) {
      const meanV = last.reduce((s, x) => s + x.v, 0) / last.length;
      if (Math.abs(r.v - meanV) <= mh * 0.6) { last.push(r); continue; }
    }
    groups.push([r]);
  }
  return groups.map((parts) => {
    const inLine = parts.slice().sort((p, q) => p.u - q.u);
    const box: OcrBox = {
      x0: Math.min(...inLine.map((p) => p.x0)), y0: Math.min(...inLine.map((p) => p.y0)),
      x1: Math.max(...inLine.map((p) => p.x1)), y1: Math.max(...inLine.map((p) => p.y1)),
    };
    return { text: inLine.map((p) => p.text).join(" "), box };
  });
}

type PaddleEngine = { predict: (img: unknown) => Promise<{ items?: PaddleItem[] }[]> };

let engineP: Promise<PaddleEngine> | null = null;
let readyFlag = false;

/** True once the engine has opened in this session: the caller can then read at once, with no download in between. */
export function paddleReady(): boolean {
  return readyFlag;
}

/** Opens the engine once (bundle, runtime and models load here). A failed open is forgotten, so the next scan tries again. */
export function openPaddle(): Promise<PaddleEngine> {
  if (!engineP) {
    engineP = (async () => {
      const base = new URL("./ocr2/", import.meta.url).href;
      // The bundle exports nothing: the factory lives on the window
      // global (window.__createPaddle), as the bench page used it. Until
      // 1.3.920 this code read it off the module namespace instead, got
      // undefined, and the engine NEVER opened in the app — every scan
      // fell back to the old reader in silence, which is the failure
      // Oscar met on his own receipts. Proven on the bench: the module's
      // keys are [] and window.__createPaddle is the function.
      await import(/* @vite-ignore */ `${base}paddle.mjs`);
      const create = (window as unknown as { __createPaddle?: (o: unknown) => Promise<PaddleEngine> }).__createPaddle;
      if (!create) throw new Error("paddle-bundle-sin-fabrica");
      const eng = await create({
        textDetectionModelName: "PP-OCRv6_tiny_det",
        textDetectionModelAsset: { url: `${base}models/PP-OCRv6_tiny_det_onnx_infer.tar` },
        textRecognitionModelName: "PP-OCRv6_tiny_rec",
        textRecognitionModelAsset: { url: `${base}models/PP-OCRv6_tiny_rec_onnx_infer.tar` },
        ortOptions: { backend: "wasm", wasmPaths: `${base}ort/`, numThreads: 1 },
      });
      readyFlag = true;
      return eng;
    })();
    engineP.catch(() => { engineP = null; });
  }
  return engineP;
}

/** Reads one prepared (colour, capped) canvas into parser lines. Throws when the engine cannot run; the caller falls back. */
export async function paddleLines(canvas: HTMLCanvasElement): Promise<OcrLine[]> {
  const eng = await openPaddle();
  const [res] = await eng.predict(canvas);
  return assembleLines(res?.items ?? []);
}
