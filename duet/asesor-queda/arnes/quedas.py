# todos los turnos cuya intención es lo que queda/sobra, o cuya salida es la Queda; con clase
import json,sys,re,collections
O=sys.argv[1]; modo=sys.argv[2] if len(sys.argv)>2 else 'int'
for L in "1n 1v 2n 2 3 4 5 6 7A 7B 8 9".split():
  J=json.load(open(f"{O}/w-{L}/jui.json")); S=[json.loads(l) for l in open(f"{O}/w-{L}/sal.jsonl")]
  ix={(str(s['hilo']),s['n']):s for s in S}; C=collections.Counter(); rows=[]
  for j in J:
    s=ix[(str(j['hilo']),j['n'])]; it=str(j.get('intent') or j.get('base') or ''); v=(s.get('v')or'')
    a=re.search(r'queda|sobr|left|libre',it); q=re.search(r'\b(queda|quedan|quedo|quedaria|sobra|sobro|left|spare|libre)\b',s['q'],re.I); o=re.search(r'Queda de Central|para terminar el mes|cerrar el mes|left to (finish|close)|leftover',v)
    if (modo=='int' and a) or (modo=='q' and q and not a) or (modo=='o' and o and not a and not q):
      C[(it,j['clase'])]+=1; rows.append((it,j['clase'],s['q'],s['via'],v[:210]))
  print('##',L,dict(C))
  if len(sys.argv)>3: 
    for r,n in collections.Counter(rows).most_common(): print('  ',n,*r,sep=' | ')
