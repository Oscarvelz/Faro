"""EL MOTOR SOLO, de la versión anterior a esta, turno a turno, con el juez de entonces: motor.py <corrida anterior> <corrida nueva> [ver]. Las dos, -repaso2.jsonl.gz. Una respuesta nueva que el juez de entonces no sabe leer sale «revisar» u «otra pregunta»: es un mínimo."""
import sys, gzip, json, collections; sys.dont_write_bytecode = True; sys.path.insert(0, "../asesor-libro-nuevo"); import juez
T, K, R0 = juez.carga("libro"); K.update(json.load(open(juez.AQUI + "enmiendas.json"))); MANO = json.load(open(juez.AQUI + "a-mano.json")); lang = {x["id"]: x["lang"] for x in juez.LIB.values()}
def clase(t, r):
    c = juez.juzga(t, K[t["id"]], {k: v for k, v in r.items() if v is not None or k in ("via", "kind")}, False)[0]
    return MANO[t["id"]][0] if c == "revisar" and t["id"] in MANO and r.get("v") == R0[t["id"]].get("v") else c
A, B = [{o["id"]: o["motor"]["r"] for o in map(json.loads, gzip.open(p, "rt"))} for p in sys.argv[1:3]]; T = [t for t in T if t.get("cadena")]; C = {"es": collections.Counter(), "en": collections.Counter()}; n = {"es": 0, "en": 0}
for t in T:
    i, a = t["id"], lang[t["libro"]]
    if A[i] == B[i]: continue
    n[a] += 1; x, y = clase(t, A[i]), clase(t, B[i]); C[a][(x, y)] += 1
    if len(sys.argv) > 3 and x == "bien" != y: print(f"{i} {a} | {t['cadena']} {t['paso']} | {t['q']} | {str(A[i].get('v') or A[i]['kind'])[:130]} → {y}: {str(B[i].get('v') or B[i]['kind'])[:160]}")
for a in C:
    print(f"{a}: cambian {n[a]}"); [print(f"   {x} → {y}: {k}") for (x, y), k in C[a].most_common()]
