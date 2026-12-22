/**
 * "Leer saldo" (cuentas): photograph the bank's balance, read it on
 * the device (OCR, nothing uploaded), review, save — the account
 * sibling of StmtScan and CardScan. The reader is lib/faro/saldoocr
 * (only a labeled balance enters). Nothing is noted until the person
 * reviews and saves, and the photo is never kept: only a small
 * thumbnail lives in memory while the sheet is open. The reading
 * lands through the same anotarSaldo as the manual door, with its
 * origin: "shot".
 */
import { useEffect, useRef, useState } from "react";
import { Camera, ImageUp, X } from "lucide-react";
import { parseSaldoShot, type SaldoRead } from "@/lib/faro/saldoocr";
import { todayIso } from "@/lib/faro/loans";
import type { AccountSnap, Currency } from "@/lib/faro/types";
import { useLayer } from "@/lib/manual/back";
import { ThemeSelect } from "./line-form";
import { Hint } from "./hint";
import "./stmt.css";

const L = (lang: string, es: string, en: string) => (lang === "en" ? en : es);
const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const show = (minor: number) => `${minor < 0 ? "-" : ""}${(Math.abs(minor) / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const parse = (v: string) => {
  const t = v.replace(/[$\s]/g, "").replace(/,(?=\d{3}(\D|$))/g, "").replace(",", ".");
  if (!t || t === "-" || t === ".") return null;
  const n = Number(t);
  return Number.isFinite(n) ? Math.round(n * 100) : null;
};

export type CuentaOpcion = { id: string; nombre: string };
type Draft = { read: SaldoRead; cuentaId: string; monto: string; moneda: Currency; dia: string; thumb: string };

/** La cuenta que la pista de la foto nombra, si resuelve a una. */
function cuentaDeLaPista(cuentas: CuentaOpcion[], read: SaldoRead): string {
  if (read.pista) {
    const p = fold(read.pista);
    const hit = cuentas.find((c) => {
      const n = fold(c.nombre);
      return n.length >= 3 && (p.includes(n) || n.split(/\s+/).some((w) => w.length >= 4 && p.includes(w)));
    });
    if (hit) return hit.id;
  }
  return cuentas[0]?.id ?? "";
}

export function SaldosScan({ lang, cuentas, onSave }: {
  lang: string;
  cuentas: CuentaOpcion[];
  onSave: (cuentaId: string, snap: AccountSnap) => void;
}) {
  const [busy, setBusy] = useState<{ stage: "load" | "read"; p: number } | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [fail, setFail] = useState("");

  async function take(file: File | undefined) {
    if (!file) return;
    setFail("");
    setBusy({ stage: "load", p: 0 });
    try {
      const run = await import("@/lib/faro/ocrrun");
      const injected = (window as Window & { __faroOcrText?: string }).__faroOcrText;
      const got = injected != null
        ? { text: injected, thumb: (await run.shrink(file)).thumb }
        : await run.readImage(file, (stage, p) => setBusy({ stage: stage === "load" ? "load" : "read", p }));
      const read = parseSaldoShot(got.text);
      if (!read) { setFail(L(lang, "No pude leer un saldo en la foto. Prueba con la pantalla del saldo, con más luz.", "I couldn't read a balance in the photo. Try the balance screen, with more light.")); return; }
      setDraft({ read, cuentaId: cuentaDeLaPista(cuentas, read), monto: show(read.balanceMinor), moneda: read.currency, dia: read.fecha ?? todayIso(), thumb: got.thumb });
    } catch {
      setFail(L(lang, "No pude leer la foto. Prueba con más luz.", "Could not read the photo. Try more light."));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="stm-row" data-test="saldos-scan">
      <label className="stm-btn">
        <Camera aria-hidden />
        <span>{L(lang, "Leer saldo de una foto", "Read balance from a photo")}</span>
        <input type="file" accept="image/*" capture="environment" onChange={(e) => { void take(e.target.files?.[0]); e.target.value = ""; }} />
      </label>
      <label className="stm-btn is-icon" aria-label={L(lang, "Elegir foto", "Pick a photo")}>
        <ImageUp aria-hidden />
        <input type="file" accept="image/*" onChange={(e) => { void take(e.target.files?.[0]); e.target.value = ""; }} />
      </label>
      <Hint topic="imp-saldo-declarado" />
      {busy ? (
        <span className="stm-busy" role="status">
          <span>{busy.stage === "load" ? L(lang, "Preparando", "Preparing") : L(lang, "Leyendo", "Reading")}</span>
          <i aria-hidden><b style={{ width: `${Math.round(busy.p * 100)}%` }} /></i>
        </span>
      ) : fail ? <span className="stm-fail">{fail}</span> : null}
      {draft ? (
        <SaldoReview
          draft={draft}
          lang={lang}
          cuentas={cuentas}
          onChange={setDraft}
          onClose={() => setDraft(null)}
          onSave={(cuentaId, snap) => { onSave(cuentaId, snap); setDraft(null); }}
        />
      ) : null}
    </div>
  );
}

function SaldoReview({ draft, lang, cuentas, onChange, onClose, onSave }: {
  draft: Draft; lang: string; cuentas: CuentaOpcion[];
  onChange: (d: Draft) => void; onClose: () => void;
  onSave: (cuentaId: string, snap: AccountSnap) => void;
}) {
  useLayer(true, onClose);
  const first = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  const minor = parse(draft.monto);
  const sym = draft.moneda === "NIO" ? "C$" : "$";

  function save() {
    if (minor === null || !draft.cuentaId) return;
    onSave(draft.cuentaId, { on: draft.dia || todayIso(), at: new Date().toISOString(), balanceMinor: minor, currency: draft.moneda, src: "shot" });
  }

  return (
    <div className="stm-scrim" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="stm-sheet" role="dialog" aria-modal="true" aria-label={L(lang, "Leer saldo", "Read balance")}>
        <div className="stm-head">
          <span className="stm-badge" aria-hidden><Camera /></span>
          <h3 className="lab-head">{L(lang, "Revisar saldo", "Check balance")}<Hint topic="imp-saldo-declarado" /></h3>
          <button type="button" className="stm-x" aria-label={L(lang, "Cerrar", "Close")} onClick={onClose}><X /></button>
        </div>
        <div className="stm-body">
          <div className="stm-top">
            {draft.thumb ? <img className="stm-thumb" src={draft.thumb} alt="" /> : null}
            <label className="stm-period">
              <span>{L(lang, "Día de la lectura", "Reading day")}</span>
              <input className="field" type="date" value={draft.dia} onChange={(e) => onChange({ ...draft, dia: e.target.value })} />
            </label>
          </div>
          {draft.read.pista || draft.read.ultimos ? (
            <p className="stm-note">{L(lang, "La foto dice", "The photo says")}: {draft.read.pista ?? ""}{draft.read.ultimos ? ` · ****${draft.read.ultimos}` : ""}</p>
          ) : null}
          <div className="stm-fields">
            <div className="stm-field">
              <span className="stm-name">{L(lang, "Cuenta", "Account")}</span>
              <ThemeSelect value={draft.cuentaId} onChange={(v) => onChange({ ...draft, cuentaId: v })} options={cuentas.map((c) => ({ value: c.id, label: c.nombre }))} />
            </div>
            <div className="stm-field">
              <span className="stm-name">{L(lang, "Saldo", "Balance")}</span>
              <span className="stm-amt">
                <em aria-hidden>{sym}</em>
                <input ref={first} className="field num" inputMode="decimal" value={draft.monto} placeholder="0.00" aria-label={L(lang, "Saldo", "Balance")} onChange={(e) => onChange({ ...draft, monto: e.target.value })} />
              </span>
              <ThemeSelect value={draft.moneda} onChange={(v) => onChange({ ...draft, moneda: v as Currency })} options={[{ value: "USD", label: "USD" }, { value: "NIO", label: "NIO" }]} />
            </div>
          </div>
          <p className="stm-note">{L(lang, "La foto no se guarda ni sale del teléfono.", "The photo is never kept or sent anywhere.")}</p>
        </div>
        <div className="stm-foot">
          <button type="button" className="btn secondary" onClick={onClose}>{L(lang, "Cancelar", "Cancel")}</button>
          <button type="button" className="btn" disabled={minor === null || !draft.cuentaId} onClick={save}>{L(lang, "Anotar saldo", "Note balance")}</button>
        </div>
      </div>
    </div>
  );
}
