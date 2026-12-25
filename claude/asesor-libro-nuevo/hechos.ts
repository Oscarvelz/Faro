/* Vuelca los hechos llanos de cada libro, para que el juez calcule la verdad por su cuenta. */
import { writeFileSync } from "node:fs";
import { LIBROS } from "./libros.ts";
writeFileSync(new URL("hechos.json", import.meta.url), JSON.stringify(LIBROS.map(({ id, lang, cur, H, otro, pasivo, oculto }) => ({ id, lang, cur, otro, oculto, pasivo, H: H.map((h) => [h.f, h.op, h.k, h.amt * 100, h.quien ?? ""]) }))));
