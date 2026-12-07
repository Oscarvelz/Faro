/**
 * oido/bajada.ts — la bajada de un trozo del oído por tajadas (ola 681, 2026-12-07).
 *
 * El defecto que cura: hasta la 680 cada trozo (~47 MB) corría entero por la
 * página hasta la caché y se guardaba con UN put atómico. En el teléfono de
 * Oscar la página moría a mitad de camino — Faro «lo sacaba» y al volver
 * pedía la huella, porque un arranque en frío con bloqueo la pide — y el put
 * interrumpido no guardaba NADA: cada intento empezaba de cero y moría en la
 * misma pared. Una y otra vez, sin bajar nada.
 *
 * La forma nueva: el trozo baja en tajadas de 4 MiB pedidas con Range y cada
 * tajada se anexa al archivo en el disco (OPFS) en cuanto llega. La memoria
 * viva es una tajada. Si la página muere, el disco guarda lo bajado y el
 * intento siguiente sigue en el byte exacto donde quedó. Si el servidor no
 * honra Range (responde 200), el cuerpo corre directo al disco por el flujo,
 * sin pasar entero por la memoria.
 *
 * Este módulo es puro: la red, el disco y el reloj entran inyectados, para
 * que la red de pruebas lo mida sin navegador (bajada.test.ts).
 */

export type BajadaFallo = "red" | "servidor";
export class BajadaError extends Error {
  causa: BajadaFallo;
  constructor(causa: BajadaFallo, detalle: string) { super(detalle); this.causa = causa; }
}

/** El archivo destino, reducido a lo que la bajada necesita. */
export interface DestinoTajadas {
  /** Bytes ya guardados (lo que una bajada anterior dejó en el disco). */
  size(): Promise<number>;
  /** Deja el archivo en exactamente n bytes. */
  truncar(n: number): Promise<void>;
  /** Anexa al final del archivo; al cerrar, lo anexado queda en el disco. */
  anexar(buf: Uint8Array): Promise<void>;
}

export interface RespuestaRango {
  status: number;
  /** Cuerpo ya leído (solo para 206: una tajada, ≤ 4 MiB). */
  cuerpo?: Uint8Array | null;
  /** Cuerpo como flujo (solo para el 200 sin Range: corre al disco). */
  cuerpoFlujo?: ReadableStream<Uint8Array> | null;
  /** Inicio real del rango según Content-Range, si el servidor lo dijo. */
  rangoInicio?: number | null;
}

export type PedirRango = (url: string, desde: number, hasta: number) => Promise<RespuestaRango>;

export const TAJADA = 4 * 1024 * 1024;

const dormirReal = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/**
 * Baja `total` bytes al destino, reanudando desde lo que el destino ya tenga.
 * `alAvanzar` recibe los bytes NUEVOS que llegan (el llamador suma lo que ya
 * había). Lanza BajadaError("red" | "servidor") cuando una tajada agota sus
 * tres intentos; lo ya anexado queda en el disco para el próximo intento.
 */
export async function bajarPorTajadas(opts: {
  total: number;
  destino: DestinoTajadas;
  urlInicial: string;
  refrescarUrl: () => Promise<string>;
  pedir: PedirRango;
  alAvanzar: (bytesNuevos: number) => void;
  tajada?: number;
  dormir?: (ms: number) => Promise<void>;
}): Promise<void> {
  const { total, destino, pedir, alAvanzar } = opts;
  const taj = opts.tajada ?? TAJADA;
  const dormir = opts.dormir ?? dormirReal;
  let url = opts.urlInicial;
  let size = await destino.size();
  if (size > total) { await destino.truncar(0); size = 0; }
  while (size < total) {
    const hasta = Math.min(total - 1, size + taj - 1);
    let causa: BajadaFallo = "red";
    let hecho = false;
    let reiniciar = false;
    for (let i = 0; i < 3 && !hecho; i++) {
      try {
        const r = await pedir(url, size, hasta);
        if (r.status === 206) {
          if (r.rangoInicio != null && r.rangoInicio !== size) throw new BajadaError("servidor", "rango corrido: " + r.rangoInicio + " ≠ " + size);
          const buf = r.cuerpo;
          if (!buf || buf.byteLength === 0) throw new BajadaError("red", "tajada vacía");
          const n = Math.min(buf.byteLength, hasta - size + 1);
          await destino.anexar(n === buf.byteLength ? buf : buf.subarray(0, n));
          size += n;
          alAvanzar(n);
          hecho = true;
        } else if (r.status === 200) {
          // El servidor ignoró el Range: el trozo entero viene en este cuerpo.
          // Corre al disco por el flujo (memoria: un tramo del flujo), y el
          // archivo se rehace desde cero porque el cuerpo trae el principio.
          if (!r.cuerpoFlujo) throw new BajadaError("servidor", "200 sin cuerpo");
          await destino.truncar(0);
          let contado = 0;
          const lector = r.cuerpoFlujo.getReader();
          for (;;) {
            const { done, value } = await lector.read();
            if (done) break;
            if (value && value.byteLength) { await destino.anexar(value); contado += value.byteLength; }
          }
          if (contado !== total) throw new BajadaError("red", "el cuerpo trajo " + contado + " de " + total);
          size = contado;
          alAvanzar(contado);
          hecho = true;
        } else if (r.status === 401 || r.status === 403) {
          // El enlace firmado caducó a mitad de la bajada: se firma otro y la
          // misma tajada se vuelve a pedir. El disco no se toca.
          causa = "servidor";
          url = await opts.refrescarUrl();
        } else if (r.status === 416) {
          // El servidor dice que ese rango no existe: el archivo guardado no
          // cuadra con el trozo (corrupción o manifest nuevo). Se rehace el
          // trozo desde cero: se sale del intento para recalcular la tajada.
          await destino.truncar(0);
          size = 0;
          causa = "servidor";
          reiniciar = true;
          break;
        } else {
          causa = "servidor";
          throw new BajadaError("servidor", "estado " + r.status);
        }
      } catch (e) {
        if (e instanceof BajadaError) causa = e.causa; else causa = "red";
        if (i === 2) throw e instanceof BajadaError ? e : new BajadaError(causa, String(e));
      }
      if (!hecho && i < 2) await dormir(1200 * (i + 1));
    }
    if (reiniciar) continue;
    if (!hecho) throw new BajadaError(causa, "tajada agotada en el byte " + size);
  }
}
