"""LAS CONVERSACIONES de ../hilo-3 entre dos versiones: cuántos turnos cambian según quién contesta. Uso: hilos.py <carpeta de antes> <antes> <carpeta de ahora> <ahora>"""
import sys, gzip, json, collections; A, a, B, b = sys.argv[1:5]; lee = lambda d, v, n: [json.loads(l) for l in gzip.open(f"{d}/{v}-{n}.jsonl.gz", "rt")]
for n in ("a1", "a2", "b1", "b2", "nuevo2", "repaso2"):
    X, Y = lee(A, a, n), lee(B, b, n); assert [x["id"] for x in X] == [y["id"] for y in Y]; c = collections.Counter(k for x, y in zip(X, Y) for k in x if k != "id" and x[k] != y[k]); print(f"{n:8} {len(X)} turnos;", "el motor solo cambia en", c.pop("motor", 0), "; con piezas,", sum(c.values()))
