// foto.mjs ESTADOS SALIDA — lo que Central, su tarjeta y el widget dicen de cada libro y mes (se corre desde la raíz del árbol)
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { summarize } from "./src/lib/faro/engine.ts";
import { quedaFigure } from "./src/lib/faro/queda.ts";
import { todaySpend } from "./src/lib/faro/today.ts";
import { savingsStock } from "./src/lib/faro/savings.ts";
import { keptTotal } from "./src/lib/faro/funds.ts";
import { buildWidgetSnapshot } from "./src/lib/faro/widget.ts";
const [, , E, O] = process.argv, out = [];
for (const f of readdirSync(E).sort()) {
  const { id, today, state } = JSON.parse(readFileSync(`${E}/${f}`, "utf8")); const hoy = today.slice(0, 7);
  for (const key of Object.keys(state.months).sort()) {
    if (key > hoy || !state.months[key].lines.length) continue;
    const s = summarize(state, key, "es"), q = quedaFigure(state, key, "es", today), t = key === hoy ? todaySpend(state, today) : null, st = savingsStock(state, key);
    const w = key === hoy ? buildWidgetSnapshot({ ...state, settings: { ...state.settings, mode: "completo" } }, "es", { today, hide: false, lock: false }) : null;
    out.push({ id, key, today, actual: key === hoy, tengo: s.income, gastare: s.expense, queda: q.queda, base: q.base, reserva: q.reserve, tarjetas: q.dues.filter((d) => d.kind === "card").reduce((a, d) => a + d.amt, 0), ndues: q.dues.length, duesRest: q.duesRest,
      hoy: t?.perDayMinor ?? null, usado: s.spentPct, pagos: s.debt, pagosPct: s.debtPct, tono: s.tone, oportunidad: s.opportunity, guardado: keptTotal(st), meta: s.savingsGoal, apartadoMes: s.savingsFlow,
      w: w && { left: w.left, have: w.have, spend: w.spend, spent: w.spent, hoy: w.todaySpend, usado: w.usedPct, pay: w.pay, flujo: w.flow.map((x) => [x.key, x.inn, x.out]) } });
  }
}
writeFileSync(O, JSON.stringify(out)); console.log(out.length);
