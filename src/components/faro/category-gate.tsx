import { useState } from "react";
import { Check, Plus } from "lucide-react";
import { translate } from "@/lib/faro/i18n";
import { birthChoiceCount, defaultStructure, displayName } from "@/lib/faro/defaults";
import { categoryColor, PALETTE } from "@/lib/faro/colors";
import type { Group, Lang, Structure } from "@/lib/faro/types";
import { Glyph } from "./icons";
import "./category-gate.css";

/**
 * LA PUERTA DE CATEGORÍAS (1.3.529): el último paso del nacimiento de un
 * libro, después de la puerta del modo y antes de Central. El mecanismo es
 * el de la elección al entrar (copiado entero por regla de Oscar): todas
 * las categorías del catálogo vienen encendidas, solo nacen las encendidas,
 * crear la suya la hace vivir en el acto y suma al conteo, y si se apagan
 * todas nace el catálogo completo. La forma es la de la casa: cada tarjeta
 * con el tinte de SU color (el estilo asentado el 2026-11-27), las pestañas
 * son los dos libros de gastos de Faro (fijos y variables — Faro no tiene
 * categorías de ingreso: el ingreso nace por fuente, no por categoría) y el
 * catálogo es el de Faro, con sus nombres, iconos y colores. Esta pantalla
 * no escribe la poda: la elección vive en su estado y el continuar la
 * entrega al proveedor, que la comete con catsBorn en el mismo commit.
 * Crear sí escribe en el acto, por el commit del proveedor, porque la
 * creada ya vive en el libro desde que nace (regla del mecanismo).
 */
const FORM_ICONS = [
  "Home", "Car", "Utensils", "ShoppingBag", "Heart", "GraduationCap", "Briefcase", "Plane",
  "Gift", "Shirt", "Coffee", "Music", "Dog", "PawPrint", "Baby", "Stethoscope",
  "Dumbbell", "BookOpen", "Laptop", "Tv", "Gamepad2", "Shield", "Umbrella", "TreePine",
  "Sun", "Watch", "Flower2", "Apple", "Pizza", "Sparkles", "Wallet", "Star",
];

export function CategoryGate({
  lang,
  structure,
  onLang,
  onCreate,
  onContinue,
}: {
  lang: Lang;
  structure: Structure;
  onLang: (lang: Lang) => void;
  onCreate: (name: string, icon: string, color: string, group: Group) => void;
  onContinue: (offIds: string[]) => void;
}) {
  const t = (key: string) => translate(lang, key);
  const [tab, setTab] = useState<Group>("fixed");
  const [off, setOff] = useState<string[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("Star");
  const [color, setColor] = useState(PALETTE[8]);

  const defaults = defaultStructure().categories;
  const defIds = new Set(defaults.map((c) => c.id));
  const created = structure.categories.filter((c) => !defIds.has(c.id));
  const count = birthChoiceCount(structure, off);
  const toggle = (id: string) => setOff((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  const make = () => {
    const n = name.trim();
    if (!n) return;
    onCreate(n, icon, color, tab);
    setName("");
    setFormOpen(false);
  };

  return (
    <div className="cats-gate" role="dialog" aria-modal="true" aria-label={t("cats.gate.title")} data-anchor="cats-puerta">
      <div className="cats-gate-scroll">
        <div className="cats-gate-card">
          <div className="cats-gate-head">
            <div>
              <p className="mode-gate-kicker">{t("mode.gate.kicker")}</p>
              <h2 className="mode-gate-title">{t("cats.gate.title")}</h2>
            </div>
            <div className="cats-lang" role="group" aria-label="ES / EN">
              {(["es", "en"] as Lang[]).map((id) => (
                <button key={id} type="button" className="cats-lang-pill" aria-pressed={lang === id} data-anchor={`cats-lang-${id}`} onClick={() => onLang(id)}>
                  {id.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
          <p className="mode-gate-sub">{t("cats.gate.sub")}</p>

          <div className="cats-seg" role="tablist" aria-label={t("cats.gate.title")}>
            {(["fixed", "variable"] as Group[]).map((g) => (
              <button key={g} type="button" role="tab" aria-selected={tab === g} className="cats-seg-btn" data-anchor={`cats-tab-${g}`} onClick={() => { setTab(g); setFormOpen(false); }}>
                {t(`group.${g}`)}
              </button>
            ))}
          </div>

          <div className="cats-grid">
            {defaults.filter((c) => c.group === tab).map((c) => {
              const on = !off.includes(c.id);
              const col = categoryColor(c.id, c.color);
              return (
                <button
                  key={c.id}
                  type="button"
                  className={`cats-card${on ? " is-on" : ""}`}
                  style={{ ["--cat" as string]: col }}
                  aria-pressed={on}
                  data-anchor={`cats-card-${c.id}`}
                  onClick={() => toggle(c.id)}
                >
                  <span className="cats-pill"><Glyph name={c.icon} /></span>
                  <span className="cats-name">{displayName(c, lang)}</span>
                  {on ? <span className="cats-check"><Check size={13} strokeWidth={3.5} /></span> : null}
                </button>
              );
            })}
            {created.filter((c) => c.group === tab).map((c) => {
              const col = categoryColor(c.id, c.color);
              return (
                <div key={c.id} className="cats-card is-on is-created" style={{ ["--cat" as string]: col }} data-anchor={`cats-card-${c.id}`}>
                  <span className="cats-pill"><Glyph name={c.icon} /></span>
                  <span className="cats-name">{displayName(c, lang)}</span>
                  <span className="cats-check"><Check size={13} strokeWidth={3.5} /></span>
                </div>
              );
            })}
            <button type="button" className="cats-card cats-create" data-anchor="cats-create" onClick={() => setFormOpen((v) => !v)} aria-expanded={formOpen}>
              <span className="cats-pill cats-pill-plus"><Plus size={20} /></span>
              <span className="cats-name">{t("cats.gate.create")}</span>
            </button>
          </div>

          {formOpen ? (
            <div className="cats-form" data-anchor="cats-form">
              <input
                className="cats-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t("cats.gate.nameph")}
                aria-label={t("cats.gate.nameph")}
                data-anchor="cats-name"
                maxLength={40}
              />
              <p className="cats-form-lab">{t("cats.gate.icon")}</p>
              <div className="cats-icons">
                {FORM_ICONS.map((n) => (
                  <button key={n} type="button" className="cats-icon-btn" aria-pressed={icon === n} aria-label={n} style={{ ["--cat" as string]: color }} onClick={() => setIcon(n)}>
                    <Glyph name={n} />
                  </button>
                ))}
              </div>
              <p className="cats-form-lab">{t("cats.gate.color")}</p>
              <div className="cats-colors">
                {PALETTE.map((hex) => (
                  <button key={hex} type="button" className="cats-color-dot" aria-pressed={color === hex} aria-label={hex} style={{ background: hex }} onClick={() => setColor(hex)} />
                ))}
              </div>
              <div className="cats-form-actions">
                <button type="button" className="cats-btn-quiet" onClick={() => setFormOpen(false)}>{t("cancel")}</button>
                <button type="button" className="cats-btn-go" data-anchor="cats-make" disabled={!name.trim()} onClick={make}>{t("cats.gate.make")}</button>
              </div>
            </div>
          ) : null}

          <div className="cats-note"><p>{t("cats.gate.note")}</p></div>
        </div>
      </div>
      <div className="cats-gate-foot">
        <button type="button" className="cats-continue" data-anchor="cats-continue" onClick={() => onContinue(off)}>
          {t("cats.gate.continue").replace("{n}", String(count))}
        </button>
      </div>
    </div>
  );
}
