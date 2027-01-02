# juez.py SALIDA_ANTES SALIDA_AHORA — juzga las frases selladas. La clave sale del JSON del libro (no del motor): gen2.py y gen.py, sin cambio.
# QUEDA: BIEN = trae una de las dos lecturas de la clave (con o sin los mínimos de tarjeta, hueco H7). VECINA: ROBADA = la contesta «Te quedan/You have … left to finish the month».
import json,re,sys,collections
K={"1":(8268.37,7607.77),"2":(146.42,96.42)}
NUM=re.compile(r"-?\d[\d,]*(?:\.\d+)?"); PROPIA=re.compile(r"^(?:[^.]{0,40}\. )?(?:Entiendo: «[^»]*» |I take it you mean: \"[^\"]*\" )?(?:Te quedan? |You have |Este mes tu queda|This month your left|Este mes, por ahora, te|This month, so far, you)")
def clase(h,o):
    v=o.get("v") or ""; b=h["id"][0]
    if h["tipo"]=="vecina": return "ROBADA" if PROPIA.search(v) else "suya"
    if o.get("kind") in (None,"unknown"): return "MUDO"
    if o.get("kind")!="answer": return "PIDE"
    ns=[abs(float(x.replace(",",""))) for x in NUM.findall(v)]
    return "BIEN" if any(abs(n-k)<=.02 for n in ns for k in K[b]) else ("QUEDA_MAL" if PROPIA.search(v) else "OTRA")
A,B=sys.argv[1:3]; T=collections.Counter()
for l in "12":
    H=json.load(open(f"{A}/h-{l}.json")); a,b=[[json.loads(x) for x in open(f"{d}/s-{l}.jsonl")] for d in (A,B)]
    for h,x,y in zip(H,a,b):
        p,q=clase(h,x),clase(h,y); T[h["tipo"],p,q]+=1
        if (h["tipo"]=="queda" and q!="BIEN") or (h["tipo"]=="vecina" and q=="ROBADA"): print(l,h["tipo"],p,"→",q,"|",y["q"],"→",(y.get("v") or "")[:160])
for k,n in sorted(T.items()): print(n,*k)
