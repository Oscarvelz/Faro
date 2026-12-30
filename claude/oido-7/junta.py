"""JUNTA lo que se enseña en material/ensena.jsonl: [idioma, frase como la ve el oído, clase, peso, de]. Uso: python -I junta.py <D-es.json> <D-en.json> <fuera.jsonl>  (D: el material de ../oido-6 con sus pesos, tal como lo monta su entrena.py). Ley 26: se quita toda frase que esté en un examen de la rama o en lo apartado. Los pesos sellados se hicieron cuando aún no se miraba la frase ya rellena (lim): se coló una, declarada en LEEME.md."""
import sys,json,os,glob; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from voz import lim,norma
import re; EX=set(); lee=lambda f:[json.loads(l) for l in open(f,encoding='utf8') if l.strip()]
for f in glob.glob('../*/examen/*.jsonl')+['../oido-6/material/apartado.jsonl','../oido-5/material/apartado.jsonl']:
    for o in lee(f):
        q=o.get('q') if isinstance(o,dict) else o[1] if isinstance(o,list) and len(o)>1 else None
        if isinstance(q,str): EX.add(norma(q))
O=[]; no=0; PN=.25
for l,f in(('es',sys.argv[1]),('en',sys.argv[2])):
    J=json.load(open(f)); t=sum(J['s'])
    for (q,c,g),s in zip(J['D'],J['s']):
        if norma(q) in EX or lim(q,l) in EX: no+=1; continue
        O.append([l,lim(q,l),c,s/t/2*(1-PN),'mistral' if g[0]=='g' and not g[1:].isdigit() else 'casa'])
F=[x for x in lee(sys.argv[3])]; G=[x for x in F if norma(x[1]) not in EX]; no+=len(F)-len(G); O+=[[l,lim(q,l),'otra',PN/len(G),'fuera'] for l,q,_ in G]
open('material/ensena.jsonl','w',encoding='utf8').write('\n'.join(json.dumps([*o[:3],float(f'{o[3]:.4g}'),o[4]],ensure_ascii=False) for o in O)+'\n'); print(len(O),'frases; quitadas por estar en un examen:',no,{k:sum(o[4]==k for o in O) for k in('casa','mistral','fuera')})
