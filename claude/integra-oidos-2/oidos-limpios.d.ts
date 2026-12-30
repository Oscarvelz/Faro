/** Los oídos limpios, segunda entrega. Generado en claude/integra-oidos-2; la fuente es entrada.ts. */
export type Lang = "es" | "en";
export type Respuesta = { kind: string; v?: string };
export type Lectura = { pregunta: string; familia: string };
export type Lectura2 = Lectura & { quien: "5" | "4"; corrige: boolean };
export function cargarChico(pesos: unknown): void;
export function cargarOido4(pesos: unknown): void;
export function listoChico(): boolean;
export function listoOido4(): boolean;
/** ¿Llegó el oído nuevo? Sin él, todo es como en la primera entrega. */
export function cinco(): boolean;
/** Antes del motor. Solo pagado, exportar, disponible y ahorro a futuro. null: que siga como siempre. */
export function antesDelMotor(q: string, lang: Lang, hoy: string, libro: unknown): Lectura | null;
/** Lo que se entiende, sin mirar qué contestó el motor. */
export function oyen(q: string, lang: Lang, hoy: string, libro: unknown): (Lectura & { quien: "5" | "4" }) | null;
/** Después del motor: si calló, o si contestó otra cosa (vigía). `vigia` = false lo apaga. */
export function despuesDelMotor(q: string, lang: Lang, hoy: string, libro: unknown, r: Respuesta | null, vigia?: boolean): Lectura2 | null;
export function cuandoCalla(q: string, lang: Lang, hoy: string, libro: unknown, r: Respuesta | null, vigia?: boolean): Lectura2 | null;
export function calla(r: Respuesta | null | undefined): boolean;
export function sirve(r: Respuesta | null | undefined): boolean;
export function vale(z: { pregunta: string; corrige: boolean }, y: Respuesta, lang: Lang): boolean;
export function dicho(pregunta: string, lang: Lang, v: string): string;
/** La cascada entera sobre el banco de la app. */
export function conOidos<R extends { kind: string; verdict?: string }>(q: string, lang: Lang, hoy: string, libro: unknown, banco: (frase: string) => R): R;
