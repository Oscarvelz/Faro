"""REVISA un pedido de frases sin enseñar ninguna: python3 -I revisa.py <archivo>. Dice si están escritas una a una o sacadas de plantillas. Solo imprime números."""
import collections as c, re, sys, unicodedata as u
R = [[x.strip() for x in l.strip().split("|", 2)] for l in open(sys.argv[1], encoding="utf8") if re.match(r"\s*(es|en)\s*\|.*\|", l)]
n = lambda q: " ".join(re.sub(r"[^a-z0-9 ]", " ", "".join(x for x in u.normalize("NFD", q.replace("'", "")) if not u.combining(x)).lower()).split())
MES = "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre january february march april may june july august september october november december".split()
MU = r"^(oye|bueno|mira|a ver|che|anda|fijate|dime|vos sabes|segun mis cuentas|por ahora|por el momento|de momento|de entrada|hasta ahora|hoy por hoy|en total|en resumen|actualmente|okay so|well|hey|look|listen|tell me|honestly|come on|i mean|overall|all in all|in short|in the end|so far|up to now|for now|right now|at the moment|according to my records)\b"
MAL = r"\b(de|por|con) (en|durante|de|a|hace)\b|\ben (hace|durante)\b|\bthe the\b|\b(for|of|by|from|before|does|did|what|which|my) (in|during|back)\b|\bin (last|this|next)\b"
def moldes(Q):
    G = []
    for q in Q:
        a = {("MES" if w in MES else w) for w in n(q).split()}
        if not any(len(a & g) / max(1, min(len(a), len(g))) >= .7 for g in G): G.append(a)
    return len(G)
T = c.Counter(); mo = 0
for l, k in dict.fromkeys((r[0], r[1]) for r in R): mo += moldes([q for a, b, q in R if a == l and b == k])
for l, k, q in R: T["muletilla"] += bool(re.match(MU, n(q))); T["rota"] += bool(re.search(MAL, n(q)))
N = max(1, len(R)); m, mu, ro = mo / N, T["muletilla"] / N, T["rota"] / N
print(f"{len(R)} frases · repetidas {len(R) - len({(a, n(q)) for a, _, q in R})} · moldes distintos {m:.0%} · empiezan con muletilla {mu:.0%} · rotas {ro:.1%}")
print("SIRVE" if m >= .5 and mu <= .1 and ro <= .02 else "PARECEN PLANTILLAS: no se usa")
