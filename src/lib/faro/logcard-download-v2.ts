/**
 * La descarga M1: la tarjeta misma, exactamente como se ve.
 * No compone otro dibujo. Clona el nodo visible, congela los estilos
 * calculados de cada pieza, incrusta la Cormorant y rasteriza ese clon.
 * Solo sale el signo de pregunta, porque es una puerta de la pantalla,
 * no parte del documento.
 */
import cormorantUrl from "../../assets/fonts/cormorant-garamond-italic.woff2?url";

let fontData: Promise<string> | null = null;

function fontCss(): Promise<string> {
  fontData ??= fetch(cormorantUrl)
    .then((r) => r.blob())
    .then((blob) => new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    }))
    .then((data) => `@font-face{font-family:"Cormorant Garamond";src:url("${data}") format("woff2");font-style:italic;font-weight:500;}`)
    .catch(() => "");
  return fontData;
}

function freezeStyles(source: Element, clone: Element) {
  const computed = getComputedStyle(source);
  const style = (clone as HTMLElement).style;
  if (style) {
    for (const prop of computed) style.setProperty(prop, computed.getPropertyValue(prop), computed.getPropertyPriority(prop));
  }
  const sourceChildren = [...source.children];
  const cloneChildren = [...clone.children];
  sourceChildren.forEach((child, i) => {
    if (cloneChildren[i]) freezeStyles(child, cloneChildren[i]);
  });
}

export async function downloadVisibleLogCard(node: HTMLElement, fileName: string): Promise<void> {
  await document.fonts.ready;
  const rect = node.getBoundingClientRect();
  const width = Math.ceil(rect.width);
  const height = Math.ceil(rect.height);
  const clone = node.cloneNode(true) as HTMLElement;
  freezeStyles(node, clone);
  clone.querySelectorAll("[data-log-download-hide]").forEach((el) => el.remove());
  clone.setAttribute("xmlns", "http://www.w3.org/1999/xhtml");
  clone.style.width = `${width}px`;
  clone.style.height = `${height}px`;
  clone.style.minHeight = `${height}px`;
  clone.style.margin = "0";
  clone.style.boxShadow = "none";

  const css = await fontCss();
  const xhtml = new XMLSerializer().serializeToString(clone);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs><style>${css}</style></defs><foreignObject x="0" y="0" width="${width}" height="${height}">${xhtml}</foreignObject></svg>`;
  const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("No se pudo rasterizar la tarjeta"));
      img.src = url;
    });
    const scale = 3;
    const canvas = document.createElement("canvas");
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas no disponible");
    ctx.scale(scale, scale);
    ctx.drawImage(img, 0, 0, width, height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) throw new Error("PNG no disponible");
    const pngUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = pngUrl;
    a.download = fileName;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(pngUrl), 4000);
  } finally {
    // La imagen viaja como data URL: un blob con foreignObject mancha
    // el canvas en Chrome y la descarga muere antes de nacer.
  }
}
