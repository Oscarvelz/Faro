/* TODO LO PROPUESTO, JUNTO. Para una pregunta suelta nada cambia: `junto28` y `detras28` son los de ../cada-mes/junto.ts. En conversación, `Charla28` usa el `Hilo` de ./pieza.ts, que deja pasar a las piezas las preguntas enteras. */
import { Charla27 } from "../cada-mes/junto.ts"; import { HiloEntera } from "./pieza.ts"; type A = "es" | "en";
export { detras27 as detras28, junto27 as junto28 } from "../cada-mes/junto.ts";
export class Charla28 extends Charla27 { constructor(l: any, a: A, h: string, modo: any, uso: any = "completo") { super(l, a, h, modo, uso); (this as any).hilo = new HiloEntera(l, a, h); } }
