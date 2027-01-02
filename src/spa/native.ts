/**
 * Faro for Android (1.3.111): the WebView app (package com.oscarvelz.faro, source in android/) puts `window.FaroNative`
 * on the page. Everything in this file is feature-detected: in a browser or the installed PWA there is no FaroNative,
 * startNative() returns at once and nothing here runs, so the web app behaves exactly as before.
 *
 * What the bridge does inside the app:
 * - Back: the phone's Back asks FaroBack(); Faro's own history (each layer owns its entry) handles it exactly as in
 *   Chrome. At the root, the WEB exit confirm rules (1.3.164): FaroBack's no-step case and the provider's root branch both
 *   end at the provider's «¿Salir de Faro?» dialog, whose Salir calls the bridge's exitNow() (older shells: atRoot()'s
 *   press-again). Only with no screen mounted (sign-in, lock, boot) does atRoot() still show "Pulsa atrás otra vez para salir".
 * - Status/navigation bar colours follow the theme (the same colour statusbar.ts writes to meta theme-color).
 * - Downloads (Excel, PDF, backup JSON): a blob link is handed to the app and saved in Downloads/Faro.
 * - Fingerprint: WebAuthn does not work in a plain WebView, so lock.ts asks the phone's BiometricPrompt through
 *   nativeAuth() (fingerprint, face, or the phone's PIN/pattern/password as fallback).
 * - Shared screenshots (Phase 2): pictures shared to Faro from another app wait in the app until the page takes them.
 * - Shared files (1.3.172): a vCard or a bank statement shared to Faro waits in a second tray (docCount/docInfo/
 *   docChunk) until doc-inbox.tsx takes it and routes it to the people importer or the bank import sheet.
 */

export type FaroNativeBridge = {
  version(): string;
  setBars(top: string, bottom: string, darkTop: boolean, darkBottom: boolean): void;
  atRoot(msg: string): void;
  /** 1.3.164: the exit confirm's Salir — the shell finishes at once. Absent on shells before it. */
  exitNow?(): void;
  canAuth(): string;
  authenticate(id: string, title: string, subtitle: string): void;
  saveBegin(name: string, mime: string): string;
  saveChunk(id: string, b64: string): string;
  saveEnd(id: string, msgTemplate: string): string;
  sharedCount?(): number;
  sharedInfo?(i: number): string;
  sharedChunk?(i: number, offset: number, length: number): string;
  sharedClear?(): void;
  /** 1.3.172: files shared into Faro that are not pictures (a vCard, a bank statement) wait in
   *  their own tray until nativePullDocs() takes them. Absent on shells before 1.3.172. */
  docCount?(): number;
  docInfo?(i: number): string;
  docChunk?(i: number, offset: number, length: number): string;
  docClear?(): void;
  /** 1.3.121 home-screen widgets: the snapshot (lib/faro/widget.ts) as JSON ("" clears it); the target of a widget tap.
   *  1.3.408: the shell answers its verdict — "ok" stored, "rejected" refused at the door; shells
   *  before 1.3.408 answer undefined and the push record simply carries no verdict. */
  setWidgetData?(json: string): string;
  takeOpen?(): string;
  /** 1.3.408: why the shared tray's pictures arrived — "receipt" when they came from the widget's
   *  camera button (the inbox opens them straight in the receipt scan). Absent on older shells. */
  shareHint?(): string;
  /** Apuntes rápidos del widget (línea de ventanas, 2026-11-12): la cola que los botones + / −
   *  del widget llenan sin abrir la app; la página la recoge (y el shell la vacía) al abrir. */
  takeQuickEntries?(): string;
  /** 1.3.234: la entrega en dos fases de la misma cola — peek mira SIN vaciar el shell y ack
   *  retira solo los ids ya archivados en el libro, así una página que muere entre la lectura y
   *  el archivo no pierde ningún apunte. Ausentes en shells anteriores a 1.3.234: la página cae
   *  a takeQuickEntries, como en 1.3.233. */
  peekQuickEntries?(): string;
  ackQuickEntries?(idsJson: string): void;
  /** La cola del Asesor (ESCRITURA): la misma entrega en dos fases — peek mira la cola
   *  de asientos del widget sin vaciarla, ack retira solo los ids ya archivados en el
   *  libro y rechazarAsesorEntry marca uno dañado con su razón, sin retirarlo, para que
   *  la nota de la luciérnaga lo enseñe. Ausentes en shells sin el widget del Asesor. */
  peekAsesorEntries?(): string;
  ackAsesorEntries?(idsJson: string): void;
  rechazarAsesorEntry?(id: string, razon: string): void;
  /** La cola de PREGUNTAS del widget (Tiempo 2c): la misma entrega en dos fases —
   *  peek mira las preguntas sin vaciarla y ack retira solo los ids ya recogidos
   *  (contestados contra el libro o entregados en la caja del Asesor). Ausentes
   *  en shells sin la tarjeta de preguntar. */
  peekPreguntas?(): string;
  ackPreguntas?(idsJson: string): void;
  /** Ola 8 (1.3.388): la billetera por notificaciones — el estado real del permiso de escucha
   *  (del sistema: "granted" | "denied"), la puerta a la pantalla del sistema que lo concede,
   *  la elección de la página (interruptor + apps, JSON {on, apps}) que la cáscara obedece, y
   *  la cola de avisos con la entrega en dos fases de la casa. Ausentes en cáscaras anteriores:
   *  la hoja de Ajustes lo declara y no promete nada. */
  noticesState?(): string;
  requestNotices?(): void;
  listenApps?(json: string): void;
  peekNotices?(): string;
  ackNotices?(idsJson: string): void;
  /** 1.3.148: the Ajustes → Avisos row — the phone's real notification-permission state, and re-asking for it. */
  notifyState?(): string;
  requestNotify?(): void;
  /** The receipt camera: the phone's real CAMERA permission ("granted" | "denied"), and the app's own system page to
   *  grant it. Absent on shells that never answer getUserMedia: there the camera cannot open and the page says so. */
  cameraState?(): string;
  openAppSettings?(): void;
  /** 1.3.150: the Ajustes → battery card — whether the phone exempts Faro from battery optimisation, and asking for it. */
  battExempt?(): string;
  battAsk?(): string;
  /** 1.3.165: «Agregar personas» — opens the system contact picker (no READ_CONTACTS in the shell);
   *  the picked people wait in the shell's tray until takeContacts() pulls them (once).
   *  1.3.172: the tray's JSON carries {name, birthday} objects (birthday "" when the pick grant
   *  did not cover the contact's birthday rows); shells before it return plain name strings. */
  pickContacts?(): void;
  takeContacts?(): string;
  /** 1.3.276: ONE contact for ONE name field (the insurance beneficiaries editor) — the shell
   *  opens the system picker for a single pick (ACTION_PICK, still no READ_CONTACTS) and the
   *  picked contact's DISPLAY_NAME comes back on the faronative-contact-name event as
   *  {id, name}; name "" means the pick was cancelled or failed. Absent on shells before
   *  android-24: the page's probe fails and the editor keeps its 1.3.275 behaviour. */
  pickContactName?(id: string): void;
};

type W = Window & { FaroNative?: FaroNativeBridge; FaroBack?: () => string; __faroProviderLive?: number; __faroNativeOn?: boolean };

export function native(): FaroNativeBridge | null {
  if (typeof window === "undefined") return null;
  const n = (window as W).FaroNative;
  return n && typeof n.version === "function" ? n : null;
}

export const inAndroidApp = (): boolean => native() !== null;

/** An Android phone or tablet browsing Faro in Chrome (or the installed PWA), not inside the Faro app. */
export function androidBrowser(): boolean {
  if (typeof navigator === "undefined" || inAndroidApp()) return false;
  return /Android/i.test(navigator.userAgent) && !/FaroAndroid\//.test(navigator.userAgent);
}

export const APK_URL = "https://github.com/Oscarvelz/Faro/releases/latest/download/Faro.apk";

const en = () => typeof document !== "undefined" && document.documentElement.lang === "en";

/* ---------- fingerprint ---------- */

export function nativeCanAuth(): boolean {
  const n = native();
  try { return !!n && n.canAuth() === "yes"; } catch { return false; }
}

/** Asks the phone's own biometric prompt (fingerprint/face, with the phone's PIN as fallback). Resolves false on cancel. */
export function nativeAuth(): Promise<boolean> {
  const n = native();
  if (!n) return Promise.resolve(false);
  const id = Math.random().toString(36).slice(2);
  return new Promise((resolve) => {
    let done = false;
    // La red de última instancia (2026-12-27): si el aviso al teléfono se
    // pierde — la ventana aún asentándose al arrancar sin red es el caso
    // que Oscar vivió — ningún llamador se queda colgado en silencio para
    // siempre; a los 60 s (el mismo techo que WebAuthn se da) la respuesta
    // es «no», y la pantalla de la huella lo dice y ofrece reintentar.
    const timer = window.setTimeout(() => {
      if (done) return;
      done = true;
      window.removeEventListener("faronative-auth", on);
      resolve(false);
    }, 60_000);
    const on = (e: Event) => {
      const d = (e as CustomEvent<{ id: string; ok: boolean }>).detail;
      if (!d || d.id !== id) return;
      if (done) return;
      done = true;
      window.clearTimeout(timer);
      window.removeEventListener("faronative-auth", on);
      resolve(!!d.ok);
    };
    window.addEventListener("faronative-auth", on);
    try {
      n.authenticate(id, en() ? "Unlock Faro" : "Desbloquear Faro", en() ? "Use your fingerprint or your screen lock" : "Usa tu huella o el bloqueo de pantalla");
    } catch {
      if (!done) { done = true; window.clearTimeout(timer); window.removeEventListener("faronative-auth", on); }
      resolve(false);
    }
  });
}

/* ---------- battery ---------- */

/**
 * 1.3.150: is Faro exempt from the phone's battery optimisation? `true`/`false` are the phone's real
 * state; `null` means no shell answer exists (a browser, or a shell older than this one) — the battery
 * card says so instead of guessing.
 */
export function nativeBattExempt(): boolean | null {
  const n = native();
  if (!n?.battExempt) return null;
  try { return n.battExempt() === "true"; } catch { return null; }
}

/**
 * Asks the phone for the exemption (the shell walks its three doors: the direct dialog, the battery
 * list, the app's system page). Resolves with the state the shell reports after the ask; the card
 * re-reads nativeBattExempt() when the user returns, so a grant given in the dialog always lands.
 */
export function nativeBattAsk(): boolean | null {
  const n = native();
  if (!n?.battAsk) return null;
  try { return n.battAsk() === "true"; } catch { return null; }
}

/* ---------- contacts ---------- */

/** One person from the shell's contact picker; birthday is the phone's raw date ("" when none rode along). */
export type PickedContact = { name: string; birthday: string };

/**
 * 1.3.165: «Agregar personas» inside the shell. The web Contact Picker API does not exist in the
 * WebView, so people.tsx used to fall through to a .vcf file hunt; the bridge opens the phone's
 * own contact picker instead (the shell declares no READ_CONTACTS — only the contacts the user
 * picks are read, through their URIs). Resolves with the picked people, or null when the picker
 * was cancelled. Returns null (not a promise) when there is no shell or the shell predates the
 * method, so the caller keeps its old order: web API in Chrome, .vcf file last.
 * 1.3.172: the shell's tray now answers {name, birthday} objects (the birthday read through the
 * same pick grant, when it covers the contact's birthday rows); a shell from before this wave
 * answers plain name strings, which land here with an empty birthday — both shapes are read.
 */
export function nativePickContacts(): Promise<PickedContact[] | null> | null {
  const n = native();
  if (!n?.pickContacts || !n?.takeContacts) return null;
  return new Promise((resolve) => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<{ count?: number }>).detail;
      window.removeEventListener("faronative-contacts", on);
      if (!d || typeof d.count !== "number" || d.count < 0) { resolve(null); return; }
      try {
        const raw = n.takeContacts!();
        const arr: unknown = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(arr)) { resolve([]); return; }
        resolve(arr.flatMap((x): PickedContact[] => {
          if (typeof x === "string") return x.trim() ? [{ name: x.trim(), birthday: "" }] : [];
          if (x && typeof x === "object") {
            const o = x as { name?: unknown; birthday?: unknown };
            const name = typeof o.name === "string" ? o.name.trim() : "";
            return name ? [{ name, birthday: typeof o.birthday === "string" ? o.birthday : "" }] : [];
          }
          return [];
        }));
      } catch { resolve([]); }
    };
    window.addEventListener("faronative-contacts", on);
    try { n.pickContacts!(); } catch {
      window.removeEventListener("faronative-contacts", on);
      resolve(null);
    }
  });
}

/**
 * 1.3.276: the synchronous probe — can this shell pick ONE contact for a single name field?
 * The beneficiaries editor renders its «Desde contactos» button by this when the web Contact
 * Picker API is absent (inside the shell's WebView it does not exist). A browser, or a shell
 * older than android-24, answers false and the button stays hidden, exactly as in 1.3.275.
 */
export function nativeCanPickContactName(): boolean {
  const n = native();
  try { return !!n && typeof n.pickContactName === "function"; } catch { return false; }
}

/**
 * 1.3.276: asks the shell for one contact and resolves with its DISPLAY_NAME, or null when
 * the pick was cancelled or failed — the caller stays silent either way (no toast, no error).
 * Returns null (not a promise) when there is no shell or the shell predates the method, so
 * the caller keeps its own order. Mirrors nativeAuth's id-keyed event round-trip: the answer
 * rides faronative-contact-name with {id, name}, and only the picked name ever crosses.
 */
export function nativePickContactName(): Promise<string | null> | null {
  const n = native();
  if (!n?.pickContactName) return null;
  const id = Math.random().toString(36).slice(2);
  return new Promise((resolve) => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<{ id: string; name: string }>).detail;
      if (!d || d.id !== id) return;
      window.removeEventListener("faronative-contact-name", on);
      const name = typeof d.name === "string" ? d.name.trim() : "";
      resolve(name || null);
    };
    window.addEventListener("faronative-contact-name", on);
    try { n.pickContactName!(id); } catch {
      window.removeEventListener("faronative-contact-name", on);
      resolve(null);
    }
  });
}

/* ---------- files shared into Faro (1.3.172) ---------- */

const DOC_CH = 512 * 1024;

/**
 * Takes the files waiting in the shell's doc tray (vCards and statements shared into Faro),
 * exactly like the picture tray's pull in share-inbox.tsx: chunk by chunk, then the tray is
 * cleared. Returns [] when there is no shell, the shell predates the tray, or nothing waits.
 * Routing the files by kind is the caller's job (lib/faro/shareddocs.ts).
 */
/**
 * PREJUDICE PJ-13: peek the doc tray's kinds WITHOUT taking anything (no chunk
 * reads, no docClear). nativePullDocs consumes the tray, so the mode gate in
 * doc-inbox.tsx must decide from the names/types alone whether this mode may
 * route what waits: a kind the mode does not reach stays in the tray, untaken,
 * until the mode rises. Classification mirrors sharedDocKind's name/type rules;
 * the content sniff still runs on the real pull, where it belongs.
 */
export function nativePeekDocKinds(): ("contact" | "statement" | "shared-text")[] {
  const n = native();
  if (!n?.docCount || !n.docInfo) return [];
  const out: ("contact" | "statement" | "shared-text")[] = [];
  const count = Math.min(12, Number(n.docCount()) || 0);
  for (let i = 0; i < count; i++) {
    let info: { name?: string; type?: string } = {};
    try { info = JSON.parse(n.docInfo(i) || "{}"); } catch { /* keep defaults */ }
    const type = (info.type || "").trim().toLowerCase();
    const name = (info.name || "").trim();
    // 1.3.362: the shell's own name for a streamless text share (a store
    // link, a receipt's text) — its doors are Esencial, not the bank's.
    if (/compartido\.txt$/i.test(name)) { out.push("shared-text"); continue; }
    out.push(type === "text/vcard" || type === "text/x-vcard" || /\.vcf$/i.test(name) ? "contact" : "statement");
  }
  return out;
}

export function nativePullDocs(): File[] {
  const n = native();
  if (!n?.docCount || !n.docInfo || !n.docChunk) return [];
  const out: File[] = [];
  const count = Math.min(12, Number(n.docCount()) || 0);
  for (let i = 0; i < count; i++) {
    let info: { name?: string; type?: string } = {};
    try { info = JSON.parse(n.docInfo(i) || "{}"); } catch { /* keep defaults */ }
    const parts: Uint8Array[] = [];
    let off = 0;
    for (;;) {
      const b = n.docChunk(i, off, DOC_CH);
      if (!b) break;
      const bin = atob(b);
      const u = new Uint8Array(bin.length);
      for (let k = 0; k < bin.length; k++) u[k] = bin.charCodeAt(k);
      parts.push(u);
      off += u.length;
      if (u.length < DOC_CH) break;
    }
    if (off > 0) out.push(new File(parts as BlobPart[], info.name || `archivo-${i + 1}`, { type: info.type || "" }));
  }
  try { n.docClear?.(); } catch { /* ignore */ }
  return out;
}

/* ---------- back ---------- */

function installBack(n: FaroNativeBridge) {
  const w = window as W;
  const root = () => {
    // 1.3.164: with the app mounted, a root Back is answered by the WEB exit confirm (the
    // provider's «¿Salir de Faro?»), in the shell exactly as in the browser — this event is its
    // door. The shell's press-again toast now serves only the screens with no Faro history of
    // their own (sign-in, lock, boot), where Back still means leave at once. (The provider used
    // to announce its root branch with a "faro-back-at-root" event; it opens the confirm itself
    // now, so that announcement is gone.)
    if (w.__faroProviderLive && !document.documentElement.dataset.locked) { window.dispatchEvent(new Event("faro-root-back")); return; }
    try { n.atRoot(en() ? "Press back again to close Faro" : "Pulsa atrás otra vez para salir"); } catch { /* ignore */ }
  };
  // Count every completed history step. Faro's layers stop popstate from reaching later listeners, so the count also
  // listens to the Navigation API (currententrychange fires for every traversal, whoever handles the popstate).
  let steps = 0;
  const step = () => { steps++; };
  window.addEventListener("popstate", step, true);
  const nav = (window as Window & { navigation?: EventTarget }).navigation;
  nav?.addEventListener?.("currententrychange", step);
  w.FaroBack = () => {
    // Sign-in, lock and boot screens have no Faro history of their own: Back there means leave.
    if (!w.__faroProviderLive || document.documentElement.dataset.locked) { root(); return "root"; }
    const before = steps;
    history.back();
    // At the very first history entry there is nothing to go back to and nothing moves: that is the root too.
    window.setTimeout(() => { if (steps === before) root(); }, 400);
    return "ok";
  };
}

/* ---------- system bar colours ---------- */

function rgb(c: string): [number, number, number] | null {
  const m = c.match(/rgba?\(([^)]+)\)/);
  if (m) { const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [p[0] | 0, p[1] | 0, p[2] | 0]; }
  const h = c.trim().match(/^#([0-9a-f]{6})$/i);
  return h ? [parseInt(h[1].slice(0, 2), 16), parseInt(h[1].slice(2, 4), 16), parseInt(h[1].slice(4, 6), 16)] : null;
}
const isDark = (v: [number, number, number]) => 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2] < 140;

function bottomColor(): string | null {
  let el = document.elementFromPoint(Math.round(innerWidth / 2), innerHeight - 2) as HTMLElement | null;
  while (el) {
    if (el.getBoundingClientRect().width >= innerWidth * 0.92) {
      const cs = getComputedStyle(el);
      const m = cs.backgroundColor.match(/rgba?\(([^)]+)\)/);
      if (m) { const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); if ((p.length > 3 ? p[3] : 1) >= 0.5) return `rgb(${p[0] | 0}, ${p[1] | 0}, ${p[2] | 0})`; }
    }
    el = el.parentElement;
  }
  return null;
}

function installBars(n: FaroNativeBridge) {
  let last = "";
  let queued = 0;
  const apply = () => {
    queued = 0;
    const meta = document.querySelector('meta[name="theme-color"]') as HTMLMetaElement | null;
    const top = meta?.content || "#0E1114";
    const bottom = bottomColor() || top;
    const t = rgb(top), b = rgb(bottom);
    if (!t || !b) return;
    const key = `${top}|${bottom}`;
    if (key === last) return;
    last = key;
    try { n.setBars(`rgb(${t.join(",")})`, `rgb(${b.join(",")})`, isDark(t), isDark(b)); } catch { /* ignore */ }
  };
  const soon = () => { if (!queued) queued = window.setTimeout(apply, 160); };
  // 1.3.159: a theme flip (data-theme swap or the meta colour written at the flip neck) drives
  // the shell bars NOW, in the flip's own frame; the debounce remains for scroll/resize sampling.
  new MutationObserver((recs) => {
    if (recs.some((r) => r.attributeName === "data-theme" || r.attributeName === "content")) { if (queued) { clearTimeout(queued); queued = 0; } apply(); }
    else soon();
  }).observe(document.documentElement, { attributes: true, childList: true, subtree: true, attributeFilter: ["content", "data-theme", "class", "style"] });
  addEventListener("scroll", soon, { passive: true });
  addEventListener("resize", soon);
  document.addEventListener("visibilitychange", soon);
  soon();
}

/* ---------- downloads ---------- */

function b64(bytes: Uint8Array): string {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

async function saveBlob(n: FaroNativeBridge, name: string, blob: Blob) {
  const id = n.saveBegin(name || "Faro", blob.type || "application/octet-stream");
  if (!id || id.startsWith("error")) return;
  const bytes = new Uint8Array(await blob.arrayBuffer());
  const CH = 512 * 1024;
  for (let i = 0; i < bytes.length; i += CH) {
    const r = n.saveChunk(id, b64(bytes.subarray(i, i + CH)));
    if (r !== "ok") return;
  }
  n.saveEnd(id, en() ? "Saved in Downloads › Faro: %s" : "Guardado en Descargas › Faro: %s");
}

function installDownloads(n: FaroNativeBridge) {
  // Faro revokes its blob URL right after a.click(); keep the Blob itself so the app can still read it.
  const blobs = new Map<string, Blob>();
  const make = URL.createObjectURL.bind(URL);
  const revoke = URL.revokeObjectURL.bind(URL);
  URL.createObjectURL = (obj: Blob | MediaSource) => {
    const u = make(obj);
    if (obj instanceof Blob) blobs.set(u, obj);
    return u;
  };
  URL.revokeObjectURL = (u: string) => {
    window.setTimeout(() => { blobs.delete(u); revoke(u); }, 60_000);
  };
  const take = (a: HTMLAnchorElement): boolean => {
    if (!a.hasAttribute("download")) return false;
    const href = a.href || "";
    const name = a.getAttribute("download") || "Faro";
    if (href.startsWith("blob:")) {
      const blob = blobs.get(href);
      if (blob) { void saveBlob(n, name, blob); return true; }
      void fetch(href).then((r) => r.blob()).then((b) => saveBlob(n, name, b)).catch(() => undefined);
      return true;
    }
    if (href.startsWith("data:")) {
      void fetch(href).then((r) => r.blob()).then((b) => saveBlob(n, name, b)).catch(() => undefined);
      return true;
    }
    return false;
  };
  const click = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function (this: HTMLAnchorElement) {
    if (take(this)) return;
    click.call(this);
  };
  document.addEventListener("click", (e) => {
    const a = (e.target as Element | null)?.closest?.("a[download]") as HTMLAnchorElement | null;
    if (a && take(a)) e.preventDefault();
  }, true);
}

/* ---------- start ---------- */

export function startNative() {
  const n = native();
  const w = typeof window !== "undefined" ? (window as W) : null;
  if (!n || !w || w.__faroNativeOn) return;
  w.__faroNativeOn = true;
  document.documentElement.dataset.android = "";
  installBack(n);
  installBars(n);
  installDownloads(n);
}
