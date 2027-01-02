// FARO service worker: the app opens with no internet. Bump VERSION on every release.
const VERSION = "faro-1.3.1187";
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./favicon.svg", "./icon-192.png", "./icon-512.png", "./precache.json"];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    // Una generación entra ENTERA o no entra. Antes, si la lista no llegaba, la versión nueva se activaba casi vacía
    // y borraba la que sí abría sin internet. Ahora la instalación falla, la anterior sigue sirviendo y se reintenta.
    const res = await fetch("./precache.json", { cache: "no-store" });
    if (!res.ok) throw new Error("precache " + res.status);
    const files = await res.json();
    const cache = await caches.open(VERSION);
    // Los nombres fijos (index.html…) se piden frescos: la caché del navegador guarda diez minutos el de la versión
    // anterior. Los que llevan huella en el nombre no pueden envejecer y aprovechan lo ya descargado.
    await cache.addAll([...new Set([...CORE, ...files])].map((f) => new Request(f, { cache: /-[\w-]{8}\.\w+$/.test(f) ? "default" : "no-cache" })));
    // El index tiene que ser el de ESTA lista: si el servidor aún entrega el anterior, no se estrena a medias.
    const html = await (await cache.match("./index.html")).text();
    const entry = (html.match(/(?:src|href)="\.\/([^"]+\.(?:js|css))"/g) || []).map((m) => m.replace(/^.*?"|"$/g, ""));
    if (!entry.length || entry.some((f) => !files.includes(f))) { await caches.delete(VERSION); throw new Error("index y lista de versiones distintas"); }
    self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    // 1.3.163 (audit W2): keep the current generation AND the newest previous one — a client
    // still running the old page keeps its cache until it reloads, instead of losing it at
    // activation and failing offline. Only older generations are purged. Non-version faro-*
    // caches (faro-fonts) are not generations and are left alone.
    const gen = (k) => { const m = /^faro-(\d+)\.(\d+)\.(\d+)$/.exec(k); return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null; };
    const gens = (await caches.keys()).filter((k) => gen(k) && k !== VERSION)
      .sort((a, b) => { const x = gen(a), y = gen(b); return y[0] - x[0] || y[1] - x[1] || y[2] - x[2]; });
    const keep = new Set([VERSION, gens[0]]);
    for (const k of await caches.keys()) if (gen(k) && !keep.has(k)) await caches.delete(k);
    await self.clients.claim();
  })());
});

// Contacts shared to Faro (manifest share_target): keep the vCard text and open the app, which adds the people.
// Cache name has no "faro-" prefix so activate never clears it. Keys must match components/faro/people.tsx.
const SHARE_CACHE = "share-inbox";
const SHARE_KEY = "./share-contact-inbox";
// Bank statements shared to Faro (CSV, QFX, OFX, QIF) wait under their own key; components/faro/bank-dock.tsx reads them.
const STATEMENT_KEY = "./share-statement-inbox";
// Links and text shared to Faro (1.3.362, mapa §18): a store link or a digital receipt's text
// waits under its own key; components/faro/link-inbox.tsx reads it and offers its doors.
const LINK_KEY = "./share-link-inbox";
async function takeShare(req) {
  let text = "";
  const statements = [];
  let linkShare = null;
  try {
    const form = await req.formData();
    // Sorted by content, not by field: a .vcf is a contact wherever it arrives, anything else is a statement.
    for (const f of [...form.getAll("contacts"), ...form.getAll("statements")]) {
      if (!f || typeof f.text !== "function") continue;
      const body = await f.text();
      if (/BEGIN:VCARD/i.test(body)) text += body + "\n";
      else if (body.trim()) statements.push({ name: f.name || "statement.csv", text: body });
    }
    for (const k of ["text", "title"]) { const v = form.get(k); if (typeof v === "string" && /BEGIN:VCARD/i.test(v)) text += v + "\n"; }
    // A non-vCard text/title is a share with doors of its own (a product link, a receipt's
    // text): keep it whole — title and text travel together, as the store sent them.
    const lt = form.get("text");
    const ltitle = form.get("title");
    const ltext = typeof lt === "string" ? lt : "";
    const lname = typeof ltitle === "string" ? ltitle : "";
    if ((ltext || lname) && !/BEGIN:VCARD/i.test(ltext)) linkShare = { title: lname, text: ltext, at: new Date().toISOString() };
  } catch { /* nothing readable */ }
  const cache = await caches.open(SHARE_CACHE);
  if (text) {
    const old = await cache.match(SHARE_KEY);
    const prev = old ? await old.text() : "";
    await cache.put(SHARE_KEY, new Response(prev + text, { headers: { "content-type": "text/vcard; charset=utf-8" } }));
  }
  if (statements.length) {
    const old = await cache.match(STATEMENT_KEY);
    const prev = old ? await old.json().catch(() => []) : [];
    await cache.put(STATEMENT_KEY, new Response(JSON.stringify([...prev, ...statements]), { headers: { "content-type": "application/json" } }));
  }
  if (linkShare) {
    const old = await cache.match(LINK_KEY);
    const prev = old ? await old.json().catch(() => []) : [];
    await cache.put(LINK_KEY, new Response(JSON.stringify([...prev, linkShare]), { headers: { "content-type": "application/json" } }));
  }
  const dest = statements.length && !text ? "./?share=statement" : linkShare && !text && !statements.length ? "./?share=link" : "./?share=contact";
  return Response.redirect(new URL(dest, self.registration.scope).href, 303);
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method === "POST" && new URL(req.url).pathname.endsWith("/share-contact")) { event.respondWith(takeShare(req)); return; }
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // Never cache account or sync traffic.
  if (url.hostname.endsWith("supabase.co") || url.hostname.endsWith("er-api.com")) return;
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    event.respondWith((async () => {
      const cache = await caches.open("faro-fonts");
      const hit = await cache.match(req);
      const net = fetch(req).then((res) => { if (res.ok || res.type === "opaque") cache.put(req, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    })());
    return;
  }
  if (url.origin !== self.location.origin) return;
  // On-device OCR for "Leer estado" (./ocr/: tesseract.js, its WASM core, eng+spa data). Never in precache.json: fetched on
  // first use and kept in its own cache (no "faro-" prefix, so a release does not throw away ~5 MB the phone already has).
  if (url.pathname.includes("/ocr/")) {
    event.respondWith((async () => {
      const cache = await caches.open("ocr-1");
      const hit = await cache.match(req, { ignoreSearch: true });
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) cache.put(req, res.clone());
      return res;
    })());
    return;
  }
  // The new receipt reader (./ocr2/: PP-OCRv6 bundle, runtime and models, ~32 MB) gets the same
  // treatment since 1.3.920: its own cache that survives releases. Before, it fell through to the
  // generation cache below, so every app update threw the reader away and the next scan silently
  // paid the whole download again — or lost the race against the reading clock and fell back
  // without a word (Oscar's receipts, 2026-12-18).
  if (url.pathname.includes("/ocr2/")) {
    event.respondWith((async () => {
      const cache = await caches.open("ocr2-1");
      const hit = await cache.match(req, { ignoreSearch: true });
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) cache.put(req, res.clone());
      return res;
    })());
    return;
  }
  // The photo-format decoders (./decoders/: libheif in WebAssembly for HEIC, UTIF for TIFF,
  // ~1.46 MB together, 1.3.927) get the same treatment: their own cache that survives releases,
  // so a camera-format conversion is downloaded once and not paid again on every app update.
  if (url.pathname.includes("/decoders/")) {
    event.respondWith((async () => {
      const cache = await caches.open("decoders-1");
      const hit = await cache.match(req, { ignoreSearch: true });
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) cache.put(req, res.clone());
      return res;
    })());
    return;
  }
  if (req.mode === "navigate") {
    event.respondWith((async () => {
      // La puerta abre con lo que el teléfono ya tiene, sin esperar a la red (antes corría contra 2500ms, 1.3.1121).
      // Cada versión se instala entera por detrás y la página se recarga sola al estrenarla (spa/main.tsx). El index
      // de la red NO se guarda aquí: escribía el de la versión nueva dentro de la caché de la anterior, sin sus
      // archivos, y la siguiente apertura sin internet quedaba en negro.
      // Las páginas que no son la app (./legal/) siguen su camino por la red.
      const app = url.pathname === new URL("./", self.registration.scope).pathname || url.pathname.endsWith("/index.html");
      const hit = app ? await (await caches.open(VERSION)).match("./index.html") : await caches.match(req, { ignoreSearch: true });
      if (hit) return hit;
      try { return await fetch(req); } catch { return (await caches.match("./index.html")) || Response.error(); }
    })());
    return;
  }
  event.respondWith((async () => {
    const hit = await caches.match(req, { ignoreSearch: true });
    if (hit) return hit;
    const res = await fetch(req);
    if (res.ok) (await caches.open(VERSION)).put(req, res.clone());
    return res;
  })());
});
