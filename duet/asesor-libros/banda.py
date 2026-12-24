#!/usr/bin/env python3
"""banda.py — compara el juicio con las bandas del pronóstico. Uso: banda.py <juicio.json> <bandas.json>"""
import json, sys, collections
j = json.load(open(sys.argv[1])); B = json.load(open(sys.argv[2]))
g = collections.defaultdict(list)
for o in j: g[o["ter"]].append(o)
n = len(j); b = sum(o["grupo"] == "bien" for o in j); fa = sum(o["falsa"] for o in j)
def est(v, lo, hi): return "en banda" if lo <= v <= hi else ("MEJOR" if v > hi else "PEOR")
print(f"Total {100*b/n:.1f} % (banda {B['total'][0]}–{B['total'][1]}): {est(100*b/n, *B['total'])}")
print(f"Falsos {fa} (banda {B['falsas'][0]}–{B['falsas'][1]}): " + ("en banda" if B['falsas'][0] <= fa <= B['falsas'][1] else ("PEOR" if fa > B['falsas'][1] else "MEJOR")))
dentro = 0
for t, (lo, hi) in B["ter"].items():
    os_ = g.get(t, []); p = 100 * sum(o["grupo"] == "bien" for o in os_) / max(1, len(os_)); e = est(p, lo, hi); dentro += e == "en banda"
    print(f"{t}: {p:.0f} % (banda {lo}–{hi}) {e}")
print(f"{dentro} de {len(B['ter'])} territorios en banda")
