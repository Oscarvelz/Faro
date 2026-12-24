/**
 * La cámara propia, sin interfaz: abrir la trasera con resolución de leer, decir por qué no abrió y sacar la foto del
 * cuadro que se ve. La hoja (ScanCamera en receipt-scan.tsx) solo pinta. No importa nada de Faro, para que otra app de
 * la casa pueda llevarse el archivo tal cual.
 */

/** Por qué no hay imagen: sin permiso · la tiene otra app · el aparato no tiene · la app de Android es anterior a la cámara. */
export type CamWhy = "denied" | "busy" | "none" | "old-app";
export const MAX_SHOTS = 12;

/** Un recibo largo necesita letra legible: sin pedir tamaño, el navegador entrega 640 × 480. «ideal» nunca impide abrir. */
const TRIES: MediaTrackConstraints[] = [
  { facingMode: { ideal: "environment" }, width: { ideal: 2560 }, height: { ideal: 1920 } },
  { facingMode: { ideal: "environment" } },
];

export function camWhy(err: unknown): CamWhy {
  const n = (err as { name?: string } | null)?.name ?? "";
  if (n === "NotAllowedError" || n === "SecurityError" || n === "PermissionDeniedError") return "denied";
  if (n === "NotFoundError" || n === "DevicesNotFoundError") return "none";
  return n ? "busy" : "none";
}

export async function openRear(md: Pick<MediaDevices, "getUserMedia"> | undefined): Promise<MediaStream> {
  if (!md?.getUserMedia) throw Object.assign(new Error("no camera API"), { name: "NotFoundError" });
  let last: unknown;
  for (const video of TRIES) {
    try {
      const s = await md.getUserMedia({ video, audio: false });
      // Enfoque continuo donde el aparato lo ofrece: el recibo está a un palmo.
      const track = s.getVideoTracks()[0];
      const can = track?.getCapabilities?.() as { focusMode?: string[] } | undefined;
      if (can?.focusMode?.includes("continuous")) void track.applyConstraints({ advanced: [{ focusMode: "continuous" } as MediaTrackConstraintSet] }).catch(() => {});
      return s;
    } catch (e) {
      last = e;
      // Una negativa no se vuelve a preguntar, y sin cámara no hay segundo intento.
      if (camWhy(e) !== "busy") break;
    }
  }
  throw last;
}

export const stopStream = (s: MediaStream | null) => s?.getTracks().forEach((t) => { t.onended = null; t.stop(); });

/** La foto es el cuadro vivo a su tamaño entero. Sin cuadro todavía no hay foto: nunca una imagen negra. */
export function grab(v: HTMLVideoElement): Promise<File | null> {
  if (!v.videoWidth || !v.videoHeight || v.readyState < 2) return Promise.resolve(null);
  const cv = document.createElement("canvas");
  cv.width = v.videoWidth; cv.height = v.videoHeight;
  const ctx = cv.getContext("2d");
  if (!ctx) return Promise.resolve(null);
  ctx.drawImage(v, 0, 0);
  return new Promise((done) => cv.toBlob((b) => {
    cv.width = cv.height = 0; // devuelve la memoria ya: doce fotos grandes pesan
    done(b ? new File([b], `faro-foto-${Date.now()}.jpg`, { type: "image/jpeg" }) : null);
  }, "image/jpeg", 0.92));
}
