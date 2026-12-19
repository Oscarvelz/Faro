/**
 * Photo formats (1.3.927): what a camera file IS, read from its own
 * first bytes, and the converter door for the formats the browser
 * cannot open at all.
 *
 * Oscar's Samsung saves its camera photos as HEIC (his receipt photo:
 * 20261217_185158.heic, 1.96 MB, 3000×4000). No browser on Android can
 * decode HEIC — every road in scanrun's ladder refuses the file before
 * any reader sees a pixel, and until 1.3.921 the sheet could only say
 * «No se leyó». His own workaround proved the reader healthy: a
 * screenshot of the same photo (a normal format) read at once. TIFF
 * is the other common format browsers refuse.
 *
 * So the format is sniffed BEFORE the ladder, and a format with a
 * bundled decoder is converted on the device into an ordinary JPEG,
 * so the scan continues untouched: HEIC by libheif in WebAssembly
 * (the heic2any build, ~1.35 MB) and TIFF by UTIF.js (~58 KB, with
 * pako for its compressed pages). The decoders live in ./decoders/,
 * lazy: downloaded on first use and kept by the service worker in
 * their own cache ("decoders-1"), like the readers. A new difficult
 * format enters through this same door: a sniff brand, a decoder in
 * the folder, a branch in the scanner. A format that still cannot
 * be opened is NAMED in the result (fail: "format"), so the sheet
 * can say which format it is and offer the screenshot move instead
 * of the old silence.
 */

export type ImageFormat = "jpeg" | "png" | "webp" | "gif" | "avif" | "heic" | "tiff" | "unknown";

/** ISO-BMFF major brands that carry a HEIF/HEIC still picture. */
const HEIC_BRANDS = new Set(["heic", "heix", "hevc", "hevx", "heim", "heis", "hevm", "hevs", "mif1", "mif2", "msf1"]);

function ascii(b: Uint8Array, at: number, n: number): string {
  let s = "";
  for (let i = 0; i < n; i++) s += String.fromCharCode(b[at + i]);
  return s;
}

/** The format a file's first bytes declare. Pure: the same bytes
 * always give the same answer, on any machine. */
export function sniffFormat(b: Uint8Array): ImageFormat {
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpeg";
  if (b.length >= 4 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "png";
  if (b.length >= 12 && ascii(b, 0, 4) === "RIFF" && ascii(b, 8, 4) === "WEBP") return "webp";
  if (b.length >= 4 && ascii(b, 0, 4) === "GIF8") return "gif";
  if (b.length >= 4 && ((b[0] === 0x49 && b[1] === 0x49 && b[2] === 0x2a && b[3] === 0x00) || (b[0] === 0x4d && b[1] === 0x4d && b[2] === 0x00 && b[3] === 0x2a))) return "tiff";
  if (b.length >= 12 && ascii(b, 4, 4) === "ftyp") {
    const brand = ascii(b, 8, 4);
    if (brand === "avif" || brand === "avis") return "avif";
    if (HEIC_BRANDS.has(brand)) return "heic";
  }
  return "unknown";
}

/** The format of a whole file, from its first 32 bytes only. */
export async function sniffBlob(blob: Blob): Promise<ImageFormat> {
  const head = new Uint8Array(await blob.slice(0, 32).arrayBuffer());
  return sniffFormat(head);
}

/** Loads one classic script from the decoders' folder. The folder is
 * named "decoders" and NOT "formatos" on purpose, measured in the 927
 * bench: the bundler rewrites a `new URL("./<name>/", import.meta.url)`
 * whose name matches a sibling source module — "./formatos/" resolved
 * to this very module's emitted file ("formatos-<hash>.ts"), and the
 * interpolated form resolved to "/undefined" — so the script never
 * loaded. A name with no sibling module ("./ocr/", "./decoders/")
 * reaches the page untouched. */
const DECODERS_BASE = new URL("./decoders/", import.meta.url).href;

function loadScript(name: string): Promise<void> {
  return new Promise<void>((ok, no) => {
    const s = document.createElement("script");
    s.src = DECODERS_BASE + name;
    s.onload = () => ok();
    s.onerror = () => no(new Error(`formatos-carga-${name}`));
    document.head.appendChild(s);
  });
}

type Heic2Any = (o: { blob: Blob; toType?: string; quality?: number }) => Promise<Blob | Blob[]>;

let decoderP: Promise<Heic2Any> | null = null;

/** Loads the bundled HEIC decoder once (a classic script that leaves
 * its function on window.heic2any, the same shape as the Paddle
 * bundle). A failed load is forgotten, so the next scan tries again. */
function loadDecoder(): Promise<Heic2Any> {
  if (!decoderP) {
    decoderP = (async () => {
      await loadScript("heic2any.min.js");
      const fn = (window as unknown as { heic2any?: unknown }).heic2any;
      if (typeof fn !== "function") throw new Error("heic-sin-fabrica");
      return fn as Heic2Any;
    })();
    decoderP.catch(() => { decoderP = null; });
  }
  return decoderP;
}

/** A HEIC photo turned into an ordinary JPEG, on the device. A
 * multi-picture file gives its first picture. Throws when the decoder
 * cannot run or cannot read the file: the caller then lets the
 * browser's own roads try, and names the format if they refuse too. */
export async function decodeHeic(file: Blob): Promise<Blob> {
  const convert = await loadDecoder();
  const out = await convert({ blob: file, toType: "image/jpeg", quality: 0.92 });
  const blob = Array.isArray(out) ? out[0] : out;
  if (!blob) throw new Error("heic-vacio");
  return blob;
}

type UtifImage = { width: number; height: number };
type Utif = {
  decode: (buf: ArrayBuffer) => UtifImage[];
  decodeImage: (buf: ArrayBuffer, img: UtifImage) => void;
  toRGBA8: (img: UtifImage) => Uint8Array;
};

let tiffP: Promise<Utif> | null = null;

/** Loads the TIFF decoder once: pako first (UTIF reads it for its
 * compressed pages), then UTIF itself, which leaves window.UTIF. */
function loadTiff(): Promise<Utif> {
  if (!tiffP) {
    tiffP = (async () => {
      await loadScript("pako.min.js");
      await loadScript("UTIF.js");
      const u = (window as unknown as { UTIF?: unknown }).UTIF;
      if (!u || typeof (u as Utif).decode !== "function") throw new Error("tiff-sin-fabrica");
      return u as Utif;
    })();
    tiffP.catch(() => { tiffP = null; });
  }
  return tiffP;
}

/** A TIFF photo turned into an ordinary JPEG, on the device: its
 * first page, drawn pixel by pixel onto a canvas. Throws the same
 * way decodeHeic does, and for the same caller. */
export async function decodeTiff(file: Blob): Promise<Blob> {
  const U = await loadTiff();
  const buf = await file.arrayBuffer();
  const pages = U.decode(buf);
  if (!pages || !pages.length) throw new Error("tiff-vacio");
  const page = pages[0];
  U.decodeImage(buf, page);
  const rgba = U.toRGBA8(page);
  if (!page.width || !page.height || !rgba.length) throw new Error("tiff-vacio");
  const c = document.createElement("canvas");
  c.width = page.width;
  c.height = page.height;
  const g = c.getContext("2d")!;
  g.putImageData(new ImageData(new Uint8ClampedArray(rgba), page.width, page.height), 0, 0);
  return await new Promise<Blob>((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("tiff-canvas"))), "image/jpeg", 0.92));
}
