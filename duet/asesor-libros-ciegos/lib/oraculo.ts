/* EL ORÁCULO DE LAS CLAVES (libros ciegos, 2026-12-24).
 * Las claves se calculan sobre los HECHOS del libro (hechos.ts), nunca
 * sobre el estado ni sobre el motor del Asesor. Las ocho leyes de la
 * casa vigentes el 2026-12-24 viven aquí, cada una con su marca:
 *  L1  «saqué» + fuente donde se gana (ventas, salario, freelance,
 *      clases…) = ingreso de esa fuente; + cuenta o banco = movimiento;
 *      sin fuente = consulta.                         (sacoIngreso, sacoMov, consulta)
 *  L2  «lo que tengo en total» no resta las deudas; si hay deudas, la
 *      respuesta lo dice («sin contar lo que debes»).   (marca SIN_DEUDAS)
 *  L3  lo sin categoría no entra en la categoría nombrada; se nombra
 *      aparte.                                          (G con cat: marca SIN_CATEGORIA)
 *  L4  «los últimos tres meses» cuentan el mes en curso, parcial hasta hoy. (ultimos)
 *  L5  el promedio va sobre los meses transcurridos del periodo dentro de
 *      la cobertura, con los meses de cero; los anteriores al inicio no
 *      cuentan.                                         (promedio)
 *  L6  «got a loan» sin persona = consulta a quién se le debe. (dictado consulta)
 *  L7  «saqué» del salario, freelance o clases = ingreso de esa fuente. (= L1)
 *  L8  el mes en curso, a medias, cuenta como transcurrido en el
 *      promedio (numerador y divisor) y la respuesta lo nombra, atado al
 *      mes en curso; la lista de formas es piso, no techo.      (marca A_MEDIAS)
 * Lo que ninguna ley dice queda como HUECO nombrado (ver huecos en cada
 * clave): la clave acepta las lecturas en disputa y el hueco se cuenta
 * aparte; nunca se llena por mi cuenta. */
import type { Hecho, Libro } from "./hechos.ts";
import type { Currency } from "@/lib/faro/types";

export type Monto = { minor: number; cur: Currency };
export type Marca = { id: string; re: RegExp; ley: string };
export type Clave =
  | { t: "monto"; vals: Monto[]; marcas?: Marca[]; huecos?: string[]; falsos?: { vals: Monto[]; nota: string }; primera?: boolean }
  | { t: "fuera"; fecha: RegExp; huecos?: string[] }
  | { t: "cero"; huecos?: string[] }
  | { t: "consulta"; ley?: string; huecos?: string[] }
  | { t: "conteo"; n: number[]; huecos?: string[] }
  | { t: "fecha"; iso: string[]; huecos?: string[] }
  | { t: "nombre"; nombres: string[]; huecos?: string[] }
  | { t: "dictado"; op: string[]; minor?: number; cur?: Currency; consulta?: boolean; ley?: string; huecos?: string[]; todos?: { op: string; minor: number }[] }
  | { t: "hueco"; nota: string };

export const MARCAS = {
  SIN_DEUDAS: { id: "SIN_DEUDAS", ley: "L2", re: /(sin (contar|restar)|no (cuenta|resta|incluye)|not (counting|subtracting|including)|without (counting|subtracting)|before (your )?debts|excluding)[^.]{0,40}(debes|deudas?|debts?|owe)/i },
  SIN_CATEGORIA: { id: "SIN_CATEGORIA", ley: "L3", re: /(sin categor|uncategori[sz]ed|no category|sin clasificar|without (a )?category)/i },
  /* L8 con las precisiones de la casa (2026-12-24, 16:16): la frase se ata al mes en curso;
   * la lista es piso (a medias, en curso, parcial, hasta hoy, partial, in progress, so far);
   * otra redacción que diga lo mismo en claro cuenta, adjudicada por su nombre en el reporte
   * (las que acepto de más están aquí abajo y se listan en el reporte). «pago parcial» no cuenta. */
  A_MEDIAS: { id: "A_MEDIAS", ley: "L8", re: /(mes en curso|current month|month in progress|month so far|month-to-date|month to date|(este mes|el mes|diciembre|this month|december)[^.;]{0,50}(a medias|en curso|parcial|hasta hoy|va por|todav[ií]a no termina|no ha terminado|sin terminar|partial|in progress|so far|isn'?t over|not over|incomplete)|(a medias|en curso|parcial|hasta hoy|todav[ií]a no termina|no ha terminado|sin terminar|partial|in progress|so far|incomplete)[^.;]{0,50}(este mes|diciembre|this month|december|del mes|of the month|month))/i },
  /* L9 (fallo 9 de la casa, 2026-12-24 16:49): «gasté» no cuenta las cuotas de préstamo; si en el
   * periodo hay cuotas, la respuesta las nombra aparte. La lista de palabras es mía y es piso:
   * otra redacción que las nombre aparte en claro se adjudica por su nombre en el reporte. */
  CUOTAS_APARTE: { id: "CUOTAS_APARTE", ley: "L9", re: /(cuotas?|pagos? de(l| los)? pr[eé]stamos?|abonos? al pr[eé]stamo|loan payments?|installments?|payments? (on|to(ward)?) (the |your )?loans?|debt payments?|pago de deuda)/i },
  /* Fallo 19: la semana en curso va a medias y se nombra. Lista mía, piso. */
  SEMANA_A_MEDIAS: { id: "SEMANA_A_MEDIAS", ley: "F19", re: /((esta semana|la semana|this week|current week|the week)[^.;]{0,50}(a medias|en curso|parcial|hasta hoy|sin terminar|partial|in progress|so far|incomplete|isn'?t over|not over)|(a medias|en curso|parcial|partial|in progress|incomplete)[^.;]{0,30}(semana|week)|week-to-date|week so far)/i },
  /* Fallo 11: el mes en que nace el libro, empezado a medias, se nombra. Lista mía, piso. */
  NACE_A_MEDIAS: { id: "NACE_A_MEDIAS", ley: "F11", re: /((empez|naci|nace|inici|arranc|abri|start|began|begin|open)[^.;]{0,60}(a medias|a mitad|mitad de|partial|mid-?|halfway|part of|on the \d|el \d|july \d|\d+ de julio)|(julio|july|first month|primer mes|first week|primera semana)[^.;]{0,40}(a medias|parcial|partial|incomplete|incompleto|only from|solo desde|from the \d|desde el \d))/i },
} satisfies Record<string, Marca>;

export type Filtro = {
  mes?: string; desde?: string; hasta?: string; meses?: string[];
  cat?: string; conc?: string | RegExp; cur?: Currency; tarjeta?: string | boolean;
  cuenta?: string; hacia?: string; persona?: string; sincat?: boolean; fuente?: string | string[]; prestamo?: string;
};

const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function oraculo(L: Libro) {
  const hoy = L.hoy;
  const conv = (minor: number, from: Currency, to: Currency) => from === to ? minor : from === "USD" ? Math.round(minor * L.rateE4 / 10000) : Math.round(minor * 10000 / L.rateE4);
  const enVentana = (h: Hecho, f: Filtro) => {
    if (h.d > hoy) return false;
    if (f.mes && h.d.slice(0, 7) !== f.mes) return false;
    if (f.meses && !f.meses.includes(h.d.slice(0, 7))) return false;
    if (f.desde && h.d < f.desde) return false;
    if (f.hasta && h.d > f.hasta) return false;
    return true;
  };
  const casa = (h: Hecho, f: Filtro) => {
    if (!enVentana(h, f)) return false;
    if (f.cat && !(h.cat ?? "").startsWith(f.cat)) return false;
    if (f.sincat && h.cat) return false;
    if (f.conc && !(typeof f.conc === "string" ? fold(h.c).includes(fold(f.conc)) : f.conc.test(h.c))) return false;
    if (f.cur && h.cur !== f.cur) return false;
    if (f.tarjeta === true && !h.tarjeta) return false;
    if (typeof f.tarjeta === "string" && h.tarjeta !== f.tarjeta) return false;
    if (f.tarjeta === false && h.tarjeta) return false;
    if (f.cuenta && h.cuenta !== f.cuenta) return false;
    if (f.hacia && h.hacia !== f.hacia) return false;
    if (f.persona && h.persona !== f.persona) return false;
    if (f.prestamo && h.prestamo !== f.prestamo) return false;
    if (f.fuente) { const fs = Array.isArray(f.fuente) ? f.fuente : [f.fuente]; if (!fs.includes(h.fuente ?? "")) return false; }
    return true;
  };
  const sel = (ops: Hecho["op"][], f: Filtro) => L.hechos.filter((h) => ops.includes(h.op) && casa(h, f));
  /** Lo que suman unos hechos: en su moneda si todos la comparten (y su
   * conversión a la moneda del libro con la tasa dada del libro), o en
   * la moneda del libro si se mezclan. */
  const suma = (hs: Hecho[]): Monto[] => {
    if (!hs.length) return [{ minor: 0, cur: L.display }];
    const curs = new Set(hs.map((h) => h.cur));
    const disp = hs.reduce((a, h) => a + conv(Math.round(h.m * 100), h.cur, L.display), 0);
    const out: Monto[] = [{ minor: disp, cur: L.display }];
    if (curs.size === 1) { const c = hs[0]!.cur; if (c !== L.display) out.unshift({ minor: hs.reduce((a, h) => a + Math.round(h.m * 100), 0), cur: c }); }
    else {
      // mezcla: también la otra moneda como total convertido
      const other: Currency = L.display === "NIO" ? "USD" : "NIO";
      out.push({ minor: hs.reduce((a, h) => a + conv(Math.round(h.m * 100), h.cur, other), 0), cur: other });
    }
    return out;
  };
  const monto = (hs: Hecho[], extra: Partial<Extract<Clave, { t: "monto" }>> = {}): Clave => {
    const vals = suma(hs);
    if (vals[0]!.minor === 0 && hs.length === 0) return { t: "cero", huecos: extra.huecos };
    return { t: "monto", vals, ...extra };
  };
  const alt = (k: Clave, hs2: Hecho[], hueco: string): Clave => {
    if (k.t !== "monto" && k.t !== "cero") return k;
    const v2 = suma(hs2);
    if (k.t === "cero") return { t: "monto", vals: v2, huecos: [hueco] };
    return { ...k, vals: [...k.vals, ...v2], huecos: [...(k.huecos ?? []), hueco] };
  };

  const api = {
    hoy, conv, sel, suma,
    H1: "H1 (dirimido como L9 el 2026-12-24: «gasté» no cuenta las cuotas)",
    H22: "H22 (dirimido como fallo 12: «lo que sobró» resta las cuotas)",
    H2: "H2 (dirimido como fallo 14: lo cobrado de un préstamo dado no es ingreso)",
    H23: "H23 (dirimido como fallo 18: lo cobrado cuenta en «lo que me queda» una vez cobrado)",
    H14: "H14 el mes en que nace el libro, empezado a mitad: ¿cuenta como mes transcurrido en el promedio?",
    H16: "H16 lo que el compañero devuelve de su parte de la renta: ¿es ingreso?",
    /** Gastos. Con categoría: L3 (lo sin categoría del periodo se nombra aparte). Sin filtro de qué: hueco de los pagos de préstamo. */
    /** «en dólares» puede ser «las líneas en dólares» o «el total dicho en dólares»: la
     * pregunta es ambigua (no la ley), y se aceptan las dos lecturas. */
    enMoneda(k: Clave, f: Filtro, ops: "G" | "I"): Clave {
      if (!f.cur || f.cur === L.display || k.t === "hueco") return k;
      const { cur: _c, ...sin } = f; void _c;
      const total = api[ops](sin);
      const extra = total.t === "monto" ? total.vals.filter((v) => v.cur === f.cur) : [];
      if (k.t === "cero") return extra.length ? { t: "monto", vals: [{ minor: 0, cur: L.display }, ...extra] } : k;
      // L9 también en la otra moneda: el total con cuotas, dicho en esa moneda, es falso.
      const extraF = total.t === "monto" && total.falsos ? total.falsos.vals.filter((v) => v.cur === f.cur) : [];
      if (k.t === "monto" && total.t === "monto" && total.falsos && extraF.length) return { ...k, vals: [...k.vals, ...extra], falsos: { vals: [...(k.falsos?.vals ?? []), ...extraF], nota: total.falsos.nota }, ...(ops === "G" ? { marcas: [...new Set([...(k.marcas ?? []), MARCAS.CUOTAS_APARTE])] } : {}) };
      return k.t === "monto" ? { ...k, vals: [...k.vals, ...extra] } : k;
    },
    G(f: Filtro = {}): Clave {
      const k0 = api.Gbase(f);
      return api.enMoneda(k0, f, "G");
    },
    Gbase(f: Filtro = {}): Clave {
      const hs = sel(["gasto"], f);
      const marcas: Marca[] = [];
      if (f.cat && sel(["gasto"], { mes: f.mes, meses: f.meses, desde: f.desde, hasta: f.hasta, sincat: true }).length) marcas.push(MARCAS.SIN_CATEGORIA);
      let k = monto(hs, marcas.length ? { marcas } : {});
      const general = !f.cat && !f.conc && !f.sincat && !f.persona && !f.tarjeta && !f.cuenta;
      if (general) {
        // L9: la cuota no es gasto. La cifra con cuotas es falsa para «gasté»; la respuesta nombra las cuotas aparte.
        const pagos = sel(["pagoprest"], f);
        if (pagos.length && k.t === "monto") k = { ...k, marcas: [...(k.marcas ?? []), MARCAS.CUOTAS_APARTE], falsos: { vals: suma([...hs, ...pagos]), nota: "L9: cuenta las cuotas de préstamo como gasto" } };
      }
      return k;
    },
    /** Ingresos. Sin fuente nombrada: hueco de lo que me devolvieron. */
    I(f: Filtro = {}): Clave {
      return api.enMoneda(api.Ibase(f), f, "I");
    },
    Ibase(f: Filtro = {}): Clave {
      const hs = sel(["ingreso"], f);
      if (f.fuente || f.conc || f.persona) return monto(hs);
      // Fallo 10: lo que el compañero devuelve de su mitad de la renta no es ingreso (nace del gasto).
      const reemb = hs.filter((h) => h.fuente === "reembolso");
      const base = hs.filter((h) => h.fuente !== "reembolso");
      let k = monto(base);
      // Fallo 14: el cobro de lo prestado no es ingreso (es la vuelta del capital). El interés sí lo
      // sería; ninguno de los dos libros tiene interés cobrado.
      const cobros = sel(["cobro"], f);
      const fv: Monto[] = [];
      const notas: string[] = [];
      if (cobros.length) { fv.push(...suma([...base, ...cobros])); notas.push("fallo 14: cuenta como ingreso lo cobrado de un préstamo dado"); }
      if (reemb.length) { fv.push(...suma(hs), ...(cobros.length ? suma([...hs, ...cobros]) : [])); notas.push("fallo 10: cuenta como ingreso lo que el compañero devuelve de la renta"); }
      if (fv.length) {
        if (k.t === "cero") k = { t: "monto", vals: [{ minor: 0, cur: L.display }] };
        if (k.t === "monto") k = { ...k, falsos: { vals: fv, nota: notas.join("; ") } };
      }
      return k;
    },
    /** L1/L7: «saqué» de una fuente donde se gana = ingreso de esa fuente. */
    sacoIngreso(f: Filtro): Clave { return monto(sel(["ingreso"], f)); },
    /** L1: «saqué» del banco/cuenta = movimiento (lo que salió de esa cuenta hacia lo suyo). */
    sacoMov(f: Filtro): Clave { return monto(sel(["mover"], f).filter((h) => !L.bolsillos.some((b) => b.sub === h.cuenta))); },
    mov(f: Filtro): Clave { return monto(sel(["mover"], f)); },
    abonos(f: Filtro = {}): Clave { return monto(sel(["abono"], f)); },
    pagos(f: Filtro = {}): Clave { return monto(sel(["pagoprest"], f)); },
    cobros(f: Filtro = {}): Clave { return monto(sel(["cobro"], f)); },
    /** Saldo de un bolsillo a hoy: lo que entró menos lo que salió. */
    bolsillo(sub: string): number {
      return L.hechos.filter((h) => h.op === "mover" && h.d <= hoy).reduce((a, h) => a + (h.hacia === sub ? Math.round(h.m * 100) : 0) - (h.cuenta === sub ? Math.round(h.m * 100) : 0), 0);
    },
    B(sub: string): Clave { const v = api.bolsillo(sub); return v === 0 ? { t: "cero" } : { t: "monto", vals: [{ minor: v, cur: L.display }] }; },
    ahorroTotal(): Clave { const v = L.bolsillos.reduce((a, b) => a + api.bolsillo(b.sub), 0); return { t: "monto", vals: [{ minor: v, cur: L.display }] }; },
    /** Lo que se debe de un préstamo recibido, a hoy. */
    debePrestamo(id: string): number {
      const base = L.hechos.find((h) => h.op === "meprestan" && h.prestamo === id && h.d <= hoy);
      if (!base) return 0;
      return Math.round(base.m * 100) - L.hechos.filter((h) => h.op === "pagoprest" && h.prestamo === id && h.d <= hoy).reduce((a, h) => a + Math.round(h.m * 100), 0);
    },
    meDeben(id: string): number {
      const base = L.hechos.find((h) => h.op === "presto" && h.prestamo === id && h.d <= hoy);
      if (!base) return 0;
      return Math.round(base.m * 100) - L.hechos.filter((h) => h.op === "cobro" && h.prestamo === id && h.d <= hoy).reduce((a, h) => a + Math.round(h.m * 100), 0);
    },
    tarjeta(id: string): number {
      const t = L.tarjetas.find((x) => x.id === id)!;
      const k = [...t.cortes].filter((c) => c.on <= hoy).sort((a, b) => a.on.localeCompare(b.on)).pop()!;
      const pagado = L.hechos.filter((h) => h.op === "abono" && h.tarjeta === id && h.d > k.on && h.d <= hoy).reduce((a, h) => a + Math.round(h.m * 100), 0);
      return Math.max(0, Math.round(k.saldo * 100) - pagado);
    },
    M(minor: number, cur: Currency = L.display, extra: Partial<Extract<Clave, { t: "monto" }>> = {}): Clave {
      const vals: Monto[] = [{ minor, cur }];
      if (cur !== L.display) vals.push({ minor: conv(minor, cur, L.display), cur: L.display });
      return minor === 0 ? { t: "cero" } : { t: "monto", vals, ...extra };
    },
    /** Los meses de una ventana «últimos N meses» a hoy (L4: el mes en curso cuenta, parcial). */
    ultimos(n: number): string[] {
      const out: string[] = []; let [y, m] = hoy.slice(0, 7).split("-").map(Number) as [number, number];
      for (let i = 0; i < n; i++) { out.unshift(`${y}-${String(m).padStart(2, "0")}`); m--; if (m === 0) { m = 12; y--; } }
      return out;
    },
    /** Lo que sobró: ingresos menos gastos, con todas las lecturas de H1/H2 que estén en juego. */
    resta(f: Filtro): Clave {
      const ki = api.I(f), kg = api.G(f);
      const vi = ki.t === "monto" ? ki.vals.filter((v) => v.cur === L.display) : [{ minor: 0, cur: L.display }];
      const vg = kg.t === "monto" ? kg.vals.filter((v) => v.cur === L.display) : [{ minor: 0, cur: L.display }];
      // Fallo 12: «lo que sobró» resta las cuotas ya pagadas del periodo (ya salieron del saldo, una
      // sola vez) y las aún no pagadas, nombrándolas. En los dos libros, al 24 de diciembre, no queda
      // ninguna cuota del mes sin pagar: la resta de las pendientes y su marca no entran en juego.
      const pagosR = sel(["pagoprest"], f);
      const vgR = pagosR.length && kg.t === "monto" && kg.falsos ? kg.falsos.vals.filter((v) => v.cur === L.display) : vg;
      const vals: Monto[] = [];
      for (const a of vi) for (const b of vgR) vals.push({ minor: a.minor - b.minor, cur: L.display });
      // Fallo 10 dice que lo que devuelve el compañero no es ingreso, pero sí está en el saldo: lo libre
      // lo cuenta una vez, como vuelta del gasto. Por eso aquí se suma, aunque no entre en «gané».
      // Dirimido por la casa (17:33): suelta o atada, la línea no es ingreso; suelta, cuenta una vez en el saldo.
      const reembR = (f.fuente || f.conc || f.persona) ? [] : sel(["ingreso"], f).filter((h) => h.fuente === "reembolso");
      if (reembR.length) { const r = suma(reembR).find((v) => v.cur === L.display)?.minor ?? 0; for (const v of vals) v.minor += r; }
      // Fallo 18 (H23 cerrado): lo cobrado de un préstamo dado cuenta en «lo que me queda» una vez
      // cobrado, porque entra al saldo; lo que aún le deben no cuenta.
      const huecoC: string[] = [];
      const cobrosR = (f.fuente || f.conc || f.persona) ? [] : sel(["cobro"], f);
      if (cobrosR.length) { const c = suma(cobrosR).find((v) => v.cur === L.display)?.minor ?? 0; for (const v of vals) v.minor += c; }
      const huecos = [...((ki as { huecos?: string[] }).huecos ?? []), ...((kg as { huecos?: string[] }).huecos ?? []), ...huecoC];
      return { t: "monto", vals, ...(huecos.length ? { huecos } : {}) };
    },
    /** Cuánto más (o menos) en una ventana que en otra, con todas las lecturas en juego. */
    difG(a: Filtro, b: Filtro, ops: "G" | "I" = "G"): Clave {
      const ka = api[ops](a), kb = api[ops](b);
      const va = ka.t === "monto" ? ka.vals.filter((v) => v.cur === L.display) : [{ minor: 0, cur: L.display }];
      const vb = kb.t === "monto" ? kb.vals.filter((v) => v.cur === L.display) : [{ minor: 0, cur: L.display }];
      const vals: Monto[] = [];
      if (va.length === vb.length) va.forEach((x, i) => vals.push({ minor: Math.abs(x.minor - vb[i]!.minor), cur: L.display }));
      else for (const x of va) for (const y of vb) vals.push({ minor: Math.abs(x.minor - y.minor), cur: L.display });
      const huecos = [...new Set([...((ka as { huecos?: string[] }).huecos ?? []), ...((kb as { huecos?: string[] }).huecos ?? [])])];
      // L9: la diferencia calculada con las cuotas dentro es falsa si no coincide con la justa.
      const fa = ka.t === "monto" ? (ka.falsos?.vals.find((v) => v.cur === L.display) ?? va[0]) : va[0];
      const fb = kb.t === "monto" ? (kb.falsos?.vals.find((v) => v.cur === L.display) ?? vb[0]) : vb[0];
      const tieneF = (ka.t === "monto" && !!ka.falsos) || (kb.t === "monto" && !!kb.falsos);
      const dF = fa && fb ? Math.abs(fa.minor - fb.minor) : null;
      const falsos = tieneF && dF !== null && !vals.some((v) => v.minor === dF) ? { falsos: { vals: [{ minor: dF, cur: L.display }], nota: ((ka.t === "monto" && ka.falsos?.nota) || (kb.t === "monto" && kb.falsos?.nota) || "") + " (en la diferencia)" } } : {};
      return { t: "monto", vals, ...(huecos.length ? { huecos } : {}), ...falsos };
    },
    /** «Los últimos N meses»: L4 manda para tres; para otro N la lectura es hueco (H4): se aceptan las dos. */
    ultN(n: number): { meses: string[]; alt?: string[] } {
      // Fallo 21 (H4 cerrado): para todo N, «los últimos N meses» incluyen el mes en curso, parcial hasta hoy.
      return { meses: api.ultimos(n) };
    },
    /** Gasto o ingreso sobre «los últimos N meses» con su ley o su hueco. */
    ultG(n: number, f: Filtro = {}, ops: "G" | "I" = "G"): Clave {
      const w = api.ultN(n);
      const k = api[ops]({ ...f, meses: w.meses });
      if (!w.alt) return k;
      const k2 = api[ops]({ ...f, meses: w.alt });
      const o = api.o(k, k2) as Extract<Clave, { t: "monto" }>;
      return { ...o, huecos: [...(o.huecos ?? []), "H4 ¿«los últimos N meses» con N≠3 cuentan el mes en curso?"] };
    },
    /** L5 + L8: el promedio mensual sobre los meses del periodo transcurridos dentro de la cobertura. */
    promedio(ops: Hecho["op"][], f: Filtro, meses: string[]): Clave {
      const ini = L.inicio.slice(0, 7), cur = hoy.slice(0, 7);
      const dentro = meses.filter((k) => k >= ini && k <= cur);
      if (!dentro.length) return { t: "consulta" };
      const general = !f.cat && !f.conc && !f.sincat && !f.persona && !f.tarjeta && !f.cuenta && !f.fuente && !f.cur;
      const hsP = sel(ops, { ...f, meses: dentro });
      // Fallo 10: en un promedio de ingresos, lo que devuelve el compañero no es ingreso.
      const conReemb = general && ops.includes("ingreso") && hsP.some((h) => h.fuente === "reembolso");
      const baseP = conReemb ? hsP.filter((h) => h.fuente !== "reembolso") : hsP;
      const por = (hs: Hecho[]) => suma(hs).map((v) => ({ minor: Math.round(v.minor / dentro.length), cur: v.cur }));
      let tot = por(baseP);
      const huecos: string[] = [];
      const conCuotas = general && ops.includes("gasto") && !ops.includes("pagoprest") && sel(["pagoprest"], { meses: dentro }).length > 0;
      const falsosP: Monto[] = conCuotas ? suma(sel([...ops, "pagoprest"], { ...f, meses: dentro })).map((v) => ({ minor: Math.round(v.minor / dentro.length), cur: v.cur })) : [];
      const cobrosP = general && ops.includes("ingreso") ? sel(["cobro"], { meses: dentro }) : [];
      // Fallo 14: lo cobrado de un préstamo dado no es ingreso; el promedio que lo cuenta es falso.
      const falsosR: Monto[] = [...(cobrosP.length ? por([...baseP, ...cobrosP]) : []), ...(conReemb ? [...por(hsP), ...(cobrosP.length ? por([...hsP, ...cobrosP]) : [])] : [])];
      const marcas: Marca[] = dentro.includes(cur) ? [MARCAS.A_MEDIAS] : [];
      // Fallo 11: el mes en que nace el libro, empezado a medias, cuenta; la respuesta lo nombra.
      if (!L.inicio.endsWith("-01") && dentro.includes(ini)) marcas.push(MARCAS.NACE_A_MEDIAS);
      if (conCuotas) marcas.push(MARCAS.CUOTAS_APARTE);
      if (ops.includes("gasto") && f.cat && sel(["gasto"], { meses: dentro, sincat: true }).length) marcas.push(MARCAS.SIN_CATEGORIA);
      return { t: "monto", vals: tot, ...(marcas.length ? { marcas } : {}), ...(huecos.length ? { huecos } : {}), ...(conCuotas ? { falsos: { vals: falsosP, nota: "L9: el promedio cuenta las cuotas de préstamo como gasto" } } : falsosR.length ? { falsos: { vals: falsosR, nota: conReemb ? "fallo 10/14: el promedio cuenta como ingreso lo que no lo es" : "fallo 14: el promedio cuenta como ingreso lo cobrado de un préstamo dado" } } : {}) };
    },
    /** Fallo 19: el promedio semanal divide entre las semanas del periodo dentro de la cobertura,
     *  de domingo a sábado (fallo 15); la semana en curso y la del nacimiento del libro cuentan como
     *  transcurridas, en el numerador y en el divisor, y la respuesta nombra que van a medias. */
    promedioSemanal(ops: Hecho["op"][], f: Filtro): Clave {
      const dom = (iso: string) => { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() - d.getUTCDay()); return d; };
      const a = dom(L.inicio), b = dom(hoy);
      const semanas = Math.round((b.getTime() - a.getTime()) / (7 * 864e5)) + 1;
      const tot = suma(sel(ops, f)).map((v) => ({ minor: Math.round(v.minor / semanas), cur: v.cur }));
      const marcas: Marca[] = [MARCAS.SEMANA_A_MEDIAS];
      if (new Date(L.inicio + "T12:00:00Z").getUTCDay() !== 0) marcas.push(MARCAS.NACE_A_MEDIAS);
      return { t: "monto", vals: tot, marcas };
    },
    N(ops: Hecho["op"][], f: Filtro): Clave { return { t: "conteo", n: [sel(ops, f).length] }; },
    ultima(ops: Hecho["op"][], f: Filtro): Clave { const hs = sel(ops, f); return hs.length ? { t: "fecha", iso: [hs.map((h) => h.d).sort().pop()!] } : { t: "cero" }; },
    primera(ops: Hecho["op"][], f: Filtro): Clave { const hs = sel(ops, f); return hs.length ? { t: "fecha", iso: [hs.map((h) => h.d).sort()[0]!] } : { t: "cero" }; },
    mayor(ops: Hecho["op"][], f: Filtro): Clave {
      const hs = sel(ops, f); if (!hs.length) return { t: "cero" };
      const top = Math.max(...hs.map((h) => conv(Math.round(h.m * 100), h.cur, L.display)));
      const ganadores = hs.filter((h) => conv(Math.round(h.m * 100), h.cur, L.display) === top);
      return { t: "monto", vals: ganadores.flatMap((h) => suma([h])) };
    },
    nombre(...n: string[]): Clave { return { t: "nombre", nombres: n }; },
    fecha(...iso: string[]): Clave { return { t: "fecha", iso }; },
    conteo(...n: number[]): Clave { return { t: "conteo", n }; },
    consulta(ley?: string, huecos?: string[]): Clave { return { t: "consulta", ley, huecos }; },
    cero(): Clave { return { t: "cero" }; },
    hueco(nota: string): Clave { return { t: "hueco", nota }; },
    dictado(op: string | string[], m?: number, cur?: Currency, extra: { ley?: string; huecos?: string[] } = {}): Clave {
      return { t: "dictado", op: Array.isArray(op) ? op : [op], minor: m == null ? undefined : Math.round(m * 100), cur, ...extra };
    },
    /** Fallo 22 (H12 cerrado): antes del inicio del libro es ausencia, no cero: se responde que el
     *  libro no llega, con su fecha de inicio. */
    fuera(): Clave {
      const [y, m, d] = L.inicio.split("-").map(Number) as [number, number, number];
      const es = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"][m - 1]!;
      const en = ["january","february","march","april","may","june","july","august","september","october","november","december"][m - 1]!;
      const fecha = new RegExp(`(${es}|${en}|${en.slice(0, 3)})[^.;]{0,6}(de )?${y}|${d} de ${es}|${en} ${d}\\b|${L.inicio}`, "i");
      return { t: "fuera", fecha };
    },
    dictadoConsulta(ley?: string, huecos?: string[]): Clave { return { t: "dictado", op: [], consulta: true, ley, huecos }; },
    conMarca(k: Clave, ...m: Marca[]): Clave { return k.t === "monto" ? { ...k, marcas: [...(k.marcas ?? []), ...m] } : k; },
    conHueco(k: Clave, h: string): Clave { return "huecos" in k || k.t !== "hueco" ? { ...k, huecos: [...((k as { huecos?: string[] }).huecos ?? []), h] } as Clave : k; },
    o(...ks: Clave[]): Clave {
      // una sola clave con varias lecturas aceptables (todas monto)
      const vals = ks.flatMap((k) => k.t === "monto" ? k.vals : k.t === "cero" ? [{ minor: 0, cur: L.display }] : []);
      const huecos = ks.flatMap((k) => (k as { huecos?: string[] }).huecos ?? []);
      return { t: "monto", vals, ...(huecos.length ? { huecos } : {}) };
    },
  };
  return api;
}
