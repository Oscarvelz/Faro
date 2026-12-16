/**
 * ask-learned.tsx — EL ADMINISTRADOR DE LO APRENDIDO (Ola 11 del
 * banco, integrado en 1.3.383).
 *
 * Vive en el pliegue de Ajustes «Lo que tu Asesor ha aprendido»
 * (asiento settings.ask-learned, Ritmo — administrar es de Ritmo,
 * como las predeterminadas; el aprendizaje mismo funciona en todo
 * modo). Muestra los patrones confirmados del usuario — su palabra
 * para cada cosa — y deja borrarlos: olvidar un patrón es definitivo
 * y la próxima vez el Asesor preguntará de vuelta, como la primera.
 *
 * LA LEY (la condición de Oscar): el Asesor aprende SOLO de eventos
 * confirmados — el toque en su pregunta de vuelta o una corrección —
 * y los dígitos jamás se aprenden: aquí no hay una sola cifra del
 * libro, solo palabras y sus cosas. Los patrones viven con el libro,
 * fuera de los meses, y ningún total los lee.
 */
import { X } from "lucide-react";
import { askPatternsOf, describeLearned, forgetAlias, type LearnedKind } from "@/lib/faro/asklearn";
import { Note } from "./finish";
import { useFaro } from "./provider";

export function AskLearnedManager() {
  const { session, lang, names, commit, has } = useFaro();
  if (!has("settings.ask-learned") || !session) return null;
  const L = (es: string, en: string) => (lang === "en" ? en : es);
  const patterns = askPatternsOf(session.ledger);
  const resolve = (targetId: string, kind: LearnedKind): string => {
    if (kind === "cat") return names.cat(targetId) || targetId;
    if (kind === "person") return session.ledger.remitPeople?.find((p) => p.id === targetId)?.name ?? targetId;
    return names.sub(targetId) || targetId;
  };
  const list = describeLearned(patterns, resolve);

  return (
    <div className="ap-wrap" data-anchor="ask-learned-manager">
      {/* 1.3.491 (la cola de Oscar): la nota viste la Note de la casa,
          no texto suelto sobre el fondo del pliegue. */}
      {/* AUDITORÍA DE TEXTOS (2026-12-05, orden de Oscar): lo esencial
          en pocas palabras; cómo aprende, paso a paso, vive en el
          Manual, tras la ayuda «?» del pliegue. */}
      <Note kind="tip">
        {L(
          // Caza de envoltorio en Ajustes (2026-12-16): la primera frase
          // repetía el subtítulo del pliegue — clase 15. La nota guarda
          // solo el hecho que el subtítulo no dice.
          "Nunca aprende cifras.",
          "It never learns figures.",
        )}
      </Note>
      {list.length ? (
        <div className="ap-list">
          {list.map((p) => (
            <div key={p.word} className="ap-row" data-anchor="al-row">
              <span className="ap-text">{L(`«${p.word}» es ${p.name}`, `"${p.word}" means ${p.name}`)}</span>
              <span className="ap-tools">
                <button
                  type="button"
                  className="ap-btn"
                  data-anchor="al-forget"
                  aria-label={L(`Olvidar «${p.word}»`, `Forget "${p.word}"`)}
                  onClick={() => commit((s) => ({ ...s, askPatterns: forgetAlias(askPatternsOf(s), p.word) }), L("Patrón olvidado", "Pattern forgotten"))}
                >
                  <X size={14} />
                </button>
              </span>
            </div>
          ))}
        </div>
      ) : (
        <Note kind="empty">{L("Aún no aprende ninguna palabra tuya. Cuando te pregunte de vuelta, toca la tarjeta correcta: así aprende.", "It hasn't learned any of your words yet. When it asks you back, tap the right card: that's how it learns.")}</Note>
      )}
    </div>
  );
}
