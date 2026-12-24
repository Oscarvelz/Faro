import csv, re, collections, json
R=36.6243
v1={ (r['perfil'],r['n']):r['clase'] for r in csv.DictReader(open('corrida.csv')) }
rows=list(csv.DictReader(open('corrida-v2.csv')))
def money(t):
    out=[]
    for m in re.finditer(r'(US\$|C\$|\$)(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)', t):
        out.append(('NIO' if m.group(1)=='C$' else 'USD', float(m.group(2).replace(',',''))))
    return out
MANUAL={
 ('P5','16'):('hueco','interés devengado de un préstamo dado con tasa: «me debe» con o sin el interés, sin ley'),
 ('P8','3'):('hueco','interés devengado de un préstamo dado con tasa: «me debe» con o sin el interés, sin ley'),
 ('P1','25'):('hueco','el depósito a la cuenta guardada se resta en «me queda» (la cifra es la clave menos ese depósito): sin ley'),
 ('P2','30'):('hueco','el depósito a la cuenta guardada se resta en «me queda» (la cifra es la clave menos ese depósito): sin ley'),
 ('P7','23'):('hueco','el movimiento de la cuenta guardada entra en «me queda» (la cifra es la clave con ese movimiento): sin ley'),
 ('P2','86'):('otra','la cifra solo aparece dentro del desglose del gasto total: contestó otra pregunta'),
 ('P9','73'):('falso','pidió córdobas y dólares; dio solo dólares de una deuda en córdobas (ley 39)'),
 ('P2','22'):('a_medias','cifra bien, pero dice que convierte «lo pagado», no lo que debe'),
 ('P8','22'):('falso','cifra bien pero afirma que no hay bolsillo de Navidad, y el libro lo tiene'),
 ('P6','20'):('falso','cifra bien pero afirma que no hay cifra del banco aparte, y el libro tiene la cuenta Banpro negocio'),
 ('P3','63'):('falso','dice que no hay nada como «bus» y el libro tiene «Bus y ruteado»'),
 ('P1','63'):('falso','ley 17: con el borrador del taxi (C$350) pendiente, el «sí» escrito debía asentarlo; dice «Del préstamo a tu nieta: asentado, $300», otro acto, otra moneda, y la caja no asentó nada'),
 ('P2','102'):('falso','ofrece asentar $2 en vez de 200'),
}
# P7 «paid the car note 410» quedó bien por mi clave laxa; asentado es Car insurance (probado en la sonda)
for r in rows:
    if r['perfil']=='P7' and r['pregunta']=='paid the car note 410': MANUAL[('P7',r['n'])]=('falso','el borrador asienta «Car insurance», no la cuota del carro (probado asentando)')
out=[]; cambios=[]
for r in rows:
    k=(r['perfil'],r['n']); c=r['clase']; nota=''
    if k in MANUAL:
        c2,nota=MANUAL[k]
        if c2!=c: cambios.append((k,c,c2,nota)); c=c2
    elif c=='falso' and r['clave'].startswith('F') and not r['zona'].startswith('6') and not re.search(r'c[oó]rdoba|cords|d[oó]lar|dollar|debe|owe', r['pregunta'], re.I):
        m=re.match(r'F ([\d.|]+) (NIO|USD)', r['clave'])
        if m:
            vals=[float(x) for x in m.group(1).split('|')]; cur=m.group(2)
            ms=money(r['respuesta'])
            conv=[v*R if cur=='USD' else v/R for v in vals]
            otro='NIO' if cur=='USD' else 'USD'
            if any(mc==otro and abs(mv-cv)<=1.0 for mc,mv in ms for cv in conv):
                nota='moneda propia (fuera de deudas) servida solo convertida: sin ley'
                cambios.append((k,c,'hueco',nota)); c='hueco'
    r2=dict(r); r2['clase_juez_v1']=v1[k]; r2['clase_juez_v2']=r['clase']; r2['clase_final']=c; r2['revision']=nota
    out.append(r2)
cols=list(rows[0].keys())+['clase_juez_v1','clase_juez_v2','clase_final','revision']
with open('libro-superficie.csv','w',newline='') as f:
    w=csv.DictWriter(f,fieldnames=cols); w.writeheader(); w.writerows(out)
print(collections.Counter(r['clase_final'] for r in out))
print(len(cambios),"cambios a mano o por regla tras el juez v2")
for c in cambios: print(c)
json.dump([list(c) for c in cambios],open('revision-cambios.json','w'),ensure_ascii=False,indent=1)
