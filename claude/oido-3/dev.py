"""Predicciones de fuera de muestra sobre el propio material, con la distribución entera. Uso: python -I dev.py <carpeta con los .whl> <salida>. Luego, dev.ts."""
import importlib.util, json, os, random, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); sp = importlib.util.spec_from_file_location("e3", AQUI + "/entrena.py"); e3 = importlib.util.module_from_spec(sp); sp.loader.exec_module(e3); e2, np = e3.e2, e3.np; O = []
for l in ("es", "en"):
    N, M, w = e2.vectores(sys.argv[1], l); E = ({x: i for i, x in enumerate(N)}, M.astype(float), w / 255.); D = e3.material(l); F = sorted({y for _, y, _ in D}); y = np.array([F.index(a) for _, a, _ in D]); c = {}
    for _, _, g in D: c[g] = c.get(g, 0) + 1
    s = np.array([(1. if a != "otra" else .7) * min(1., c[g] / 6) ** .5 / c[g] for _, a, g in D]); X = np.array([e2.rasgos(q, E) for q, _, _ in D], dtype=np.float32); r = random.Random(3); pl = {g: r.randrange(5) for g in sorted(c)}; pf = np.array([pl[g] for _, _, g in D]); P = np.zeros((len(D), len(F)))
    for f in range(5): P[pf == f] = e2.dice(X[pf == f], e2.aprende(X[pf != f], y[pf != f], len(F), s[pf != f], ep=40))
    O += [json.dumps([l, q, a, g, float(sv), {F[i]: round(float(p[i]), 4) for i in np.argsort(-p)[:6]}], ensure_ascii=False) + "\n" for (q, a, g), sv, p in zip(D, s, P)]
open(sys.argv[2], "w").write("".join(O))
