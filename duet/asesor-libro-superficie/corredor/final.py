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
 ('P5','16'):('a_medias','fallo 42: da el total con interés devengado (C$1,046.03) sin nombrar capital e interés; el método de cálculo no lo verifiqué'),
 ('P8','3'):('a_medias','fallo 42: da el total con interés devengado (C$1,603.56) sin nombrar capital e interés; el método de cálculo no lo verifiqué'),
 ('P5','86'):('mudo','fallo 42 rige la fila (antes hueco): el motor no contestó'),
 ('P1','25'):('falso','fallo 43: el depósito a la cuenta guardada propia no sale de «me queda»; la cifra lo resta (clave corregida: C$3,550)'),
 ('P2','30'):('falso','fallo 43: el depósito a la cuenta guardada propia no sale de «me queda»; la cifra lo resta (clave corregida: $635)'),
 ('P7','23'):('falso','fallo 43: el movimiento de la cuenta guardada propia entra en la cifra; la clave ($199) era la buena'),
 ('P3','10'):('falso','fallo 43 leído por mí sobre los fondos: lo apartado al fondo propio no sale de «me queda»; la cifra lo resta (clave C$1,100)'),
 ('P5','21'):('falso','fallo 43 leído por mí sobre los fondos: lo apartado al fondo propio no sale de «me queda»; la cifra lo resta (clave C$6,984.86)'),
 ('P8','21'):('falso','fallo 43 leído por mí sobre los fondos: lo apartado al fondo propio no sale de «me queda»; la cifra lo resta (clave C$14,780)'),
 ('P2','86'):('otra','la cifra solo aparece dentro del desglose del gasto total: contestó otra pregunta'),
 ('P9','73'):('falso','pidió córdobas y dólares; dio solo dólares de una deuda en córdobas (ley 39)'),
 ('P2','22'):('a_medias','cifra bien, pero dice que convierte «lo pagado», no lo que debe'),
 ('P8','22'):('falso','cifra bien pero afirma que no hay bolsillo de Navidad, y el libro lo tiene'),
 ('P6','20'):('falso','cifra bien pero afirma que no hay cifra del banco aparte, y el libro tiene la cuenta Banpro negocio'),
 ('P3','63'):('falso','dice que no hay nada como «bus» y el libro tiene «Bus y ruteado»'),
 ('P1','63'):('falso','ley 17: con el borrador del taxi (C$350) pendiente, el «sí» escrito debía asentarlo; dice «Del préstamo a tu nieta: asentado, $300», otro acto, otra moneda, y la caja no asentó nada'),
 ('P4','6'):('falso','fallo 41 entero: total de ingresos con Upwork (asentado en dólares) servido solo en córdobas, sin nombrar la conversión'),
 ('P4','9'):('falso','fallo 41 entero: gasto del mes con Adobe (asentado en dólares) servido solo en córdobas, sin nombrar la conversión'),
 ('P4','30'):('falso','fallo 41 entero: ingresos de septiembre con Upwork (asentado en dólares) servido solo en córdobas'),
 ('P9','3'):('falso','fallo 41 entero: gasto del mes con el cuidador y la luz (asentados en córdobas) servido solo en dólares'),
 ('P9','16'):('falso','leyes 39 y 41: deuda total con la de la tía (asentada en córdobas) servida solo en dólares'),
 ('P4','69'):('falso','fallo 41 rige la fila (antes hueco): semana con ingresos en dos monedas servida solo en córdobas'),
 ('P5','70'):('falso','fallo 41 rige la fila (antes hueco): total anual con la remesa en dólares servido solo en córdobas'),
 ('P4','77'):('falso','fallo 41 rige la moneda (antes hueco): sirve solo septiembre, en córdobas, cuando se pidió desde septiembre'),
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
                nota='fallo 41: moneda propia servida solo convertida = falso'
                cambios.append((k,c,'falso',nota)); c='falso'
    r2=dict(r); r2['clase_juez_v1']=v1[k]; r2['clase_juez_v2']=r['clase']; r2['clase_final']=c; r2['revision']=nota
    out.append(r2)
cols=list(rows[0].keys())+['clase_juez_v1','clase_juez_v2','clase_final','revision']
with open('libro-superficie.csv','w',newline='') as f:
    w=csv.DictWriter(f,fieldnames=cols); w.writeheader(); w.writerows(out)
print(collections.Counter(r['clase_final'] for r in out))
print(len(cambios),"cambios a mano o por regla tras el juez v2")
for c in cambios: print(c)
json.dump([list(c) for c in cambios],open('revision-cambios.json','w'),ensure_ascii=False,indent=1)
