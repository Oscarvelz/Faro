/**
 * La descarga de una tarjeta de la Bitácora (integración del Canon del
 * Paquete H, 1.3.718): las puertas de descarga nacieron con el diseño
 * y este es su motor. Compone una imagen PNG desde los datos de la
 * tarjeta visible — su título, su cifra, sus renglones y su pie, en el
 * mar de la casa con su faro — y la baja con el nombre de su mes o de
 * su año. Sin librerías: un SVG compuesto aquí se rasteriza en un
 * canvas del propio aparato; nada sale del teléfono.
 */

export type LogCardImageRow = { k: string; v: string; name?: string };
export type LogCardImage = {
  title: string;
  figure?: string;
  figureLabel?: string;
  compare?: { from?: string; to?: string };
  rows?: LogCardImageRow[];
  context?: string;
  foot?: string;
  fileName: string;
};

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Parte un texto en líneas de a lo sumo `max` caracteres, por palabras. */
function wrap(text: string, max: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if (cur && cur.length + 1 + w.length > max) { lines.push(cur); cur = w; }
    else cur = cur ? `${cur} ${w}` : w;
  }
  if (cur) lines.push(cur);
  return lines.length ? lines : [""];
}

const W = 1080;
const PAD = 76;

function svgOf(img: LogCardImage): { svg: string; height: number } {
  const parts: string[] = [];
  let y = 64;
  // La cabecera: el faro pequeño de la ruta y el nombre de la casa.
  parts.push(`<g transform="translate(${PAD + 10} ${y - 34}) scale(1.15)">
    <circle cx="0" cy="5" r="13" fill="url(#dl-glow)" />
    <path d="M-5 0 A5 5 0 0 1 5 0 Z" fill="#c65a45" />
    <rect x="-4.4" y="0" width="8.8" height="7.5" rx="1.4" fill="#ffd98a" />
    <rect x="-9" y="7.5" width="18" height="2.6" rx="1.3" fill="#22364c" />
    <path d="M-8.5 50 L-4.8 10 L4.8 10 L8.5 50 Z" fill="url(#dl-tower)" />
    <path d="M-6.4 24 L6.4 24 L7 31 L-7 31 Z" fill="url(#dl-band)" />
    <path d="M-7.4 38 L7.4 38 L8 45 L-8 45 Z" fill="url(#dl-band)" />
    <rect x="-8" y="49" width="16" height="3.4" rx="1.7" fill="#22364c" />
  </g>`);
  parts.push(`<text x="${PAD + 44}" y="${y}" font-family="Georgia, 'Times New Roman', serif" font-size="27" letter-spacing="6" fill="#ffd98a">FARO · BITÁCORA</text>`);
  y += 58;
  // El título, en serif y en líneas enteras.
  for (const line of wrap(img.title, 30)) {
    y += 66;
    parts.push(`<text x="${PAD}" y="${y}" font-family="Georgia, 'Times New Roman', serif" font-size="57" fill="#f4ecd9">${esc(line)}</text>`);
  }
  y += 26;
  if (img.compare && (img.compare.from || img.compare.to)) {
    y += 78;
    const pair = [img.compare.from, "→", img.compare.to].filter(Boolean).join("  ");
    parts.push(`<text x="${PAD}" y="${y}" font-family="Georgia, 'Times New Roman', serif" font-size="66" fill="#ffd98a">${esc(pair)}</text>`);
    y += 14;
  } else if (img.figure) {
    y += 92;
    parts.push(`<text x="${PAD}" y="${y}" font-family="Georgia, 'Times New Roman', serif" font-size="96" font-weight="bold" fill="#ffd98a">${esc(img.figure)}</text>`);
    y += 10;
  }
  if (img.figureLabel) {
    y += 44;
    parts.push(`<text x="${PAD}" y="${y}" font-family="'Segoe UI', system-ui, sans-serif" font-size="30" fill="#b9c6cf">${esc(img.figureLabel)}</text>`);
  }
  if (img.rows && img.rows.length) {
    y += 44;
    for (const r of img.rows) {
      parts.push(`<line x1="${PAD}" y1="${y}" x2="${W - PAD}" y2="${y}" stroke="#e8eef2" stroke-opacity=".14" />`);
      y += 58;
      parts.push(`<text x="${PAD}" y="${y}" font-family="'Segoe UI', system-ui, sans-serif" font-size="26" letter-spacing="2" fill="#8fa5b3">${esc(r.k.toUpperCase())}</text>`);
      if (r.name) {
        parts.push(`<text x="${W - PAD}" y="${y - 16}" text-anchor="end" font-family="'Segoe UI', system-ui, sans-serif" font-size="24" fill="#8fa5b3">${esc(r.name)}</text>`);
        parts.push(`<text x="${W - PAD}" y="${y + 30}" text-anchor="end" font-family="Georgia, 'Times New Roman', serif" font-size="42" fill="#f4ecd9">${esc(r.v)}</text>`);
        y += 34;
      } else {
        parts.push(`<text x="${W - PAD}" y="${y}" text-anchor="end" font-family="Georgia, 'Times New Roman', serif" font-size="42" fill="#f4ecd9">${esc(r.v)}</text>`);
      }
      y += 26;
    }
    parts.push(`<line x1="${PAD}" y1="${y}" x2="${W - PAD}" y2="${y}" stroke="#e8eef2" stroke-opacity=".14" />`);
  }
  if (img.context) {
    y += 30;
    for (const line of wrap(img.context, 50)) {
      y += 50;
      parts.push(`<text x="${PAD}" y="${y}" font-family="'Segoe UI', system-ui, sans-serif" font-size="33" fill="#dfe7ec">${esc(line)}</text>`);
    }
  }
  if (img.foot) {
    y += 62;
    parts.push(`<text x="${PAD}" y="${y}" font-family="'Segoe UI', system-ui, sans-serif" font-size="25" fill="#8fa5b3">${esc(img.foot)}</text>`);
  }
  const height = y + 72;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${height}" viewBox="0 0 ${W} ${height}">` +
    `<defs>` +
    `<linearGradient id="dl-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a4b63" /><stop offset="1" stop-color="#0f1d2a" /></linearGradient>` +
    `<linearGradient id="dl-tower" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f4ecd9" /><stop offset="1" stop-color="#b3a888" /></linearGradient>` +
    `<linearGradient id="dl-band" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c65a45" /><stop offset="1" stop-color="#9c3d2a" /></linearGradient>` +
    `<radialGradient id="dl-glow"><stop offset="0" stop-color="#ffe6a8" stop-opacity=".55" /><stop offset="1" stop-color="#ffe6a8" stop-opacity="0" /></radialGradient>` +
    `</defs>` +
    `<rect x="0" y="0" width="${W}" height="${height}" fill="url(#dl-sea)" />` +
    parts.join("") +
    `</svg>`;
  return { svg, height };
}

/** Baja la tarjeta como PNG: compone el SVG, lo pinta en un canvas y
 * lo entrega como archivo. En silencio si el aparato no puede. */
export function downloadLogCard(img: LogCardImage): void {
  try {
    const { svg, height } = svgOf(img);
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
    const image = new Image();
    image.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = W;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) { URL.revokeObjectURL(url); return; }
        ctx.drawImage(image, 0, 0, W, height);
        URL.revokeObjectURL(url);
        canvas.toBlob((blob) => {
          if (!blob) return;
          const href = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = href;
          a.download = img.fileName;
          document.body.appendChild(a);
          a.click();
          a.remove();
          window.setTimeout(() => URL.revokeObjectURL(href), 4000);
        }, "image/png");
      } catch { /* el aparato no rasteriza: la puerta queda en silencio */ }
    };
    image.src = url;
  } catch { /* sin descarga en este aparato */ }
}
