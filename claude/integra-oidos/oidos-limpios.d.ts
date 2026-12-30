/** Los dos oídos limpios. Generado en claude/integra-oidos; la fuente es entrada.ts. */
export type Lang = "es" | "en";
export type Respuesta = { kind: string; v?: string };
export type Lectura = { pregunta: string; familia: string };
export function cargarChico(pesos: unknown): void;
export function cargarOido4(pesos: unknown): void;
export function listoChico(): boolean;
export function listoOido4(): boolean;
/** Antes del motor. Solo pagado, exportar, disponible y ahorro a futuro. null: que siga como siempre. */
export function antesDelMotor(q: string, lang: Lang, hoy: string, libro: unknown): Lectura | null;
/** Cuando todo calla. `vigia` va apagado: no pasó su puerta. */
export function cuandoCalla(q: string, lang: Lang, hoy: string, libro: unknown, r: Respuesta | null, vigia?: boolean): Lectura | null;
export function calla(r: Respuesta | null | undefined): boolean;
export function sirve(r: Respuesta | null | undefined): boolean;
export function dicho(pregunta: string, lang: Lang, v: string): string;
/** La cascada entera sobre el banco de la app. */
export function conOidos<R extends { kind: string; verdict?: string }>(q: string, lang: Lang, hoy: string, libro: unknown, banco: (frase: string) => R): R;
