"""APARTA una de cada cinco frases del pedido de Mistral, por clase e idioma, antes de entrenar nada. Antes pasa el repaso de etiquetas.txt; yo leí las 1.600 al repasarlas, así que lo apartado no es ciego para mí, solo para el oído. Decide el sha256 de la frase, no yo. Antes quita las que ya estén en un examen o en el material de la rama."""
import hashlib, json, os, re, runpy, unicodedata, glob
A = os.path.dirname(os.path.abspath(__file__)); C = A + "/../.."
n = lambda q: re.sub(r"\s+", " ", re.sub(r"[^a-z0-9 ]", "", "".join(c for c in unicodedata.normalize("NFD", q.lower()) if unicodedata.category(c) != "Mn"))).strip()
V = {}
for f in glob.glob(C + "/*/examen/*.json*"):
    if "/oido-6/" in os.path.abspath(f): continue
    for m in re.finditer(r'"(?:q|frase|pregunta)": ?("(?:[^"\\]|\\.)*")', open(f, encoding="utf8").read()): V.setdefault(n(json.loads(m[1])), os.path.relpath(f, C).split("/")[0])
R = [tuple(x.strip() for x in l.split("|")) for l in open(A + "/mistral.txt", encoding="utf8")]; G = {}; Q = []
E = dict((q.strip(), k.strip()) for k, q in (l.split("|", 1) for l in open(A + "/etiquetas.txt", encoding="utf8") if l[0] != "#")); faltan = set(E) - {re.sub(r"\s+", " ", q).replace("¿ ", "¿") for _, _, q in R}; assert not faltan, faltan
for a, k, q in R:
    k = E.get(q.replace("¿ ", "¿"), k)
    if k == "-": Q.append(("etiqueta", a, "", q)); continue
    if n(q) in V: Q.append((V[n(q)], a, k, q)); continue
    G.setdefault((a, k), []).append(q)
ap, en = [], []
for (a, k), L in sorted(G.items()):
    L.sort(key=lambda q: hashlib.sha256(("apartado|" + q).encode()).hexdigest()); c = len(L) // 5; ap += [[a, q, k] for q in L[:c]]; en += [[a, q, k] for q in L[c:]]
for f, X in (("apartado", ap), ("aprende", en)): open(f"{A}/{f}.jsonl", "w").write("".join(json.dumps(x, ensure_ascii=False) + "\n" for x in X))
open(A + "/quitadas.txt", "w").write("".join("\t".join(x) + "\n" for x in Q)); print("exámenes:", len(V), "frases; quitadas", len(Q), "; se apartan", len(ap), "; para aprender", len(en))
