# arma las preguntas ciegas y su clave: partes asentadas por moneda, sumadas del JSON del libro (no del motor)
import json,sys,re,glob,unicodedata
sys.path.insert(0,"/home/user/ciegas"); from frases import F
Z="/home/user/z/"
LB={"1":Z+"nuevas/libro-1.json","2":Z+"libro2-10perfiles-2026-12-30/libro-2.json"}
n=lambda s:re.sub(r"[^a-z0-9 ]","","".join(c for c in unicodedata.normalize("NFD",s.lower()) if unicodedata.category(c)!="Mn")).strip()
vistas=set()
for f in glob.glob(Z+"*/preguntas*.json"):
    for h in json.load(open(f)):
        for t in h["turnos"]: vistas.add(n(t["q"])); vistas.add(n(t.get("base") or ""))
out=[]
for b,p in LB.items():
    B=json.load(open(p)); K=B["key"]; D=int(B["today"][8:]); M=B["months"]; r=B["rateE4"]/1e4
    def pk(v,m): return v.get(m) if isinstance(v,dict) else v
    L=[]
    for d in B["lines"]:
        for m in M:
            a=pk(d["amt"],m)
            if a is None: continue
            dia=pk(d["day"],m)
            if m==K and dia>D: continue
            L.append((d,m,dia,a))
    def suma(ms,inc,cat=None):
        s={"NIO":0,"USD":0}
        for d,m,_,a in L:
            if m in ms and d["kind"].startswith("income")==inc and not d.get("ahorro") and (not cat or d.get("cat")==cat): s[d["cur"]]+=a
        return [[round(v,2),c] for c,v in s.items() if v]
    deu={"NIO":0,"USD":0}; tar={"NIO":0,"USD":0}
    for c in B["cards"]: deu[c["cur"]]+=c["balance"]; tar[c["cur"]]+=c["balance"]
    for c in B["loans"]: deu[c["cur"]]+=c["amount"]
    pa=lambda s:[[round(v,2),c] for c,v in s.items() if v]
    ult=max((x for x in L if x[0]["kind"].startswith("expense") and not x[0].get("ahorro")),key=lambda x:(x[1],x[2]))
    V={"gm":suma([K],False),"gp":suma([M[-2]],False),"g3":suma(M[-3:],False),"gs":suma(["2026-09"],False),"im":suma([K],True),"ip":suma([M[-2]],True),"is":suma(["2026-09"],True),"de":pa(deu),"ta":pa(tar),"ca":suma([K],False,"v-entretenimiento"),"ul":[[ult[3],ult[0]["cur"]]],"todo":suma(M,False),"comb":suma([K],True)+suma([K],False)}
    for disp in ("NIO","USD"):
        for k,fs in F.items():
            for i,q in enumerate(fs):
                lang="en" if re.search(r"\b(what|how much|total spending|total exp|total income|give me|show me|list my|add up|card balance|entertainment spending|income vs|total I)\b",q) and not re.search(r"cuánto|cuánta",q) else "es"
                out.append(dict(libro=b,display=disp,intent=k,q=q,lang=lang,clave=V[k],tasa=r,vista=n(q) in vistas))
# tamaño de cada grupo y frases ya vistas
json.dump(out,open("/home/user/ciegas/preguntas.json","w"),ensure_ascii=False,indent=0)
print(len(out),"turnos;",sum(o["vista"] for o in out)//4,"frases ya vistas en los libros:",sorted({o["q"] for o in out if o["vista"]}))
for b in "12": print(b,{o["intent"]:o["clave"] for o in out if o["libro"]==b})
