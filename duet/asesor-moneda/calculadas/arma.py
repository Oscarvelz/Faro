# los libros 1 y 2 en tres vistas: córdobas, dólares, y pasados a una sola moneda (cada monto ya convertido a la de la pantalla)
import json,sys,re
sys.path.insert(0,"/home/user/calc"); from frases import F
Z="/home/user/z/"; O=sys.argv[1]
LB={"1":Z+"nuevas/libro-1.json","2":Z+"libro2-10perfiles-2026-12-30/libro-2.json"}
OTRA={"NIO":"USD","USD":"NIO"}
def una(x,D,r):
    if isinstance(x,list): return [una(y,D,r) for y in x]
    if isinstance(x,dict):
        y={k:una(v,D,r) for k,v in x.items()}
        if x.get("cur")==OTRA[D]:
            f=(lambda v: round(v*r,2)) if D=="NIO" else (lambda v: round(v/r,2))
            for k,v in y.items():
                if k in MONTOS: y[k]={m:(f(a) if isinstance(a,(int,float)) else a) for m,a in v.items()} if isinstance(v,dict) else ([f(a) if isinstance(a,(int,float)) else a for a in v] if isinstance(v,list) else f(v) if isinstance(v,(int,float)) else v)
            y["cur"]=D
        return y
    return x
MONTOS={"amt","balance","limit","min","amount","goal","stock","start","cuota","payment","paid","value","target"}
EN=re.compile(r"^(how|what|am|on a|average|did|difference|at this|if (nothing|I)|project|can|would)\b",re.I)
Q=[(k,q,"en" if EN.search(q) else "es") for k,v in F.items() for q in v]
json.dump([{"id":str(i),"perfil":"c","lang":l,"turnos":[{"q":q}]} for i,(k,q,l) in enumerate(Q)],open(O+"/h.json","w"),ensure_ascii=False)
json.dump(Q,open(O+"/q.json","w"),ensure_ascii=False)
for b,p in LB.items():
    for D in ("NIO","USD"):
        B=json.load(open(p)); r=B["rateE4"]/1e4; B["display"]=D
        for t,k in (("a",1),("b",0.91)):
            C=dict(B,rateE4=round(B["rateE4"]*k)); json.dump(C,open(f"{O}/l-{b}{D}{t}.json","w"),ensure_ascii=False)
        U=una(B,D,r); json.dump(U,open(f"{O}/l-{b}{D}u.json","w"),ensure_ascii=False)
        s=json.dumps(U); print(b,D,"queda de la otra moneda:",s.count(f'"{OTRA[D]}"'))
