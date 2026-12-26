"""EL REPASO, con su juez de entonces (../asesor-libro-nuevo/juez.py), sin tocarlo. Uso: juicio.py <versión> [ver hilo|piezas|todo]. Lo juzgado a mano entonces vale solo si la respuesta es la misma, letra por letra."""
import sys, gzip, json, collections; sys.dont_write_bytecode = True; sys.path.insert(0, "../asesor-libro-nuevo"); import juez
T, K, R0 = juez.carga("libro"); K.update(json.load(open(juez.AQUI + "enmiendas.json"))); MANO = json.load(open(juez.AQUI + "a-mano.json")); lang = {x["id"]: x["lang"] for x in juez.LIB.values()}
R = {o["id"]: o for o in map(json.loads, gzip.open(f"corrida/{sys.argv[1]}-repaso2.jsonl.gz", "rt"))}; V = {}; ver = sys.argv[3] if len(sys.argv) > 3 else None
def clase(t, r):
    c = juez.juzga(t, K[t["id"]], {k: v for k, v in r.items() if v is not None or k in ("via", "kind")}, False)[0]
    return MANO[t["id"]][0] if c == "revisar" and t["id"] in MANO and r.get("v") == R0[t["id"]].get("v") else c
T = [t for t in T if t.get("cadena")]
for m in [m for m in ("motor", "hilo", "piezas", "todo") if m in next(iter(R.values()))]:
    V[m] = {t["id"]: clase(t, R[t["id"]][m]["r"]) for t in T}
    for a in ("es", "en"): print(f"{a} {m:8}", dict(sorted(collections.Counter(V[m][t["id"]] for t in T if lang[t["libro"]] == a).items())))
for m in [m for m in V if m != "motor"]:
    for a in ("es", "en"): I = [t["id"] for t in T if lang[t["libro"]] == a]; print(f"{a} {m:8} pierde {sum(V['motor'][i] == 'bien' != V[m][i] for i in I)} buenas, gana {sum(V['motor'][i] != 'bien' == V[m][i] for i in I)}; falsas nuevas {sum(V['motor'][i] != 'falso' == V[m][i] for i in I)}")
if ver:
    for t in T:
        a, b = V["motor"][t["id"]], V[ver][t["id"]]
        if a != b: x, y = R[t["id"]]["motor"]["r"], R[t["id"]][ver]; print(f"{a} → {b} | {t['cadena']} {t['paso']} | {t['q']} | {y['de']} | {str(x.get('v') or x['kind'])[:110]} → {str(y['r'].get('v') or y['r']['kind'])[:110]}")
