#!/usr/bin/env python3
"""verdad.py — la verdad de un libro sintético, calculada del JSON plantado y NUNCA de la salida del motor.
Escrito por Claude el 2026-12-24. Lo usa generar.py para poner la cifra esperada en cada pregunta.

Reglas de cálculo (visibles; donde la ley de Oscar no se conoce, se aceptan las lecturas razonables y se declaran):
- Conversión a la moneda de vista con la tasa del libro, tal como está (nunca invertida ni encadenada):
  USD→NIO = monto × tasa; NIO→USD = monto ÷ tasa; redondeo al centavo por línea. Se acepta también el total
  convertido de una vez (difiere a lo más por centavos).
- Un mes = las líneas con fecha de ese mes; el mes en curso solo trae lo que ya pasó (día ≤ hoy).
- Gasto = líneas expense-*. Lo apartado a un fondo (fund) es salida del mes; para «cuánto gasté» se aceptan
  las dos lecturas: con y sin lo apartado (hueco: la ley no dice si apartar es gastar).
- Ahorros = suma de lo apartado a fondos en todos los meses + el saldo de la cuenta de ahorro.
- Deuda = saldo de cada tarjeta + monto de cada préstamo (no hay abonos plantados).
- Resta del mes = ingresos − salidas del mes. «Queda» acepta la resta y la resta menos los mínimos de tarjeta
  que vencen después de hoy (la reserva exacta del app es suya; declarado).
"""
import json, math

def rnd(x):  # mitad lejos del cero, al centavo
    return math.floor(abs(x) * 100 + 0.5) / 100 * (1 if x >= 0 else -1)

class Libro:
    def __init__(self, ruta):
        self.B = json.load(open(ruta, encoding="utf-8"))
        B = self.B
        self.disp = B["display"]; self.rate = B["rateE4"] / 10000
        self.today = B["today"]; self.key = B["key"]; self.months = B["months"]
        self.lines = []
        for d in B["lines"]:
            for mk in self.months:
                a = d["amt"].get(mk) if isinstance(d["amt"], dict) else d["amt"]
                if a is None: continue
                day = d["day"].get(mk) if isinstance(d["day"], dict) else d["day"]
                if mk == self.key and day > int(self.today[8:]): continue
                self.lines.append(dict(d, mk=mk, amount=a, dayn=day, date=f"{mk}-{day:02d}"))

    # ---- moneda
    def conv(self, a, cur, to=None):
        to = to or self.disp
        if cur == to: return rnd(a)
        return rnd(a * self.rate) if (cur, to) == ("USD", "NIO") else rnd(a / self.rate)
    def sum_alts(self, ls, to=None):
        """Las dos lecturas del total: por línea redondeada y de una vez."""
        to = to or self.disp
        per = rnd(sum(self.conv(l["amount"], l["cur"], to) for l in ls))
        whole = rnd(sum((l["amount"] if l["cur"] == to else (l["amount"] * self.rate if to == "NIO" else l["amount"] / self.rate)) for l in ls))
        return sorted({per, whole})

    # ---- consultas sobre líneas
    def mes(self, rel=0):
        y, m = int(self.key[:4]), int(self.key[5:]) + rel
        while m < 1: y -= 1; m += 12
        while m > 12: y += 1; m -= 12
        return f"{y}-{m:02d}"
    def L(self, mk=None, kinds=None, cat=None, sub=None, ids=None, fund=None):
        out = []
        for l in self.lines:
            if mk and l["mk"] not in (mk if isinstance(mk, (list, tuple, set)) else [mk]): continue
            if kinds and not any(l["kind"].startswith(k) for k in kinds): continue
            if cat and l.get("cat") not in (cat if isinstance(cat, (list, tuple, set)) else [cat]): continue
            if sub and l.get("sub") not in (sub if isinstance(sub, (list, tuple, set)) else [sub]): continue
            if ids and l["id"] not in ids: continue
            if fund is True and not l.get("fund"): continue
            if fund is False and l.get("fund"): continue
            out.append(l)
        return out
    def total(self, **kw):
        ls = self.L(**kw)
        return self.sum_alts(ls) if ls else [0.0]
    def gasto(self, mk, **kw):
        con = self.total(mk=mk, kinds=["expense"], **kw)
        sin = self.total(mk=mk, kinds=["expense"], fund=False, **kw)
        return sorted(set(con) | set(sin))
    def ingreso(self, mk, **kw): return self.total(mk=mk, kinds=["income"], **kw)
    def resta(self, mk):
        i = self.L(mk=mk, kinds=["income"]); e = self.L(mk=mk, kinds=["expense"])
        return rnd(sum(self.conv(l["amount"], l["cur"]) for l in i) - sum(self.conv(l["amount"], l["cur"]) for l in e))
    def reserva_tarjetas(self):
        d = int(self.today[8:])
        return rnd(sum(self.conv(c["min"], c["cur"]) for c in self.B.get("cards", []) if c["dueDay"] > d))
    def queda(self):
        r = self.resta(self.key)
        return sorted({r, rnd(r - self.reserva_tarjetas())})
    def ahorros(self, tipo=None):
        dep = [l for l in self.lines if l.get("fund") and (tipo is None or l.get("ahorro") == tipo)]
        s = sum(self.conv(l["amount"], l["cur"]) for l in dep)
        if tipo is None:
            s += sum(self.conv(l["balance"], l["cur"]) for l in self.lines if l.get("balance") is not None and l["mk"] == self.key)
        return rnd(s)
    def ahorro_mes(self, mk): return self.total(mk=mk, fund=True)
    def tengo(self):
        """Lo que tengo: queda (o resta) + ahorros; se acepta también el neto (menos lo que debo): «total» admite las dos lecturas."""
        base = {rnd(q + self.ahorros()) for q in self.queda() + [self.resta(self.key)]}
        return sorted(base | {rnd(x - self.deuda()) for x in base})
    def tengo_ley(self):
        """Ley del 24 dic, punto 2: lo que tengo = queda (o resta) + ahorros, sin restar las deudas."""
        return sorted({rnd(q + self.ahorros()) for q in self.queda() + [self.resta(self.key)]})
    def conocidas(self):
        """Toda cifra verdadera del libro en la moneda de vista: si una respuesta equivocada dice una de estas,
        dijo la verdad de OTRA pregunta (CIFRA_AJENA), no una cifra inventada (CIFRA_FALSA)."""
        S = set()
        for mk in self.months:
            S |= set(self.ingreso(mk)) | set(self.gasto(mk)) | set(self.ahorro_mes(mk)) | {self.resta(mk)}
            for l in self.L(mk=mk): S.add(self.conv(l["amount"], l["cur"]))
            for key in ("cat", "sub"):
                for v in {l.get(key) for l in self.L(mk=mk) if l.get(key)}: S |= set(self.gasto(mk, **{key: v}))
        S |= {self.ahorros(), self.deuda(), self.deuda(solo="tarjetas"), self.deuda(solo="prestamos"), self.tasa()} | set(self.tengo()) | set(self.queda())
        for c in self.B.get("cards", []): S.add(self.deuda(card=c["id"], solo="tarjetas"))
        for o in self.B.get("loans", []): S.add(self.deuda(loan=o["id"], solo="prestamos"))
        for t in {l.get("ahorro") for l in self.lines if l.get("ahorro")}: S.add(self.ahorros(t))
        return sorted(x for x in S if abs(x) > 0.004)
    def deuda(self, card=None, loan=None, solo=None):
        cs = [c for c in self.B.get("cards", []) if card in (None, c["id"])]
        ls = [o for o in self.B.get("loans", []) if loan in (None, o["id"])]
        if solo == "tarjetas": ls = []
        if solo == "prestamos": cs = []
        return rnd(sum(self.conv(c["balance"], c["cur"]) for c in cs) + sum(self.conv(o["amount"], o["cur"]) for o in ls))
    def promedio(self, meses, **kw):
        vals = [sum(self.conv(l["amount"], l["cur"]) for l in self.L(mk=m, kinds=["expense"], **kw)) for m in meses]
        return rnd(sum(vals) / len(vals))
    def mayor_categoria(self, mk, catnames):
        tot = {}
        for l in self.L(mk=mk, kinds=["expense"], fund=False):
            n = catnames.get(l["cat"], l["cat"]); tot[n] = tot.get(n, 0) + self.conv(l["amount"], l["cur"])
        return max(tot.items(), key=lambda kv: kv[1])
    def mayor_gasto(self, mk):
        ls = self.L(mk=mk, kinds=["expense"], fund=False)
        return max(ls, key=lambda l: self.conv(l["amount"], l["cur"]))
    def tasa(self): return self.rate
    def a_cordobas(self, usd): return rnd(usd * self.rate)
    def a_dolares(self, nio): return rnd(nio / self.rate)
